# Progress dashboard

**Started:** 2026-08-11
**Current phase:** 0 — Survive
**Streak:** 0 days

Status key: `[ ]` not started · `[~]` learning · `[x]` practiced · `[★]` solid (re-done cold, from memory)

---

## Overview

| Phase | Title                         | Skills | Done | Status      |
| ----- | ----------------------------- | ------ | ---- | ----------- |
| 0     | Survive                       | 6      | 0    | not started |
| 1     | Files and the shell           | 7      | 0    | locked      |
| 2     | Text processing               | 9      | 0    | locked      |
| 3     | Users, permissions, processes | 9      | 0    | locked      |
| 4     | Package management            | 7      | 0    | locked      |
| 5     | Shell scripting               | 9      | 0    | locked      |
| 6     | Networking                    | 11     | 0    | locked      |
| 7     | systemd, boot, logs           | 9      | 0    | locked      |
| 8     | Storage                       | 9      | 0    | locked      |
| 9     | Hardening & forensics         | 15     | 0    | locked      |
| 10    | Depth & specialisation        | 8      | 0    | locked      |

---

## Phase 0 — Survive

- [ ] Terminal and prompt anatomy
- [ ] `man` / `--help` / `apropos` — reading documentation
- [ ] Navigation: `pwd cd ls`, absolute vs relative paths
- [ ] Filesystem Hierarchy Standard
- [ ] Escaping trouble: `Ctrl-C`, `Ctrl-D`, `q`, `Ctrl-Z`/`fg`
- [ ] Mint specifics: Update Manager, Timeshift, Cinnamon

**Milestone lab:** [ ] Five system directories described from memory

---

## Phase 1 — Files and the shell

- [ ] `cp mv rm mkdir touch`
- [ ] Hard links vs symlinks
- [ ] Globbing
- [ ] Viewing files: `cat less head tail file stat`
- [ ] Shell quality of life: history, `Ctrl-R`, aliases, `.bashrc`
- [ ] `$PATH`
- [ ] Vim survival (`:wq`, modes, `dd`, `/`, `:%s`)

**Milestone lab:** [ ] Directory tree rebuilt from memory in under 2 min

---

## Phase 2 — Text processing

- [ ] stdin/stdout/stderr and file descriptors
- [ ] Redirection and `tee`
- [ ] Pipes
- [ ] `grep` in depth
- [ ] Regex
- [ ] `sort uniq cut tr`
- [ ] `find` with `-exec`
- [ ] `xargs`
- [ ] `sed` and `awk`

**Milestone lab:** [ ] Top 10 IPs from a log file, one pipeline

---

## Phase 3 — Users, permissions, processes

- [ ] `/etc/passwd`, `/etc/shadow`, `/etc/group`
- [ ] User and group management
- [ ] `chmod` symbolic and octal, `chown`, `umask`
- [ ] SUID / SGID / sticky bit
- [ ] `sudo` and `/etc/sudoers`
- [ ] Linux capabilities
- [ ] Processes and `/proc`
- [ ] Signals and exit codes
- [ ] Job control

**Milestone lab:** [ ] SUID audit — find them, explain three

---

## Phase 4 — Package management

- [ ] `apt` and `dpkg`
- [ ] Repos, `sources.list`, GPG keys
- [ ] Searching and inspecting packages
- [ ] Broken dependencies
- [ ] Flatpak / AppImage / why Mint blocks Snap
- [ ] Compiling from source
- [ ] Unattended security upgrades

**Milestone lab:** [ ] Install from source, then remove cleanly by hand

---

## Phase 5 — Shell scripting

- [ ] Shebangs and executable scripts
- [ ] Variables and quoting
- [ ] Substitution and arithmetic
- [ ] Conditionals and tests
- [ ] Loops
- [ ] Functions and arguments
- [ ] `set -euo pipefail` and `trap`
- [ ] `cron`
- [ ] `shellcheck`

**Milestone lab:** [ ] Backup script with rotation, scheduled and relied on
**Milestone lab:** [ ] Enumeration script (users, ports, SUID, sudo rules)

---

## Phase 6 — Networking

- [ ] TCP/IP fundamentals
- [ ] `ip` command family
- [ ] DNS and resolution
- [ ] `ss` and listening sockets
- [ ] Connectivity tools
- [ ] SSH keys and config
- [ ] SSH tunnelling
- [ ] `scp` / `rsync`
- [ ] `ufw`, then `iptables`/`nftables`
- [ ] `tcpdump` / Wireshark
- [ ] `nmap` (own VM only)

**Milestone lab:** [ ] Key-only SSH to VM, handshake captured and explained

---

## Phase 7 — systemd, boot, logs

- [ ] Boot chain
- [ ] GRUB and recovery mode
- [ ] `systemctl`
- [ ] Writing unit files
- [ ] systemd timers
- [ ] `journalctl`
- [ ] `/var/log` contents
- [ ] `logrotate`
- [ ] Login records: `last`, `lastb`, `who`

**Milestone lab:** [ ] Backup script as a systemd timer
**Milestone lab:** [ ] Failed SSH logins counted by source IP

---

## Phase 8 — Storage

- [ ] Block devices
- [ ] Partitioning
- [ ] Filesystems and `fsck`
- [ ] `mount` and `/etc/fstab`
- [ ] Mount options (`noexec`, `nosuid`, `nodev`)
- [ ] LVM
- [ ] Swap
- [ ] Disk usage tools
- [ ] `dd` and LUKS

**Milestone lab:** [ ] LUKS-encrypted disk mounted via fstab, survives reboot

---

## Phase 9 — Hardening, monitoring, forensics

- [ ] SSH hardening
- [ ] `fail2ban`
- [ ] `ufw` default-deny
- [ ] AppArmor
- [ ] PAM and password policy
- [ ] `sysctl` hardening
- [ ] Attack-surface reduction
- [ ] `lynis` audit
- [ ] File integrity (AIDE)
- [ ] `auditd`
- [ ] Rootkit detection
- [ ] Baselining
- [ ] Order of volatility
- [ ] Timeline building
- [ ] `strings` / `binwalk` / `exiftool`

**Milestone lab:** [ ] `lynis` score before/after hardening
**Milestone lab:** [ ] Reconstruct a compromise from logs alone

---

## Phase 10 — Depth and specialisation

- [ ] `/proc` and `/sys`
- [ ] Kernel modules
- [ ] `strace` and syscalls
- [ ] Performance tooling
- [ ] Namespaces, cgroups, Docker
- [ ] Python for tooling
- [ ] Git in depth
- [ ] Home lab network

---

## Review queue

Skills due for a cold re-do. Add a row when a skill first hits `[x]`.

| Skill | Last passed | Due | Interval |
| ----- | ----------- | --- | -------- |
|       |             |     |          |

Intervals: 1d → 3d → 7d → 21d → 60d. Failed cold re-do resets to 1d and drops status to `[~]`.
