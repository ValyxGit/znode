import type { AiPostingBundle, AiPostingReadiness, AiPostingSuggestion } from '../aiPostingTypes';

export interface ActivityPostingPreflightResult {
  canPost: boolean;
  reason: string | null;
  postingTotalMinorUnits: string;
}

export type ActivityPostingActionId =
  | 'review'
  | 'resolve'
  | 'recheck'
  | 'retry-scan'
  | 'post'
  | 'retry-post'
  | 'back'
  | 'reject'
  | 'view-posted'
  | 'restore';

export type ActivityPostingActionState =
  | 'missing-details'
  | 'waiting'
  | 'needs-resolution'
  | 'ready'
  | 'reviewing'
  | 'submitting'
  | 'post-failed'
  | 'posted'
  | 'rejected';

export interface ActivityPostingAction {
  id: ActivityPostingActionId;
  label: string;
  disabled?: boolean;
}

export interface ActivityPostingActionPolicy {
  primary?: ActivityPostingAction;
  secondary?: ActivityPostingAction;
  tertiary?: ActivityPostingAction;
}

/**
 * One authoritative action policy for the Activity workflow. Each state gets
 * one forward action, at most one recovery/navigation action, and an optional
 * lifecycle action. Components render this policy instead of independently
 * deciding which combinations of Review, Retry and Post can coexist.
 */
export function getActivityPostingActionPolicy({
  state,
  postingAmount,
  issueCount = 0,
  canRestore = false,
}: {
  state: ActivityPostingActionState;
  postingAmount: string;
  issueCount?: number;
  canRestore?: boolean;
}): ActivityPostingActionPolicy {
  switch (state) {
    case 'missing-details':
      return { primary: { id: 'recheck', label: 'Recheck suggestion' } };
    case 'waiting':
      return { primary: { id: 'recheck', label: 'Recheck now' } };
    case 'needs-resolution':
      return issueCount > 0
        ? {
            primary: {
              id: 'resolve',
              label: `Resolve ${issueCount} issue${issueCount === 1 ? '' : 's'}`,
            },
            secondary: { id: 'retry-scan', label: 'Retry scan' },
            tertiary: { id: 'reject', label: 'Reject suggestion' },
          }
        : {
            primary: { id: 'recheck', label: 'Recheck now' },
            tertiary: { id: 'reject', label: 'Reject suggestion' },
          };
    case 'ready':
      return {
        primary: { id: 'review', label: 'Review suggestion' },
        tertiary: { id: 'reject', label: 'Reject suggestion' },
      };
    case 'reviewing':
      return {
        primary: { id: 'post', label: `Post ${postingAmount}` },
        secondary: { id: 'back', label: 'Back' },
        tertiary: { id: 'reject', label: 'Reject suggestion' },
      };
    case 'submitting':
      return {
        primary: { id: 'post', label: `Posting ${postingAmount}…`, disabled: true },
      };
    case 'post-failed':
      return {
        primary: { id: 'retry-post', label: 'Retry posting' },
        secondary: { id: 'back', label: 'Back' },
        tertiary: { id: 'reject', label: 'Reject suggestion' },
      };
    case 'posted':
      return { primary: { id: 'view-posted', label: 'View posted receipt' } };
    case 'rejected':
      return canRestore ? { primary: { id: 'restore', label: 'Restore for review' } } : {};
  }
}

const READINESS_LABELS: Record<AiPostingReadiness, string> = {
  'waiting-for-records': 'Waiting for records',
  'needs-resolution': 'Needs resolution',
  'ready-for-review': 'Ready for review',
};

export function getPostingReadiness(suggestion: AiPostingSuggestion): AiPostingReadiness {
  return suggestion.bundle?.readiness ?? 'needs-resolution';
}

export function getPostingReadinessLabel(suggestion: AiPostingSuggestion): string {
  return READINESS_LABELS[getPostingReadiness(suggestion)];
}

export function isSuggestionReadyToPost(suggestion: AiPostingSuggestion): boolean {
  const bundle = suggestion.bundle;
  return (
    suggestion.status === 'available' &&
    bundle?.readiness === 'ready-for-review' &&
    bundle.receiptMatch.status === 'exact' &&
    bundle.documentMatch.status === 'all' &&
    bundle.controlChecks.every((check) => check.status === 'passed')
  );
}

export function calculateSuggestedPostingMinorUnits(suggestion: AiPostingSuggestion): string {
  const total = (suggestion.bundle?.proposedAllocations ?? []).reduce(
    (sum, allocation) => sum + BigInt(allocation.amountMinorUnits),
    BigInt(0),
  );
  return total.toString();
}

export function minorUnitsToAmount(minorUnits: string, scale = 2): number {
  if (!/^-?\d+$/.test(minorUnits)) return 0;
  return Number(minorUnits) / 10 ** scale;
}

export function formatMinorUnits(minorUnits: string, currency: string, scale = 2): string {
  const amount = minorUnitsToAmount(minorUnits, scale);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: scale,
  }).format(amount);
}

export function evaluateActivityPostingPreflight({
  suggestion,
  availableForPosting,
}: {
  suggestion: AiPostingSuggestion;
  availableForPosting: number | null;
}): ActivityPostingPreflightResult {
  const postingTotalMinorUnits = calculateSuggestedPostingMinorUnits(suggestion);
  const postingTotal = BigInt(postingTotalMinorUnits);

  if (suggestion.status !== 'available') {
    return {
      canPost: false,
      reason: 'This suggestion has already been reviewed.',
      postingTotalMinorUnits,
    };
  }

  if (!isSuggestionReadyToPost(suggestion)) {
    const readiness = getPostingReadiness(suggestion);
    const reason =
      readiness === 'waiting-for-records'
        ? 'This suggestion is waiting for records. Recheck it after the receipt is available.'
        : 'This suggestion needs resolution. Resolve its receipt, document and control checks first.';
    return {
      canPost: false,
      reason,
      postingTotalMinorUnits,
    };
  }

  if (postingTotal <= BigInt(0)) {
    return {
      canPost: false,
      reason: 'The suggestion must contain at least one positive allocation.',
      postingTotalMinorUnits,
    };
  }

  if (availableForPosting === null) {
    return {
      canPost: false,
      reason: 'The matched receipt is no longer available. Recheck the suggestion.',
      postingTotalMinorUnits,
    };
  }

  const availableMinorUnits = BigInt(Math.round(availableForPosting * 100));
  if (postingTotal > availableMinorUnits) {
    return {
      canPost: false,
      reason: 'The suggested allocation exceeds the available receipt balance.',
      postingTotalMinorUnits,
    };
  }

  return { canPost: true, reason: null, postingTotalMinorUnits };
}

export function resolveBundleForReview(bundle: AiPostingBundle): AiPostingBundle {
  return {
    ...bundle,
    revision: bundle.revision + 1,
    lastCheckedAt: '15 Sep 2026, 04:30 PM',
    readiness: 'ready-for-review',
    receiptMatch: {
      ...bundle.receiptMatch,
      status: 'exact',
      detail: 'Exact receipt match confirmed against the bank record.',
    },
    documentMatch: {
      ...bundle.documentMatch,
      status: 'all',
      matchedCount: bundle.documentMatch.totalCount,
      detail: 'All referenced documents are linked and current.',
    },
    controlChecks: bundle.controlChecks.map((check) => ({
      ...check,
      status: 'passed',
      detail: check.passedDetail ?? check.detail,
    })),
    exceptions: [],
  };
}
