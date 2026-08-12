'use client';

import { createLabShell, stripAnsi, type Shell } from '@linuxguide/vsh';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CLEAR_SCREEN, parseAnsiLines, type AnsiSpan } from '@/lib/ansi';

export interface CommandRun {
  line: string;
  /** stdout with escape codes removed — what objective checks receive. */
  output: string;
  /** stderr with escape codes removed. Error messages are teachable content. */
  errorOutput: string;
  shell: Shell;
}

interface TerminalLine {
  id: number;
  kind: 'input' | 'stdout' | 'stderr' | 'system';
  spans: AnsiSpan[];
  prompt?: string;
}

const COLOR_CLASS: Record<string, string> = {
  red: 'text-[#e58366]',
  green: 'text-[#9cc98a]',
  yellow: 'text-[#e9be7c]',
  blue: 'text-[#7fb0d8]',
  magenta: 'text-[#c79bd8]',
  cyan: 'text-[#7fd8cf]',
  white: 'text-[#f0e8db]',
};

export function Terminal({
  onCommand,
  height = 'h-[22rem]',
  startingDirectory,
  label = 'sandbox',
}: {
  onCommand?: ((run: CommandRun) => void) | undefined;
  height?: string;
  /** Explicitly nullable: a lesson without a `cwd` passes undefined through. */
  startingDirectory?: string | undefined;
  label?: string;
}) {
  const shell = useMemo(() => {
    const created = createLabShell();
    if (startingDirectory) created.execute(`cd ${startingDirectory}`);
    return created;
  }, [startingDirectory]);

  const [lines, setLines] = useState<TerminalLine[]>(() => [
    {
      id: 0,
      kind: 'system',
      spans: [{ text: 'Linux practice shell', bold: false, color: 'green' }],
    },
    {
      id: 1,
      kind: 'system',
      spans: [
        {
          text: "Type 'help' for the command list. This is a simulation, not your real machine.",
          bold: false,
          color: null,
        },
      ],
    },
  ]);
  const [prompt, setPrompt] = useState(shell.prompt);
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const nextId = useRef(2);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const append = useCallback((additions: Omit<TerminalLine, 'id'>[]) => {
    setLines((current) => [
      ...current,
      ...additions.map((line) => ({ ...line, id: nextId.current++ })),
    ]);
  }, []);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [lines]);

  const submit = useCallback(() => {
    const line = input;
    setInput('');
    setHistoryIndex(null);

    const submittedPrompt = shell.prompt;
    const result = shell.execute(line);

    // `clear` emits a real erase sequence rather than a magic flag, so the
    // renderer stays a plain ANSI consumer.
    if (CLEAR_SCREEN.test(result.stdout)) {
      setLines([]);
    } else {
      append([
        {
          kind: 'input',
          spans: [{ text: line, bold: false, color: null }],
          prompt: submittedPrompt,
        },
        ...parseAnsiLines(result.stdout).map((spans) => ({ kind: 'stdout' as const, spans })),
        ...parseAnsiLines(result.stderr).map((spans) => ({ kind: 'stderr' as const, spans })),
      ]);
    }

    setPrompt(shell.prompt);

    // Fires for every command, `clear` included — an objective must never be
    // impossible to satisfy just because its command also wiped the screen.
    // Both streams are passed: a lesson about error messages needs stderr.
    onCommand?.({
      line: line.trim(),
      output: stripAnsi(result.stdout),
      errorOutput: stripAnsi(result.stderr),
      shell,
    });
  }, [append, input, onCommand, shell]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      const { history } = shell.session;

      if (event.key === 'Enter') {
        event.preventDefault();
        submit();
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (history.length === 0) return;
        const index = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(index);
        setInput(history[index] ?? '');
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (historyIndex === null) return;
        const index = historyIndex + 1;
        if (index >= history.length) {
          setHistoryIndex(null);
          setInput('');
          return;
        }
        setHistoryIndex(index);
        setInput(history[index] ?? '');
        return;
      }
      if (event.key === 'l' && event.ctrlKey) {
        event.preventDefault();
        setLines([]);
      }
    },
    [historyIndex, shell, submit],
  );

  return (
    <div className="border-line bg-term-bg overflow-hidden rounded border shadow-sm">
      <div className="bg-term-chrome text-term-dim flex items-center gap-3 border-b border-[#2c2419] px-3 py-2 font-mono text-[11px]">
        <span className="size-2.5 rounded-full bg-[#3a2f21]" aria-hidden />
        <span className="tracking-wider">ash@linux-box: {label}</span>
        <span className="ml-auto text-[10px] opacity-75">↑ history · Ctrl-L clear</span>
      </div>

      <div
        ref={scrollRef}
        className={`term-scroll text-term-fg overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed ${height}`}
        onClick={() => inputRef.current?.focus()}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {lines.map((line) => (
          <div key={line.id} className="whitespace-pre-wrap break-words">
            {line.prompt ? <span className="text-term-dim">{line.prompt}</span> : null}
            {line.spans.map((span, index) => (
              <span
                key={index}
                className={[
                  span.bold ? 'font-bold' : '',
                  line.kind === 'stderr' ? 'text-[#e58366]' : (COLOR_CLASS[span.color ?? ''] ?? ''),
                  line.kind === 'system' && span.color === null ? 'text-term-dim italic' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {span.text}
              </span>
            ))}
          </div>
        ))}

        <div className="flex items-center gap-2">
          <label htmlFor="terminal-input" className="text-term-dim shrink-0">
            {prompt}
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent font-mono text-[13px] outline-none"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Terminal input"
          />
        </div>
      </div>
    </div>
  );
}
