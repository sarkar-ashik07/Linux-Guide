import { describe, expect, it } from 'vitest';
import { createLabShell } from '../src/index';

/**
 * Tab completion.
 *
 * Every case here is something a learner will hit in the first hour, so the
 * behaviour is pinned rather than left to whatever the implementation happens
 * to do.
 */

function shell() {
  return createLabShell();
}

describe('completing a command name', () => {
  it('finishes a unique command and adds a space', () => {
    expect(shell().complete('whoa').line).toBe('whoami ');
  });

  it('stops at the common prefix when several match', () => {
    // `ch` matches chmod and chown: it can get to `ch`, and no further.
    const result = shell().complete('c');
    expect(result.candidates).toContain('cat');
    expect(result.candidates).toContain('chmod');
    // No single answer, so the line must not guess one.
    expect(result.line).not.toBe('cat ');
  });

  it('returns the candidates when the line cannot advance', () => {
    const result = shell().complete('ch');
    expect(result.line).toBe('ch');
    expect(result.candidates).toEqual(expect.arrayContaining(['chmod', 'chown']));
  });

  it('does nothing for a word that matches no command', () => {
    expect(shell().complete('zzzz')).toEqual({ line: 'zzzz', candidates: [] });
  });
});

describe('completing a path', () => {
  it('finishes a unique directory and adds a slash, ready to continue', () => {
    expect(shell().complete('ls no').line).toBe('ls notes/');
  });

  it('finishes a unique file and adds a space, because the word is done', () => {
    expect(shell().complete('cat rep').line).toBe('cat report.txt ');
  });

  it('completes inside an absolute path', () => {
    expect(shell().complete('ls /va').line).toBe('ls /var/');
  });

  it('keeps the directory part and completes only the last segment', () => {
    expect(shell().complete('cat /var/log/au').line).toBe('cat /var/log/auth.log ');
  });

  it('offers every match when a directory has several', () => {
    const result = shell().complete('ls /var/log/');
    expect(result.candidates).toEqual(['access.log', 'auth.log', 'packages.log', 'syslog']);
  });

  it('leaves the line alone when several files share no longer prefix', () => {
    const result = shell().complete('ls /home/ash/');
    expect(result.line).toBe('ls /home/ash/');
    expect(result.candidates).toEqual(['lab', 'notes', 'report.txt']);
  });
});

describe('hidden files', () => {
  it('stays out of the way until asked for', () => {
    // Home holds .bashrc, .profile and .bash_history. None should appear.
    const result = shell().complete('ls ');
    expect(result.candidates).toEqual(['lab', 'notes', 'report.txt']);
  });

  it('completes them once the fragment starts with a dot', () => {
    const result = shell().complete('cat .bashr');
    expect(result.line).toBe('cat .bashrc ');
  });
});

describe('safety', () => {
  it('treats an unreadable directory as no matches rather than an error', () => {
    expect(() => shell().complete('ls /root/')).not.toThrow();
    expect(shell().complete('ls /root/').candidates).toEqual([]);
  });

  it('treats a path that does not exist as no matches', () => {
    expect(shell().complete('ls /nowhere/x').candidates).toEqual([]);
  });

  it('never changes the filesystem or the session', () => {
    const instance = shell();
    const before = instance.session.cwd;
    instance.complete('cd /var/log/');
    expect(instance.session.cwd).toBe(before);
    expect(instance.session.history).toEqual([]);
  });
});
