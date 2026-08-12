/**
 * Type guards re-exported for command modules.
 *
 * Kept in one place so a command never imports from three different filesystem
 * modules just to narrow a node.
 */

export { isDirectory, isFile, isSymlink, sizeOf, cloneNode } from '../fs/node';
import { isExecutable } from '../fs/permissions';
import type { FsNode } from '../types';

export function isExecutableNodeGuard(node: FsNode): boolean {
  return isExecutable(node);
}
