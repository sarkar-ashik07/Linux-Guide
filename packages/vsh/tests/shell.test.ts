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
    expect(run('cat /home/ash/lab/readme')).toContain('# Phase 0');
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
