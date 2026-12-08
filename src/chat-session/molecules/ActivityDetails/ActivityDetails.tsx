import type { ReactNode } from 'react';

export type ActivityDetailsProps = {
  rows: ReadonlyArray<readonly [string, ReactNode]>;
};

/**
 * Label–value grid used inside chat cards (finance, collections, portal steps).
 */
function ActivityDetails({ rows }: ActivityDetailsProps) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-p-sm">
      {rows.map(([label, value]) => (
        <div className="contents" key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

ActivityDetails.displayName = 'ActivityDetails';

export { ActivityDetails };
