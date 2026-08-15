/**
 * An in-memory POSIX-like filesystem.
 *
 * Design notes:
 * - Every public method takes an already-resolved absolute path. Resolution is
 *   the caller's job because only the shell knows the cwd and `$HOME`.
 * - Permission checks are opt-in via `AccessOptions`. Commands pass the acting
 *   user so lessons about `chmod` and `sudo` behave truthfully; internal
 *   bookkeeping can skip the check.
 * - Symlinks resolve with a hop limit, so a cyclic link reports ELOOP rather
 *   than hanging the browser tab.
 */

import {
  IsADirectoryError,
  NotADirectoryError,
  NotFoundError,
  PermissionDeniedError,
  ShellError,
} from '../errors';
import type { DirectoryNode, FileNode, FsNode, ShellUser } from '../types';
import { cloneNode, createDirectory, createFile, isDirectory } from './node';
import { canExecute, canRead, canWrite } from './permissions';
import { basename, dirname, ROOT, segments } from './path';

const MAX_SYMLINK_HOPS = 16;

/** One node from a tree walk. `denied` marks a directory that could not be read. */
export interface WalkEntry {
  path: string;
  node: FsNode;
  denied?: boolean;
}

/**
 * Hands a freshly cloned node, and everything below it, to a user.
 *
 * The group is the user's primary one — the first in their list — which is
 * what a newly created file gets on Linux.
 */
function giveTo(node: FsNode, user: ShellUser): void {
  node.owner = user.name;
  node.group = user.groups[0] ?? user.name;
  if (isDirectory(node)) {
    for (const child of Object.values(node.children)) giveTo(child, user);
  }
}

export interface AccessOptions {
  /** When present, permission bits are enforced against this user. */
  user?: ShellUser;
  /** True while running under `sudo`. */
  elevated?: boolean;
  /** Command name used in error messages, e.g. `cat`. */
  command?: string;
  /** When false, a trailing symlink is returned rather than followed. */
  followSymlinks?: boolean;
}

export class FileSystem {
  constructor(private root: DirectoryNode = createDirectory()) {}

  /** Replaces the entire tree. Used when restoring a saved session. */
  load(root: DirectoryNode): void {
    this.root = root;
  }

  getRoot(): DirectoryNode {
    return this.root;
  }

  // -------------------------------------------------------------------------
  // Lookup
  // -------------------------------------------------------------------------

  /**
   * Resolves an absolute path to a node, or `null` when any component is
   * missing. Throws only for structural errors (traversing through a file) and
   * for permission failures when a user is supplied.
   */
  lookup(path: string, options: AccessOptions = {}): FsNode | null {
    const { user, elevated = false, command = 'vsh', followSymlinks = true } = options;
    const parts = segments(path);
    let node: FsNode = this.root;
    let traversed = ROOT;

    for (const [index, part] of parts.entries()) {
      node = this.resolveSymlink(node, command, traversed);
      if (!isDirectory(node)) throw new NotADirectoryError(command, traversed);
      if (user && !canExecute(node, user, elevated)) {
        throw new PermissionDeniedError(command, traversed);
      }

      const child = node.children[part];
      if (!child) return null;

      node = child;
      traversed = traversed === ROOT ? `${ROOT}${part}` : `${traversed}/${part}`;

      const isLast = index === parts.length - 1;
      if (!isLast || followSymlinks) {
        node = this.resolveSymlink(node, command, traversed);
      }
    }

    return node;
  }

  /** Like {@link lookup} but throws `NotFoundError` instead of returning null. */
  mustLookup(path: string, options: AccessOptions = {}): FsNode {
    const node = this.lookup(path, options);
    if (!node) throw new NotFoundError(options.command ?? 'vsh', path);
    return node;
  }

  exists(path: string): boolean {
    try {
      return this.lookup(path) !== null;
    } catch {
      return false;
    }
  }

  private resolveSymlink(node: FsNode, command: string, path: string): FsNode {
    let current = node;
    for (let hop = 0; hop < MAX_SYMLINK_HOPS; hop += 1) {
      if (current.kind !== 'symlink') return current;
      const target = this.lookup(current.target, { command, followSymlinks: false });
      if (!target) throw new NotFoundError(command, current.target);
      current = target;
    }
    throw new ShellError(`${command}: ${path}: Too many levels of symbolic links`);
  }

