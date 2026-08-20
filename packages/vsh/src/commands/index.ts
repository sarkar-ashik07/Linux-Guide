/**
 * Command registry.
 *
 * Commands are grouped by the job the learner is doing, which mirrors how the
 * curriculum introduces them. Adding a command means writing one `CommandSpec`
 * and listing it here — nothing else in the engine changes.
 */

import type { CommandSpec } from '../types';
import { navigationCommands } from './navigation';
import { inspectCommands } from './inspect';
import { mutateCommands } from './mutate';
import { permissionCommands } from './permissions';
import { textCommands } from './text';
import { systemCommands } from './system';
import { softwareCommands } from './software';

const ALL: CommandSpec[] = [
  ...navigationCommands,
  ...inspectCommands,
  ...mutateCommands,
  ...permissionCommands,
  ...textCommands,
  ...systemCommands,
  ...softwareCommands,
];

const REGISTRY = new Map<string, CommandSpec>(ALL.map((command) => [command.name, command]));

export function getCommand(name: string): CommandSpec | undefined {
  return REGISTRY.get(name);
}

export function listCommands(): string[] {
  return [...REGISTRY.keys()].sort();
}

export function allCommands(): readonly CommandSpec[] {
  return ALL;
}

/** Groups used by `help` to present commands in a learnable order. */
export const COMMAND_GROUPS: { label: string; commands: string[] }[] = [
  { label: 'navigate', commands: navigationCommands.map((c) => c.name) },
  { label: 'inspect', commands: inspectCommands.map((c) => c.name) },
  { label: 'create & modify', commands: mutateCommands.map((c) => c.name) },
  { label: 'permissions', commands: permissionCommands.map((c) => c.name) },
  { label: 'text processing', commands: textCommands.map((c) => c.name) },
  { label: 'system', commands: systemCommands.map((c) => c.name) },
  { label: 'software', commands: softwareCommands.map((c) => c.name) },
];
