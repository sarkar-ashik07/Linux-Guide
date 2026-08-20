'use client';

import { SqlConsole, type QueryRun } from '@/components/sql/SqlConsole';
import { Dock } from './Dock';

/** The database, docked beside a SQL lesson. */
export function SqlConsoleDock({
  label,
  onQuery,
}: {
  label: string;
  onQuery: (run: QueryRun) => void;
}) {
  return (
    <Dock
      ariaLabel="Practice database"
      title="Practice database — try anything you read"
      openLabel="Open database"
      closeLabel="Hide database"
      icon="⌗"
    >
      <SqlConsole onQuery={onQuery} label={label} height="h-[42vh] xl:h-[calc(100dvh-11rem)]" />
    </Dock>
  );
}
