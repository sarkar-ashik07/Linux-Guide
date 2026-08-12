/**
 * Abridged manual pages.
 *
 * Teaching people to reach for `man` first is a core goal, so the emulator ships
 * real-shaped pages rather than a help blurb. Keys are either a command name or
 * `name.section`, e.g. `passwd.5` for the file-format page.
 */

const PAGES: Record<string, string> = {
  man: `MAN(1)                          Manual pager utils                         MAN(1)

NAME
       man - an interface to the system reference manuals

SYNOPSIS
       man [SECTION] PAGE

DESCRIPTION
       man is the system's manual pager. Each PAGE argument is normally the
       name of a program, utility or function.

       Sections you will actually use:

         1   Executable programs and shell commands
         5   File formats and conventions (e.g. /etc/passwd)
         8   System administration commands

       Inside the pager: / searches, n jumps to the next match, q quits.

EXAMPLES
       man ls          the ls command
       man 5 passwd    the format of /etc/passwd, not the passwd command`,

  ls: `LS(1)                            User Commands                            LS(1)

NAME
       ls - list directory contents

SYNOPSIS
       ls [OPTION]... [FILE]...

DESCRIPTION
       List information about the FILEs (the current directory by default).
       Entries are sorted alphabetically.

       -a, --all
              do not ignore entries starting with .

       -l     use a long listing format: permissions, links, owner, group,
              size, timestamp, name

       -h, --human-readable
              with -l, print sizes like 1.0K 234M 2.0G

       -F, --classify
              append an indicator (/ for directories, * for executables,
              @ for symlinks)

SEE ALSO
       stat(1), find(1)`,

  chmod: `CHMOD(1)                         User Commands                         CHMOD(1)

NAME
       chmod - change file mode bits

SYNOPSIS
       chmod [OPTION]... MODE[,MODE]... FILE...

DESCRIPTION
       MODE may be octal or symbolic.

       Octal: three digits, one per triad — owner, group, other.
              4 = read, 2 = write, 1 = execute; add them together.
              755 means rwxr-xr-x.

       Symbolic: [ugoa][+-=][rwxst]
              u = owner, g = group, o = others, a = all
              + adds, - removes, = sets exactly

       A fourth leading octal digit sets special bits:
              4000  setuid   run as the file's owner
              2000  setgid   run as the file's group
              1000  sticky   only the owner may delete, used on /tmp

EXAMPLES
       chmod 640 secrets.txt      owner reads and writes, group reads
       chmod u+x deploy.sh        make it executable by its owner
       chmod go-w shared/         take write away from group and others

SEE ALSO
       chown(1), umask(1), stat(1)`,

  'passwd.5': `PASSWD(5)                    File Formats Manual                    PASSWD(5)

NAME
       passwd - the password file

DESCRIPTION
       /etc/passwd contains one line per user account, with seven fields
       separated by colons:

         1. login name
         2. optional encrypted password — x means "see /etc/shadow"
         3. numerical user ID (uid)
         4. numerical group ID (gid)
         5. GECOS field: real name and other comments
         6. home directory
         7. login shell

       The seventh field matters for security. An account whose shell is
       /usr/sbin/nologin cannot log in interactively, which is why service
       accounts are configured that way.

FILES
       /etc/passwd    world-readable, mode 644
       /etc/shadow    hashes only, mode 640, owned by root

SEE ALSO
       shadow(5), passwd(1)`,

  passwd: `PASSWD(1)                        User Commands                        PASSWD(1)

NAME
       passwd - change user password

DESCRIPTION
       passwd changes passwords for user accounts.

       Because it must write to /etc/shadow — which is mode 640 and owned by
       root — passwd is installed setuid root. That is why an ordinary user can
       run it and still modify a file they cannot write directly.

       This is also why setuid binaries are worth auditing: each one is a
       program that ordinary users can make run as root.

SEE ALSO
       passwd(5), shadow(5), chmod(1)`,

  grep: `GREP(1)                          User Commands                          GREP(1)

NAME
       grep - print lines that match patterns

SYNOPSIS
       grep [OPTION]... PATTERN [FILE]...

DESCRIPTION
       -i, --ignore-case      match without regard to case
       -v, --invert-match     select the lines that do NOT match
       -n, --line-number      prefix each output line with its line number
       -c, --count            print only the number of matching lines
       -r, --recursive        search every file under each directory

       PATTERN is a regular expression, not a glob. That distinction trips up
       nearly everyone once: * in a glob means "any characters", but in a
       regex it means "zero or more of the previous thing".

EXAMPLES
       grep -i fail /var/log/auth.log
       grep -c "Failed password" /var/log/auth.log

SEE ALSO
       sed(1), awk(1), find(1)`,

  find: `FIND(1)                          User Commands                          FIND(1)

NAME
       find - search for files in a directory hierarchy

SYNOPSIS
       find [PATH...] [EXPRESSION]

DESCRIPTION
       -name PATTERN   base of file name matches shell pattern
       -type f|d|l     regular file, directory, or symbolic link
       -perm MODE      permission bits; a leading - means "at least these bits"

EXAMPLES
       find . -name "*.sh"
       find / -perm -4000 -type f 2>/dev/null
              List every setuid binary on the system. Redirecting stderr to
              /dev/null hides the permission errors from directories you
              cannot read.

SEE ALSO
       grep(1), stat(1), chmod(1)`,

  sudo: `SUDO(8)                   System Manager's Manual                   SUDO(8)

NAME
       sudo - execute a command as another user

DESCRIPTION
       sudo allows a permitted user to execute a command as the superuser, as
       configured by /etc/sudoers.

       Elevation lasts for exactly one command. Rules in /etc/sudoers can be
       narrower than "all commands" — and a narrow-looking rule is often
       broader than it appears, because many programs can spawn a shell.

       Run 'sudo -l' on a real machine to list what you are permitted to run.

SEE ALSO
       sudoers(5), su(1)`,

  cat: `CAT(1)                           User Commands                           CAT(1)

NAME
       cat - concatenate files and print on the standard output

SYNOPSIS
       cat [OPTION]... [FILE]...

DESCRIPTION
       With no FILE, or when FILE is -, read standard input.

       -n, --number     number all output lines

       cat is for short files. For anything longer, use less, which pages the
       output instead of flooding the terminal.

SEE ALSO
       less(1), head(1), tail(1)`,
};

export function getManPage(key: string): string | undefined {
  return PAGES[key] ?? PAGES[key.split('.')[0] ?? key];
}

export function listManPages(): string[] {
  return Object.keys(PAGES).sort();
}
