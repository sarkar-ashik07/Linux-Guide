import { describe, expect, it } from 'vitest';
import { parseFlags } from '../src/parser/flags';
import { globToRegExp } from '../src/parser/glob';
import { parseLine } from '../src/parser/parse';
import { hasUnterminatedQuote, tokenize } from '../src/parser/tokenize';

describe('tokenize', () => {
  it('splits on whitespace', () => {
    expect(tokenize('ls -la /etc').map((t) => t.value)).toEqual(['ls', '-la', '/etc']);
  });

  it('keeps quoted spaces together', () => {
    expect(tokenize('touch "my file.txt"').map((t) => t.value)).toEqual(['touch', 'my file.txt']);
  });

  it('marks quoted tokens so globbing skips them', () => {
    const tokens = tokenize("grep '*.txt' report");
    expect(tokens[1]?.quoted).toBe(true);
    expect(tokens[2]?.quoted).toBe(false);
  });

  it('treats single quotes as fully literal', () => {
    expect(tokenize("echo '$HOME'").map((t) => t.value)).toEqual(['echo', '$HOME']);
  });

  it('honours a backslash escape', () => {
    expect(tokenize('touch my\\ file').map((t) => t.value)).toEqual(['touch', 'my file']);
  });

  it('preserves an empty quoted argument', () => {
    expect(tokenize('echo ""').map((t) => t.value)).toEqual(['echo', '']);
  });
});

describe('hasUnterminatedQuote', () => {
  it('detects an open quote', () => {
    expect(hasUnterminatedQuote('echo "hello')).toBe(true);
    expect(hasUnterminatedQuote('echo "hello"')).toBe(false);
  });
});

describe('parseFlags', () => {
  it('expands bundled short flags', () => {
    const { flags } = parseFlags(['-la']);
    expect(flags.short.l).toBe(true);
    expect(flags.short.a).toBe(true);
  });

  it('captures a declared value flag from the next argument', () => {
    const { flags, operands } = parseFlags(['-n', '5', 'file.txt'], ['n']);
    expect(flags.values.n).toBe('5');
    expect(operands).toEqual(['file.txt']);
  });

  it('captures an attached value', () => {
    const { flags } = parseFlags(['-d,'], ['d']);
    expect(flags.values.d).toBe(',');
  });

  it('supports the numeric shorthand head -20', () => {
    const { flags } = parseFlags(['-20'], ['n']);
    expect(flags.values.n).toBe('20');
  });

  it('parses long flags with and without values', () => {
    const { flags } = parseFlags(['--all', '--color=never']);
    expect(flags.long.all).toBe(true);
    expect(flags.long.color).toBe('never');
  });

  it('stops parsing options after --', () => {
    const { operands } = parseFlags(['--', '-weird-file']);
    expect(operands).toEqual(['-weird-file']);
  });

  it('treats a bare dash as an operand', () => {
    const { operands } = parseFlags(['-']);
    expect(operands).toEqual(['-']);
  });
});

describe('globToRegExp', () => {
  it('matches * within a segment', () => {
    expect(globToRegExp('*.txt').test('notes.txt')).toBe(true);
    expect(globToRegExp('*.txt').test('notes.md')).toBe(false);
  });

  it('matches exactly one character for ?', () => {
    expect(globToRegExp('web0?.log').test('web01.log')).toBe(true);
    expect(globToRegExp('web0?.log').test('web001.log')).toBe(false);
  });

  it('supports character classes', () => {
    expect(globToRegExp('file[12].txt').test('file1.txt')).toBe(true);
    expect(globToRegExp('file[12].txt').test('file3.txt')).toBe(false);
  });

  it('escapes regex metacharacters that are literal in globs', () => {
    expect(globToRegExp('a.b').test('a.b')).toBe(true);
    expect(globToRegExp('a.b').test('axb')).toBe(false);
  });
});

describe('parseLine', () => {
  it('returns nothing for blank input and comments', () => {
    expect(parseLine('   ')).toEqual([]);
    expect(parseLine('# just a note')).toEqual([]);
  });

  it('splits a pipeline into stages', () => {
    const [step] = parseLine('cat file | grep x | wc -l');
    expect(step?.pipeline.stages).toHaveLength(3);
  });

  it('does not split on a pipe inside quotes', () => {
    const [step] = parseLine('grep "a|b" file');
    expect(step?.pipeline.stages).toHaveLength(1);
  });

  it('extracts a spaced redirection', () => {
    const [step] = parseLine('echo hi > out.txt');
    expect(step?.pipeline.stages[0]?.redirections).toEqual([{ operator: '>', target: 'out.txt' }]);
  });

  it('extracts an unspaced redirection', () => {
    const [step] = parseLine('echo hi >>out.txt');
    expect(step?.pipeline.stages[0]?.redirections).toEqual([{ operator: '>>', target: 'out.txt' }]);
  });

  it('separates independent commands on a semicolon', () => {
    expect(parseLine('pwd; whoami')).toHaveLength(2);
  });

  it('rejects an empty pipeline stage', () => {
    expect(() => parseLine('cat |')).toThrow(/syntax error/);
  });
});
