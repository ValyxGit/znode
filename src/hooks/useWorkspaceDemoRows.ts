import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { workspaceSeed } from '../shared/workspaceSeedPolicy';

/** Reference fixtures are visible only in populated demo workspaces. */
export function useWorkspaceDemoRows<T>(demo: T[]): T[] {
  const { activeCustomerId } = useApp();
  return useMemo(() => workspaceSeed(activeCustomerId, demo, []), [activeCustomerId, demo]);
}
