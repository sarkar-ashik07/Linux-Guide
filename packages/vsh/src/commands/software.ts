/**
 * The package manager: apt, dpkg, and the two programs Chapter 11 installs.
 *
 * Installed state is not a variable in here — it is `/var/lib/dpkg/status` and
 * the files in `/usr/bin`, both of which the learner can read with commands
 * they already have. That is deliberate. "Installed" should look like what it
 * is, a line in a text file plus some files on disk, rather than something the
 * package manager knows privately.
 *
 * Only the subcommands a beginner meets are implemented, and every other one
 * is refused by name.
 */

import { UsageError } from '../errors';
import { createDirectory, createFile } from '../fs/node';
import { basename, dirname } from '../fs/path';
import {
  allPackages,
  docDirectory,
  filesOf,
  getPackage,
  isEssential,
  STATUS_FILE,
  type PackageSpec,
} from '../packages';
import type { CommandContext, CommandResult, CommandSpec } from '../types';
import { access, fail, lines, ok, padEnd } from './helpers';

/** What a binary in `/usr/bin` looks like on disk. */
const ELF_MAGIC = '\x7fELF';

// ---------------------------------------------------------------------------
// Installed state, read from and written to the filesystem
// ---------------------------------------------------------------------------

/** Reads `/var/lib/dpkg/status` into the set of installed package names. */
export function installedNames(ctx: Pick<CommandContext, 'fs'>): Set<string> {
  const names = new Set<string>();
  let body: string;
  try {
    body = ctx.fs.readFile(STATUS_FILE);
  } catch {
    return names;
  }
  for (const stanza of body.split('\n\n')) {
    const name = /^Package: (\S+)$/m.exec(stanza)?.[1];
    const status = /^Status: (.+)$/m.exec(stanza)?.[1];
    if (name && status?.endsWith('installed')) names.add(name);
  }
  return names;
}

/** The stanza dpkg writes for one package. */
function stanza(specification: PackageSpec): string {
  return [
    `Package: ${specification.name}`,
    `Status: install ok installed`,
    `Version: ${specification.version}`,
    `Installed-Size: ${specification.size}`,
    `Description: ${specification.summary}`,
    '',
  ].join('\n');
}

/** The whole status file, rebuilt from a set of names. */
export function renderStatus(names: ReadonlySet<string>): string {
  return allPackages()
    .filter((specification) => names.has(specification.name))
    .map(stanza)
    .join('\n');
}

function writeStatus(ctx: CommandContext, names: ReadonlySet<string>): void {
  ctx.fs.writeFile(STATUS_FILE, renderStatus(names), {
    user: ctx.session.user,
    elevated: true,
    command: 'dpkg',
  });
}

/** Creates every file a package owns, and the directories holding them. */
function layDownFiles(ctx: CommandContext, specification: PackageSpec): void {
  const elevated = { user: ctx.session.user, elevated: true, command: 'dpkg' };
  for (const path of filesOf(specification)) {
    const parent = dirname(path);
    if (!ctx.fs.exists(parent)) {
      ctx.fs.makeDirectory(parent, { ...elevated, recursive: true });
    }
    const isBinary = parent === '/usr/bin';
    ctx.fs.attach(
      path,
      createFile(isBinary ? ELF_MAGIC : `${specification.name} ${specification.version}\n`, {
        owner: 'root',
        group: 'root',
        mode: isBinary ? '755' : '644',
      }),
      elevated,
    );
  }
}

function removeFiles(ctx: CommandContext, specification: PackageSpec): void {
  const elevated = { user: ctx.session.user, elevated: true, command: 'dpkg' };
  for (const path of filesOf(specification)) {
    if (ctx.fs.exists(path)) ctx.fs.remove(path, elevated);
  }
  const documentation = docDirectory(specification.name);
  if (ctx.fs.exists(documentation)) {
    ctx.fs.remove(documentation, { ...elevated, recursive: true });
  }
}

