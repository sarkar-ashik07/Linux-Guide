# Linux Roadmap — beginner to security-capable

**Machine:** Linux Mint (Ubuntu-based). **Destination:** cybersecurity.
**Realistic timeline:** 7–9 months at ~1 hour/day. Phases are ordered by dependency, not difficulty.

The security weighting shows up in three ways: permissions, networking and logging go deeper than a general course would; hardening moves earlier; and from Phase 6 onward there's a second machine (a VM) so there's something to attack and defend.

---

## Before anything: set up the safety net

Mint ships **Timeshift**. Configure it on day one and snapshot before every phase marked ⚠️.

```bash
sudo timeshift --create --comments "clean install baseline"
```

Also install a VM host now — you'll need it from Phase 6, and destructive labs belong there, not on the daily driver.

```bash
sudo apt install virtualbox
```

---

## Phase 0 — Survive · week 1

**Goal:** stop being afraid of the terminal.

- [ ] Terminal emulator, prompt anatomy (`user@host:~$`), what `~` and `$` mean
- [ ] `man`, `--help`, `apropos`, `type`, `which` — **reading `man` is the actual skill**
- [ ] `pwd`, `cd`, `ls -la`, absolute vs relative paths, `.` and `..`
- [ ] The Filesystem Hierarchy Standard: `/etc /var /home /usr /bin /tmp /opt /proc /dev`
- [ ] Getting out of trouble: `Ctrl-C`, `Ctrl-D`, `q` to exit a pager, `Ctrl-Z` + `fg`
- [ ] Mint specifics: Update Manager, Software Manager, Cinnamon, Timeshift

**Milestone lab:** Without searching online, navigate to five system directories and write one sentence each on what lives there and who owns it.

> **Security angle:** knowing the standard layout by heart is what lets you spot the file that doesn't belong.

---

## Phase 1 — Files and the shell · weeks 2–3

**Goal:** manipulate the filesystem fluently.

- [ ] `cp mv rm mkdir rmdir touch` — and `rm -rf` respect
- [ ] `ln` — hard links vs symlinks, and why the difference matters
- [ ] Globbing (`* ? [] {}`) and how it differs from regex
- [ ] `cat less head tail` (`tail -f`), `file`, `stat`, `wc`
- [ ] Tab completion, `history`, `!!`, `Ctrl-R`, `alias`, `.bashrc`
- [ ] `$PATH` — what it is, how to change it, why that's a security-relevant setting
- [ ] Pick an editor and commit to it. **Choose Vim** — you will meet machines with nothing else.

**Milestone lab:** ⚠️ Build a directory tree from a spec using only the terminal, then reproduce it a second time from memory in under two minutes.

---

## Phase 2 — Text processing · weeks 4–5

**Goal:** the Unix superpower. Everything downstream depends on this.

- [ ] `stdin` / `stdout` / `stderr`, file descriptors 0/1/2
- [ ] Redirection: `>`, `>>`, `2>`, `2>&1`, `&>`, `/dev/null`, `tee`
- [ ] Pipes and composing tools
- [ ] `grep` seriously: `-i -v -r -n -E -o -A -B -C`
- [ ] Regex: anchors, classes, quantifiers, groups, greedy vs lazy
- [ ] `sort uniq cut tr paste column`
- [ ] `find` with `-name -type -perm -mtime -size -exec`
- [ ] `xargs`
- [ ] `sed` for substitution; `awk` for field extraction and counting

**Milestone lab:** From a raw web-server log, produce the top 10 source IPs by request count — one pipeline, one line.

> **Security angle:** this _is_ log analysis. Every incident investigation you will ever do is `grep`, `awk`, `sort | uniq -c | sort -rn`. Over-invest here.

---

## Phase 3 — Users, permissions, processes · weeks 6–8 · **goes deep**

**Goal:** understand the Linux security model itself.

- [ ] Users, groups, `/etc/passwd`, `/etc/shadow`, `/etc/group` — read all three, field by field
- [ ] `useradd usermod userdel passwd groups id su`
- [ ] `chmod` symbolic **and** octal, `chown`, `chgrp`, `umask`
- [ ] Special bits: **SUID, SGID, sticky** — what they do and why they're an attack path
- [ ] `sudo`, `/etc/sudoers`, `visudo`, `sudo -l`
- [ ] Linux capabilities (`getcap`, `setcap`) — the modern, finer-grained alternative to SUID
- [ ] Processes: `ps aux`, `pstree`, `top`/`htop`, PID/PPID, `/proc/<pid>/`
- [ ] Signals, `kill`, `killall`, `pkill`, exit codes (`$?`)
- [ ] Job control: `&`, `jobs`, `fg`, `bg`, `nohup`

