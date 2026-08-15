/**
 * The text-processing toolkit: sort, uniq, cut, tr, sed, awk, nl, rev.
 *
 * These are the commands that turn a shell into a data tool, and they are the
 * heart of log analysis. Each reads stdin when given no file operand, so the
 * pipeline lessons work exactly as they do on a real machine.
 */

import { UsageError } from '../errors';
import { hasFlag, flagValue } from '../parser/flags';
import { posixToJs } from '../parser/regex';
import type { CommandContext, CommandSpec } from '../types';
import { compilePattern, fail, lines, ok, padStart, readOperands, toLines } from './helpers';

/** Input for a filter: joined file operands, or stdin. */
function inputLines(ctx: CommandContext, command: string): string[] {
  const body = readOperands(ctx, command)
    .map((source) => source.content)
    .join('');
  return toLines(body);
}

const sort: CommandSpec = {
  name: 'sort',
  summary: 'sort lines',
  synopsis: 'sort [-n] [-r] [-u] [-f] [-t SEP] [-k FIELD] [FILE...]',
  valueFlags: ['k', 't'],
  knownFlags: ['n', 'r', 'u', 'f', 'k', 't'],
  knownLongFlags: ['numeric-sort', 'reverse', 'unique', 'ignore-case'],
  readsStdin: true,
  run: (ctx) => {
    const numeric = hasFlag(ctx.flags, 'n', 'numeric-sort');
    const reverse = hasFlag(ctx.flags, 'r', 'reverse');
    const unique = hasFlag(ctx.flags, 'u', 'unique');
    const foldCase = hasFlag(ctx.flags, 'f', 'ignore-case');
    const separator = ctx.flags.values.t ?? null;
    const keyField = ctx.flags.values.k ? Number.parseInt(ctx.flags.values.k, 10) : null;

    const keyOf = (line: string): string => {
      if (keyField === null) return line;
      const fields = separator ? line.split(separator) : line.trim().split(/\s+/);
      return fields[keyField - 1] ?? '';
    };

    let sorted = [...inputLines(ctx, 'sort')].sort((a, b) => {
      const left = foldCase ? keyOf(a).toLowerCase() : keyOf(a);
      const right = foldCase ? keyOf(b).toLowerCase() : keyOf(b);
      if (numeric) {
        const difference = (Number.parseFloat(left) || 0) - (Number.parseFloat(right) || 0);
        if (difference !== 0) return difference;
      }
      return left.localeCompare(right, 'en');
    });

    if (reverse) sorted.reverse();
    if (unique) sorted = sorted.filter((line, index) => index === 0 || line !== sorted[index - 1]);
    return lines(sorted);
  },
};

const uniq: CommandSpec = {
  name: 'uniq',
  summary: 'collapse adjacent duplicate lines',
  synopsis: 'uniq [-c] [-d] [-u] [-i] [FILE...]',
  knownFlags: ['c', 'd', 'u', 'i'],
  knownLongFlags: ['count', 'repeated', 'unique', 'ignore-case'],
  readsStdin: true,
  run: (ctx) => {
    const withCounts = hasFlag(ctx.flags, 'c', 'count');
    const onlyDuplicates = hasFlag(ctx.flags, 'd', 'repeated');
    const onlyUnique = hasFlag(ctx.flags, 'u', 'unique');
    const foldCase = hasFlag(ctx.flags, 'i', 'ignore-case');
    const same = (a: string, b: string): boolean =>
      foldCase ? a.toLowerCase() === b.toLowerCase() : a === b;

    const groups: { value: string; count: number }[] = [];
    for (const line of inputLines(ctx, 'uniq')) {
      const last = groups.at(-1);
      if (last !== undefined && same(last.value, line)) last.count += 1;
      else groups.push({ value: line, count: 1 });
    }

    const selected = groups.filter((group) => {
      if (onlyDuplicates) return group.count > 1;
      if (onlyUnique) return group.count === 1;
      return true;
    });

    return lines(
      selected.map((group) =>
        withCounts ? `${padStart(String(group.count), 7)} ${group.value}` : group.value,
      ),
    );
  },
};

