/**
 * The package catalogue, and what is installed from it.
 *
 * Two facts about a program are separate on a real machine and were tangled
 * together here: whether the shell knows how to run it, and whether it is
 * installed. Before this module every command in the registry worked, while
 * `/usr/bin` held thirteen files — so `type sort` answered `/usr/bin/sort`
 * and `which sort` found nothing, on a machine whose third chapter teaches
 * the learner to compare exactly those two commands.
 *
 * Now the registry says what the emulator can run and the **filesystem** says
 * what is installed. `apt install` moves a package from one state to the
 * other by writing real files, and the shell refuses to run a command whose
 * package is absent — which is the whole subject of Chapter 11.
 *
 * The repository is local. A real `apt update` fetches an index over the
 * network and there is no network here, so the index ships with the sandbox
 * and `apt update` reads it from disk. That divergence is stated in the
 * lesson rather than hidden: everything else about the model is real.
 */

export interface PackageSpec {
  name: string;
  version: string;
  /** The one-line description `apt search` prints. */
  summary: string;
  description: string;
  /** Installed size in kilobytes, as `apt show` reports it. */
  size: number;
  depends: readonly string[];
  /** Commands this package puts in `/usr/bin`. */
  provides: readonly string[];
  /** Whether the sandbox ships with it. */
  preinstalled: boolean;
}

/**
 * Where installed state lives.
 *
 * A real file, in the real place, so a learner can `cat` it and see that
 * "installed" is not magic — it is a line in a text file plus some files on
 * disk. Chapter 11 has them read it.
 */
export const STATUS_FILE = '/var/lib/dpkg/status';

/** Where a package's own documentation goes, as on any Debian-family system. */
export function docDirectory(name: string): string {
  return `/usr/share/doc/${name}`;
}

/** Every file a package owns, derived rather than listed twice. */
export function filesOf(specification: PackageSpec): string[] {
  return [
    ...specification.provides.map((command) => `/usr/bin/${command}`),
    `${docDirectory(specification.name)}/copyright`,
  ];
}

/*
 * The catalogue.
 *
 * Small on purpose. Every entry either ships with the sandbox or can be
 * installed, and in both cases the commands it lists actually run — a package
 * that installed a program the emulator cannot execute would be a package
 * that lies about what installing achieved.
 */