**Milestone lab:** Find every SUID binary on the system (`find / -perm -4000 -type f 2>/dev/null`), pick three, and explain from the man page why each legitimately needs it.

> **Security angle:** this phase is roughly half of Linux privilege escalation. Misconfigured `sudo` rules, writable SUID binaries and stray capabilities are the bread and butter of local privesc. Learn it as an attacker and a defender simultaneously.

---

## Phase 4 — Package management · week 9

**Goal:** control what software exists on the machine.

- [ ] `apt` vs `apt-get` vs `dpkg`; `update` vs `upgrade`
- [ ] `/etc/apt/sources.list`, `sources.list.d/`, PPAs, repo GPG keys and why they exist
- [ ] `apt search / show / list --installed`, `dpkg -l`, `dpkg -L`, `dpkg -S`
- [ ] Dependency resolution and how it breaks
- [ ] Flatpak and AppImage (Mint blocks Snap by default — find out where and why)
- [ ] Compile something from source once: `./configure && make && sudo make install`
- [ ] Unattended security upgrades

**Milestone lab:** Install a tool from source, find every file it placed on the system, then remove it cleanly by hand.

> **Security angle:** supply chain. Adding a third-party repo means trusting its maintainer with root on your box. Understand what a GPG repo key actually guarantees.

---

## Phase 5 — Shell scripting · weeks 10–13 · **inflection point**

**Goal:** automate. This is where you stop being a user and start being an operator.

- [ ] Shebangs, making scripts executable, where to put them in `$PATH`
- [ ] Variables, and **quoting rules** — the single biggest source of shell bugs
- [ ] Command substitution `$(...)`, arithmetic `$((...))`
- [ ] `if`, `test`/`[ ]`/`[[ ]]`, `case`, `for`, `while`, `until`
- [ ] Functions, `$1 $@ $#`, `getopts`, exit codes
- [ ] `set -euo pipefail`, `trap`, here-docs
- [ ] Arrays, string manipulation
- [ ] `cron` and `crontab` (systemd timers come in Phase 7)
- [ ] `shellcheck` — install it, run it on everything

**Milestone lab:** Write a backup script with rotation, logging and error handling. Schedule it. Actually rely on it.
**Second lab:** Write an enumeration script that reports users, listening ports, SUID binaries and sudo rules — your own baby LinPEAS.

---

## Phase 6 — Networking · weeks 14–17 · **goes deep**

**Goal:** understand and inspect what's on the wire. Spin up the VM here — you now need two machines.

