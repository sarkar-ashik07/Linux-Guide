/**
 * Looking at files: cat, head, tail, wc, file, stat, grep, man.
 */

import * as ansi from '../ansi';
import { UsageError } from '../errors';
import { formatModeString, parseMode } from '../fs/permissions';
import { generateManPage, getManPage } from '../manpages';
import { allCommands, getCommand } from './index';
import { hasFlag } from '../parser/flags';
import { posixToJs } from '../parser/regex';
import type { CommandSpec } from '../types';
import { isDirectory, sizeOf } from './guards';
import {
  access,
  compilePattern,
  fail,
  lines,
  ok,
  padEnd,
  padStart,
  pathOf,
  readOperands,
  toLines,
} from './helpers';

const cat: CommandSpec = {
  name: 'cat',
  summary: 'print the contents of a file',
  synopsis: 'cat [-n] [-b] [-E] [-T] [-A] [FILE...]',
  knownFlags: ['n', 'b', 'E', 'T', 'A'],
  knownLongFlags: ['number', 'number-nonblank', 'show-ends', 'show-tabs', 'show-all'],
  readsStdin: true,
  run: (ctx) => {
    const numbered = hasFlag(ctx.flags, 'n', 'number');
    const numberedNonBlank = hasFlag(ctx.flags, 'b', 'number-nonblank');
    const all = hasFlag(ctx.flags, 'A', 'show-all');
    const showEnds = all || hasFlag(ctx.flags, 'E', 'show-ends');
    const showTabs = all || hasFlag(ctx.flags, 'T', 'show-tabs');

    const body = readOperands(ctx, 'cat')
      .map((source) => source.content)
      .join('');
    if (!numbered && !numberedNonBlank && !showEnds && !showTabs) return ok(body);

    // -b numbers only the lines with something on them, so a blank line gets
    // no number and does not advance the count.
    let counter = 0;
    return lines(
      toLines(body).map((line) => {
        const shown = (showTabs ? line.replace(/\t/g, '^I') : line) + (showEnds ? '$' : '');
        if (numberedNonBlank) {
          if (line === '') return shown;
          counter += 1;
          return `${padStart(String(counter), 6)}\t${shown}`;
        }
        if (!numbered) return shown;
        counter += 1;
        return `${padStart(String(counter), 6)}\t${shown}`;
      }),
    );
  },
};

/**
 * Splits a `-n` argument into a count and how to read it.
 *
 * `tail -n +2` means "start at line 2", not "the last 2 lines" — a different
 * answer for every file longer than four lines. It was read as a plain count,
 * so `tail -n +2` on a seven-line file returned two lines instead of six.
 */
function parseLineCount(
  raw: string | undefined,
  fallback: number,
): {
  count: number;
  fromStart: boolean;
} {
  if (raw === undefined) return { count: fallback, fromStart: false };
  const fromStart = raw.startsWith('+');
  const parsed = Number.parseInt(fromStart ? raw.slice(1) : raw, 10);
  return { count: Number.isNaN(parsed) ? fallback : parsed, fromStart };
}

const head: CommandSpec = {
  name: 'head',
  summary: 'print the first lines of a file',
  synopsis: 'head [-n COUNT] [-c BYTES] [FILE...]',
  valueFlags: ['n', 'c'],
  knownFlags: ['n', 'c', 'q', 'v'],
  knownLongFlags: ['lines', 'bytes', 'quiet', 'verbose'],
  readsStdin: true,
  run: (ctx) => {
    const body = readOperands(ctx, 'head')
      .map((source) => source.content)
      .join('');

    const bytes = ctx.flags.values.c;
    if (bytes !== undefined) return ok(body.slice(0, Number.parseInt(bytes, 10) || 0));

    // A negative count means "all but the last N", which is why this is a
    // slice rather than a take.
    const { count } = parseLineCount(ctx.flags.values.n, 10);
    return lines(count < 0 ? toLines(body).slice(0, count) : toLines(body).slice(0, count));
  },
};

