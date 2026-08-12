import { describe, expect, it } from 'vitest';
import {
  basename,
  contractHome,
  dirname,
  isWithin,
  normalize,
  resolve,
  segments,
} from '../src/fs/path';

const HOME = '/home/ash';

describe('segments', () => {
  it('drops empty components', () => {
    expect(segments('//etc///ssh/')).toEqual(['etc', 'ssh']);
  });

  it('returns nothing for the root', () => {
    expect(segments('/')).toEqual([]);
  });
});

describe('normalize', () => {
  it('collapses . and ..', () => {
    expect(normalize('/home/ash/./lab/../notes')).toBe('/home/ash/notes');
  });

  it('cannot escape above the root', () => {
    // Matches the kernel: `cd /..` leaves you at `/`.
    expect(normalize('/../../..')).toBe('/');
  });
});

describe('resolve', () => {
  it('leaves absolute paths alone', () => {
    expect(resolve('/tmp', '/etc/passwd', HOME)).toBe('/etc/passwd');
  });

  it('joins relative paths onto the cwd', () => {
    expect(resolve('/home/ash', 'lab/deploy.sh', HOME)).toBe('/home/ash/lab/deploy.sh');
  });

  it('expands a bare tilde', () => {
    expect(resolve('/tmp', '~', HOME)).toBe(HOME);
  });

  it('expands tilde with a subpath', () => {
    expect(resolve('/tmp', '~/lab', HOME)).toBe('/home/ash/lab');
  });

  it('treats an empty operand as the cwd', () => {
    expect(resolve('/var/log', '', HOME)).toBe('/var/log');
  });

  it('walks upward with ..', () => {
    expect(resolve('/home/ash/lab', '../notes', HOME)).toBe('/home/ash/notes');
  });
});

describe('dirname and basename', () => {
  it('splits a path', () => {
    expect(dirname('/home/ash/report.txt')).toBe('/home/ash');
    expect(basename('/home/ash/report.txt')).toBe('report.txt');
  });

  it('handles the root', () => {
    expect(dirname('/')).toBe('/');
    expect(basename('/')).toBe('/');
  });
});

describe('contractHome', () => {
  it('replaces the home prefix with a tilde', () => {
    expect(contractHome('/home/ash/lab', HOME)).toBe('~/lab');
    expect(contractHome('/home/ash', HOME)).toBe('~');
  });

  it('leaves unrelated paths intact', () => {
    expect(contractHome('/home/ashley/lab', HOME)).toBe('/home/ashley/lab');
  });
});

describe('isWithin', () => {
  it('accepts descendants and the path itself', () => {
    expect(isWithin('/home', '/home/ash/lab')).toBe(true);
    expect(isWithin('/home/ash', '/home/ash')).toBe(true);
  });

  it('rejects sibling paths that merely share a prefix', () => {
    expect(isWithin('/home/ash', '/home/ashley')).toBe(false);
  });
});
