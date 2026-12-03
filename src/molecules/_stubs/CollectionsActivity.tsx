import type { ReactNode } from "react";

export type ActivityDetailsProps = {
  rows?: string[][];
  children?: ReactNode;
};

export function ActivityDetails({ rows, children }: ActivityDetailsProps) {
  if (rows?.length) {
    return (
      <dl className="space-y-1 text-p-xs">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return <div>{children}</div>;
}