const cut: CommandSpec = {
  name: 'cut',
  summary: 'select fields or characters from each line',
  synopsis: 'cut -d DELIM -f LIST [FILE...] | cut -c LIST [FILE...]',
  valueFlags: ['d', 'f', 'c'],
  knownFlags: ['d', 'f', 'c', 's'],
  knownLongFlags: ['delimiter', 'fields', 'characters', 'only-delimited'],
  readsStdin: true,
  run: (ctx) => {
    const delimiter = flagValue(ctx.flags, 'd', '\t');
    const fieldSpec = ctx.flags.values.f;
    const charSpec = ctx.flags.values.c;
    if (!fieldSpec && !charSpec) {
      throw new UsageError('cut: you must specify a list of bytes, characters, or fields');
    }

    const indices = parseRangeList(fieldSpec ?? charSpec ?? '1');
    // -s drops lines with no delimiter at all, instead of echoing them whole.
    const onlyDelimited = hasFlag(ctx.flags, 's', 'only-delimited');

    return lines(
      inputLines(ctx, 'cut')
        .filter((line) => !onlyDelimited || charSpec !== undefined || line.includes(delimiter))
        .map((line) => {
          if (charSpec) return indices.map((index) => line[index - 1] ?? '').join('');
          const fields = line.split(delimiter);
          return indices
            .map((index) => fields[index - 1])
            .filter((value) => value !== undefined)
            .join(delimiter);
        }),
    );
  },
};

/** Parses `1,3-5` into `[1,3,4,5]`. */
function parseRangeList(specification: string): number[] {
  const result: number[] = [];
  for (const part of specification.split(',')) {
    const range = /^(\d+)-(\d+)$/.exec(part);
    if (range?.[1] && range[2]) {
      const start = Number.parseInt(range[1], 10);
      const end = Number.parseInt(range[2], 10);
      for (let value = start; value <= end; value += 1) result.push(value);
      continue;
    }
    const single = Number.parseInt(part, 10);
    if (!Number.isNaN(single)) result.push(single);
  }
  return result;
}

const tr: CommandSpec = {
  name: 'tr',
  summary: 'translate or delete characters',
  synopsis: 'tr [-d] [-s] SET1 [SET2]',
  knownFlags: ['d', 's'],
  knownLongFlags: ['delete', 'squeeze-repeats'],
  readsStdin: true,
  run: (ctx) => {
    const [set1 = '', set2 = ''] = ctx.args;
    const deleting = hasFlag(ctx.flags, 'd', 'delete');
    const squeezing = hasFlag(ctx.flags, 's', 'squeeze-repeats');
    const from = expandCharacterSet(set1);
    const to = expandCharacterSet(set2);

    return lines(
      toLines(ctx.stdin).map((line) => {
        const translated = [...line]
          .map((character) => {
            const index = from.indexOf(character);
            if (index === -1) return character;
            if (deleting) return '';
            // A short SET2 repeats its final character, as POSIX tr does.
            return to[index] ?? to.at(-1) ?? character;
          })
          .join('');
        if (!squeezing) return translated;
        // -s collapses a run of the same output character into one.
        const squeezeSet = deleting || set2 === '' ? from : to;
        return [...translated]
          .filter(
            (character, index, all) =>
              index === 0 || character !== all[index - 1] || !squeezeSet.includes(character),
          )
          .join('');
      }),
    );
  },
};

/** Expands `a-z` style ranges inside a tr set. */
function expandCharacterSet(set: string): string[] {
  const result: string[] = [];
  for (let index = 0; index < set.length; index += 1) {
    const current = set[index]!;
    const next = set[index + 1];
    const after = set[index + 2];
    if (next === '-' && after) {
      for (let code = current.charCodeAt(0); code <= after.charCodeAt(0); code += 1) {
        result.push(String.fromCharCode(code));
      }
      index += 2;
      continue;
    }
    result.push(current);
  }
  return result;
}

