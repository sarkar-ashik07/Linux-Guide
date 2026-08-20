# The programme

Every course and chapter, in the order a learner takes them. This is the blueprint the
content is authored from — see [authoring-chapters.md](../authoring-chapters.md) for how to
write one.

The course teaches **Linux**, not a distribution. Everything here is part of Linux or the
shell, so it works the same on Ubuntu, Debian, Fedora or Arch. Where distributions genuinely
differ — mostly package management — the lesson says so and shows more than one way.

## Status

| Course                | Chapters | State                                                     |
| --------------------- | -------- | --------------------------------------------------------- |
| 1. Linux Basics       | 12       | **Chapters 1–9 + 3 milestones authored.** 10–12 outlined. |
| 2. Linux Power User   | 8        | Outlined.                                                 |
| 3. Linux for Security | 8        | Outlined.                                                 |
| 4. Linux Internals    | —        | Sketch only. Revisit after Course 2 ships.                |

Courses unlock in order: each needs the one before it finished. Within a course, a chapter
needs the previous chapter's test passed — and, where the previous chapter ends a run, its
**milestone exam** too.

**This page is the Linux track.** A course requires the previous course _in its own track_,
so a second subject can start from zero without waiting on this one. Two other tracks exist.
[SQL from Zero](sql-from-zero.md) teaches SQL against real SQLite. [Python from Zero](python/README.md)
is planned but not built, and it carries its **own lesson model** rather than the six steps
used here. Neither depends on anything on this page. The numbering below is position within
this track, not across the programme.

---

## Course 1 — Linux Basics

_Never opened a terminal → can use Linux from the command line every day._

Chapter order is dependency-driven. Chapter 5 sits in the middle deliberately: late enough
that `man` pages make sense, early enough that the learner stops needing this app to answer
questions — and, critically, before Chapter 6 hands them `rm`.

| #    | Chapter               | By the end they can                           | Lessons                                                                                                                                   |
| ---- | --------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1 ✅ | Getting started       | Open a terminal and get out of trouble        | What Linux is · Opening the terminal · Reading the prompt · First commands (`pwd` `ls` `cat` `echo`) · When you get stuck                 |
| 2 ✅ | Finding your way      | Move anywhere and know where they are         | The filesystem is a tree · Looking around with `ls` · Moving with `cd` · Absolute and relative paths · Shortcuts `~ . .. -`               |
| 3 ✅ | Where things live     | Say what each folder is for, and who they are | The tour of `/` · Your home directory · Where settings live · Who else is on this machine · Where the system writes · Where programs live |
| ★    | **Milestone 1**       | Use Chapters 1–3 together, days later         | 15 items, each needing two chapters, then an investigation on an unfamiliar machine                                                       |
| 4 ✅ | Making things         | Make files, and read what a listing says      | Making a directory · Making a file · Naming things · Putting text in a file · Files too long to read · Reading a long listing             |
| 5 ✅ | Getting help yourself | Answer their own questions offline            | The quick answer (`--help`) · The manual · Reading a synopsis · Finding a command · When the manual does not help                         |
| 6 ✅ | Copying and deleting  | Copy, move and delete without losing any      | Copying a file · Moving and renaming · Deleting for good · Many files at once · Not losing your work                                      |
| ★    | **Milestone 2**       | Use Chapters 4–6 together, days later         | 17 items, each needing two chapters, then a recovery on an unfamiliar machine                                                             |
| 7 ✅ | Searching             | Find any file, or any line inside one         | Finding a file · Searching by pattern · Narrowing a search · Finding a line inside a file · Searching everything, and finding nothing     |
| 8 ✅ | Pipes and redirection | Answer questions no single command answers    | Where output actually goes · The pipe · Picking out a column · Counting what you find · Building a pipeline · When a pipeline goes wrong  |
| 9 ✅ | Users and permissions | Change who may do what, and diagnose refusals | Changing permissions · Changing owners · Becoming root, briefly · The default on a new file · Diagnosing a refusal                        |
| ★    | **Milestone 3**       | Use Chapters 7–9 together, days later         | 17 items, each needing two chapters, then an investigation from a directory they cannot write to                                          |
| 10   | Installing software   | Add and remove programs                       | How package managers work · Finding a package · Installing and removing · Where the files went · Keeping a machine current                |
| 11   | What's running        | See and control programs                      | What a process is · `ps` and `top` · Stopping a process · Disk and memory                                                                 |
| 12   | Making it yours       | Set up a shell they like                      | `nano` · `vim` survival · History and `Ctrl-R` · Aliases and `.bashrc`                                                                    |