/**
 * Builds the filesystem's package state for a fresh sandbox.
 *
 * Called by the fixture so `/usr/bin`, `/var/lib/dpkg/status` and the command
 * registry all agree from the first prompt.
 */
export function seedInstalled(root: ReturnType<typeof createDirectory>): void {
  const installed = allPackages().filter((specification) => specification.preinstalled);

  const usrBin = ((root.children.usr as ReturnType<typeof createDirectory>).children.bin ??
    createDirectory({})) as ReturnType<typeof createDirectory>;
  const doc = (
    (root.children.usr as ReturnType<typeof createDirectory>).children.share as ReturnType<
      typeof createDirectory
    >
  ).children.doc as ReturnType<typeof createDirectory>;

  for (const specification of installed) {
    for (const command of specification.provides) {
      // Never overwrite a fixture entry: the setuid binaries carry modes the
      // permissions chapters depend on.
      usrBin.children[command] ??= createFile(ELF_MAGIC, { mode: '755' });
    }
    doc.children[specification.name] = createDirectory({
      copyright: createFile(`${specification.name} ${specification.version}\n`),
    });
  }

  const lib = (root.children.var as ReturnType<typeof createDirectory>).children.lib as
    ReturnType<typeof createDirectory> | undefined;
  const target = lib ?? createDirectory({});
  target.children.dpkg = createDirectory({
    status: createFile(renderStatus(new Set(installed.map((one) => one.name)))),
  });
  (root.children.var as ReturnType<typeof createDirectory>).children.lib = target;
}

// ---------------------------------------------------------------------------
// apt
// ---------------------------------------------------------------------------

/** Refuses anything that would change the machine without root. */
function requireRoot(ctx: CommandContext): CommandResult | null {
  if (ctx.session.elevated || ctx.session.user.uid === 0) return null;
  return fail(
    `E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\n` +
      `E: Unable to acquire the dpkg frontend lock, are you root?`,
    100,
  );
}

function aptUpdate(ctx: CommandContext): CommandResult {
  const denied = requireRoot(ctx);
  if (denied) return denied;

  /*
   * A real `apt update` fetches this index over the network. There is no
   * network here, so it is read from the sandbox's own disk — and the source
   * it names is the one actually written in /etc/apt/sources.list, not an
   * invented one.
   */
  const sources = ctx.fs
    .readFile('/etc/apt/sources.list', access(ctx, 'apt'))
    .split('\n')
    .filter((line) => line.startsWith('deb '));

  const out = sources.flatMap((line, index) => {
    const url = line.split(/\s+/)[1] ?? '';
    const suite = line.split(/\s+/)[2] ?? '';
    return [`Hit:${index + 1} ${url} ${suite} InRelease`, `Reading package lists... Done`];
  });
  // Real apt says this rather than "0 packages can be upgraded".
  const stale = countUpgradable();
  out.push(stale === 0 ? 'All packages are up to date.' : `${stale} packages can be upgraded.`);
  return lines(out);
}

/** Nothing in this catalogue is out of date, and saying so is the honest answer. */
function countUpgradable(): number {
  return 0;
}

function aptInstall(ctx: CommandContext, names: string[]): CommandResult {
  if (names.length === 0) return fail('apt install: at least one package name is required', 100);
  const denied = requireRoot(ctx);
  if (denied) return denied;

  const installed = installedNames(ctx);
  const wanted: PackageSpec[] = [];
  for (const name of names) {
    const specification = getPackage(name);
    if (!specification) {
      return fail(`E: Unable to locate package ${name}`, 100);
    }
    if (installed.has(name)) continue;
    wanted.push(specification);
  }

  const out: string[] = ['Reading package lists... Done', 'Building dependency tree... Done'];
  if (wanted.length === 0) {
    for (const name of names) {
      out.push(`${name} is already the newest version (${getPackage(name)!.version}).`);
    }
    out.push('0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.');
    return lines(out);
  }

  const size = wanted.reduce((total, one) => total + one.size, 0);
  out.push(
    'The following NEW packages will be installed:',
    `  ${wanted.map((one) => one.name).join(' ')}`,
    `0 upgraded, ${wanted.length} newly installed, 0 to remove and 0 not upgraded.`,
    `After this operation, ${formatSize(size)} of additional disk space will be used.`,
  );

  for (const specification of wanted) {
    layDownFiles(ctx, specification);
    installed.add(specification.name);
    out.push(
      `Selecting previously unselected package ${specification.name}.`,
      `Unpacking ${specification.name} (${specification.version}) ...`,
      `Setting up ${specification.name} (${specification.version}) ...`,
    );
  }
  writeStatus(ctx, installed);
  return lines(out);
}