const sed: CommandSpec = {
  name: 'sed',
  summary: 'stream editor — substitution only in this emulator',
  synopsis: "sed [-E] 's/PATTERN/REPLACEMENT/[g]' [FILE...]",
  knownFlags: ['E'],
  knownLongFlags: ['regexp-extended'],
  readsStdin: true,
  run: (ctx) => {
    const script = ctx.args[0];
    if (!script) throw new UsageError('usage: sed EXPRESSION [FILE...]');

    const substitution = /^s\/((?:[^/\\]|\\.)*)\/((?:[^/\\]|\\.)*)\/(g?i?)$/.exec(script);
    if (!substitution?.[1]) {
      return fail("sed: this emulator supports substitution only, e.g. sed 's/old/new/g'", 2);
    }

    const [, pattern = '', replacement = '', modifiers = ''] = substitution;
    // sed reads a basic regular expression unless -E is given, exactly as grep
    // does. The two tools disagreeing about their own dialect would be worse
    // than either being wrong on its own.
    const source = posixToJs(pattern, hasFlag(ctx.flags, 'E', 'regexp-extended'));
    const regex = compilePattern(source, modifiers.includes('g') ? 'g' : '');
    if (!regex) return fail(`sed: -e expression #1, char 0: invalid regex`, 1);

    // The first operand is the script, so file operands start at index 1.
    const rest = { ...ctx, args: ctx.args.slice(1) };
    return lines(inputLines(rest, 'sed').map((line) => line.replace(regex, replacement)));
  },
};

const awk: CommandSpec = {
  name: 'awk',
  summary: 'field extraction — {print $N} in this emulator',
  synopsis: "awk [-F SEP] '{print $N}' [FILE...]",
  valueFlags: ['F'],
  knownFlags: ['F'],
  readsStdin: true,
  run: (ctx) => {
    const program = ctx.args[0];
    if (!program) throw new UsageError('usage: awk PROGRAM [FILE...]');

    const printMatch = /\{\s*print\s+(.+?)\s*\}/.exec(program);
    if (!printMatch?.[1]) {
      return fail("awk: this emulator supports '{print $N}' with an optional -F separator", 2);
    }

    const separatorFlag = ctx.flags.values.F;
    const fieldExpressions = printMatch[1].split(/\s*,\s*/);
    const rest = { ...ctx, args: ctx.args.slice(1) };

    return lines(
      inputLines(rest, 'awk').map((line) => {
        const fields = separatorFlag ? line.split(separatorFlag) : line.trim().split(/\s+/);
        return fieldExpressions
          .map((expression) => {
            if (expression === '$0') return line;
            const index = /^\$(\d+)$/.exec(expression);
            if (index?.[1]) return fields[Number.parseInt(index[1], 10) - 1] ?? '';
            if (expression === 'NF') return String(fields.length);
            if (/^"[^"]*"$|^'[^']*'$/.test(expression)) return expression.slice(1, -1);
            // Anything else — `$NF`, `$(i+1)`, a function call — is a program
            // this emulator cannot run. Echoing the text back was worse than
            // refusing: `{print $NF}` printed the literal string `$NF`.
            throw new UsageError(
              `awk: this emulator understands $0, $1..$N and NF, not '${expression}'`,
            );
          })
          .join(' ');
      }),
    );
  },
};

const nl: CommandSpec = {
  name: 'nl',
  summary: 'number lines',
  synopsis: 'nl [FILE...]',
  readsStdin: true,
  run: (ctx) =>
    lines(inputLines(ctx, 'nl').map((line, index) => `${padStart(String(index + 1), 6)}\t${line}`)),
};

const rev: CommandSpec = {
  name: 'rev',
  summary: 'reverse the characters of each line',
  synopsis: 'rev [FILE...]',
  readsStdin: true,
  run: (ctx) => lines(inputLines(ctx, 'rev').map((line) => [...line].reverse().join(''))),
};

const xargs: CommandSpec = {
  name: 'xargs',
  summary: 'turn stdin into arguments for another command',
  synopsis: 'xargs COMMAND',
  // xargs carries another command's flags, so it checks its own argv below.
  ownArgv: true,
  readsStdin: true,
  run: (ctx) => {
    if (ctx.argv.length === 0) return ok(ctx.stdin);
    // Everything after `xargs` is the command to run, so a flag here is one
    // this emulator has not implemented rather than one to pass along.
    const leading = ctx.argv[0]!;
    if (leading.startsWith('-')) {
      return fail(
        `xargs: this sandbox runs 'xargs COMMAND' with no options of its own.\n` +
          `Try: xargs ${ctx.argv.slice(1).join(' ') || 'COMMAND'}`,
      );
    }
    const operands = ctx.stdin.split(/\s+/).filter(Boolean);
    if (operands.length === 0) return ctx.exec(ctx.argv.join(' '));
    return ctx.exec(`${ctx.argv.join(' ')} ${operands.join(' ')}`);
  },
};

export const textCommands: CommandSpec[] = [sort, uniq, cut, tr, sed, awk, nl, rev, xargs];