const tail: CommandSpec = {
  name: 'tail',
  summary: 'print the last lines of a file',
  synopsis: 'tail [-n COUNT] [-n +LINE] [-c BYTES] [FILE...]',
  valueFlags: ['n', 'c'],
  knownFlags: ['n', 'c', 'q', 'v'],
  knownLongFlags: ['lines', 'bytes', 'quiet', 'verbose'],
  readsStdin: true,
  run: (ctx) => {
    const body = readOperands(ctx, 'tail')
      .map((source) => source.content)
      .join('');

    const bytes = ctx.flags.values.c;
    if (bytes !== undefined) return ok(body.slice(-(Number.parseInt(bytes, 10) || 0)));

    const { count, fromStart } = parseLineCount(ctx.flags.values.n, 10);
    const all = toLines(body);
    if (fromStart) return lines(all.slice(Math.max(count - 1, 0)));
    return lines(count <= 0 ? [] : all.slice(-count));
  },
};

const wc: CommandSpec = {
  name: 'wc',
  summary: 'count lines, words and bytes',
  synopsis: 'wc [-l] [-w] [-c] [-m] [-L] [FILE...]',
  knownFlags: ['l', 'w', 'c', 'm', 'L'],
  knownLongFlags: ['lines', 'words', 'bytes', 'chars', 'max-line-length'],
  readsStdin: true,
  run: (ctx) => {
    const onlyLines = hasFlag(ctx.flags, 'l', 'lines');
    const onlyWords = hasFlag(ctx.flags, 'w', 'words');
    const onlyBytes = hasFlag(ctx.flags, 'c', 'bytes') || hasFlag(ctx.flags, 'm', 'chars');
    const onlyLongest = hasFlag(ctx.flags, 'L', 'max-line-length');

    const format = (
      lineCount: number,
      wordCount: number,
      byteCount: number,
      longest: number,
      label: string,
    ): string => {
      const suffix = label ? ` ${label}` : '';
      if (onlyLines) return `${padStart(String(lineCount), 6)}${suffix}`;
      if (onlyWords) return `${padStart(String(wordCount), 6)}${suffix}`;
      if (onlyBytes) return `${padStart(String(byteCount), 6)}${suffix}`;
      if (onlyLongest) return `${padStart(String(longest), 6)}${suffix}`;
      return `${padStart(String(lineCount), 6)}${padStart(String(wordCount), 7)}${padStart(
        String(byteCount),
        8,
      )}${suffix}`;
    };

    const counted = readOperands(ctx, 'wc').map(({ content, label }) => ({
      lineCount: toLines(content).length,
      wordCount: content.split(/\s+/).filter(Boolean).length,
      byteCount: content.length,
      longest: toLines(content).reduce((most, line) => Math.max(most, line.length), 0),
      label,
    }));

    const rows = counted.map((row) =>
      format(row.lineCount, row.wordCount, row.byteCount, row.longest, row.label),
    );

    // Real wc adds a total when it was given more than one file. A learner who
    // counts across a pattern sees it, so the sandbox has to as well.
    if (counted.length > 1) {
      const sum = (pick: (row: (typeof counted)[number]) => number) =>
        counted.reduce((total, row) => total + pick(row), 0);
      rows.push(
        format(
          sum((row) => row.lineCount),
          sum((row) => row.wordCount),
          sum((row) => row.byteCount),
          // The longest line across a set is the longest one, not their sum.
          counted.reduce((most, row) => Math.max(most, row.longest), 0),
          'total',
        ),
      );
    }

    return lines(rows);
  },
};

/**
 * The four bytes every ELF binary starts with: DEL, then `ELF`.
 *
 * Written as an escape on purpose. It lived here as a raw 0x7F byte, which is
 * invisible in an editor and in a diff — the check silently matched nothing,
 * so `file` called every program on the machine "ASCII text".
 */
const ELF_MAGIC = '\x7fELF';

const fileCommand: CommandSpec = {
  name: 'file',
  summary: 'guess what kind of thing a file is',
  synopsis: 'file FILE...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('usage: file FILE...');
    const rows = ctx.args.map((operand) => {
      const node = ctx.fs.lookup(pathOf(ctx, operand), {
        ...access(ctx, 'file'),
        followSymlinks: false,
      });
      if (!node) return `${operand}: cannot open (No such file or directory)`;
      if (node.kind === 'directory') return `${operand}: directory`;
      if (node.kind === 'symlink') return `${operand}: symbolic link to ${node.target}`;
      if (node.content.startsWith('#!/bin/bash') || node.content.startsWith('#!/bin/sh')) {
        return `${operand}: Bourne-Again shell script, ASCII text executable`;
      }
      if (node.content.startsWith(ELF_MAGIC)) {
        return `${operand}: ELF 64-bit LSB pie executable, x86-64, dynamically linked`;
      }
      if (node.content === '') return `${operand}: empty`;
      return `${operand}: ASCII text`;
    });
    return lines(rows);
  },
};