- [ ] TCP/IP and OSI to the extent it's useful; ports, protocols, the three-way handshake
- [ ] `ip addr`, `ip route`, `ip link` (not `ifconfig` — it's deprecated)
- [ ] DNS: `/etc/hosts`, `/etc/resolv.conf`, `dig`, `nslookup`, `host`
- [ ] `ss -tulpn` — listening sockets, and mapping them to processes
- [ ] `ping`, `traceroute`, `mtr`, `curl`, `wget`
- [ ] **SSH properly:** keypairs, `~/.ssh/config`, `authorized_keys`, agent forwarding risk, local/remote/dynamic tunnels
- [ ] `scp`, `rsync`
- [ ] Firewalls: `ufw` (Mint's default, inactive out of the box), then `iptables`/`nftables` underneath
- [ ] `tcpdump` and Wireshark — capture, filter, read
- [ ] `nmap` — against your own VM only

**Milestone lab:** Key-only SSH from laptop to VM with password auth disabled, then capture the handshake in `tcpdump` and explain what you see.

> **Security angle:** ⚠️ scan and attack only machines you own. Your VM is a legal, private lab. Nothing on the internet is.

---

## Phase 7 — systemd, boot, and logs · weeks 18–20

**Goal:** control services and read the machine's own account of itself.

- [ ] Boot chain: UEFI → GRUB → kernel → initramfs → systemd → target
- [ ] GRUB config, and recovery mode (practise this _before_ you need it)
- [ ] `systemctl` — start, stop, enable, mask, status, `list-units`, `list-unit-files`
- [ ] Writing a unit file; targets vs runlevels
- [ ] systemd timers (and why they beat cron)
- [ ] **`journalctl`**: `-u`, `-f`, `--since`, `-p err`, `-b`, persistent storage
- [ ] `/var/log/`: `auth.log`, `syslog`, `kern.log`, `dpkg.log`
- [ ] `logrotate`
- [ ] `last`, `lastb`, `who`, `w`, `wtmp`/`btmp`

**Milestone lab:** Convert the Phase 5 backup script into a systemd service + timer. Then find every failed SSH login on the box and produce a count by source IP.

> **Security angle:** logs are the evidence. `auth.log` and `journalctl -u ssh` are where intrusions become visible — and clearing them is what attackers do next.

---

## Phase 8 — Storage and filesystems · weeks 21–23 · **VM only** ⚠️

**Goal:** understand disks well enough to recover a broken system — and to image one.

- [ ] Block devices, `lsblk`, `blkid`, `fdisk -l`
- [ ] Partitioning: MBR vs GPT, `fdisk`, `parted`
- [ ] Filesystems: ext4, xfs, btrfs; `mkfs`, `fsck`
- [ ] `mount`/`umount`, `/etc/fstab`, UUIDs, mount options (`noexec`, `nosuid`, `nodev`)
- [ ] LVM: PV → VG → LV, resizing
- [ ] Swap, swappiness
- [ ] `df`, `du`, `lsof`, `fuser`, `ncdu`
- [ ] `dd` — including bit-for-bit disk imaging
- [ ] LUKS full-disk encryption

**Milestone lab:** In the VM: add a disk, partition it, encrypt with LUKS, format, mount via `/etc/fstab`, reboot successfully.

> **Security angle:** `dd` imaging and hashing is step one of forensics. Mount options like `noexec,nosuid` on `/tmp` are step one of hardening.

---

## Phase 9 — Hardening, monitoring, forensics · weeks 24–28 · **the security phase**

**Goal:** defend the box, and know what to do after it's been hit.

**Harden**

- [ ] SSH hardening: no root login, keys only, non-default port, `AllowUsers`
- [ ] `fail2ban`
- [ ] `ufw` default-deny policy
- [ ] AppArmor (Mint's MAC layer — profiles, `aa-status`, complain vs enforce)
- [ ] Password policy, PAM basics, `faillock`
- [ ] Kernel hardening via `sysctl`
- [ ] Disable unused services; minimise attack surface
- [ ] Run a CIS-benchmark-style audit with `lynis`

**Detect**

- [ ] File integrity: `AIDE` or `tripwire`
- [ ] `auditd` — rules, `ausearch`, `aureport`
- [ ] rootkit checks: `rkhunter`, `chkrootkit`
- [ ] Baselining: know normal so abnormal is visible

**Respond**

- [ ] Live triage order of volatility: memory → network state → processes → disk
- [ ] Timeline building from timestamps and logs
- [ ] Hashing and evidence integrity (`sha256sum`)
- [ ] `strings`, `binwalk`, `exiftool` for artefact inspection

**Milestone lab:** Harden the VM, run `lynis` before and after, record the score delta. Then have a friend (or a deliberately vulnerable config) compromise it, and reconstruct what happened from logs alone.

---

## Phase 10 — Depth and specialisation · ongoing

**Goal:** stop being a Linux user and start being someone who understands the system.

- [ ] `/proc` and `/sys` as interfaces, not folders
- [ ] Kernel modules: `lsmod`, `modprobe`, `dmesg`
- [ ] `strace`, `ltrace`, `lsof` for live debugging — how syscalls actually work
- [ ] `sysctl` tuning, performance basics (`vmstat`, `iostat`, `perf`)
- [ ] Namespaces and cgroups → then Docker, understood properly rather than as magic
- [ ] Python for tooling (replaces Bash past ~200 lines)
- [ ] Git beyond commit/push
- [ ] Set up a home lab network: Kali VM + vulnerable targets

**Security path from here:** TryHackMe or HackTheBox Linux paths for applied practice → CompTIA Security+ or eJPT for breadth → **OSCP**, which leans heavily on Phases 3, 5, 6 and 7 of this roadmap. Bug bounty and CTFs alongside, at whatever pace suits.

---

## Anti-patterns to avoid

- **Tutorial hopping.** Finish a phase before starting the next.
- **Distro hopping.** Stay on Mint until Phase 9. The distro isn't the skill.
- **Copy-pasting `sudo` commands you don't understand.** Read the man page first, every time.
- **Learning tools instead of concepts.** `nmap` flags are trivia; TCP is knowledge.
- **Skipping Phase 2 because it looks boring.** It's the highest-leverage phase in the document.
- **Not breaking anything.** If you've never had to fix your own machine, you haven't learned yet.

## Time budget reality check

| Commitment          | Time to Phase 9 |
| ------------------- | --------------- |
| 30 min/day          | ~14 months      |
| 1 hr/day            | ~7 months       |
| 2 hr/day + weekends | ~4 months       |

Consistency beats intensity. Every time.