**Teaching notes**

- **Help comes before destruction.** Chapter 5 teaches `man` and `--help`; Chapter 6
  introduces `rm`. A learner must be able to look up a command's flags before meeting the
  one command that cannot be undone.
- **Something gets made in the first hour.** `mkdir` and `touch` land in Chapter 4, so the
  learner produces something of their own long before Chapter 6 teaches them to delete it.
  Nothing before Chapter 6 can lose data.
- **`cat` is Chapter 1, not Chapter 4.** Chapters 2 and 3 read files constantly — `/proc`,
  `.bashrc`, `/etc/os-release`, the auth log. Teaching it later left three chapters of
  drills asking for a command nobody had introduced. Chapter 4 now teaches the tools for
  files too long for `cat`, which is a better chapter than the one it replaced.
- **Milestone 1 gates Chapter 4.** Three chapter tests in a row prove only that each chapter
  was fresh when it was taken. The milestone is the first time the learner has to hold all
  three at once, and it is where the course stops being a sequence of quizzes.
- **Milestone 2 gates Chapter 7, and matters more than the first one.** Chapter 6 is the
  first chapter where forgetting costs the learner something. Its habits — look before you
  delete, the trailing slash, copy before you change — survive a test taken ten minutes
  later and evaporate by the following week. A delayed exam is the only thing in the
  programme that tests decay rather than recall, and this is where decay has a price. Its
  terminal stage opens in `/var/www/html`, holding a file the learner did not make and
  cannot remove, so the exam starts on the Chapter 6 question and is answered with the
  Chapter 4 skill of reading a listing.
- **Chapter 7 follows Chapter 6, and the quoting lesson is why.** "The shell expands a
  pattern before the command runs" was a curiosity in Chapter 6, where you _wanted_ that.
  In `find . -name *.txt` it silently produces a wrong answer, because the pattern has to
  travel into directories the shell never looked in. Taught in the other order, the quotes
  would be superstition. The emulator was corrected to refuse a stray path so the
  demonstration is real.
- **Chapter 8 opens on a mystery rather than a tool.** Chapter 4 taught `>` and could not
  explain why an error survives it; Chapter 7 showed `find /root` printing a result and a
  refusal together. Both are the same unexplained fact — two streams — so lesson 1 names it
  and re-anchors `>` in a paragraph instead of re-teaching it.
- **`cut` comes before `sort | uniq -c`, which reverses the obvious order.** Counting is
  only interesting once there is a column of repeated values, and producing that column is
  what `cut` does. Taught the other way round, the counting idiom has nothing worth
  counting and becomes an abstraction.
- **Chapter 8's payoff is discovered, not announced.** Lesson 5 builds one pipeline a stage
  at a time until the learner finds that every 404 in the web log came from one address —
  the same one brute-forcing ssh in the auth log they read in Chapter 3. Two files, one
  answer, and nothing on the machine was written to produce it.
- **Chapter 7 ends on the empty result, not on a command.** Same shape as Chapter 5 ending
  on error messages and Chapter 6 on habits. "I searched and found nothing" is where a
  beginner stops looking for a file that is still there, and three of the four causes are
  mistakes in the search rather than facts about the machine.
- **Making comes before reading, inside Chapter 4.** After three read-only chapters the
  learner has touched nothing, so lesson 1 is `mkdir` and the reading tools arrive later as
  tools for files they own. A chapter that made them read three more lessons first would
  have repeated the problem it exists to solve.
- **`>` is taught in Chapter 4, not Chapter 8.** A chapter that can only make _empty_ files
  has no payoff — nothing to read back, nothing to count. It is introduced as a new
  category rather than a command, because it is the first thing that breaks the
  name-options-targets shape from Chapter 1. Chapter 8 then generalises it into pipelines.
- **`less` is named in Chapter 4 but not demonstrated.** A full-screen viewer needs a screen
  to take over, and the practice terminal is a scrolling record. `wc`, `head` and `tail` are
  the working answer in the sandbox; `less` is homework for a real machine, where Chapter 1
  already taught `q` to leave it.
- **Chapter 5 ends on error messages, not on a lookup tool.** "I looked it up and I am
  still stuck" is where beginners actually give up. The four messages they have met one at a
  time across Chapters 1 to 4 are pulled together into a diagnosis: which noun the message
  names tells you which half of the problem to look at.