const stat: CommandSpec = {
  name: 'stat',
  summary: 'show detailed metadata for a file',
  synopsis: 'stat FILE...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('usage: stat FILE...');
    const out: string[] = [];

    for (const operand of ctx.args) {
      const node = ctx.fs.lookup(pathOf(ctx, operand), {
        ...access(ctx, 'stat'),
        followSymlinks: false,
      });
      if (!node) {
        out.push(`stat: cannot statx '${operand}': No such file or directory`);
        continue;
      }
      const bits = parseMode(node.mode);
      const octal = `0${bits.special}${bits.user}${bits.group}${bits.other}`;
      out.push(`  File: ${operand}`);
      out.push(
        `  Size: ${sizeOf(node)}\tBlocks: 8\tIO Block: 4096\t${
          node.kind === 'directory'
            ? 'directory'
            : node.kind === 'symlink'
              ? 'symbolic link'
              : 'regular file'
        }`,
      );
      out.push(
        `Access: (${octal}/${formatModeString(node)})  Uid: (${node.owner})   Gid: (${node.group})`,
      );
      // GNU prints `2026-08-14 05:14:00.000000000 +0000`. `toISOString()` gives
      // a `T` and a `Z`, which is a timestamp format `stat` has never printed.
      const when = new Date(node.mtime).toISOString();
      out.push(`Modify: ${when.slice(0, 10)} ${when.slice(11, 19)}.000000000 +0000`);
    }

    return lines(out);
  },
};

/**
 * Renders a walked path the way the caller asked for it.
 *
 * `grep -r x .` should label hits `./notes/one.txt`, not with the absolute
 * path the walk produced.
 */
