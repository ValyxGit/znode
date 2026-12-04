export const sampleChats = {
  tds: 'TDS reconciliation',
  finance: 'Finance investigation',
  collections: 'Apex collections',
  northstar: 'Northstar ledger reconciliation',
  schedule: 'Weekly collections list',
  balances: 'October balance confirmations',
  'apex-ledger': 'Apex ledger reconciliation',
} as const;

export type AgentChat = keyof typeof sampleChats;
