# @linuxguide/vsh

A deterministic Linux shell emulator. No DOM, no timers, no network — every command is a
pure function from `(arguments, filesystem, session)` to `(stdout, stderr, exitCode)`.

```ts
import { createLabShell, stripAnsi } from '@linuxguide/vsh';

const shell = createLabShell();
shell.execute('cd /var/log');
stripAnsi(shell.execute('grep -c "Failed password" auth.log').stdout); // "7\n"
```

## Supported commands

| Group           | Commands                                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Navigate        | `pwd` `cd` `ls` `tree` `find` `which`                                                                                         |
| Inspect         | `cat` `head` `tail` `wc` `file` `stat` `grep` `man`                                                                           |
| Create & modify | `mkdir` `rmdir` `touch` `rm` `cp` `mv` `ln` `tee`                                                                             |
| Permissions     | `chmod` `chown` `umask` `id` `whoami` `groups` `getcap` `sudo` `lsuid`                                                        |
| Text            | `sort` `uniq` `cut` `tr` `sed` `awk` `nl` `rev` `xargs`                                                                       |
| System          | `echo` `history` `alias` `unalias` `type` `env` `export` `uname` `hostname` `date` `sleep` `clear` `help` `su` `true` `false` |
| Software        | `apt` `dpkg` `cowsay` `neofetch`                                                                                              |

Shell features: pipelines (`|`), redirection (`>` `>>` `2>` `2>>` `&>` `2>&1` `<`),
sequencing (`;` `&&` `||`), globs (`*` `?` `[]`), variable expansion (`$VAR` `${VAR}` `$?`),
aliases, quoting rules, and command history.

## Failing closed

**Every flag a command accepts is declared, and anything else is refused.** A `CommandSpec`
lists its `knownFlags`; the shell rejects the rest with the real GNU message before the
command ever runs. The default is the empty list, so a new command accepts no flags until
somebody says otherwise.

This is the single most important property in the package, and it is worth being explicit
about why. The alternative — the original behaviour — was to accept any flag and pass it to
a command that never read it. `ls -S` returned unsorted output and exit 0. `grep -w is`
matched "distribution". `find . -mtime -1` returned the whole tree. Each was a confident
wrong answer that a learner had no way to detect, which is strictly worse for teaching than
refusing outright.

Shell grammar works the same way. `&&`, `||` and `2>&1` are implemented; command
substitution, here-documents, subshells, loops, conditionals, job control and plain
`NAME=value` assignment are **named and refused**, never misparsed as arguments.

Failing closed is also what makes the guarantee testable. Correctness over an infinite input
space cannot be established by any suite; correctness over a declared list, with everything
outside it refused, can. `tests/honesty.test.ts` is that proof, and it walks the registry
rather than a hand-written list, so a new command is covered the day it is added.

## Deliberate limitations

Each of these is a refusal or a documented divergence, never a wrong answer:

- `sed` supports substitution only; `awk` supports `{print $N}` and `NF` with an optional
  `-F`. Both refuse anything else in their own error output.
- Patterns are POSIX regular expressions, translated to the JavaScript engine by
  `parser/regex.ts`. `grep` and `sed` read **basic** syntax by default and **extended**
  under `-E`, as the real tools do, so `grep 'a\|b'` alternates and `grep 'a|b'` does not.
  POSIX classes such as `[[:digit:]]` are expanded. Backreferences and `\<` `\>` work.
- Timestamps in fixtures are fixed, so listings are deterministic and transcripts can be
  replayed in CI.
- `ls` assumes an eighty-column terminal, because nothing here can ask how wide the real
  one is. Everything else about the layout is GNU's: column-major fill, per-column widths,
  and locale collation that ignores punctuation.
- `-i` on `rm`, `cp` and `mv` asks its question and reads end-of-input, which real GNU tools
  treat as "no". The question goes to stderr.
- Nothing blocks in real time. `sleep` reports `blocksForMs` and the terminal honours it,
  which keeps every command a pure function while still making `Ctrl-C` practisable.
- **The package repository is local.** A real `apt update` fetches an index over the
  network and there is none here, so the catalogue ships with the sandbox and `apt update`
  reads it from disk, naming the source actually written in `/etc/apt/sources.list`.
  Everything else about installing is real: files are written to `/usr/bin`, the record in
  `/var/lib/dpkg/status` is a text file, and removing takes both back.
- A binary in `/usr/bin` is a four-byte stub, so `ls -l` reports a size no real program has.
  Lessons therefore inspect installs with `which`, `dpkg -L` and the record file rather than
  with `ls -l`.
- There are no processes, disks or network. Those need a kernel, and an invented `ps` would
  print numbers that mean nothing.

## Adding a command

Write a `CommandSpec` and register it. Nothing else in the engine changes.

```ts
const nproc: CommandSpec = {
  name: 'nproc',
  summary: 'print the number of processing units',
  synopsis: 'nproc',
  run: () => ok('8\n'),
};
```

Declare `knownFlags` for every flag the command implements — **anything omitted is
refused**, which is the point. Declare `valueFlags` for any flag that consumes the next
argument (`head -n 5`), and `readsStdin` for filters that fall back to stdin when given no
file operand. Set `ownArgv` only when the command carries another command's flags (`sudo`,
`xargs`, `find`, `chmod`), and then validate them yourself.

Every new command needs tests covering: normal use, at least one flag, a missing operand,
and a permission failure where one is possible. The honesty gate adds the refusal cases for
you, and will fail the build if the synopsis documents a flag `knownFlags` does not list.

## Fidelity

The emulator's value depends on it never teaching something a learner has to unlearn. Where
it models a surprising behaviour, a test pins it — see `tests/permissions.test.ts` for
permission triads stopping at the first match, and `tests/shell.test.ts` for `sudo`
elevation lasting exactly one command.

If real Linux does something, `vsh` does it too, or a comment explains why not.

## Scripts

```bash
pnpm test
```

```bash
pnpm test:coverage
```

```bash
pnpm typecheck
```
