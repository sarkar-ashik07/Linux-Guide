/**
 * Looking at files: cat, head, tail, wc, file, stat, grep, man.
 */

import * as ansi from '../ansi';
import { UsageError } from '../errors';
import { formatModeString, parseMode } from '../fs/permissions';
import { getManPage } from '../manpages';
import { hasFlag, numericFlag } from '../parser/flags';
import type { CommandSpec } from '../types';
import { isDirectory, sizeOf } from './guards';
import {
  access,
  compilePattern,
  fail,
  lines,
  ok,
  padStart,
  pathOf,
  readOperands,
  toLines,
} from './helpers';

const cat: CommandSpec = {
  name: 'cat',
  summary: 'print the contents of a file',
  synopsis: 'cat [-n] [FILE...]',
  readsStdin: true,
  run: (ctx) => {
    const numbered = hasFlag(ctx.flags, 'n', 'number');
    const chunks = readOperands(ctx, 'cat').map((source) => source.content);
    const body = chunks.join('');
    if (!numbered) return ok(body);
    return lines(toLines(body).map((line, index) => `${padStart(String(index + 1), 6)}\t${line}`));
  },
};

const head: CommandSpec = {
  name: 'head',
  summary: 'print the first lines of a file',
  synopsis: 'head [-n COUNT] [FILE...]',
  valueFlags: ['n'],
  readsStdin: true,
  run: (ctx) => {
    const count = numericFlag(ctx.flags, 'n', 10);
    const body = readOperands(ctx, 'head')
      .map((source) => source.content)
      .join('');
    return lines(toLines(body).slice(0, count));
  },
};

const tail: CommandSpec = {
  name: 'tail',
  summary: 'print the last lines of a file',
  synopsis: 'tail [-n COUNT] [FILE...]',
  valueFlags: ['n'],
  readsStdin: true,
  run: (ctx) => {
    const count = numericFlag(ctx.flags, 'n', 10);
    const body = readOperands(ctx, 'tail')
      .map((source) => source.content)
      .join('');
    return lines(toLines(body).slice(-count));
  },
};

const wc: CommandSpec = {
  name: 'wc',
  summary: 'count lines, words and bytes',
  synopsis: 'wc [-l] [-w] [-c] [FILE...]',
  readsStdin: true,
  run: (ctx) => {
    const onlyLines = hasFlag(ctx.flags, 'l');
    const onlyWords = hasFlag(ctx.flags, 'w');
    const onlyBytes = hasFlag(ctx.flags, 'c');

    const rows = readOperands(ctx, 'wc').map(({ content, label }) => {
      const lineCount = toLines(content).length;
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      const byteCount = content.length;

      if (onlyLines) return `${padStart(String(lineCount), 6)}${label ? ` ${label}` : ''}`;
      if (onlyWords) return `${padStart(String(wordCount), 6)}${label ? ` ${label}` : ''}`;
      if (onlyBytes) return `${padStart(String(byteCount), 6)}${label ? ` ${label}` : ''}`;
      return `${padStart(String(lineCount), 6)}${padStart(String(wordCount), 7)}${padStart(
        String(byteCount),
        8,
      )}${label ? ` ${label}` : ''}`;
    });

    return lines(rows);
  },
};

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
      if (node.content.startsWith('ELF')) {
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
      out.push(`Modify: ${new Date(node.mtime).toISOString()}`);
    }

    return lines(out);
  },
};

const grep: CommandSpec = {
  name: 'grep',
  summary: 'print lines matching a pattern',
  synopsis: 'grep [-i] [-v] [-n] [-c] [-r] PATTERN [FILE...]',
  readsStdin: true,
  run: (ctx) => {
    const [pattern, ...fileOperands] = ctx.args;
    if (pattern === undefined) {
      throw new UsageError('usage: grep [OPTION]... PATTERN [FILE]...');
    }

    const ignoreCase = hasFlag(ctx.flags, 'i', 'ignore-case');
    const invert = hasFlag(ctx.flags, 'v', 'invert-match');
    const numbered = hasFlag(ctx.flags, 'n', 'line-number');
    const countOnly = hasFlag(ctx.flags, 'c', 'count');
    const recursive = hasFlag(ctx.flags, 'r', 'recursive');

    const regex = compilePattern(pattern, ignoreCase ? 'gi' : 'g');
    if (!regex) return fail(`grep: ${pattern}: invalid regular expression`, 2);

    const sources: { label: string; content: string }[] = [];
    const errors: string[] = [];

    if (fileOperands.length === 0) {
      sources.push({ label: '', content: ctx.stdin });
    } else if (recursive) {
      for (const operand of fileOperands) {
        for (const { path, node } of ctx.fs.walk(pathOf(ctx, operand), access(ctx, 'grep'))) {
          if (node.kind !== 'file') continue;
          sources.push({ label: path, content: node.content });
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
          errors.push(error instanceof Error ? error.message : String(error));
        }
      }
    }

    const showLabel = sources.length > 1;
    const out: string[] = [];
    let matches = 0;

    for (const source of sources) {
      toLines(source.content).forEach((line, index) => {
        regex.lastIndex = 0;
        const hit = regex.test(line);
        if (invert ? hit : !hit) return;
        matches += 1;
        if (countOnly) return;

        const prefix =
          (showLabel && source.label ? `${ansi.magenta(source.label)}:` : '') +
          (numbered ? `${ansi.green(String(index + 1))}:` : '');
        regex.lastIndex = 0;
        const rendered = invert ? line : line.replace(regex, (found) => ansi.match(found));
        out.push(prefix + rendered);
      });
    }

    const body = countOnly ? lines([String(matches)]) : lines(out);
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
  synopsis: 'man [SECTION] PAGE',
  run: (ctx) => {
    if (ctx.args.length === 0) {
      return fail('What manual page do you want?\nFor example, try "man man".', 1);
    }
    const [first, second] = ctx.args;
    const key = second ? `${second}.${first}` : first!;
    const page = getManPage(key);
    if (!page) return fail(`No manual entry for ${ctx.args.join(' ')}`, 16);
    return ok(`${page}\n`);
  },
};

export const inspectCommands: CommandSpec[] = [cat, head, tail, wc, fileCommand, stat, grep, man];