const CATALOGUE: PackageSpec[] = [
  {
    name: 'coreutils',
    version: '9.4-3',
    summary: 'the basic file, shell and text utilities',
    description:
      'The programs nearly every command line uses: listing, copying, moving,\nreading, counting and sorting. Removing this package would break the\nmachine, which is why the package manager will not let you.',
    size: 7168,
    depends: [],
    provides: [
      'ls',
      'cat',
      'cp',
      'mv',
      'rm',
      'mkdir',
      'rmdir',
      'touch',
      'ln',
      'head',
      'tail',
      'wc',
      'sort',
      'uniq',
      'cut',
      'tr',
      'nl',
      'tee',
      'stat',
      'chmod',
      'chown',
      'id',
      'whoami',
      'groups',
      'date',
      'sleep',
      'true',
      'false',
      'echo',
      'env',
      'which',
    ],
    preinstalled: true,
  },
  {
    name: 'bash',
    version: '5.2.21-2',
    summary: 'the GNU Bourne Again SHell',
    description:
      'The shell itself: the program that reads what you type, expands it and\nruns it. Its builtins are part of the shell rather than separate files,\nwhich is what `type` is telling you when it says "shell builtin".',
    size: 6656,
    depends: [],
    provides: ['bash'],
    preinstalled: true,
  },
  {
    name: 'grep',
    version: '3.11-4',
    summary: 'search files for a pattern',
    description:
      'Prints the lines of a file that match a pattern. One of the three or four\nprograms that make a shell worth using.',
    size: 1024,
    depends: [],
    provides: ['grep'],
    preinstalled: true,
  },
  {
    name: 'findutils',
    version: '4.9.0-5',
    summary: 'find files, and build command lines from a list',
    description:
      'find walks a directory tree and reports what matches. xargs turns a list\nof names into arguments for another command.',
    size: 1536,
    depends: [],
    provides: ['find', 'xargs'],
    preinstalled: true,
  },
  {
    name: 'sed',
    version: '4.9-2',
    summary: 'the stream editor',
    description: 'Applies an edit to text as it flows past, without opening an editor.',
    size: 512,
    depends: [],
    provides: ['sed'],
    preinstalled: true,
  },
  {
    name: 'gawk',
    version: '5.2.1-2',
    summary: 'a pattern scanning and processing language',
    description:
      'Splits each line into fields and does something with them. Most people\nlearn only `{print $1}` and get a great deal of use out of it.',
    size: 2048,
    depends: [],
    provides: ['awk'],
    preinstalled: true,
  },
  {
    name: 'man-db',
    version: '2.12.0-3',
    summary: 'the on-line manual pager',
    description:
      'Reads and searches the manual pages installed by every other package. The\nreason a program can explain itself without being connected to anything.',
    size: 3072,
    depends: [],
    provides: ['man', 'whatis', 'apropos'],
    preinstalled: true,
  },
  {
    name: 'sudo',
    version: '1.9.15-1',
    summary: 'run one command as another user',
    description:
      'Installed setuid root, which is how an ordinary user can run something as\nroot without being root. See /etc/sudoers for who may run what.',
    size: 2560,
    depends: [],
    provides: ['sudo', 'su'],
    preinstalled: true,
  },
  {
    name: 'libcap2-bin',
    version: '2.66-5',
    summary: 'tools for inspecting file capabilities',
    description:
      'Capabilities split root’s power into pieces, so a program can be allowed\none privilege instead of all of them. getcap reports which files carry one.',
    size: 256,
    depends: [],
    provides: ['getcap', 'lsuid'],
    preinstalled: true,
  },
  {
    name: 'tree',
    version: '2.1.1-2',
    summary: 'show a directory as an indented tree',
    description:
      'Lists a directory and everything under it, drawn with lines so the shape\nof the tree is visible at a glance.',
    size: 128,
    depends: [],
    provides: ['tree'],
    preinstalled: true,
  },
  {
    name: 'hostname',
    version: '3.23',
    summary: 'report the machine’s name',
    description: 'Prints the name this machine calls itself, as stored in /etc/hostname.',
    size: 64,
    depends: [],
    provides: ['hostname', 'uname'],
    preinstalled: true,
  },
  {
    name: 'util-linux',
    version: '2.39.3-9',
    summary: 'miscellaneous system utilities',
    description:
      'A collection of small programs that do not belong anywhere else,\nincluding rev, which reverses each line.',
    size: 4096,
    depends: [],
    provides: ['rev'],
    preinstalled: true,
  },
  {
    name: 'file',
    version: '5.45-3',
    summary: 'guess what kind of thing a file is',
    description:
      'Reads the first few bytes of a file and reports what it looks like.\nNames mean nothing to Linux, so this is how you find out what you have.',
    size: 128,
    depends: [],
    provides: ['file'],
    preinstalled: true,
  },
  {
    name: 'ncurses-bin',
    version: '6.4-4',
    summary: 'terminal-handling programs',
    description:
      'Programs that know how to talk to a terminal, including clear, which asks it to wipe the screen.',
    size: 512,
    depends: [],
    provides: ['clear'],
    preinstalled: true,
  },
  {
    name: 'apt',
    version: '2.7.14',
    summary: 'the package manager',
    description:
      'Installs, removes and searches packages, and keeps a record of what it\ndid in /var/lib/dpkg/status. It is itself a package, which is worth\nnoticing: nothing here is outside the system.',
    size: 4224,
    depends: ['dpkg'],
    provides: ['apt'],
    preinstalled: true,
  },
  {
    name: 'dpkg',
    version: '1.22.6',
    summary: 'the package handling tool',
    description:
      'The layer under apt. It unpacks a package and records it; apt is what\nworks out which packages you need and in what order.',
    size: 6528,
    depends: [],
    provides: ['dpkg'],
    preinstalled: true,
  },
  {
    name: 'cowsay',
    version: '3.7.0-1',
    summary: 'a configurable talking cow',
    description:
      'Prints whatever you give it in a speech bubble, spoken by an ASCII cow.\nIt does nothing useful, which makes it the safest possible thing to\npractise installing and removing.',
    size: 96,
    depends: [],
    provides: ['cowsay'],
    preinstalled: false,
  },
  {
    name: 'neofetch',
    version: '7.1.0-4',
    summary: 'show system information',
    description:
      'Reads the files that describe this machine — /etc/os-release, /proc/cpuinfo,\n/etc/hostname — and prints a summary. Everything it shows you could have\nread yourself with cat, which is rather the point.',
    size: 352,
    depends: [],
    provides: ['neofetch'],
    preinstalled: false,
  },
];

/** Packages the machine cannot function without, so `apt remove` refuses. */
const ESSENTIAL = new Set(['coreutils', 'bash', 'sudo']);

export function isEssential(name: string): boolean {
  return ESSENTIAL.has(name);
}

export function allPackages(): readonly PackageSpec[] {
  return CATALOGUE;
}

export function getPackage(name: string): PackageSpec | undefined {
  return CATALOGUE.find((specification) => specification.name === name);
}

/**
 * The package that would provide a command.
 *
 * This is what turns "command not found" into "not found, but can be
 * installed with", which is the single most useful message a package manager
 * ever prints.
 */
export function packageProviding(command: string): PackageSpec | undefined {
  return CATALOGUE.find((specification) => specification.provides.includes(command));
}
