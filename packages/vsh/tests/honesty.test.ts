/**
 * The gate that keeps the emulator honest.
 *
 * The rule this file enforces is not "vsh does everything Linux does" — that
 * is not reachable, and chasing it would mean inventing process tables and
 * disk geometry. The rule is narrower and provable: **vsh never answers a
 * question it cannot answer correctly.** Every input is either handled right
 * or refused by name, and there is nothing in between.
 *
 * That distinction is what makes this testable at all. Correctness over an
 * infinite input space cannot be established by any test suite; correctness
 * over a declared list, with everything outside it failing closed, can.
 */

import { describe, expect, it } from 'vitest';
import { allCommands } from '../src/commands/index';
import { allPackages } from '../src/packages';
import { getManPage } from '../src/manpages';
import { createLabShell } from '../src/index';
import { stripAnsi } from '../src/ansi';

/** A short flag no real command uses, for probing the refusal path. */
const NONSENSE = 'ÿ';

/**
 * A sandbox with every package installed.
 *
 * `cowsay` and `neofetch` ship uninstalled so Chapter 11 has something to
 * install, and a shell that refuses to run them would make the flag tests
 * below pass for the wrong reason.
 */
function fullyInstalled() {
  const shell = createLabShell();
  const optional = allPackages().filter((one) => !one.preinstalled);
  if (optional.length > 0) {
    shell.execute(`sudo apt install ${optional.map((one) => one.name).join(' ')}`);
  }
  return shell;
}

describe('unknown flags are refused, never ignored', () => {
  const commands = allCommands().filter((command) => command.ownArgv !== true);

  it.each(commands.map((command) => command.name))('%s refuses an unknown short flag', (name) => {
    const shell = fullyInstalled();
    const result = shell.execute(`${name} -${NONSENSE}`);

    expect(result.code, `${name} accepted -${NONSENSE}`).not.toBe(0);
    expect(stripAnsi(result.stderr)).toContain(`invalid option -- '${NONSENSE}'`);
    expect(result.stdout).toBe('');
  });

  it.each(commands.map((command) => command.name))('%s refuses an unknown long flag', (name) => {
    const shell = fullyInstalled();
    const result = shell.execute(`${name} --not-a-real-flag`);

    expect(result.code, `${name} accepted --not-a-real-flag`).not.toBe(0);
    expect(stripAnsi(result.stderr)).toContain("unrecognized option '--not-a-real-flag'");
    expect(result.stdout).toBe('');
  });

  it('names the offending flag rather than complaining generically', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('ls -Z').stderr)).toBe(
      "ls: invalid option -- 'Z'\nTry 'ls --help' for more information.\n",
    );
  });

  it('still accepts every flag a command declares', () => {
    const shell = fullyInstalled();
    for (const command of allCommands()) {
      for (const flag of command.knownFlags ?? []) {
        const result = shell.execute(`${command.name} -${flag}`);
        expect(stripAnsi(result.stderr), `${command.name} -${flag}`).not.toContain(
          'invalid option',
        );
      }
    }
  });
});