function aptRemove(ctx: CommandContext, names: string[], purge: boolean): CommandResult {
  if (names.length === 0) return fail('apt remove: at least one package name is required', 100);
  const denied = requireRoot(ctx);
  if (denied) return denied;

  const installed = installedNames(ctx);
  const wanted: PackageSpec[] = [];
  for (const name of names) {
    const specification = getPackage(name);
    if (!specification) return fail(`E: Unable to locate package ${name}`, 100);
    // Real apt will do this if you insist. It is refused here because a
    // sandbox with no `ls` teaches nothing and cannot be recovered.
    if (isEssential(name)) {
      return fail(`E: Removing ${name} would break this machine, so it is not allowed here.`, 100);
    }
    if (installed.has(name)) wanted.push(specification);
  }

  const out: string[] = ['Reading package lists... Done', 'Building dependency tree... Done'];
  if (wanted.length === 0) {
    for (const name of names) out.push(`Package '${name}' is not installed, so not removed`);
    out.push('0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.');
    return lines(out);
  }

  const size = wanted.reduce((total, one) => total + one.size, 0);
  out.push(
    'The following packages will be REMOVED:',
    `  ${wanted.map((one) => one.name).join(' ')}`,
    `0 upgraded, 0 newly installed, ${wanted.length} to remove and 0 not upgraded.`,
    `After this operation, ${formatSize(size)} of disk space will be freed.`,
  );

  for (const specification of wanted) {
    removeFiles(ctx, specification);
    installed.delete(specification.name);
    out.push(
      `Removing ${specification.name} (${specification.version}) ...`,
      ...(purge ? [`Purging configuration files for ${specification.name} ...`] : []),
    );
  }
  writeStatus(ctx, installed);
  return lines(out);
}

function formatSize(kilobytes: number): string {
  return kilobytes >= 1024 ? `${(kilobytes / 1024).toFixed(1)} MB` : `${kilobytes} kB`;
}

function aptList(ctx: CommandContext, onlyInstalled: boolean): CommandResult {
  const installed = installedNames(ctx);
  const rows = allPackages()
    .filter((one) => !onlyInstalled || installed.has(one.name))
    .map(
      (one) =>
        `${one.name}/stable ${one.version} amd64${installed.has(one.name) ? ' [installed]' : ''}`,
    );
  return lines(['Listing... Done', ...rows]);
}

function aptSearch(term: string | undefined): CommandResult {
  if (term === undefined) return fail('apt search: a search term is required', 100);
  const needle = term.toLowerCase();
  const hits = allPackages().filter(
    (one) =>
      one.name.includes(needle) ||
      one.summary.toLowerCase().includes(needle) ||
      one.description.toLowerCase().includes(needle),
  );
  if (hits.length === 0) return ok('Sorting... Done\nFull Text Search... Done\n');

  const out = ['Sorting... Done', 'Full Text Search... Done', ''];
  for (const one of hits) {
    out.push(`${one.name}/stable ${one.version} amd64`, `  ${one.summary}`, '');
  }
  return lines(out);
}

