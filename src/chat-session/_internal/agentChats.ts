export type AgentChat = 'demo' | 'finance' | 'collections' | 'northstar' | 'apex-ledger' | 'schedule' | 'balances';

export const agentChatTitles: Record<AgentChat, string> = {
  demo: 'Demo workflow',
  finance: 'Finance review',
  collections: 'Collections follow-up',
  northstar: 'Northstar ledger review',
  'apex-ledger': 'Apex ledger review',
  schedule: 'Schedule task',
  balances: 'Balance review',
};