function relabel(operand: string, base: string, path: string): string {
  if (path === base) return operand;
  const suffix = path.slice(base.length).replace(/^\//, '');
  return operand.endsWith('/') ? `${operand}${suffix}` : `${operand}/${suffix}`;
}

const grep: CommandSpec = {
  name: 'grep',
  summary: 'print lines matching a pattern',
  synopsis: 'grep [-i] [-v] [-n] [-c] [-r] [-w] [-o] [-l] [-A|-B|-C N] PATTERN [FILE...]',
  valueFlags: ['A', 'B', 'C'],
  knownFlags: [
    'i',
    'v',
    'n',
    'c',
    'r',
    'R',
    'w',
    'o',
    'l',
    'L',
    'E',
    'F',
    'h',
    'H',
    'q',
    'A',
    'B',
    'C',
  ],
  knownLongFlags: [
    'ignore-case',
    'invert-match',
    'line-number',
    'count',
    'recursive',
    'word-regexp',
    'only-matching',
    'files-with-matches',
    'files-without-match',
    'extended-regexp',
    'fixed-strings',
    'no-filename',
    'with-filename',
    'quiet',
  ],
  readsStdin: true,
  run: (ctx) => {
    const [rawPattern, ...fileOperands] = ctx.args;
    if (rawPattern === undefined) {
      throw new UsageError('usage: grep [OPTION]... PATTERN [FILE]...');
    }

    const ignoreCase = hasFlag(ctx.flags, 'i', 'ignore-case');
    const invert = hasFlag(ctx.flags, 'v', 'invert-match');
    const numbered = hasFlag(ctx.flags, 'n', 'line-number');
    const countOnly = hasFlag(ctx.flags, 'c', 'count');
    const recursive = hasFlag(ctx.flags, 'r', 'recursive') || hasFlag(ctx.flags, 'R');
    const wholeWord = hasFlag(ctx.flags, 'w', 'word-regexp');
    const onlyMatching = hasFlag(ctx.flags, 'o', 'only-matching');
    const listMatching = hasFlag(ctx.flags, 'l', 'files-with-matches');
    const listMissing = hasFlag(ctx.flags, 'L', 'files-without-match');
    const fixedStrings = hasFlag(ctx.flags, 'F', 'fixed-strings');
    const quiet = hasFlag(ctx.flags, 'q', 'quiet');
    const hideLabel = hasFlag(ctx.flags, 'h', 'no-filename');
    const forceLabel = hasFlag(ctx.flags, 'H', 'with-filename');

    const context = Number.parseInt(ctx.flags.values.C ?? '', 10);
    const after = Number.isNaN(context) ? Number.parseInt(ctx.flags.values.A ?? '', 10) : context;
    const before = Number.isNaN(context) ? Number.parseInt(ctx.flags.values.B ?? '', 10) : context;
    const linesAfter = Number.isNaN(after) ? 0 : after;
    const linesBefore = Number.isNaN(before) ? 0 : before;

    /*
     * -F takes the pattern literally, and -w anchors it to word boundaries.
     * Both were accepted and ignored, so `grep -w is` matched "distribution".
     *
     * Without -E the pattern is a **basic** regular expression, where `|` and
     * `+` are ordinary characters — which is what real grep does, and is the
     * reason `grep 'a\|b'` means alternation while `grep 'a|b'` does not.
     */
    const extended = hasFlag(ctx.flags, 'E', 'extended-regexp');
    const translated = posixToJs(
      rawPattern,
      // -F escapes everything, so the dialect no longer matters.
      extended || fixedStrings,
    );
    const patternBody = fixedStrings
      ? rawPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      : translated;
    const pattern = wholeWord ? `\\b(?:${patternBody})\\b` : patternBody;

    const regex = compilePattern(pattern, ignoreCase ? 'gi' : 'g');
    if (!regex) return fail(`grep: ${rawPattern}: invalid regular expression`, 2);

    const sources: { label: string; content: string }[] = [];
    const errors: string[] = [];

    if (fileOperands.length === 0) {
      sources.push({ label: '', content: ctx.stdin });
    } else if (recursive) {
      for (const operand of fileOperands) {
        const base = pathOf(ctx, operand);
        for (const { path, node, denied } of ctx.fs.walk(base, access(ctx, 'grep'))) {
          if (denied) {
            errors.push(`grep: ${relabel(operand, base, path)}: Permission denied`);
            continue;
          }
          if (node.kind !== 'file') continue;
          // Real grep labels a hit the way you asked for it: search `.` and
          // the labels start with `./`, not with the absolute path.
          const label = relabel(operand, base, path);
          try {
            // Reading `node.content` directly would walk straight past the
            // permission bits — `grep -r` must be refused wherever `cat` is.
            sources.push({ label, content: ctx.fs.readFile(path, access(ctx, 'grep')) });
          } catch {
            errors.push(`grep: ${label}: Permission denied`);
          }
        }
      }
    } else {
      for (const operand of fileOperands) {
        try {
          const node = ctx.fs.mustLookup(pathOf(ctx, operand), access(ctx, 'grep'));
          if (isDirectory(node)) {
            errors.push(`grep: ${operand}: Is a directory`);
            continue;
          }
          sources.push({
            label: operand,
            content: ctx.fs.readFile(pathOf(ctx, operand), access(ctx, 'grep')),
          });
        } catch (error) {
          // The filesystem names the resolved path; grep names the operand.
          const reason = error instanceof Error ? (error.message.split(': ').pop() ?? '') : '';
          errors.push(`grep: ${operand}: ${reason}`);
        }
      }
    }

    // A recursive search always names the file, even when only one matched:
    // you asked about a tree, so "which file" is part of the answer.
    const showLabel = forceLabel || (!hideLabel && (sources.length > 1 || recursive));
    const out: string[] = [];
    let matches = 0;

    for (const source of sources) {
      const sourceLines = toLines(source.content);
      const hits = sourceLines.map((line) => {
        regex.lastIndex = 0;
        return invert ? !regex.test(line) : regex.test(line);
      });
      const hitCount = hits.filter(Boolean).length;
      matches += hitCount;

      if (countOnly) {
        const label = showLabel && source.label ? `${ansi.magenta(source.label)}:` : '';
        out.push(`${label}${hitCount}`);
        continue;
      }
      // -l and -L answer with filenames only, and say each name once.
      if (listMatching || listMissing) {
        const wanted = listMatching ? hitCount > 0 : hitCount === 0;
        if (wanted && source.label) out.push(source.label);
        continue;
      }
      if (quiet) continue;

      /*
       * Context lines. A gap between two groups is marked `--`, exactly as
       * real grep does, so a learner can tell two separate hits from one run
       * of lines. A context line is joined with `-` instead of `:`.
       */
      const wanted = new Set<number>();
      hits.forEach((hit, index) => {
        if (!hit) return;
        for (let offset = -linesBefore; offset <= linesAfter; offset += 1) {
          const target = index + offset;
          if (target >= 0 && target < sourceLines.length) wanted.add(target);
        }
      });

      const showGaps = linesBefore > 0 || linesAfter > 0;
      let previous = -1;
      for (const index of [...wanted].sort((a, b) => a - b)) {
        const line = sourceLines[index]!;
        // `--` marks a gap between context groups. With no context asked for
        // there are no groups, and real grep prints no separators at all.
        if (showGaps && previous !== -1 && index > previous + 1) out.push('--');
        previous = index;

        const isHit = hits[index] === true;
        const separator = isHit ? ':' : '-';
        const prefix =
          (showLabel && source.label ? `${ansi.magenta(source.label)}${separator}` : '') +
          (numbered ? `${ansi.green(String(index + 1))}${separator}` : '');

        // -o prints the matching text rather than the line holding it, one
        // match per line. It used to print the whole line, which is the answer
        // to a different question.
        if (onlyMatching && isHit && !invert) {
          regex.lastIndex = 0;
          for (const found of line.match(regex) ?? []) out.push(prefix + ansi.match(found));
          continue;
        }

        regex.lastIndex = 0;
        const rendered =
          invert || !isHit ? line : line.replace(regex, (found) => ansi.match(found));
        out.push(prefix + rendered);
      }
    }

    const body = lines(out);
    const code = matches > 0 ? 0 : 1;
    if (errors.length > 0) {
      return { stdout: body.stdout, stderr: `${errors.join('\n')}\n`, code: 2 };
    }
    return { ...body, code };
  },
};

const man: CommandSpec = {
  name: 'man',
  summary: 'read the manual page for a command',
  synopsis: 'man [-k KEYWORD] [SECTION] PAGE',
  knownFlags: ['k'],
  run: (ctx) => {
    if (ctx.args.length === 0) {
      return fail('What manual page do you want?\nFor example, try "man man".', 1);
    }
    // `man -k` is apropos, and answering it with "No manual entry" taught the
    // opposite of the chapter that introduces both.
    if (hasFlag(ctx.flags, 'k')) return apropos.run(ctx);
    const [first, second] = ctx.args;
    const key = second ? `${second}.${first}` : first!;

    const page = getManPage(key);
    if (page) return ok(`${page}\n`);

    /*
     * Fall back to a page built from the command's own description.
     *
     * Only a handful of commands have a hand-written page, and "No manual
     * entry for mkdir" is the worst answer this sandbox could give a learner
     * inside a chapter about looking things up. A section number was asked for
     * explicitly, though, so that keeps the honest failure.
     */
    if (!second) {
      const command = getCommand(key);
      if (command) return ok(`${generateManPage(command)}\n`);
    }

    return fail(`No manual entry for ${ctx.args.join(' ')}`, 16);
  },
};

/** `ls (1)               - list directory contents` */
function whatisLine(command: { name: string; summary: string }): string {
  return `${padEnd(command.name, 16)} (1)  - ${command.summary}`;
}

const whatis: CommandSpec = {
  name: 'whatis',
  summary: 'show the one-line description of a command',
  synopsis: 'whatis COMMAND...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('whatis: what do you want to know about?');
    const rows = ctx.args.map((name) => {
      const command = getCommand(name);
      return command ? whatisLine(command) : `${name}: nothing appropriate.`;
    });
    return lines(rows);
  },
};

const apropos: CommandSpec = {
  name: 'apropos',
  summary: 'search for commands by what they do',
  synopsis: 'apropos KEYWORD',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('apropos: what should I search for?');
    const needle = ctx.args.join(' ').toLowerCase();

    // Name and description both, because "how do I copy a file" should find
    // `cp` even though the word "copy" is not in its name.
    const matches = allCommands().filter(
      (command) => command.name.includes(needle) || command.summary.toLowerCase().includes(needle),
    );

    if (matches.length === 0) return fail(`${ctx.args.join(' ')}: nothing appropriate.`, 1);
    return lines(matches.map(whatisLine));
  },
};

export const inspectCommands: CommandSpec[] = [
  cat,
  head,
  tail,
  wc,
  fileCommand,
  stat,
  grep,
  man,
  whatis,
  apropos,
];