function aptShow(ctx: CommandContext, name: string | undefined): CommandResult {
  if (name === undefined) return fail('apt show: a package name is required', 100);
  const specification = getPackage(name);
  if (!specification) return fail(`E: Unable to locate package ${name}`, 100);

  const installed = installedNames(ctx).has(name);
  return lines([
    `Package: ${specification.name}`,
    `Version: ${specification.version}`,
    `Priority: optional`,
    `Installed-Size: ${formatSize(specification.size)}`,
    `Depends: ${specification.depends.length > 0 ? specification.depends.join(', ') : '(none)'}`,
    `Download-Size: ${formatSize(Math.round(specification.size / 3))}`,
    `APT-Manual-Installed: ${installed ? 'yes' : 'no'}`,
    `Description: ${specification.summary}`,
    ...specification.description.split('\n').map((line) => ` ${line}`),
  ]);
}

const SUBCOMMANDS = new Set([
  'update',
  'install',
  'remove',
  'purge',
  'list',
  'search',
  'show',
  'upgrade',
]);

const apt: CommandSpec = {
  name: 'apt',
  summary: 'install, remove and inspect packages',
  synopsis: 'apt update | install PKG | remove PKG | list [--installed] | search TERM | show PKG',
  // The flags belong to the subcommand, so apt reads its own argv.
  ownArgv: true,
  run: (ctx) => {
    const [subcommand, ...rest] = ctx.argv;
    if (subcommand === undefined) {
      return fail(
        `apt 2.7.14 (amd64)\nUsage: apt COMMAND\n\n` +
          `Try one of: update, install, remove, list, search, show.`,
        1,
      );
    }
    if (!SUBCOMMANDS.has(subcommand)) {
      return fail(`E: Invalid operation ${subcommand}`, 100);
    }

    const operands = rest.filter((token) => !token.startsWith('-'));
    const flags = rest.filter((token) => token.startsWith('-'));
    // `-y` answers the confirmation prompt. Nothing here prompts, because a
    // command runs once and ends, so accepting it changes nothing — and
    // saying so is better than pretending a question was asked.
    const unknown = flags.find(
      (flag) => flag !== '-y' && flag !== '--yes' && flag !== '--installed',
    );
    if (unknown !== undefined) {
      return fail(`E: Command line option '${unknown}' is not understood`, 100);
    }

    switch (subcommand) {
      case 'update':
        return aptUpdate(ctx);
      case 'install':
        return aptInstall(ctx, operands);
      case 'remove':
        return aptRemove(ctx, operands, false);
      case 'purge':
        return aptRemove(ctx, operands, true);
      case 'list':
        return aptList(ctx, flags.includes('--installed'));
      case 'search':
        return aptSearch(operands[0]);
      case 'show':
        return aptShow(ctx, operands[0]);
      default: {
        // `upgrade`, with nothing out of date to upgrade.
        const denied = requireRoot(ctx);
        if (denied) return denied;
        return lines([
          'Reading package lists... Done',
          'Building dependency tree... Done',
          'Calculating upgrade... Done',
          '0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.',
        ]);
      }
    }
  },
};

// ---------------------------------------------------------------------------
// dpkg
// ---------------------------------------------------------------------------

