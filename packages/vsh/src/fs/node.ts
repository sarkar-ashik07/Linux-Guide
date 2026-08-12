/**
 * Factories for filesystem nodes.
 *
 * `mtime` defaults to a fixed timestamp so that fixtures, snapshots and `ls -l`
 * output are byte-for-byte reproducible in tests and across sessions.
 */

import type { DirectoryNode, FileNode, FsNode, Mode, SymlinkNode } from '../types';

/** 2026-08-10T09:14:00Z — an arbitrary but stable epoch for fixture content. */
export const FIXTURE_MTIME = 1_786_684_440_000;

export interface NodeOptions {
  mode?: Mode;
  owner?: string;
  group?: string;
  mtime?: number;
}

export function createFile(content = '', options: NodeOptions = {}): FileNode {
  return {
    kind: 'file',
    content,
    mode: options.mode ?? '644',
    owner: options.owner ?? 'root',
    group: options.group ?? options.owner ?? 'root',
    mtime: options.mtime ?? FIXTURE_MTIME,
  };
}

export function createDirectory(
  children: Record<string, FsNode> = {},
  options: NodeOptions = {},
): DirectoryNode {
  return {
    kind: 'directory',
    children,
    mode: options.mode ?? '755',
    owner: options.owner ?? 'root',
    group: options.group ?? options.owner ?? 'root',
    mtime: options.mtime ?? FIXTURE_MTIME,
  };
}

export function createSymlink(target: string, options: NodeOptions = {}): SymlinkNode {
  return {
    kind: 'symlink',
    target,
    mode: options.mode ?? '777',
    owner: options.owner ?? 'root',
    group: options.group ?? options.owner ?? 'root',
    mtime: options.mtime ?? FIXTURE_MTIME,
  };
}

export function isDirectory(node: FsNode): node is DirectoryNode {
  return node.kind === 'directory';
}

export function isFile(node: FsNode): node is FileNode {
  return node.kind === 'file';
}

export function isSymlink(node: FsNode): node is SymlinkNode {
  return node.kind === 'symlink';
}

/** Apparent size in bytes. Directories report the traditional 4096. */
export function sizeOf(node: FsNode): number {
  switch (node.kind) {
    case 'directory':
      return 4096;
    case 'symlink':
      return node.target.length;
    case 'file':
      return node.content.length;
  }
}

/** Deep copy of a subtree, used by `cp` and by snapshotting. */
export function cloneNode(node: FsNode): FsNode {
  if (node.kind === 'directory') {
    const children: Record<string, FsNode> = {};
    for (const [name, child] of Object.entries(node.children)) {
      children[name] = cloneNode(child);
    }
    return { ...node, children };
  }
  return { ...node };
}
