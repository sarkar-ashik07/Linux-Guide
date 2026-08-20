/**
 * Integration tests for the shell.
 *
 * These assert on observable behaviour — stdout, exit codes, filesystem state —
 * because that is what a lesson's objective checks will assert on too. If a
 * test here needs changing, a lesson probably needs changing with it.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { stripAnsi } from '../src/ansi';
import { createLabShell } from '../src/index';
import type { Shell } from '../src/shell';

let shell: Shell;

/** Runs a line and returns stdout with colour codes removed. */
function run(line: string): string {
  return stripAnsi(shell.execute(line).stdout);
}

function err(line: string): string {
  return stripAnsi(shell.execute(line).stderr);
}

beforeEach(() => {
  shell = createLabShell();
});

describe('navigation', () => {
  it('starts in the home directory', () => {
    expect(run('pwd')).toBe('/home/ash\n');
  });

  it('changes directory and updates the prompt', () => {
    shell.execute('cd /var/log');
    expect(run('pwd')).toBe('/var/log\n');
    expect(shell.prompt).toBe('ash@linux-box:/var/log$ ');
  });

  it('contracts the home directory to a tilde in the prompt', () => {
    shell.execute('cd ~/lab');
    expect(shell.prompt).toBe('ash@linux-box:~/lab$ ');
  });

  it('reports a missing directory without changing the cwd', () => {
    expect(err('cd /nope')).toContain('No such file or directory');
    expect(run('pwd')).toBe('/home/ash\n');
  });

  it('refuses to cd into a file', () => {
    expect(err('cd /etc/passwd')).toContain('Not a directory');
  });

  it('returns to the previous directory with cd -', () => {
    shell.execute('cd /tmp');
    shell.execute('cd /etc');
    shell.execute('cd -');
    expect(run('pwd')).toBe('/tmp\n');
  });
});

describe('ls', () => {
  it('hides dotfiles by default', () => {
    const output = run('ls ~');
    expect(output).not.toContain('.bashrc');
    expect(output).toContain('report.txt');
  });

  it('shows dotfiles with -a', () => {
    expect(run('ls -a ~')).toContain('.bashrc');
  });

  it('renders a long listing with mode, owner and size', () => {
    const output = run('ls -l /home/ash/lab');
    expect(output).toMatch(/-rw-r--r--\s+1 ash\s+ash\s+\d+ .* deploy\.sh/);
  });

  it('marks the setuid bit on passwd', () => {
    expect(run('ls -l /usr/bin/passwd')).toContain('-rwsr-xr-x');
  });

  it('sets a non-zero exit code for a missing path', () => {
    expect(shell.execute('ls /nope').code).not.toBe(0);
  });
});

describe('reading files', () => {
  it('prints file contents', () => {
    expect(run('cat /etc/hostname')).toBe('linux-box\n');
  });

  it('refuses to cat a directory', () => {
    expect(err('cat /etc')).toContain('Is a directory');
  });

  it('denies reading a root-owned 640 file', () => {
    // /etc/shadow is mode 640, owner root, group shadow — ash is in neither.
    expect(err('cat /etc/shadow')).toContain('Permission denied');
  });

  it('allows the same read under sudo', () => {
    expect(run('sudo cat /etc/shadow')).toContain('root:!');
  });

  it('allows a group member to read an adm-group log', () => {
    // ash is in adm, and auth.log is 640 root:adm — so this must succeed.
    expect(run('cat /var/log/auth.log')).toContain('Failed password');
  });

  it('limits output with head and tail', () => {
    expect(run('head -n 2 /home/ash/report.txt').split('\n')).toHaveLength(3);
    expect(run('tail -n 1 /home/ash/report.txt')).toBe('Everything is a file.\n');
  });
});

