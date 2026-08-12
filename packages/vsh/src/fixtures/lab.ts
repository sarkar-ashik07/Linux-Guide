/**
 * The default sandbox: a plausible Linux installation.
 *
 * Deliberately not modelled on any one distribution. The course teaches Linux,
 * not a distro, so the layout here is the Filesystem Hierarchy Standard that
 * every distribution shares — nothing a learner sees is true only on Ubuntu, or
 * only on Fedora.
 *
 * Content is chosen so lessons have something true to find — a log with a real
 * brute-force pattern, a setuid binary worth auditing, a sudoers rule that is
 * broader than it looks, and a CSV with enough rows to make a pipeline useful.
 */

import { createDirectory, createFile, createSymlink } from '../fs/node';
import type { DirectoryNode } from '../types';

const USER = 'ash';

const owned = { owner: USER, group: USER };
const script = { ...owned, mode: '755' };

export function createLabFilesystem(): DirectoryNode {
  return createDirectory({
    bin: createSymlink('/usr/bin'),
    boot: createDirectory({
      'vmlinuz-6.8.0-45-generic': createFile('ELF kernel image', { mode: '600' }),
      'initrd.img-6.8.0-45-generic': createFile('ELF initramfs', { mode: '600' }),
      grub: createDirectory({
        'grub.cfg': createFile('set timeout=10\nset default=0\n', { mode: '444' }),
      }),
    }),
    dev: createDirectory({
      null: createFile('', { mode: '666' }),
      random: createFile('', { mode: '666' }),
      sda: createFile('', { mode: '660', group: 'disk' }),
      sda1: createFile('', { mode: '660', group: 'disk' }),
    }),
    etc: createDirectory({
      passwd: createFile(
        [
          'root:x:0:0:root:/root:/bin/bash',
          'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
          'bin:x:2:2:bin:/bin:/usr/sbin/nologin',
          'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
          'sshd:x:110:65534::/run/sshd:/usr/sbin/nologin',
          'ash:x:1000:1000:Ash,,,:/home/ash:/bin/bash',
          'backup-svc:x:1001:1001::/home/backup-svc:/bin/bash',
          '',
        ].join('\n'),
      ),
      // Mode 640 owned by root: readable only with sudo, which is the lesson.
      shadow: createFile(
        'root:!:19700:0:99999:7:::\nash:$6$rounds=656000$SALT$HASH:19800:0:99999:7:::\n',
        { mode: '640', group: 'shadow' },
      ),
      group: createFile(
        'root:x:0:\nadm:x:4:ash,syslog\nsudo:x:27:ash\ndisk:x:6:\nash:x:1000:\ndocker:x:998:backup-svc\n',
      ),
      hostname: createFile('linux-box\n'),
      hosts: createFile('127.0.0.1\tlocalhost\n127.0.1.1\tlinux-box\n192.168.1.40\tvm-target\n'),
      'os-release': createFile('NAME="Linux Lab"\nVERSION="1.0"\nID=linuxlab\nID_LIKE=debian\n'),
      fstab: createFile(
        [
          '# <file system> <mount point> <type> <options>          <dump> <pass>',
          'UUID=8f2a-31c4  /             ext4   errors=remount-ro  0      1',
          'UUID=b71e-0a99  /home         ext4   defaults           0      2',
          '/swapfile       none          swap   sw                 0      0',
          'tmpfs           /tmp          tmpfs  nosuid,nodev       0      0',
          '',
        ].join('\n'),
      ),
      // Note the NOPASSWD tar rule — narrow-looking, but tar can spawn a shell.
      sudoers: createFile(
        [
          'root       ALL=(ALL:ALL) ALL',
          '%sudo      ALL=(ALL:ALL) ALL',
          'backup-svc ALL=(root) NOPASSWD: /usr/bin/tar',
          '',
        ].join('\n'),
        { mode: '440' },
      ),
      ssh: createDirectory({
        sshd_config: createFile(
          'Port 22\nPermitRootLogin yes\nPasswordAuthentication yes\nPubkeyAuthentication yes\nX11Forwarding no\n',
        ),
      }),
      apt: createDirectory({
        'sources.list': createFile('deb http://deb.example.org/linux stable main contrib\n'),
        'sources.list.d': createDirectory({}),
      }),
    }),
    home: createDirectory({
      ash: createDirectory(
        {
          '.bashrc': createFile(
            [
              '# ~/.bashrc: executed by bash for non-login shells.',
              'alias ll="ls -alF"',
              'alias la="ls -A"',
              'export EDITOR=vim',
              'export PATH="$HOME/bin:$PATH"',
              '',
            ].join('\n'),
            owned,
          ),
          '.bash_history': createFile(
            'ls -la\ncd /var/log\ngrep -i fail auth.log\nsudo apt update\nchmod 755 deploy.sh\n',
            { ...owned, mode: '600' },
          ),
          '.profile': createFile('# ~/.profile\n', owned),
          notes: createDirectory(
            {
              'phase0.md': createFile(
                '# Phase 0\n\nThe man page is the first place to look, not the last.\nSection 1 is commands, section 5 is file formats.\n',
                owned,
              ),
              'todo.txt': createFile(
                'read TLCL chapter 4\nfinish bandit level 6\nset up a timeshift snapshot\ncheck ufw status\nharden sshd_config\n',
                owned,
              ),
            },
            owned,
          ),
          lab: createDirectory(
            {
              'deploy.sh': createFile(
                '#!/bin/bash\nset -euo pipefail\necho "deploying..."\n',
                // Deliberately not executable: the chmod lesson fixes this.
                { ...owned, mode: '644' },
              ),
              'backup.sh': createFile(
                '#!/bin/bash\nset -euo pipefail\nrsync -a "$HOME" /mnt/backup\n',
                script,
              ),
              'servers.csv': createFile(
                [
                  'name,ip,role,status',
                  'web01,192.168.1.10,web,up',
                  'db01,192.168.1.11,db,up',
                  'web02,192.168.1.12,web,down',
                  'cache01,192.168.1.13,cache,up',
                  'db02,192.168.1.14,db,down',
                  'web03,192.168.1.15,web,up',
                  '',
                ].join('\n'),
                owned,
              ),
              readme: createSymlink('/home/ash/notes/phase0.md', owned),
            },
            owned,
          ),
          'report.txt': createFile(
            'Linux is a kernel.\nGNU is most of the userland.\nThe shell is how you talk to both.\nEverything is a file.\nEverything is a file.\n',
            owned,
          ),
        },
        { ...owned, mode: '750' },
      ),
    }),
    lib: createSymlink('/usr/lib'),
    media: createDirectory({}),
    mnt: createDirectory({}),
    opt: createDirectory({}),
    proc: createDirectory({
      version: createFile('Linux version 6.8.0-45-generic (gcc 13.2.0) #1 SMP\n', {
        mode: '444',
      }),
      cpuinfo: createFile('model name\t: AMD Ryzen 5 5500U with Radeon Graphics\n', {
        mode: '444',
      }),
    }),
    root: createDirectory({ '.bashrc': createFile('# root bashrc\n') }, { mode: '700' }),
    run: createDirectory({}),
    sbin: createSymlink('/usr/sbin'),
    srv: createDirectory({}),
    sys: createDirectory({}),
    // 1777: world-writable with the sticky bit, so users cannot delete each
    // other's files. The canonical example of why the sticky bit exists.
    tmp: createDirectory(
      { 'sess_9f2c.tmp': createFile('temporary junk\n', { mode: '666' }) },
      {
        mode: '1777',
      },
    ),
    usr: createDirectory({
      bin: createDirectory({
        bash: createFile('ELF', { mode: '755' }),
        cat: createFile('ELF', { mode: '755' }),
        chmod: createFile('ELF', { mode: '755' }),
        find: createFile('ELF', { mode: '755' }),
        grep: createFile('ELF', { mode: '755' }),
        ls: createFile('ELF', { mode: '755' }),
        // The three setuid binaries a real Ubuntu box ships.
        passwd: createFile('ELF', { mode: '4755' }),
        sudo: createFile('ELF', { mode: '4755' }),
        mount: createFile('ELF', { mode: '4755' }),
        ping: createFile('ELF', { mode: '755' }),
        python3: createFile('ELF', { mode: '755' }),
        tar: createFile('ELF', { mode: '755' }),
        vim: createFile('ELF', { mode: '755' }),
      }),
      lib: createDirectory({}),
      sbin: createDirectory({ useradd: createFile('ELF', { mode: '755' }) }),
      share: createDirectory({ doc: createDirectory({}) }),
    }),
    var: createDirectory({
      log: createDirectory({
        // A real brute-force pattern: many failures from two hosts, one
        // successful key-based login from the LAN.
        'auth.log': createFile(
          [
            'Aug  9 21:14:02 linux-box sshd[2210]: Failed password for invalid user admin from 203.0.113.44 port 51122 ssh2',
            'Aug  9 21:14:05 linux-box sshd[2211]: Failed password for root from 203.0.113.44 port 51130 ssh2',
            'Aug  9 21:14:09 linux-box sshd[2213]: Failed password for root from 203.0.113.44 port 51144 ssh2',
            'Aug  9 21:14:14 linux-box sshd[2215]: Failed password for invalid user oracle from 203.0.113.44 port 51160 ssh2',
            'Aug  9 22:02:31 linux-box sshd[2402]: Accepted publickey for ash from 192.168.1.22 port 44120 ssh2',
            'Aug  9 22:02:31 linux-box sudo:  ash : TTY=pts/0 ; PWD=/home/ash ; USER=root ; COMMAND=/usr/bin/apt update',
            'Aug 10 03:11:50 linux-box sshd[3120]: Failed password for invalid user test from 198.51.100.7 port 39002 ssh2',
            'Aug 10 03:11:54 linux-box sshd[3121]: Failed password for invalid user oracle from 198.51.100.7 port 39010 ssh2',
            'Aug 10 03:11:59 linux-box sshd[3122]: Failed password for root from 198.51.100.7 port 39018 ssh2',
            '',
          ].join('\n'),
          { mode: '640', owner: 'syslog', group: 'adm' },
        ),
        syslog: createFile(
          'Aug 10 06:25:01 linux-box CRON[4410]: (root) CMD (cd / && run-parts /etc/cron.hourly)\nAug 10 06:39:12 linux-box systemd[1]: Started Daily apt upgrade and clean activities.\n',
          { mode: '640', owner: 'syslog', group: 'adm' },
        ),
        'dpkg.log': createFile(
          '2026-08-09 20:02:11 install shellcheck:amd64 <none> 0.9.0-1\n2026-08-10 06:39:20 upgrade openssh-server:amd64 1:9.6p1-3 1:9.6p1-3ubuntu13\n',
        ),
      }),
      www: createDirectory({
        html: createDirectory({ 'index.html': createFile('<h1>it works</h1>\n') }),
      }),
      cache: createDirectory({}),
      spool: createDirectory({}),
      tmp: createDirectory({}),
    }),
  });
}
