---
id: 00-010
phase: 0
title: Read documentation with man, help and apropos
status: not-started
prereqs: []
first_learned:
last_reviewed:
review_due:
confidence: 0
---

# Read documentation with man, help and apropos

> **This file is a worked EXAMPLE showing the format.** The "What it is" and "My notes"
> sections are deliberately thin — fill them in yourself after doing the lab. Writing
> them in your own words is the point. Delete this blockquote once you've done that.

## What it is

<Your two or three sentences here. Cover: what a man page is, what the numbered
sections mean, and why `man` beats searching the web for anything about your own system.>

## Commands / syntax

```bash
man ls                # the manual page for ls
man 5 passwd          # section 5 = file formats, not the passwd command
man -k permission     # search page descriptions by keyword (= apropos)
ls --help             # quick flag summary, usually shorter than the man page
type cd               # is it a binary, builtin, alias or function?
which ls              # where on $PATH does this binary live?
```

Inside `man`: `/text` searches, `n` next match, `q` quits, `space` pages down.

Manual sections worth remembering:

| Section | Contains                       |
| ------- | ------------------------------ |
| 1       | User commands                  |
| 5       | File formats and config files  |
| 8       | System administration commands |

## Why a security person cares

Half of privilege escalation is noticing that a program is being used in a way its own
documentation says is dangerous. The man page tells you what a binary is _allowed_ to do
— and on a machine with no internet access it's the only reference you have.

## The lab

**Task:** Answer all four from man pages only. No web search.

1. What does `ls -i` show, and what is that number?
2. Using `man 5 passwd`, what is the _seventh_ colon-separated field, and why is
   `/usr/sbin/nologin` a security-relevant value for it?
3. Find a command you'd never heard of using `man -k` with a keyword that interests you.
4. What is the difference between `man 1 passwd` and `man 5 passwd`?

**Snapshot first?** no — read-only lab

## Proof

```
<paste the terminal output / your four answers here>
```

## Gotchas

- `man <thing>` gives you section 1 by default. Config files live in section 5 and you
  will look for them in the wrong place at least once.
- `--help` and the man page sometimes disagree. The man page is authoritative.

## Review log

| Date | Cold re-do passed? | Notes |
| ---- | ------------------ | ----- |
|      |                    |       |