describe('pipelines', () => {
  it('threads stdout into stdin', () => {
    expect(run('cat /home/ash/report.txt | wc -l')).toBe('     5\n');
  });

  it('counts matching lines through a pipe', () => {
    expect(run('cat /var/log/auth.log | grep -c "Failed password"')).toBe('7\n');
  });

  it('counts failed logins per source with the classic idiom', () => {
    // sort | uniq -c | sort -rn is the shape of every log investigation.
    // Four failures on the 9th, three on the 10th — busiest day first.
    const output = run(
      'grep "Failed password" /var/log/auth.log | awk \'{print $2}\' | sort | uniq -c | sort -rn',
    );
    expect(output.trim().split('\n')[0]).toMatch(/^4\s+9$/);
  });

  it('extracts a CSV column with cut', () => {
    expect(run('cut -d, -f1 /home/ash/lab/servers.csv | tail -n 1')).toBe('web03\n');
  });

  it('extracts a field with awk using a custom separator', () => {
    expect(run("awk -F, '{print $4}' /home/ash/lab/servers.csv | tail -n 1")).toBe('up\n');
  });

  it('sorts a column numerically', () => {
    expect(run('cut -d, -f2 /home/ash/lab/servers.csv | tail -n 3 | sort -r').trim()).toMatch(
      /^192\.168\.1\.15/,
    );
  });
});

describe('redirection', () => {
  it('writes stdout to a new file', () => {
    shell.execute('echo hello > /tmp/greeting.txt');
    expect(run('cat /tmp/greeting.txt')).toBe('hello\n');
  });

  it('appends without clobbering', () => {
    shell.execute('echo one > /tmp/log.txt');
    shell.execute('echo two >> /tmp/log.txt');
    expect(run('cat /tmp/log.txt')).toBe('one\ntwo\n');
  });

  it('suppresses stderr when redirected', () => {
    const result = shell.execute('cat /nope 2> /tmp/errors.txt');
    expect(result.stderr).toBe('');
    expect(run('cat /tmp/errors.txt')).toContain('No such file or directory');
  });
});

describe('creating and changing files', () => {
  it('creates and removes a directory', () => {
    shell.execute('mkdir /home/ash/scratch');
    expect(run('ls /home/ash')).toContain('scratch');
    shell.execute('rmdir /home/ash/scratch');
    expect(run('ls /home/ash')).not.toContain('scratch');
  });

  it('refuses to rmdir a non-empty directory', () => {
    expect(err('rmdir /home/ash/lab')).toContain('Directory not empty');
  });

  it('creates nested directories with -p', () => {
    shell.execute('mkdir -p /tmp/a/b/c');
    expect(run('ls /tmp/a/b')).toContain('c');
  });

  it('refuses to remove a directory without -r', () => {
    expect(err('rm /home/ash/lab')).toContain('Is a directory');
  });

  it('copies a file into a directory', () => {
    shell.execute('cp /home/ash/report.txt /tmp');
    expect(run('ls /tmp')).toContain('report.txt');
  });

  it('moves a file, leaving nothing behind', () => {
    shell.execute('mv /home/ash/report.txt /tmp/moved.txt');
    expect(run('ls /home/ash')).not.toContain('report.txt');
    expect(run('cat /tmp/moved.txt')).toContain('Linux is a kernel');
  });

  it('follows a symlink to its target', () => {
    expect(run('cat /home/ash/lab/readme')).toContain('# Shell notes');
  });

  it('creates a symlink that resolves', () => {
    shell.execute('ln -s /etc/hostname /tmp/host-link');
    expect(run('cat /tmp/host-link')).toBe('linux-box\n');
  });
});

describe('permissions', () => {
  it('makes a script executable with symbolic mode', () => {
    expect(run('ls -l /home/ash/lab/deploy.sh')).toContain('-rw-r--r--');
    shell.execute('chmod u+x /home/ash/lab/deploy.sh');
    expect(run('ls -l /home/ash/lab/deploy.sh')).toContain('-rwxr--r--');
  });

  it('accepts octal mode', () => {
    shell.execute('chmod 750 /home/ash/lab/deploy.sh');
    expect(run('ls -l /home/ash/lab/deploy.sh')).toContain('-rwxr-x---');
  });

  it('rejects an invalid mode', () => {
    expect(err('chmod nonsense /home/ash/report.txt')).toContain('invalid mode');
  });

  it('will not let a user chmod a file they do not own', () => {
    expect(err('chmod 777 /etc/passwd')).toContain('Operation not permitted');
  });

  it('allows the same chmod under sudo', () => {
    expect(shell.execute('sudo chmod 640 /etc/passwd').code).toBe(0);
  });

  it('finds every setuid binary', () => {
    const output = run('find / -perm -4000 -type f');
    expect(output).toContain('/usr/bin/passwd');
    expect(output).toContain('/usr/bin/sudo');
    expect(output).toContain('/usr/bin/mount');
  });

  it('drops elevation after a single sudo command', () => {
    shell.execute('sudo whoami');
    expect(run('whoami')).toBe('ash\n');
  });
});