  /** The directory containing `path`, or throws if it is missing or not a dir. */
  parentDirectory(path: string, options: AccessOptions = {}): DirectoryNode {
    const parentPath = dirname(path);
    const parent = this.lookup(parentPath, options);
    if (!parent) throw new NotFoundError(options.command ?? 'vsh', parentPath);
    if (!isDirectory(parent)) throw new NotADirectoryError(options.command ?? 'vsh', parentPath);
    return parent;
  }

  // -------------------------------------------------------------------------
  // Reading
  // -------------------------------------------------------------------------

  readFile(path: string, options: AccessOptions = {}): string {
    const command = options.command ?? 'cat';
    const node = this.mustLookup(path, options);
    if (isDirectory(node)) throw new IsADirectoryError(command, path);
    if (node.kind === 'symlink') throw new NotFoundError(command, path);
    if (options.user && !canRead(node, options.user, options.elevated ?? false)) {
      throw new PermissionDeniedError(command, path);
    }
    return node.content;
  }

  readDirectory(path: string, options: AccessOptions = {}): string[] {
    const command = options.command ?? 'ls';
    const node = this.mustLookup(path, options);
    if (!isDirectory(node)) throw new NotADirectoryError(command, path);
    if (options.user && !canRead(node, options.user, options.elevated ?? false)) {
      throw new PermissionDeniedError(command, path);
    }
    return Object.keys(node.children).sort((a, b) =>
      a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''), 'en'),
    );
  }

  // -------------------------------------------------------------------------
  // Writing
  // -------------------------------------------------------------------------

  writeFile(path: string, content: string, options: AccessOptions = {}): void {
    const command = options.command ?? 'vsh';
    /*
     * `/dev/null` swallows whatever is written to it and always reads back
     * empty. Modelling it as an ordinary file meant `2> /dev/null` quietly
     * *collected* the errors it is supposed to discard, and the next `cat`
     * printed them — the opposite of what Chapter 8 teaches it for.
     */
    if (path === '/dev/null') return;
    const parent = this.parentDirectory(path, options);
    const name = basename(path);
    const existing = parent.children[name];

    if (existing) {
      if (isDirectory(existing)) throw new IsADirectoryError(command, path);
      if (options.user && !canWrite(existing, options.user, options.elevated ?? false)) {
        throw new PermissionDeniedError(command, path);
      }
      if (existing.kind === 'file') {
        existing.content = content;
        existing.mtime = Date.now();
        return;
      }
    }

    if (options.user && !canWrite(parent, options.user, options.elevated ?? false)) {
      throw new PermissionDeniedError(command, dirname(path));
    }
    parent.children[name] = createFile(content, {
      owner: options.user?.name ?? 'root',
      mtime: Date.now(),
    });
  }

  appendFile(path: string, content: string, options: AccessOptions = {}): void {
    const existing = this.lookup(path, { ...options, followSymlinks: true });
    const previous = existing?.kind === 'file' ? existing.content : '';
    this.writeFile(path, previous + content, options);
  }

  /** Creates a directory. With `recursive`, behaves like `mkdir -p`. */
  makeDirectory(path: string, options: AccessOptions & { recursive?: boolean } = {}): void {
    const command = options.command ?? 'mkdir';
    const owner = options.user?.name ?? 'root';

    if (options.recursive) {
      let node: DirectoryNode = this.root;
      for (const part of segments(path)) {
        const child = node.children[part];
        if (child) {
          if (!isDirectory(child)) throw new NotADirectoryError(command, path);
          node = child;
          continue;
        }
        const created = createDirectory({}, { owner, mtime: Date.now() });
        node.children[part] = created;
        node = created;
      }
      return;
    }

    const parent = this.parentDirectory(path, options);
    const name = basename(path);
    if (parent.children[name]) {
      throw new ShellError(`${command}: cannot create directory '${path}': File exists`);
    }
    if (options.user && !canWrite(parent, options.user, options.elevated ?? false)) {
      throw new PermissionDeniedError(command, dirname(path));
    }
    parent.children[name] = createDirectory({}, { owner, mtime: Date.now() });
  }

  /** Unlinks an entry. Directories require `recursive`. */
  remove(path: string, options: AccessOptions & { recursive?: boolean } = {}): void {
    const command = options.command ?? 'rm';
    if (path === ROOT) throw new ShellError(`${command}: refusing to remove '/'`);

    const parent = this.parentDirectory(path, options);
    const name = basename(path);
    const node = parent.children[name];
    if (!node) throw new NotFoundError(command, path);
    if (isDirectory(node) && !options.recursive) {
      throw new ShellError(`${command}: cannot remove '${path}': Is a directory`);
    }
    if (options.user && !canWrite(parent, options.user, options.elevated ?? false)) {
      throw new PermissionDeniedError(command, path);
    }
    delete parent.children[name];
  }

  /**
   * Copies a node. `cp` semantics: into a directory, or to a new name.
   *
   * `reown` gives the copy to whoever is running the command, which is what
   * makes `cp` different from `mv`: a copy is a *new* file, so it belongs to
   * the person who made it, while a move is the same file under a new name and
   * keeps its owner. Copying a root-owned file into your own directory and
   * still not being able to write it is the bug this exists to stop.
   *
   * The mode is deliberately left alone — `cp` takes the source's permission
   * bits, which is why the copy of a runnable script is still runnable.
   */
  copy(
    source: string,
    destination: string,
    options: AccessOptions & { reown?: boolean } = {},
  ): void {
    const command = options.command ?? 'cp';
    const node = this.mustLookup(source, { ...options, followSymlinks: false });
    const clone = cloneNode(node);
    if (options.reown && options.user) giveTo(clone, options.user);

    const destinationNode = this.lookup(destination, options);
    if (destinationNode && isDirectory(destinationNode)) {
      destinationNode.children[basename(source)] = clone;
      return;
    }
    const parent = this.parentDirectory(destination, { ...options, command });
    parent.children[basename(destination)] = clone;
  }

  move(source: string, destination: string, options: AccessOptions = {}): void {
    // No `reown`: a move keeps the owner, because it is the same file.
    this.copy(source, destination, { ...options, command: options.command ?? 'mv' });
    this.remove(source, { ...options, recursive: true, command: options.command ?? 'mv' });
  }

  /** Attaches an arbitrary node, used by `ln` and by fixtures. */
  attach(path: string, node: FsNode, options: AccessOptions = {}): void {
    const parent = this.parentDirectory(path, options);
    parent.children[basename(path)] = node;
  }

  // -------------------------------------------------------------------------
  // Traversal
  // -------------------------------------------------------------------------

  /**
   * Depth-first walk yielding absolute paths, used by `find` and `grep -r`.
   *
   * Symlinks are reported but never followed — matching `find`'s default and
   * guaranteeing termination.
   */
  *walk(start: string, options: AccessOptions = {}): Generator<WalkEntry> {
    const root = this.lookup(start, { ...options, followSymlinks: false });
    if (!root) return;
    yield* this.walkNode(start, root, options);
  }

  /*
   * A directory you may not read is still reported, but is not descended into
   * — which is what `find` does, and the reason it prints a result line and an
   * error for the same path. Without this, `find /root` listed the contents of
   * a directory Chapter 3 teaches you cannot open.
   */
  private *walkNode(path: string, node: FsNode, options: AccessOptions): Generator<WalkEntry> {
    if (!isDirectory(node)) {
      yield { path, node };
      return;
    }
    const readable = !options.user || canRead(node, options.user, options.elevated ?? false);
    yield readable ? { path, node } : { path, node, denied: true };
    if (!readable) return;

    for (const name of Object.keys(node.children).sort()) {
      const child = node.children[name];
      if (!child) continue;
      const childPath = path === ROOT ? `${ROOT}${name}` : `${path}/${name}`;
      yield* this.walkNode(childPath, child, options);
    }
  }

  /** Convenience for tests and objective checks. */
  statFile(path: string): FileNode | null {
    const node = this.lookup(path, { followSymlinks: true });
    return node?.kind === 'file' ? node : null;
  }
}
