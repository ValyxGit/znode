import { describe, expect, it, vi } from 'vitest';
import { createRecentOperationsStore, type RecentOperationDocument } from './recentOperations';

const document: RecentOperationDocument = {
  id: 'inv1',
  number: 'INV-001',
  type: 'Invoice',
  customerName: 'Acme Holdings',
  date: '04 Nov 2026',
  netPayable: 2500,
  currency: 'INR',
};

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<void>((success, failure) => {
    resolve = success;
    reject = failure;
  });
  return { promise, resolve, reject };
}

const settle = async () => {
  for (let index = 0; index < 6; index++) await Promise.resolve();
};

describe('recent operations', () => {
  it('keeps stable snapshots and waits for the executor before reporting success', async () => {
    const store = createRecentOperationsStore();
    const work = deferred();
    const execute = vi.fn(() => work.promise);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
    expect(store.enqueue('fynd', 'invoices', [document], execute)).toBe(1);
    expect(execute).not.toHaveBeenCalled();
    const queued = store.getSnapshot();
    await settle();
    expect(store.getSnapshot()).toBe(queued);
    expect(queued[0].status).toBe('in-progress');
    work.resolve();
    await settle();
    expect(store.getSnapshot()[0].status).toBe('succeeded');
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    store.enqueue('fynd', 'invoices', [{ ...document, id: 'inv2' }], async () => {});
    await settle();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('deduplicates pending documents within a scope and workspace only', async () => {
    const store = createRecentOperationsStore();
    const work = deferred();
    const execute = vi.fn(() => work.promise);
    expect(store.enqueue('fynd', 'invoices', [document, document], execute)).toBe(1);
    expect(store.enqueue('fynd', 'invoices', [document], execute)).toBe(0);
    expect(store.enqueue('other', 'invoices', [document], execute)).toBe(1);
    expect(store.enqueue('fynd', 'debit-notes', [document], execute)).toBe(1);
    await settle();
    expect(execute).toHaveBeenCalledTimes(3);
    expect(store.getSnapshot().filter((item) => item.workspaceId === 'other')).toHaveLength(1);
    work.resolve();
    await settle();
    expect(store.enqueue('fynd', 'invoices', [document], async () => {})).toBe(1);
    await settle();
  });

  it('records partial failures with reasons and preserves the queued document snapshot', async () => {
    const store = createRecentOperationsStore();
    const source = { ...document };
    const first = deferred();
    const second = deferred();
    store.enqueue('fynd', 'invoices', [source, { ...document, id: 'inv2' }], (item) =>
      item.id === document.id ? first.promise : second.promise,
    );
    source.customerName = 'Changed after submission';
    source.netPayable = 1;
    await settle();
    second.reject(new Error('Document is no longer a draft'));
    await settle();
    expect(store.getSnapshot().find((item) => item.document.id === 'inv2')).toMatchObject({
      status: 'failed',
      error: 'Document is no longer a draft',
    });
    const pending = store.getSnapshot().find((item) => item.document.id === document.id);
    expect(pending).toMatchObject({ status: 'in-progress', document });
    first.resolve();
    await settle();
    expect(store.getSnapshot().map((item) => item.status)).toEqual(['succeeded', 'failed']);
  });

  it('records synchronous executor failures and allows a later attempt', async () => {
    const store = createRecentOperationsStore();
    store.enqueue('fynd', 'credit-notes', [document], () => {
      throw new Error('Select a customer before finalising');
    });
    await settle();
    expect(store.getSnapshot()[0]).toMatchObject({
      status: 'failed',
      error: 'Select a customer before finalising',
    });
    expect(store.enqueue('fynd', 'credit-notes', [document], async () => {})).toBe(1);
    await settle();
    expect(store.getSnapshot()[0].status).toBe('succeeded');
    expect(store.getSnapshot()[1].status).toBe('failed');
  });
});
