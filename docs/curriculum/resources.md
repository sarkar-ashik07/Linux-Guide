# Where to learn from

> Links and pricing drift over time — if something here has moved, search the title.
> Everything listed is chosen because it fits _this_ roadmap, not because it's popular.

## The method (read this before the list)

**The order you consult sources matters more than which sources you pick.**

For every new skill:

1. **`man <command>`** — always first. Skim it, don't read every flag. You're building the
   habit of treating the machine as its own reference.
2. **The spine book for that phase** (below) — one source, read the relevant chapter.
3. **Do the lab.** Immediately. Not "later".
4. **Video / blog post only if stuck** after trying. Video first is a trap: it feels like
   learning and produces nothing.
5. **Write your `content/` note from memory**, then check it.

**Ratio: 30% reading, 70% hands on keyboard.** If you're reading more than that, you're
studying Linux rather than learning it. The difference shows up the first time something
breaks.

**One primary source per phase.** Three tutorials on `chmod` will contradict each other on
details and you'll learn less than from one. Finish a source before adding another.

---

## The spine — if you only use three things

| #   | Resource                                                                  | Cost                    | Covers                                                                                                                                           |
| --- | ------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **The Linux Command Line** — William Shotts (`linuxcommand.org/tlcl.php`) | **Free PDF**            | Phases 0–5, almost exactly. Best beginner-to-intermediate Linux book in existence. Start here on day one.                                        |
| 2   | **OverTheWire: Bandit** (`overthewire.org/wargames/bandit`)               | **Free**                | Phases 1–6 as puzzles you SSH into. 30+ levels, each one forces a real skill. The single best hands-on practice for someone on a security track. |
| 3   | **`man` pages + `tldr`** (`sudo apt install tldr`)                        | Free, already installed | Everything, forever                                                                                                                              |

Those three plus the Mint laptop will genuinely carry you through Phase 6. Everything below
is supplementary.

---

## By phase

### Phase 0–1 · Survive, files and the shell

- **The Linux Command Line**, ch. 1–10 — the spine
- **Linux Journey** (`linuxjourney.com`) — free, structured, bite-sized; good when TLCL feels heavy
- **`vimtutor`** — type it in your terminal. 30 minutes. Already installed. Do it twice.
- **explainshell.com** — paste any command, get it annotated flag-by-flag. Use constantly.
- **Learn Linux TV** (YouTube, Jay LaCroix) — Ubuntu/Debian-focused, thorough, not hyped up. Closest video match to Mint.

### Phase 2 · Text processing ← _invest most here_

- **The Missing Semester of Your CS Education** (MIT, `missing.csail.mit.edu`) — free lectures. The shell, shell tools, and data wrangling lectures are perfect for this phase.
- **regex101.com** — build regexes with live explanation. Set flavour to PCRE.
- **RegexOne** (`regexone.com`) — free interactive regex course, ~1 hour
- **OverTheWire Bandit** levels 5–20 are essentially a text-processing exam
- **The Linux Command Line**, ch. 19–20

### Phase 3 · Users, permissions, processes ← _your first real security phase_

- **The Linux Command Line**, ch. 9
- **GTFOBins** (`gtfobins.github.io`) — a catalogue of how ordinary binaries get abused for privilege escalation. Read it alongside the SUID lab. This is where "permissions" stops being abstract.
- **TryHackMe: "Linux Privilege Escalation"** room — free tier
- **How Linux Works** (Brian Ward), ch. 1–7 — explains _why_ the model works this way

### Phase 4 · Package management

- **Ubuntu Server Guide** and Debian's `apt` documentation — Mint inherits both
- **Linux Bible** (Negus) — use as a reference, not a read-through

### Phase 5 · Shell scripting

- **The Linux Command Line**, Part 4 (ch. 24–36) — a complete scripting course inside the book you're already reading
- **ShellCheck** (`sudo apt install shellcheck`) — run it on every script. It teaches you quoting bugs faster than any tutorial.
- **Google's Shell Style Guide** — free, short, opinionated, correct
- **wizardzines.com** (Julia Evans) — cheap illustrated zines on bash, debugging, and command-line tools. Unusually good at making things click.

