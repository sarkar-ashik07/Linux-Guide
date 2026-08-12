import { describe, expect, it } from 'vitest';
import { createDirectory, createFile, createSymlink } from '../src/fs/node';
import {
  applyMode,
  applySymbolicMode,
  canRead,
  canWrite,
  effectivePermission,
  formatModeString,
  isExecutable,
  isSetuid,
  isSticky,
  parseMode,
} from '../src/fs/permissions';
import type { ShellUser } from '../src/types';

const ash: ShellUser = {
  name: 'ash',
  uid: 1000,
  gid: 1000,
  groups: ['ash', 'adm', 'sudo'],
  home: '/home/ash',
};

describe('parseMode', () => {
  it('reads a three-digit mode', () => {
    expect(parseMode('755')).toEqual({ special: 0, user: 7, group: 5, other: 5 });
  });

  it('reads a four-digit mode with a special bit', () => {
    expect(parseMode('4755')).toEqual({ special: 4, user: 7, group: 5, other: 5 });
  });
});

describe('formatModeString', () => {
  it('renders a regular file', () => {
    expect(formatModeString(createFile('', { mode: '644' }))).toBe('-rw-r--r--');
  });

  it('renders a directory', () => {
    expect(formatModeString(createDirectory({}, { mode: '755' }))).toBe('drwxr-xr-x');
  });

  it('renders setuid as a lowercase s over an execute bit', () => {
    expect(formatModeString(createFile('', { mode: '4755' }))).toBe('-rwsr-xr-x');
  });

  it('renders setuid without execute as a capital S', () => {
    // The capital letter is how you spot a misconfigured setuid file.
    expect(formatModeString(createFile('', { mode: '4644' }))).toBe('-rwSr--r--');
  });

  it('renders the sticky bit on /tmp', () => {
    expect(formatModeString(createDirectory({}, { mode: '1777' }))).toBe('drwxrwxrwt');
  });

  it('always shows a symlink as fully permissive', () => {
    expect(formatModeString(createSymlink('/usr/bin'))).toBe('lrwxrwxrwx');
  });
});

describe('special bits', () => {
  it('detects setuid and sticky', () => {
    expect(isSetuid('4755')).toBe(true);
    expect(isSetuid('755')).toBe(false);
    expect(isSticky('1777')).toBe(true);
  });
});

describe('isExecutable', () => {
  it('is true when any triad has the execute bit', () => {
    expect(isExecutable(createFile('', { mode: '755' }))).toBe(true);
    expect(isExecutable(createFile('', { mode: '644' }))).toBe(false);
  });

  it('is false for directories, which use x for traversal', () => {
    expect(isExecutable(createDirectory({}, { mode: '755' }))).toBe(false);
  });
});

describe('effectivePermission', () => {
  it('uses the owner triad and stops there', () => {
    // Owner has no read, group does — real Linux does NOT fall through, so
    // the owner is denied. This surprises people, so it is pinned by a test.
    const node = createFile('', { mode: '046', owner: 'ash', group: 'adm' });
    expect(effectivePermission(node, ash)).toBe(0);
    expect(canRead(node, ash, false)).toBe(false);
  });

  it('uses the group triad for group members', () => {
    const node = createFile('', { mode: '640', owner: 'syslog', group: 'adm' });
    expect(canRead(node, ash, false)).toBe(true);
    expect(canWrite(node, ash, false)).toBe(false);
  });

  it('falls back to other for unrelated users', () => {
    const node = createFile('', { mode: '644', owner: 'root', group: 'root' });
    expect(effectivePermission(node, ash)).toBe(4);
  });

  it('grants everything under sudo', () => {
    const node = createFile('', { mode: '600', owner: 'root', group: 'root' });
    expect(canRead(node, ash, true)).toBe(true);
  });
});

describe('applySymbolicMode', () => {
  it('adds an execute bit for the owner', () => {
    expect(applySymbolicMode('644', 'u+x')).toBe('744');
  });

  it('removes write from group and other', () => {
    expect(applySymbolicMode('777', 'go-w')).toBe('755');
  });

  it('sets an exact value with =', () => {
    expect(applySymbolicMode('755', 'a=r')).toBe('444');
  });

  it('treats a bare operator as applying to all', () => {
    expect(applySymbolicMode('644', '+x')).toBe('755');
  });

  it('sets and clears setuid', () => {
    expect(applySymbolicMode('755', 'u+s')).toBe('4755');
    expect(applySymbolicMode('4755', 'u-s')).toBe('755');
  });

  it('rejects malformed clauses', () => {
    expect(applySymbolicMode('644', 'q+z')).toBeNull();
  });
});

describe('applyMode', () => {
  it('accepts octal directly', () => {
    expect(applyMode('644', '755')).toBe('755');
  });

  it('applies comma-separated clauses in order', () => {
    expect(applyMode('600', 'u+x,go+r')).toBe('744');
  });

  it('returns null when any clause is invalid', () => {
    expect(applyMode('644', 'u+x,nonsense')).toBeNull();
  });
});