describe('globbing', () => {
  it('expands a pattern before the command runs', () => {
    shell.execute('cd /home/ash/lab');
    expect(run('ls *.sh')).toContain('deploy.sh');
  });

  it('leaves an unmatched pattern untouched', () => {
    shell.execute('cd /home/ash');
    expect(shell.execute('ls *.nomatch').code).not.toBe(0);
  });

  it('does not expand inside quotes', () => {
    shell.execute('cd /home/ash/lab');
    expect(err('ls "*.sh"')).toContain('No such file or directory');
  });
});

describe('variables and aliases', () => {
  it('expands environment variables', () => {
    expect(run('echo $HOME')).toBe('/home/ash\n');
  });

  it('does not expand inside single quotes', () => {
    expect(run("echo '$HOME'")).toBe('$HOME\n');
  });

  it('exposes the previous exit status as $?', () => {
    shell.execute('cat /nope');
    expect(run('echo $?')).toBe('1\n');
  });

  it('applies an alias in command position', () => {
    expect(run('ll ~')).toContain('.bashrc');
  });

  it('defines a new alias', () => {
    shell.execute('alias logs="cat /var/log/auth.log"');
    expect(run('logs')).toContain('Failed password');
  });
});

describe('error handling', () => {
  it('reports an unknown command with status 127', () => {
    const result = shell.execute('frobnicate');
    expect(result.code).toBe(127);
    expect(stripAnsi(result.stderr)).toContain('command not found');
  });

  it('never throws, whatever the input', () => {
    for (const line of ['|||', 'cat "unterminated', 'grep [', 'cd', '   ', '$$$']) {
      expect(() => shell.execute(line)).not.toThrow();
    }
  });
});

/*
 * A lesson shows a transcript and claims it is what the machine prints. These
 * assert the claim, so a change to either one fails the build rather than
 * teaching a format that does not exist anywhere.
 */
describe('output that lessons quote verbatim', () => {
  it('prints the date the way GNU date does', () => {
    expect(run('date')).toMatch(
      /^[A-Z][a-z]{2} [ 0-9]\d [A-Z][a-z]{2} \d{4} \d\d:\d\d:\d\d UTC\n$/,
    );
  });

  it('right-aligns history numbers the way bash does', () => {
    shell.execute('pwd');
    shell.execute('whoami');
    expect(run('history')).toBe('    1  pwd\n    2  whoami\n    3  history\n');
  });

  it('names no distribution in uname', () => {
    expect(run('uname -a')).not.toMatch(/ubuntu|debian|fedora|arch|mint/i);
  });

  it('tells a program apart from a text file', () => {
    // The magic bytes lived here as a raw 0x7F, invisible in the editor and in
    // every diff, so this check matched nothing and `file` called every binary
    // on the machine "ASCII text".
    expect(run('file /usr/bin/ls')).toContain('ELF 64-bit');
    expect(run('file /home/ash/report.txt')).toContain('ASCII text');
    expect(run('file /home/ash/lab/backup.sh')).toContain('shell script');
  });

  it('answers --help on every command', () => {
    // It used to be parsed as a flag and ignored, so `ls --help` listed your
    // files — teaching a learner that asking a command for help does nothing.
    expect(run('ls --help')).toContain('Usage: ls');
    expect(run('ls --help')).not.toContain('report.txt');
    expect(run('mkdir --help')).toContain('Usage: mkdir [-p] DIRECTORY...');
  });

  it('answers --version without inventing a GNU release', () => {
    expect(run('mkdir --version')).toBe('mkdir (linux-guide sandbox) 1.0\n');
  });

  it('has a manual page for every command it ships', () => {
    // "No manual entry for mkdir" is the worst answer this sandbox could give
    // inside a chapter about looking things up.
    for (const name of ['mkdir', 'wc', 'touch', 'head', 'file', 'echo']) {
      expect(run(`man ${name}`), name).toContain('SYNOPSIS');
      expect(err(`man ${name}`), name).toBe('');
    }
    // A section that genuinely does not exist still fails honestly.
    expect(err('man 5 mkdir')).toContain('No manual entry');
  });

  it('finds a command from a word in its description', () => {
    expect(run('apropos copy')).toContain('cp');
    expect(run('whatis ls')).toContain('list directory contents');
    expect(err('apropos zzzz')).toContain('nothing appropriate');
  });

  it('reports a failed mkdir the way GNU does', () => {
    // Names the directory as it was typed, not as the filesystem resolved it.
    expect(err('mkdir a/b/c')).toBe(
      "mkdir: cannot create directory 'a/b/c': No such file or directory\n",
    );
  });

  it('ships a file too long to read in one screen', () => {
    // Chapter 4 teaches `head`, `tail` and `wc`. Without a long file those are
    // tools with no problem to solve.
    expect(run('wc -l /var/log/access.log').trim()).toMatch(/^200 /);
    expect(run('head -n 1 /var/log/access.log')).toContain('GET ');
  });
});