### Phase 6 · Networking

- **How Linux Works**, ch. 9–10
- **Practical Networking** (`practicalnetworking.net`) — free, and the clearest explanation of TCP/IP fundamentals available
- **Julia Evans' networking zines** — packet capture and DNS especially
- **TryHackMe: "Network Fundamentals"** path
- **Wireshark's own sample capture files** — read real traffic before capturing your own

### Phase 7 · systemd, boot, logs

- **How Linux Works**, ch. 5–7 — the best explanation of the boot chain and systemd written for humans
- **`man systemd.unit`, `man systemd.service`, `man journalctl`** — genuinely excellent man pages, unusually so
- **Arch Wiki** (`wiki.archlinux.org`) — the best Linux documentation on the internet, and ~80% applies to Mint. Its systemd page in particular.

### Phase 8 · Storage

- **How Linux Works**, ch. 4
- **Arch Wiki** pages on LVM, dm-crypt/LUKS, and fstab
- Do this phase entirely in the VM, with snapshots

### Phase 9 · Hardening, monitoring, forensics

- **Linux Basics for Hackers** (OccupyTheWeb, No Starch) — Kali-oriented but exactly your angle
- **Practical Linux Forensics** (Bruce Nikkel, No Starch) — the response half of this phase
- **CIS Benchmarks** for Ubuntu — free registration, the actual industry hardening standard
- **Lynis** (`sudo apt install lynis`) — audits your box and explains every finding. A whole curriculum by itself.
- **TryHackMe** "Cyber Defence" / blue team paths

### Phase 10 · Depth and specialisation

- **The Linux Programming Interface** (Kerrisk) — the deep end, syscalls and internals. Reference, not a read-through.
- **HackTheBox Academy** — Linux and privesc modules
- **TCM Security Academy** — "Practical Ethical Hacking", affordable, hands-on
- **OverTheWire: Leviathan, Narnia, Natas** — after Bandit

---

## Practice grounds, ranked

| Platform                                                  | Why                                                                     | Cost             |
| --------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------- |
| **OverTheWire Bandit**                                    | Pure Linux skill, no hand-holding, forces you to read man pages         | Free             |
| **Your own Mint laptop**                                  | Real problems on a machine you care about. The best teacher there is.   | Free             |
| **TryHackMe**                                             | Guided rooms, good for structure and for the security-specific material | Free tier + paid |
| **Linux Upskill Challenge** (`linuxupskillchallenge.org`) | Free month-long server-admin course, one lesson a day                   | Free             |
| **HackTheBox**                                            | Harder, less guided — save it for after Phase 6                         | Free tier + paid |

---

## YouTube — useful, but supplementary

- **Learn Linux TV** — best fit for Mint/Ubuntu, thorough, calm
- **NetworkChuck** — high energy, great for motivation, sometimes skims depth
- **John Hammond** — CTF walkthroughs, excellent for seeing an expert think
- **The Cyber Mentor (TCM)** — practical security

Use video to get _oriented_ on a topic, never to learn it. Watching someone type is not typing.

---

## What to ignore

- **"Learn Linux in 3 Hours" compilations.** Recall doesn't work that way.
- **Distro comparison content.** You have Mint. Stay on it until Phase 9.
- **Ricing/customisation rabbit holes.** Fun, feels productive, teaches almost nothing transferable. Save it for a reward.
- **Random Stack Overflow `sudo` commands.** If you can't explain every flag, don't run it — especially with `sudo`.
- **Paid "Linux masterclass" courses on discount sites.** TLCL is free and better than nearly all of them.

---

## The source that will eventually beat all of these

Your own `JOURNAL.md`. By Phase 6 you'll be searching your own notes more often than the
web, and by Phase 9 it'll be the only reference that knows _your_ machine. Keep writing it.