const dpkg: CommandSpec = {
  name: 'dpkg',
  summary: 'inspect what a package installed',
  synopsis: 'dpkg -l [PKG] | dpkg -L PKG | dpkg -S FILE',
  knownFlags: ['l', 'L', 'S'],
  knownLongFlags: ['list', 'listfiles', 'search'],
  run: (ctx) => {
    const installed = installedNames(ctx);

    // -L answers "where did the files go", which is the question a package
    // manager is least willing to answer on most people's first day.
    if (hasAny(ctx, 'L', 'listfiles')) {
      const name = ctx.args[0];
      if (name === undefined) throw new UsageError('dpkg: --listfiles needs a package name');
      const specification = getPackage(name);
      if (!specification || !installed.has(name)) {
        return fail(`dpkg-query: package '${name}' is not installed`, 1);
      }
      // dpkg lists a directory before the files inside it.
      return lines(
        ['/.', '/usr', '/usr/bin', '/usr/share', '/usr/share/doc', docDirectory(name)]
          .concat(filesOf(specification))
          .sort(),
      );
    }

    if (hasAny(ctx, 'S', 'search')) {
      const target = ctx.args[0];
      if (target === undefined) throw new UsageError('dpkg: --search needs a file name');
      const owner = allPackages().find(
        (one) => installed.has(one.name) && filesOf(one).includes(target),
      );
      if (!owner) {
        return fail(`dpkg-query: no path found matching pattern ${target}`, 1);
      }
      return ok(`${owner.name}: ${target}\n`);
    }

    const wanted = ctx.args[0];
    const rows = allPackages()
      .filter((one) => installed.has(one.name))
      .filter((one) => wanted === undefined || one.name === wanted)
      .map((one) => `ii  ${padEnd(one.name, 16)} ${padEnd(one.version, 12)} ${one.summary}`);
    return lines([
      'Desired=Unknown/Install/Remove/Purge/Hold',
      '| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend',
      '||/ Name             Version      Description',
      '+++-================-============-===============================================',
      ...rows,
    ]);
  },
};

function hasAny(ctx: CommandContext, short: string, long: string): boolean {
  return ctx.flags.short[short] === true || ctx.flags.long[long] !== undefined;
}

// ---------------------------------------------------------------------------
// The programs a learner installs
// ---------------------------------------------------------------------------

/** Wraps text in the speech bubble real cowsay draws. */
function bubble(text: string): string[] {
  const width = text.length;
  return [
    ` ${'_'.repeat(width + 2)}`,
    `< ${text} >`,
    ` ${'-'.repeat(width + 2)}`,
    `        \\   ^__^`,
    `         \\  (oo)\\_______`,
    `            (__)\\       )\\/\\`,
    `                ||----w |`,
    `                ||     ||`,
  ];
}

const cowsay: CommandSpec = {
  name: 'cowsay',
  summary: 'print a message in a speech bubble, spoken by a cow',
  synopsis: 'cowsay TEXT...',
  run: (ctx) => lines(bubble(ctx.args.length > 0 ? ctx.args.join(' ') : 'moo')),
};

const neofetch: CommandSpec = {
  name: 'neofetch',
  summary: 'show what this machine is',
  synopsis: 'neofetch',
  run: (ctx) => {
    /*
     * Every line here is read from a file the learner has already met in
     * Chapter 3. Nothing is invented, which is the point worth making: a
     * program that "detects your system" is reading the same files you can.
     */
    const read = (path: string): string => {
      try {
        return ctx.fs.readFile(path, access(ctx, 'neofetch'));
      } catch {
        return '';
      }
    };
    const field = (body: string, key: string): string =>
      new RegExp(`^${key}="?([^"\n]*)"?$`, 'm').exec(body)?.[1] ?? 'unknown';

    const release = read('/etc/os-release');
    const cpu = /model name\s*:\s*(.+)/.exec(read('/proc/cpuinfo'))?.[1] ?? 'unknown';
    const kernel = /Linux version (\S+)/.exec(read('/proc/version'))?.[1] ?? 'unknown';

    return lines([
      `${ctx.session.user.name}@${ctx.session.hostname}`,
      '-'.repeat(`${ctx.session.user.name}@${ctx.session.hostname}`.length),
      `OS: ${field(release, 'NAME')} ${field(release, 'VERSION')}`,
      `Kernel: ${kernel}`,
      `Shell: ${basename(ctx.session.env.SHELL ?? '/bin/bash')}`,
      `CPU: ${cpu}`,
      '',
      'Every line above was read from a file. Try: cat /etc/os-release',
    ]);
  },
};

export const softwareCommands: CommandSpec[] = [apt, dpkg, cowsay, neofetch];
export const packagedPrograms = new Set(['cowsay', 'neofetch']);

/** Exported so `seedInstalled` and the tests agree on what a stub looks like. */
export { ELF_MAGIC };
