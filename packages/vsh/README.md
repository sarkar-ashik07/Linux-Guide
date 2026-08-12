# @linuxguide/vsh

A deterministic Linux shell emulator. No DOM, no timers, no network — every command is a
pure function from `(arguments, filesystem, session)` to `(stdout, stderr, exitCode)`.

```ts
import { createMintShell, stripAnsi } from '@linuxguide/vsh';

const shell = createMintShell();
shell.execute('cd /var/log');
stripAnsi(shell.execute('grep -c "Failed password" auth.log').stdout); // "7\n"
```

## Supported commands

| Group           | Commands                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------- |
| Navigate        | `pwd` `cd` `ls` `tree` `find` `which`                                                        |
| Inspect         | `cat` `head` `tail` `wc` `file` `stat` `grep` `man`                                          |
| Create & modify | `mkdir` `rmdir` `touch` `rm` `cp` `mv` `ln` `tee`                                            |
| Permissions     | `chmod` `chown` `umask` `id` `whoami` `groups` `getcap` `sudo` `lsuid`                       |
| Text            | `sort` `uniq` `cut` `tr` `sed` `awk` `nl` `rev` `xargs`                                      |
| System          | `echo` `history` `alias` `type` `env` `export` `uname` `hostname` `date` `clear` `help` `su` |

Shell features: pipelines (`|`), redirection (`>` `>>` `2>` `&>` `<`), sequencing (`;`),
globs (`*` `?` `[]`), variable expansion (`$VAR` `${VAR}` `$?`), aliases, quoting rules, and
command history.

## Deliberate limitations

`sed` supports substitution only. `awk` supports `{print $N}` with an optional `-F`
separator. Both say so in their own error output rather than failing mysteriously — a
learner should never be left wondering whether they made a mistake or hit a wall.

There is no job control, no subshells, no process substitution, and no scripting constructs.
Those belong to later phases of the syllabus, which need a real kernel rather than a
simulation.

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

Declare `valueFlags` for any flag that consumes the next argument (`head -n 5`), and
`readsStdin` for filters that fall back to stdin when given no file operand.

Every new command needs tests covering: normal use, at least one flag, a missing operand,
and a permission failure where one is possible.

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
