import { useCallback, useState } from 'react';
import type { TdsSavedPortalAccount } from '@/chat-session/_internal/ConnectionCard';
import type { TdsLiveSource } from '@/chat-session/domain';

export type TdsUploadStoryState = {
  sources: TdsLiveSource[];
  staged: Partial<Record<TdsLiveSource, { name: string; count: number }>>;
  current: Partial<Record<TdsLiveSource, string | undefined>>;
  uploading: TdsLiveSource | null;
  errors: Partial<Record<TdsLiveSource, string>>;
  canCompare: boolean;
  savedPortalAccounts: TdsSavedPortalAccount[];
  onSavePortalAccount: (account: TdsSavedPortalAccount) => void;
  onSelect: (source: TdsLiveSource, files: FileList) => void;
  onAddStatement: () => void;
  onConnectStatement: (credentialLabel?: string) => void;
  onRemove: (source: TdsLiveSource) => void;
  onConfirm: () => void;
};

const defaultSources: TdsLiveSource[] = ['statement'];

export function useTdsUploadStoryState(preset?: 'empty' | 'staged' | 'error' | 'uploading'): TdsUploadStoryState {
  const [staged, setStaged] = useState<Partial<Record<TdsLiveSource, { name: string; count: number }>>>(
    preset === 'staged' || preset === 'error' ? { statement: { name: 'form-26as-q3.csv', count: 412 } } : {},
  );
  const [uploading, setUploading] = useState<TdsLiveSource | null>(preset === 'uploading' ? 'statement' : null);
  const [errors, setErrors] = useState<Partial<Record<TdsLiveSource, string>>>(
    preset === 'error' ? { statement: 'Could not parse TDS rows for Q3.' } : {},
  );
  const [savedPortalAccounts, setSavedPortalAccounts] = useState<TdsSavedPortalAccount[]>([
    { id: 'acct-1', label: 'CA desk', username: 'demo@example.com', password: '••••' },
  ]);

  const onSelect = useCallback((source: TdsLiveSource, files: FileList) => {
    const file = files[0];
    if (!file) return;
    setErrors((prev) => ({ ...prev, [source]: undefined }));
    setUploading(source);
    window.setTimeout(() => {
      setUploading(null);
      setStaged((prev) => ({
        ...prev,
        [source]: { name: file.name, count: 128 },
      }));
    }, 600);
  }, []);

  const onRemove = useCallback((source: TdsLiveSource) => {
    setStaged((prev) => {
      const next = { ...prev };
      delete next[source];
      return next;
    });
    setErrors((prev) => ({ ...prev, [source]: undefined }));
  }, []);

  return {
    sources: defaultSources,
    staged,
    current: {},
    uploading,
    errors,
    canCompare: Boolean(staged.statement && !uploading && !errors.statement),
    savedPortalAccounts,
    onSavePortalAccount: (account) => setSavedPortalAccounts((list) => [...list, account]),
    onSelect,
    onAddStatement: () => undefined,
    onConnectStatement: () => undefined,
    onRemove,
    onConfirm: () => undefined,
  };
}