describe('the synopsis matches what the command implements', () => {
  it.each(allCommands().map((command) => [command.name, command] as const))(
    '%s documents no flag it would refuse',
    (_name, command) => {
      if (command.ownArgv === true) return;
      const declared = new Set(command.knownFlags ?? []);
      // Every `[-x]` in the synopsis line.
      const documented = [...command.synopsis.matchAll(/\[?-([a-zA-Z0-9])\b/g)].map(
        (match) => match[1]!,
      );
      for (const flag of documented) {
        expect(
          declared.has(flag),
          `${command.name} documents -${flag} but does not accept it`,
        ).toBe(true);
      }
    },
  );
});

describe('the manual page matches what the command implements', () => {
  /**
   * Every `-x` documented at the head of an indented line in a man page.
   *
   * Deliberately not every `-x` anywhere in the text: the pages quote example
   * command lines and prose, and a flag inside `grep -i fail /var/log` is a
   * demonstration rather than a claim about what exists.
   */
  const documentedFlags = (page: string): string[] =>
    [...page.matchAll(/^ {7}(-[a-zA-Z0-9])(?:,| |$)/gm)].map((match) => match[1]!.slice(1));

  const handWritten = allCommands()
    .filter((command) => getManPage(command.name) !== undefined)
    .filter((command) => command.ownArgv !== true);

  it.each(handWritten.map((command) => [command.name, command] as const))(
    'man %s documents every flag the command accepts',
    (name, command) => {
      const page = getManPage(name)!;
      const documented = new Set(documentedFlags(page));

      for (const flag of command.knownFlags ?? []) {
        expect(documented.has(flag), `man ${name} never mentions -${flag}`).toBe(true);
      }
    },
  );

  it.each(handWritten.map((command) => [command.name, command] as const))(
    'man %s documents no flag the command would refuse',
    (name, command) => {
      const declared = new Set(command.knownFlags ?? []);
      for (const flag of documentedFlags(getManPage(name)!)) {
        expect(declared.has(flag), `man ${name} documents -${flag}, which is refused`).toBe(true);
      }
    },
  );

  it('is not vacuous — the pages really do list flags', () => {
    // A regex that matched nothing would make both tests above pass silently.
    expect(documentedFlags(getManPage('grep')!).length).toBeGreaterThan(10);
    expect(documentedFlags(getManPage('ls')!).length).toBeGreaterThan(8);
  });
});

describe('unsupported shell grammar is named, not misread', () => {
  const cases: [string, string][] = [
    ['echo $(whoami)', 'command substitution'],
    ['echo `whoami`', 'command substitution'],
    ['echo $((2+2))', 'arithmetic'],
    ['cat <<EOF', 'here-document'],
    ['cat <<<hello', 'here-string'],
    ['sleep 5 &', 'background jobs'],
    ['(cd /tmp && pwd)', 'subshells'],
    ['for f in a b; do echo $f; done', 'for'],
    ['if [ -f x ]; then echo y; fi', 'if'],
    ['while read l; do echo $l; done', 'while'],
    ['[ -f report.txt ]', 'test'],
    ['x=5', 'plain variable assignment'],
  ];

  it.each(cases)('%s is refused by name', (line, expected) => {
    const shell = createLabShell();
    const result = shell.execute(line);

    expect(result.code, `${line} was accepted`).not.toBe(0);
    expect(stripAnsi(result.stderr)).toContain(expected);
    // The critical half: nothing was invented in place of the real answer.
    expect(result.stdout).toBe('');
  });

  it('does not mistake quoted text for syntax', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute("echo 'a && b'").stdout)).toBe('a && b\n');
    expect(stripAnsi(shell.execute('echo "100% (approx)"').stdout)).toBe('100% (approx)\n');
    expect(shell.execute("awk -F, '{print $1}' lab/servers.csv").code).toBe(0);
  });
});