- **Every exercise in Chapter 5 points at a command the course has not taught.** Asking
  somebody to look up something they already know proves nothing. The content gate that
  forbids untaught commands makes an exception for `<name> --help`, because asking about a
  command is not the same as requiring it.
- **Users and groups are read in Chapter 3, not Chapter 9.** `/etc/passwd` is on screen in
  lesson 3 with its group number labelled, and the log listing in lesson 5 shows a file
  grouped to `adm` — so both were nouns the learner had met twice and never been told.
  Lesson 4 explains them using only `cat`, `whoami` and `groups`: a user is a line in a
  file, a group is a line in another, and most accounts belong to programs rather than
  people. It also turns lesson 3's `/etc/shadow` refusal from a fact into a reason.
  Chapter 9 still owns `chmod`, `chown`, `useradd` and `sudo` — **reading who you are is
  Chapter 3, changing who may do what is Chapter 9.**
- **That lesson exists to make Chapter 4 lighter.** Reading a long listing was the densest
  ten minutes in the course, because it had to define a group _and_ teach nine characters
  _and_ teach first-match-wins. The definition moved back one chapter and the lesson lost
  nothing.
- **`ls -l` is read in Chapter 4, not Chapter 9.** It was on screen from Chapter 1 and five
  separate lessons promised it "later" — by Chapter 4 the learner owns files, has been
  refused twice, and has every piece needed. Reading permissions also makes "Permission
  denied" diagnosable instead of merely nameable. Chapter 9 keeps `chmod`, `chown`, groups
  and `sudo`: **reading is Chapter 4, changing is Chapter 9.**
- **Nothing in Chapters 1 to 6 defers an explanation it could give.** Every forward
  reference left in them points at a genuine capability the learner does not need yet —
  searching, editing, pipes — never at an idea they could already understand.
- **Chapter 6 opens with `cp` and closes with habits.** The order is the argument: the
  learner is handed the only recovery they will ever get before either command that can
  destroy something, and the chapter ends on the five seconds before a mistake because
  there is nothing useful to say about the five seconds after one.
- **Wildcards moved to after `rm`, inside Chapter 6.** The roadmap once listed them earlier
  in the chapter and again in Chapter 7. A pattern is a multiplier, and it is worth meeting
  once the learner knows what it would be multiplying. Chapter 7 keeps `find` and `grep`.
- **Who may delete is answered in Chapter 6, not Chapter 9.** Deleting is a write to the
  _directory_, so a readable file can refuse to be removed. Chapter 4 already taught the
  reading needed to see that in a listing, so deferring it would have broken the rule above.
  `ls -d` was added to the emulator for this.
- Chapter 8 is the one to over-invest in. Every later course depends on pipelines, and it is
  where "using Linux" turns into "operating Linux".
- Chapter 10 is the only place distributions genuinely diverge. Show `apt` and `dnf` side by
  side and name the pattern rather than the tool.
- **Installing software comes before what's running, which is not the original order.** The
  swap was made because a package manager can be modelled honestly with no kernel — the
  index is a real file, installing writes real files, and `dpkg -L` reports where they went
  — while processes need the engine to model time. Nothing pedagogical requires processes
  first, and the reorder unblocked a chapter instead of waiting on one.

### What a learner can do, chapter by chapter

Cumulative. Each row is everything they can do by the end of that chapter, and the commands
they have been _taught_ — not merely seen. Use this before authoring: if a lesson needs
something not yet in this table, either the lesson is in the wrong chapter or the thing has
to be taught first. A build gate enforces the same rule for commands.