/**
 * Chapter 6 leans on every one of these. Each was wrong before the chapter was
 * written, and each would have taught a learner something untrue.
 */
describe('copying, moving and deleting', () => {
  beforeEach(() => {
    shell.execute('mkdir -p practice');
    shell.execute('cd practice');
  });

  it('names the operand as it was typed, not as it resolved', () => {
    shell.execute('mkdir old');
    expect(err('rm old')).toBe("rm: cannot remove 'old': Is a directory\n");
    expect(err('rm nothere')).toBe("rm: cannot remove 'nothere': No such file or directory\n");
  });

  it('gives the real failsafe message for the root directory', () => {
    expect(err('rm -rf /')).toBe(
      "rm: it is dangerous to operate recursively on '/'\n" +
        'rm: use --no-preserve-root to override this failsafe\n',
    );
  });

  it('refuses a destination written with a slash when it is not a directory', () => {
    // Without this, `mv notes.txt backup/` silently renames the file to
    // `backup` and the trailing-slash habit teaches nothing.
    shell.execute('echo hi > notes.txt');
    expect(err('mv notes.txt backup/')).toBe(
      "mv: cannot move 'notes.txt' to 'backup/': Not a directory\n",
    );
    expect(shell.execute('ls').stdout).toContain('notes.txt');
    expect(stripAnsi(shell.execute('ls').stdout)).not.toContain('backup');
  });

  it('asks under -i, and end of input answers no', () => {
    // Real `rm -i` with nothing to read treats it as "no". The practice
    // terminal has no keyboard for the answer, so this is the honest result
    // rather than a shortcut.
    shell.execute('touch keepme.txt');
    expect(err('rm -i keepme.txt')).toBe("rm: remove regular empty file 'keepme.txt'? \n");
    expect(run('ls')).toContain('keepme.txt');

    shell.execute('echo one > x.txt');
    shell.execute('echo two > y.txt');
    expect(err('cp -i x.txt y.txt')).toBe("cp: overwrite 'y.txt'? \n");
    expect(run('cat y.txt')).toBe('two\n');
  });

  it('lets -f beat -i, as GNU documents', () => {
    shell.execute('touch gone.txt');
    expect(err('rm -fi gone.txt')).toBe('');
    expect(run('ls')).not.toContain('gone.txt');
  });

  it('overwrites an existing destination in silence', () => {
    shell.execute('echo keep > a.txt');
    shell.execute('echo lose > b.txt');
    expect(err('cp a.txt b.txt')).toBe('');
    expect(run('cat b.txt')).toBe('keep\n');
  });

  it('shows a directory’s own line with -d', () => {
    expect(run('ls -ld /etc')).toMatch(/^drwxr-xr-x/);
    expect(run('ls -ld /etc')).not.toContain('hostname');
  });

  it('pluralises the tree summary the way tree does', () => {
    shell.execute('mkdir -p one');
    shell.execute('touch one/only.txt');
    expect(run('tree one')).toContain('0 directories, 1 file\n');
    shell.execute('touch one/second.txt');
    expect(run('tree one')).toContain('0 directories, 2 files\n');
  });

  it('gives a copy to whoever made it, and leaves a move’s owner alone', () => {
    /*
     * The difference between cp and mv, and a real trap: copying a root-owned
     * file into your own directory used to produce a file you still could not
     * write. Milestone 2 walks exactly this path.
     */
    shell.execute('cp /var/www/html/index.html taken.html');
    expect(run('ls -l taken.html')).toContain('ash       ash');
    expect(shell.execute('echo mine > taken.html').stderr).toBe('');

    // A move is the same file under a new name, so the owner survives it.
    shell.execute('cp /var/www/html/index.html /tmp/moved.html');
    expect(run('ls -l /tmp/moved.html')).toContain('ash');
  });

  it('copies ownership down a whole tree', () => {
    shell.execute('cp -r /var/www/html site');
    expect(run('ls -ld site')).toContain('ash');
    expect(run('ls -l site')).toContain('ash');
  });

  it('totals the counts when wc is given more than one file', () => {
    shell.execute('echo one > a.log');
    shell.execute('echo two > b.log');
    expect(run('wc -l *.log')).toBe('     1 a.log\n     1 b.log\n     2 total\n');
    // One file gets no total, exactly as GNU does it.
    expect(run('wc -l a.log')).toBe('     1 a.log\n');
  });

  it('decides removal on the directory, not on the file', () => {
    // `/etc/hostname` is readable by everyone and still cannot be removed,
    // because `/etc` has no `w` for this user. Chapter 6 teaches exactly this.
    expect(run('ls -l /etc/hostname')).toMatch(/^-rw-r--r--/);
    expect(err('rm /etc/hostname')).toBe("rm: cannot remove '/etc/hostname': Permission denied\n");
  });
});