describe('the flags that used to lie', () => {
  it('ls -S sorts by size and ls -t by time', () => {
    const shell = createLabShell();
    shell.execute('mkdir -p /tmp/order && cd /tmp/order');
    shell.execute('echo aaaaaaaaaaaaaaaaaaaa > c.txt');
    shell.execute('echo bb > a.txt');
    shell.execute('echo ccccc > b.txt');

    expect(stripAnsi(shell.execute('ls').stdout)).toBe('a.txt  b.txt  c.txt\n');
    expect(stripAnsi(shell.execute('ls -S').stdout)).toBe('c.txt  b.txt  a.txt\n');
    expect(stripAnsi(shell.execute('ls -r').stdout)).toBe('c.txt  b.txt  a.txt\n');
  });

  it('ls -A shows dotfiles without . and ..', () => {
    const shell = createLabShell();
    const almost = stripAnsi(shell.execute('ls -A').stdout);
    expect(almost).toContain('.bashrc');
    expect(almost.split(/\s+/)).not.toContain('..');
    expect(stripAnsi(shell.execute('ls -a').stdout).split(/\s+/)).toContain('..');
  });

  it('ls -R descends', () => {
    const shell = createLabShell();
    const out = stripAnsi(shell.execute('ls -R /home').stdout);
    expect(out).toContain('ash');
    expect(out).toContain('report.txt');
  });

  it('ls -l totals disk blocks, not files', () => {
    const shell = createLabShell();
    const first = stripAnsi(shell.execute('ls -l /var/log').stdout).split('\n')[0];
    // access.log alone is 16K, so a four-entry directory cannot total 16.
    expect(first).toBe('total 32');
  });

  it('grep -w respects word boundaries', () => {
    const shell = createLabShell();
    const out = stripAnsi(shell.execute('grep -w is report.txt').stdout);
    expect(out).not.toContain('distribution');
    expect(out).toContain('Linux is a kernel.');
  });

  it('grep -o prints the match, not the line', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('grep -o file report.txt').stdout)).toBe('file\nfile\n');
  });

  it('grep -l prints filenames once', () => {
    const shell = createLabShell();
    // `is` would match both files — "finish" contains it — so this uses a word
    // that appears twice in one file and not at all in the other.
    expect(stripAnsi(shell.execute('grep -l Everything report.txt notes/todo.txt').stdout)).toBe(
      'report.txt\n',
    );
    expect(stripAnsi(shell.execute('grep -L Everything report.txt notes/todo.txt').stdout)).toBe(
      'notes/todo.txt\n',
    );
  });

  it('grep -A shows the line after a match', () => {
    const shell = createLabShell();
    const out = stripAnsi(shell.execute('grep -A1 kernel report.txt').stdout);
    expect(out).toBe('Linux is a kernel.\nA distribution adds everything else.\n');
  });

  it('tail -n +N counts from the start', () => {
    const shell = createLabShell();
    // servers.csv is a header plus six rows.
    expect(
      stripAnsi(shell.execute('tail -n +2 lab/servers.csv').stdout).trim().split('\n'),
    ).toHaveLength(6);
    expect(
      stripAnsi(shell.execute('tail -n 2 lab/servers.csv').stdout).trim().split('\n'),
    ).toHaveLength(2);
  });

  it('find refuses a test it does not implement', () => {
    const shell = createLabShell();
    const result = shell.execute('find . -mtime -1');
    expect(result.code).not.toBe(0);
    expect(stripAnsi(result.stderr)).toContain('unknown predicate');
    expect(result.stdout).toBe('');
  });

  it('awk refuses an expression it cannot evaluate', () => {
    const shell = createLabShell();
    const result = shell.execute("awk -F, '{print $NF}' lab/servers.csv");
    expect(result.code).not.toBe(0);
    expect(stripAnsi(result.stdout)).not.toContain('$NF');
  });
});

describe('operators and redirection', () => {
  it('&& runs the second command only on success', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('true && echo yes').stdout)).toBe('yes\n');
    expect(stripAnsi(shell.execute('false && echo yes').stdout)).toBe('');
  });

  it('|| runs the second command only on failure', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('false || echo fallback').stdout)).toBe('fallback\n');
    expect(stripAnsi(shell.execute('true || echo fallback').stdout)).toBe('');
  });

  it('chains left to right', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('cd /tmp && pwd').stdout)).toBe('/tmp\n');
    expect(stripAnsi(shell.execute('cd /nope && pwd').stdout)).toBe('');
  });

  it('2>&1 moves stderr onto stdout instead of discarding it', () => {
    const shell = createLabShell();
    const result = shell.execute('ls nosuch 2>&1');
    expect(stripAnsi(result.stdout)).toContain('No such file or directory');
    expect(result.stderr).toBe('');
  });

  it('2>&1 lets a pipe see the error', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('ls nosuch 2>&1 | wc -l').stdout).trim()).toBe('1');
  });

  it('order decides what a redirection captures', () => {
    const shell = createLabShell();
    shell.execute('cd /tmp');

    // Both streams to the file.
    shell.execute('ls nosuch > both.txt 2>&1');
    expect(stripAnsi(shell.execute('cat both.txt').stdout)).toContain('No such file');

    // stdout to the file, errors left on screen — the classic mistake, and
    // the whole reason the two orderings must not collapse into one.
    const split = shell.execute('ls nosuch 2>&1 > only.txt');
    expect(stripAnsi(split.stdout + split.stderr)).toContain('No such file');
    expect(stripAnsi(shell.execute('cat only.txt').stdout)).toBe('');
  });
});

describe('quoting', () => {
  it('keeps a backslash that escapes nothing inside double quotes', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('echo "a\\tb"').stdout)).toBe('a\\tb\n');
    expect(stripAnsi(shell.execute('echo -e "a\\tb"').stdout)).toBe('a\tb\n');
  });

  it('still escapes what bash escapes inside double quotes', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('echo "a\\$HOME"').stdout)).toBe('a$HOME\n');
  });

  it('echo prints an unknown flag rather than refusing it', () => {
    const shell = createLabShell();
    expect(stripAnsi(shell.execute('echo -Q hello').stdout)).toBe('-Q hello\n');
  });
});