| After   | They can                                                                                                | Commands they now have                                                                |
| ------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **1**   | Open a terminal, run a command, read the prompt, get out of trouble                                     | `date` `clear` `whoami` `hostname` `pwd` `ls` `ls -l` `cat` `echo` `sleep` `history`  |
| **2**   | Reach any directory on the machine and always know where they are                                       | `cd` `ls -a` `ls -F` `ls <path>` · `..` `~` `-` `.` · `Tab`                           |
| **3**   | Say what every top-level directory is for, read the machine's own files, and say who is on it           | `which` `type` `groups` · `/etc/passwd` `/etc/group`                                  |
| **★ 1** | Hold all three at once, hours later, on a machine they have not seen                                    | —                                                                                     |
| **4**   | Make files and directories, write into them, handle a file too long to read, and read a listing in full | `mkdir` `mkdir -p` `rmdir` `tree` `touch` `file` · `>` `>>` · `wc` `head` `tail` `nl` |
| **5**   | Answer their own questions about any command, taught or not                                             | `--help` `--version` `man` `whatis` `apropos` `help`                                  |
| **6**   | Copy, move and delete anything, on many files at once, with the habits that stop them losing work       | `cp` `cp -r` `mv` `rm` `rm -r` · `-i` `-f` · `*` `?` `[abc]` · `ls -ld`               |
| **★ 2** | Hold Chapters 4 to 6 at once, days later, on a machine where the first file is not theirs               | —                                                                                     |
| **7**   | Find any file by name or pattern, and any line inside one, without knowing where to look                | `find` `-name` `-type` `-perm` · `grep` `-c` `-n` `-i` `-v` `-r`                      |
| **8**   | Join commands into a pipeline that answers a question nothing on the machine was written to answer      | `\|` `2>` `&>` `<` · `cut` `sort` `uniq -c` `tee` · `/dev/null`                       |
| **9**   | Change who may do what, run one command as the administrator, and diagnose any refusal                  | `chmod` `chown` `sudo` `su` `umask` `stat` `lsuid` · `./script`                       |
| **★ 3** | Hold Chapters 7 to 9 at once, days later, starting somewhere they cannot write                          | —                                                                                     |

### What they still cannot do after Chapter 9

Stated plainly so no lesson quietly assumes one of them, and so the gaps a learner will
actually feel are known rather than discovered:

| Missing                   | Arrives in | Does the learner feel it?            |
| ------------------------- | ---------- | ------------------------------------ |
| Change one line in a file | 12         | **Yes** — Chapters 4, 6 and 9 say so |
| See what is running       | 10         | No                                   |
| Install anything          | 11         | No                                   |

Only one gap is felt, and it is now acute. A learner who can create, copy, search, pipe and
`chmod` still cannot **change a line inside a file** — only append with `>>` or overwrite
with `>`. Three chapters say so out loud. The other two are not named, because a learner
cannot miss a capability they do not know exists.

**Chapters 1 to 9 stand on their own as a complete beginner's course.** Move around, read
anything, make and destroy files safely, look things up, search, join commands into
pipelines, and control who may do what — with three milestone exams gating it. Chapters 10
to 12 are three independent topics that nothing earlier depends on, and make a sound second
release.

---

## Course 2 — Linux Power User

_Comfortable user → operator._

| #   | Chapter                | By the end they can                                    |
| --- | ---------------------- | ------------------------------------------------------ |
| 1   | Text processing        | Reshape any text with `sed`, `awk` and regex           |
| 2   | The shell itself       | Use variables, quoting and expansion deliberately      |
| 3   | Shell scripting        | Write a script with error handling worth trusting      |
| 4   | Automation             | Schedule work with `cron` and timers                   |
| 5   | Services and `systemd` | Start, stop and write a service                        |
| 6   | Logs and `journalctl`  | Find any event the machine recorded                    |
| 7   | Networking             | Diagnose a connection from the command line            |
| 8   | Storage and disks      | Partition, mount and inspect storage without data loss |

---

## Course 3 — Linux for Security

_Operator → can defend and investigate a machine._

| #   | Chapter                      | By the end they can                               |
| --- | ---------------------------- | ------------------------------------------------- |
| 1   | The security model in depth  | Read SUID, capabilities and `sudoers` correctly   |
| 2   | Hardening                    | Reduce a machine's attack surface deliberately    |
| 3   | SSH and remote access        | Configure key-based access and lock down the rest |
| 4   | Firewalls                    | Write and read a working ruleset                  |
| 5   | Log analysis                 | Turn a raw log into an answer                     |
| 6   | Finding what does not belong | Detect change and spot the file that is wrong     |
| 7   | Incident response            | Reconstruct what happened, in order               |
| 8   | Building a lab               | Practise safely on machines they own              |

**Scope note.** Only ever teach attacking machines the learner owns. Every lesson that
touches offensive technique states this plainly and uses the local lab as its target.

---

## Course 4 — Linux Internals _(sketch)_

`/proc` and `/sys` · `strace` · namespaces and cgroups · containers from first principles ·
compiling from source. Needs a real kernel for most of it, so it is blocked on infrastructure
the emulator cannot provide. Revisit once Course 2 ships.

---

## What the emulator supports

`packages/vsh` covers Courses 1 and 2 up to about Chapter 6. Networking, `systemd` and real
storage need a genuine kernel — that is a separate infrastructure decision, deliberately not
half-built now. Check `listCommands()` before writing a lesson around a command; if it is
missing, either add it to `vsh` properly or teach the idea without a lab.
