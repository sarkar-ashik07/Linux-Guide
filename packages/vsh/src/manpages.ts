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
       man -k KEYWORD

DESCRIPTION
       man is the system's manual pager. Each PAGE argument is normally the
       name of a program, utility or function.

       -k, --apropos
              search every page description for KEYWORD. This is the command
              to reach for when you know what you want and not what it is
              called; it is the same search apropos(1) does.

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

       -a, --all
              do not ignore entries starting with .

       -A, --almost-all
              like -a, but without . and ..

       -l     use a long listing format: permissions, links, owner, group,
              size, timestamp, name

       -h, --human-readable
              with -l, print sizes like 1.0K 234M 2.0G

       -F, --classify
              append an indicator (/ for directories, * for executables,
              @ for symlinks)

       -d, --directory
              list the directory itself, not what is inside it

       -R, --recursive
              list every subdirectory too

       -r, --reverse
              reverse whatever order is in effect

       -t     sort by time, newest first

       -S     sort by size, largest first

       -1     one entry per line

       -C     list in columns; this is already the default on a screen

SORTING
       Entries are sorted by the locale, not by their raw bytes, and the
       locale ignores punctuation. Two consequences surprise everyone once:
       .profile sorts as "profile" and lands among the ordinary names, and
       report10.txt comes before report1.txt because the dot is skipped and
       a digit sorts before a letter.

OUTPUT SHAPE
       Writing to a screen, ls fills the first column downwards and then
       moves across. Writing to a pipe or a file it prints one name per
       line, which is why piping ls into wc -l counts entries.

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

       -R, --recursive
              apply the change to a directory and everything inside it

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
       -R                     the same, spelled the other way
       -w, --word-regexp      match only whole words
       -o, --only-matching    print the matching text, not the whole line
       -l, --files-with-matches   print only the names of files that match
       -L, --files-without-match  print only the names of files that do not
       -q, --quiet            print nothing; the exit status is the answer
       -h, --no-filename      never print the file name
       -H, --with-filename    always print the file name
       -E, --extended-regexp  read PATTERN as an extended expression
       -F, --fixed-strings    read PATTERN as plain text, not a pattern
       -A NUM                 also print NUM lines after each match
       -B NUM                 also print NUM lines before each match
       -C NUM                 both: NUM lines either side

       PATTERN is a regular expression, not a glob. That distinction trips up
       nearly everyone once: * in a glob means "any characters", but in a
       regex it means "zero or more of the previous thing".

REGULAR EXPRESSIONS
       Without -E the pattern is a basic regular expression, where |, +, ?
       and ( ) are ordinary characters until you put a backslash in front of
       them. So 'a\\|b' means "a or b" and 'a|b' means the three characters
       a, |, b. With -E it is the other way around, which is why -E is worth
       reaching for the moment a pattern needs alternation.

EXAMPLES
       grep -i fail /var/log/auth.log
       grep -c "Failed password" /var/log/auth.log
       grep -w is report.txt          matches "is", never "distribution"
       grep -o -E '[0-9]+' data.txt   print the numbers, not the lines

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

       -n, --number             number all output lines
       -b, --number-nonblank    number only the lines with something on them
       -E, --show-ends          print a $ at the end of each line
       -T, --show-tabs          print a tab as ^I
       -A, --show-all           both of the above

       -E and -T are how you see whitespace you cannot otherwise see, which
       is usually what you want when a file looks right and behaves wrong.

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

/** The minimum a command has to know about itself to describe itself. */
export interface Describable {
  name: string;
  summary: string;
  synopsis: string;
}

const PAGE_WIDTH = 78;

/** `LS(1)                        User Commands                        LS(1)` */
function manHeader(name: string): string {
  const corner = `${name.toUpperCase()}(1)`;
  const middle = 'User Commands';
  const gap = Math.max(1, Math.floor((PAGE_WIDTH - corner.length * 2 - middle.length) / 2));
  const spacer = ' '.repeat(gap);
  return `${corner}${spacer}${middle}${spacer}${corner}`;
}

function sentence(summary: string): string {
  return `${summary.charAt(0).toUpperCase()}${summary.slice(1)}.`;
}

/**
 * A manual page built from what a command already knows about itself.
 *
 * Every command declares a name, a one-line summary and a synopsis, so a page
 * in the real shape can be produced for all of them. Without this, `man` says
 * "No manual entry" for most of the commands this course teaches — which is
 * the worst possible answer inside a chapter about looking things up.
 *
 * The NOTES section says the page is generated, because a learner who then
 * reads the real one should not think the manual got shorter.
 */
export function generateManPage(command: Describable): string {
  return [
    manHeader(command.name),
    '',
    'NAME',
    `       ${command.name} - ${command.summary}`,
    '',
    'SYNOPSIS',
    `       ${command.synopsis}`,
    '',
    'DESCRIPTION',
    `       ${sentence(command.summary)}`,
    '',
    'NOTES',
    '       This page is generated from the command’s own description, so it is',
    '       shorter than the manual on a real machine. Everything in it is true',
    '       of this sandbox.',
    '',
    'SEE ALSO',
    '       man(1), apropos(1), whatis(1)',
  ].join('\n');
}

/**
 * What `<command> --help` prints.
 *
 * GNU tools nearly all answer `--help` with a usage line and a sentence, and a
 * learner who tries it and gets a listing of their files instead has been
 * taught that asking does not work.
 */
/**
 * What `<command> --version` prints.
 *
 * Names the sandbox rather than inventing a GNU release number. A learner who
 * runs the same command on a real machine should see a different answer and
 * understand why, which a fabricated "GNU coreutils 9.4" would prevent.
 */
export function renderVersion(command: Describable): string {
  return `${command.name} (linux-guide sandbox) 1.0\n`;
}

export function renderHelp(command: Describable): string {
  return [
    `Usage: ${command.synopsis}`,
    sentence(command.summary),
    '',
    `Run \`man ${command.name}\` for the full page.`,
    '',
  ].join('\n');
}