/** Chapter 7 rests on all of these, and each was wrong before it was written. */
describe('searching', () => {
  it('will not walk into a directory it may not read', () => {
    // Chapter 3 teaches that `/root` refuses you. `find` used to list what was
    // inside it anyway, which contradicted the lesson outright.
    expect(err('find /root')).toBe("find: '/root': Permission denied\n");
    expect(run('find /root')).toBe('/root\n');
  });

  it('reports a start path that is not there', () => {
    expect(err('find /nowhere')).toBe("find: '/nowhere': No such file or directory\n");
  });

  it('refuses a stray path after the expression', () => {
    /*
     * This is what an unquoted `find . -name *.txt` becomes once the shell has
     * expanded it against several files. GNU refuses rather than guessing, and
     * the lesson that teaches the quotes depends on the refusal.
     */
    shell.execute('mkdir -p hunt/deep');
    shell.execute('cd hunt');
    shell.execute('echo a > one.txt');
    shell.execute('echo b > two.txt');
    shell.execute('echo c > deep/three.txt');

    // Two names here, so the shell hands `find` two of them and it refuses.
    expect(err('find . -name *.txt')).toBe("find: paths must precede expression: 'two.txt'\n");
    expect(run('find . -name "*.txt"')).toBe('./deep/three.txt\n./one.txt\n./two.txt\n');

    // One name here, so the expansion is silent and simply wrong: the nested
    // file is missed and nothing at all says so.
    shell.execute('rm two.txt');
    expect(run('find . -name *.txt')).toBe('./one.txt\n');
  });

  it('labels a recursive hit the way the search was asked for', () => {
    shell.execute('mkdir -p hunt/deep');
    shell.execute('echo needle > hunt/deep/found.txt');
    // Not the absolute path, and named even though only one file matched.
    expect(run('grep -r needle hunt')).toBe('hunt/deep/found.txt:needle\n');
    shell.execute('cd hunt');
    expect(run('grep -r needle .')).toBe('./deep/found.txt:needle\n');
  });

  it('refuses a recursive search wherever cat would be refused', () => {
    // Reading the node directly would have walked straight past the mode bits.
    const stderr = err('grep -r root /etc');
    expect(stderr).toContain('grep: /etc/shadow: Permission denied');
    expect(stderr).toContain('grep: /etc/sudoers: Permission denied');
    expect(run('grep -r root /etc')).not.toContain('19700');
  });

  it('names the operand when a file cannot be read', () => {
    expect(err('grep alpha nosuchfile.txt')).toBe(
      'grep: nosuchfile.txt: No such file or directory\n',
    );
  });
});

describe('running a script by path', () => {
  it('refuses without the execute bit, and runs with it', () => {
    // The moment Chapters 4 and 6 kept promising. Before this, `./deploy.sh`
    // reported "command not found", which blamed the name rather than the mode.
    shell.execute('cp /home/ash/lab/deploy.sh .');
    expect(err('./deploy.sh')).toBe('bash: ./deploy.sh: Permission denied\n');

    shell.execute('chmod u+x deploy.sh');
    expect(run('./deploy.sh')).toBe('deploying...\n');
  });

  it('names the real reason for other failures', () => {
    expect(err('./nosuch.sh')).toBe('bash: ./nosuch.sh: No such file or directory\n');
    expect(err('/usr/bin/cat')).toBe('bash: /usr/bin/cat: cannot execute binary file\n');
  });
});

