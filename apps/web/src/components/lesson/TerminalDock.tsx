'use client';

import { Terminal, type CommandRun } from '@/components/terminal/Terminal';
import { Dock } from './Dock';

/** The shell, docked beside a Linux lesson. */
export function TerminalDock({
  label,
  startingDirectory,
  onCommand,
}: {
  label: string;
  startingDirectory?: string | undefined;
  onCommand: (run: CommandRun) => void;
}) {
  return (
    <Dock
      ariaLabel="Practice terminal"
      title="Practice terminal — try anything you read"
      openLabel="Open terminal"
      closeLabel="Hide terminal"
      icon="⌨"
    >
      <Terminal
        onCommand={onCommand}
        startingDirectory={startingDirectory}
        label={label}
        height="h-[42vh] xl:h-[calc(100dvh-11rem)]"
      />
    </Dock>
  );
}
