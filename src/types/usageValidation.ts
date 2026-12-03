export type UsageValidationMode = "transformation" | "contract_matching";

export interface UsageValidationArtifact {
  kind: "transformed_usage" | "matching_report";
  filename: string;
  size: number;
  expiresAt: string;
  /** Short-lived, permission-checked URL returned by the validation service. */
  downloadUrl: string;
}

interface UsageValidationRunBase {
  id: string;
  mode: UsageValidationMode;
  schemaRevision: string | null;
  engineVersion: string;
  matcherVersion?: string;
  contractCatalogSnapshot?: string;
  inputSha256?: string;
  completedAt?: string;
  rowCounts?: { total: number; full: number; partial: number; failed: number };
  warningCodes?: Array<{ code: string; count: number }>;
}

export type UsageValidationRunResult =
  | (UsageValidationRunBase & {
      status: "succeeded";
      artifact: UsageValidationArtifact;
    })
  | (UsageValidationRunBase & {
      status: "failed";
      failure: { code: string; safeMessage: string };
    });

export type UsageValidationStage =
  "uploading" | "queued" | "transforming" | "matching" | "building_report";

/**
 * Frontend integration boundary. The implementation must invoke the
 * production-parity, read-only validation service and return only server-owned
 * run metadata/artifact URLs; this UI must not transform or match rows itself.
 */
export interface UsageValidationGateway {
  run(
    input: {
      mode: UsageValidationMode;
      file: File;
      schemaJson: string | null;
    },
    onStage?: (stage: UsageValidationStage) => void,
  ): Promise<UsageValidationRunResult>;
}