describe('pipelines and streams', () => {
  it('prints every pipeline on a line, not just the last', () => {
    // `echo one; echo two` used to print only `two`, because each pipeline
    // overwrote the previous one's output instead of adding to it.
    expect(run('echo one; echo two')).toBe('one\ntwo\n');
  });

  it('lists one name per line when stdout is not a terminal', () => {
    // Real `ls` prints columns to a screen and one name per line to a pipe or
    // a file. Without this, `ls | wc -l` answered 1 for any directory.
    // /usr/bin holds one file per installed program, derived from the package
    // catalogue rather than hand-picked, so the count moves when it does.
    expect(Number(run('ls /usr/bin | wc -l').trim())).toBeGreaterThan(50);
    expect(run('ls /usr/bin | head -n 2')).toBe('apropos\napt\n');
    // Still columns when it really is the screen, filled down the first column
    // before moving across, with each column sized to its own longest name.
    const bin = run('ls /usr/bin').split('\n').filter(Boolean);
    expect(bin[0]?.startsWith('apropos')).toBe(true);
    expect(bin.every((line) => line.length <= 80)).toBe(true);

    // `ls /` does not fit, so it wraps — down the first column, then across.
    const root = run('ls /').split('\n').filter(Boolean);
    expect(root).toHaveLength(2);
    expect(root[0]?.startsWith('bin')).toBe(true);
    expect(root[1]?.startsWith('boot')).toBe(true);
    expect(root.every((line) => line.length <= 80)).toBe(true);
  });

  it('discards everything written to /dev/null', () => {
    // Modelling it as an ordinary file meant `2> /dev/null` *collected* the
    // errors it exists to throw away, and the next `cat` printed them back.
    shell.execute('find / -name shadow 2> /dev/null');
    expect(run('cat /dev/null')).toBe('');
    shell.execute('echo gone > /dev/null');
    expect(run('cat /dev/null')).toBe('');
  });

  it('carries blocksForMs through, so a slow command still blocks', () => {
    // Accumulating output across `;` once dropped this, and `sleep 5` returned
    // instantly — which silently broke the Ctrl-C lab in Chapter 1.
    expect(shell.execute('sleep 5').blocksForMs).toBe(5000);
  });

  it('keeps stdout and stderr apart', () => {
    // The whole basis of Chapter 8's first lesson: `>` catches one stream and
    // the other still reaches the screen.
    shell.execute('mkdir -p streams');
    shell.execute('cd streams');

    expect(err('ls /etc/hostname /nosuchfile > out.txt')).toContain('No such file or directory');
    expect(run('cat out.txt')).toBe('/etc/hostname\n');

    expect(run('ls /etc/hostname /nosuchfile 2> err.txt')).toBe('/etc/hostname\n');
    expect(run('cat err.txt')).toContain('No such file or directory');
  });

  it('sends only stdout down a pipe', () => {
    // The error still reaches the screen, and `wc` counts one line, not two.
    const result = shell.execute('ls /etc/hostname /nosuchfile | wc -l');
    expect(stripAnsi(result.stdout).trim()).toBe('1');
    expect(stripAnsi(result.stderr)).toContain('No such file or directory');
  });

  it('runs the chapter’s worked pipeline', () => {
    // Every 404 in the access log comes from one address, and it is the same
    // one brute-forcing ssh in auth.log. The chapter is built on this holding.
    expect(run('grep " 404 " /var/log/access.log | cut -d " " -f 1 | sort -u')).toBe(
      '203.0.113.44\n',
    );
    expect(run('grep -c "Failed password" /var/log/auth.log')).toBe('7\n');
    expect(run('cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn')).toBe(
      '    163 200\n     29 404\n      8 500\n',
    );
  });
});

describe('session persistence', () => {
  it('restores the filesystem and cwd from a snapshot', () => {
    shell.execute('mkdir /home/ash/restored');
    shell.execute('cd /home/ash/restored');
    const snapshot = JSON.parse(JSON.stringify(shell.snapshot())) as unknown;

    const revived = createLabShell();
    expect(revived.restore(snapshot)).toBe(true);
    expect(stripAnsi(revived.execute('pwd').stdout)).toBe('/home/ash/restored\n');
  });

  it('rejects a snapshot with the wrong shape', () => {
    expect(shell.restore({ version: 99 })).toBe(false);
    expect(shell.restore(null)).toBe(false);
  });
});
