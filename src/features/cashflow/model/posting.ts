export interface PostingReceipt {
  id: string;
  transactionDate: string;
  reference: string;
  amount: number;
  availableForPosting: number;
  postedReceipt: number;
  postingStatus: 'Unposted' | 'Partially Posted';
  bank: string;
  category: string;
  hasAiSuggestion?: boolean;
}
