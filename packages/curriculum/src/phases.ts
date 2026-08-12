/**
 * The eleven phases of the syllabus.
 *
 * Ordering is dependency-driven, not difficulty-driven: text processing comes
 * before scripting because scripting is mostly text processing, and permissions
 * come before packages because installing software is an exercise in ownership.
 *
 * The full rationale lives in docs/curriculum/roadmap.md.
 */

import type { Phase } from './types';

export const PHASES: readonly Phase[] = [
  {
    number: 0,
    slug: '00-survive',
    title: 'Survive',
    blurb: 'Stop being afraid of the terminal.',
    goal: 'Open a terminal, find your way out of anything, and read the manual.',
  },
  {
    number: 1,
    slug: '01-files-and-shell',
    title: 'Files and the shell',
    blurb: 'Move, copy, read and destroy things with confidence.',
    goal: 'Manipulate the filesystem fluently without reaching for a file manager.',
  },
  {
    number: 2,
    slug: '02-text-processing',
    title: 'Text processing',
    blurb: 'Pipes, grep, and the tools that make a shell a data tool.',
    goal: 'Turn a raw log file into an answer with a single pipeline.',
    securityAngle:
      'This is log analysis. Every incident investigation you will ever run is `grep`, `awk`, and `sort | uniq -c | sort -rn`.',
  },
  {
    number: 3,
    slug: '03-users-permissions-processes',
    title: 'Users, permissions, processes',
    blurb: 'The Linux security model itself.',
    goal: 'Read and change who can do what, and see what is running.',
    securityAngle:
      'Roughly half of Linux privilege escalation lives here. Misconfigured `sudo` rules, writable setuid binaries and stray capabilities are the bread and butter of local privesc.',
  },
  {
    number: 4,
    slug: '04-package-management',
    title: 'Package management',
    blurb: 'Control what software exists on the machine.',
    goal: 'Install, inspect and remove software, and know where every file went.',
    securityAngle:
      'Supply chain. Adding a third-party repository means trusting its maintainer with root on your machine.',
  },
  {
    number: 5,
    slug: '05-shell-scripting',
    title: 'Shell scripting',
    blurb: 'Stop being a user and start being an operator.',
    goal: 'Automate a real task, with error handling you would trust overnight.',
  },
  {
    number: 6,
    slug: '06-networking',
    title: 'Networking',
    blurb: 'Understand and inspect what is actually on the wire.',
    goal: 'Configure, diagnose and secure a network connection from the command line.',
    securityAngle:
      'Scan and attack only machines you own. Your own VM is a legal, private lab; nothing on the internet is.',
  },
  {
    number: 7,
    slug: '07-systemd-boot-logs',
    title: 'systemd, boot and logs',
    blurb: 'Control services and read the machine’s account of itself.',
    goal: 'Start, stop and write services, and find any event in the journal.',
    securityAngle:
      'Logs are the evidence. `auth.log` and `journalctl -u ssh` are where intrusions become visible — and clearing them is what attackers do next.',
  },
  {
    number: 8,
    slug: '08-storage',
    title: 'Storage and filesystems',
    blurb: 'Disks, partitions, mounting, and getting a broken system back.',
    goal: 'Partition, format, encrypt and mount storage without losing data.',
    securityAngle:
      'Imaging and hashing a disk is step one of forensics. Mount options like `noexec,nosuid` are step one of hardening.',
  },
  {
    number: 9,
    slug: '09-hardening-forensics',
    title: 'Hardening and forensics',
    blurb: 'Defend the box, then work out what happened to it.',
    goal: 'Reduce attack surface, detect change, and reconstruct an intrusion.',
    securityAngle: 'This is the job. Everything before it was preparation.',
  },
  {
    number: 10,
    slug: '10-depth-specialisation',
    title: 'Depth and specialisation',
    blurb: 'Stop using Linux and start understanding it.',
    goal: 'Read the system through /proc, strace and the kernel’s own interfaces.',
  },
];

export function getPhase(number: number): Phase | undefined {
  return PHASES.find((phase) => phase.number === number);
}
