/**
 * Shared parsing over an `AiScanAttempt.explanation` array — turns the flat
 * plain-text lines into one group per receipt the advice named, splitting
 * on "Has payment" line boundaries in the same order the scenario that
 * produced them listed its receipts (the same order
 * `checkAndGeneratePostingSuggestion` creates suggestions in, so zipping
 * eligible groups with a suggestions array by index lines them up).
 *
 * Used by both `ActivityAiCoveragePanel` (to render the Needs Attention
 * tab) and `AppContext` (to decide whether a retry on an email that
 * already has suggestions has anything left to resolve).
 */

export interface ReceiptExplanationGroup {
  paymentLine: string;
  receiptMatched: boolean;
  documentLines: string[];
  unmatchedDocumentLines: string[];
}

export function groupExplanationByReceipt(explanation: string[]): ReceiptExplanationGroup[] {
  const groups: ReceiptExplanationGroup[] = [];
  for (const line of explanation) {
    if (line.startsWith("Has payment")) {
      groups.push({
        paymentLine: line,
        receiptMatched: !line.includes("No matching"),
        documentLines: [],
        unmatchedDocumentLines: [],
      });
    } else if (line.startsWith("Has document") && groups.length > 0) {
      const group = groups[groups.length - 1];
      group.documentLines.push(line);
      if (line.includes("No matching")) group.unmatchedDocumentLines.push(line);
    }
  }
  return groups;
}

/** Matches `checkAndGeneratePostingSuggestion`'s own rule exactly: a
 *  suggestion exists for a group only when its receipt matched AND at
 *  least one of its documents did. */
export function isSuggestionEligible(g: ReceiptExplanationGroup): boolean {
  return g.receiptMatched && g.documentLines.length > g.unmatchedDocumentLines.length;
}

/** Flips every unmatched line in an explanation to matched — used when a
 *  retry resolves everything a partial match left outstanding. Only ever
 *  applied to explanations with no fully-failed group (see
 *  `canResolveOnRetry`); a receipt that never matched at all has no
 *  suggestion and no id to attach a resolved outcome to. */
export function resolveExplanation(explanation: string[]): string[] {
  return explanation.map((line) =>
    line.includes("No matching")
      ? line
          .replace("No matching document found.", "Matching document found.")
          .replace("No matching receipt found.", "Matching receipt found.")
      : line,
  );
}

/** Whether a retry on an email that already has suggestions can actually
 *  resolve something. True only when every outstanding group is a partial
 *  match under a receipt that already produced a suggestion — retrying
 *  can then upgrade that suggestion in place. False when a receipt never
 *  matched at all: there's no existing suggestion (and no real receipt id
 *  on hand) to attach a resolved outcome to. */
export function canResolveOnRetry(groups: ReceiptExplanationGroup[]): boolean {
  const failedGroups = groups.filter((g) => !isSuggestionEligible(g));
  const partialGroups = groups.filter(
    (g) => isSuggestionEligible(g) && g.unmatchedDocumentLines.length > 0,
  );
  return failedGroups.length === 0 && partialGroups.length > 0;
}
