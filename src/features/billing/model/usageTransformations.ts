export interface UsageTransformation {
  id: string;
  name: string;
  apiName: string;
  description: string;
  schemaJson: string;
}

export type UsageTransformationDraft = Omit<UsageTransformation, "id">;

export function transformationApiName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Keep the original singleton untouched for rollback; explicit [] suppresses this fallback. */
export function migrateUsageTransformation(schema: unknown): UsageTransformation[] {
  if (typeof schema !== "string" || !schema.trim()) return [];
  return [
    {
      id: "legacy-default",
      name: "Existing transformation",
      apiName: "existing_transformation",
      description: "",
      schemaJson: schema,
    },
  ];
}

export function legacyWorkspaceTransformations(
  legacy: unknown,
  workspaceId: string,
): UsageTransformation[] {
  if (!legacy || typeof legacy !== "object" || Array.isArray(legacy)) return [];
  return migrateUsageTransformation((legacy as Record<string, unknown>)[workspaceId]);
}

export function validateUsageTransformation(
  draft: UsageTransformationDraft,
  records: UsageTransformation[],
  editingId?: string,
): Partial<Record<keyof UsageTransformationDraft, string>> {
  const errors: Partial<Record<keyof UsageTransformationDraft, string>> = {};
  if (!draft.name.trim()) errors.name = "Enter a name.";
  const apiName = draft.apiName.trim();
  if (!/^[a-z][a-z0-9_]*$/.test(apiName))
    errors.apiName =
      "Start with a lowercase letter; use lowercase letters, numbers and underscores.";
  else if (records.some((record) => record.id !== editingId && record.apiName === apiName))
    errors.apiName = "This API name is already in use.";
  if (!draft.schemaJson.trim()) errors.schemaJson = "Enter a transformation schema.";
  else if (getJsonDiagnostic(draft.schemaJson))
    errors.schemaJson = "Enter valid JSON before saving.";
  return errors;
}

export interface JsonDiagnostic {
  message: string;
  line: number;
  column: number;
}

export function getJsonDiagnostic(value: string): JsonDiagnostic | null {
  if (!value.trim()) return null;

  try {
    JSON.parse(value);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON syntax";
    const location = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    let offset = findStructuralErrorOffset(value);
    const position = message.match(/position\s+(\d+)/i);

    if (!location && position) offset = Number(position[1]);
    const line = location
      ? Number(location[1])
      : offset === null
        ? value.split("\n").length
        : value.slice(0, offset).split("\n").length;
    const column = location
      ? Number(location[2])
      : offset === null
        ? 1
        : offset - value.lastIndexOf("\n", offset - 1);

    return { message, line, column };
  }
}

function findStructuralErrorOffset(value: string): number | null {
  const stack: Array<{ character: string; offset: number }> = [];
  let stringStart = -1;
  let escaped = false;

  for (let offset = 0; offset < value.length; offset += 1) {
    const character = value[offset];
    if (stringStart >= 0) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') stringStart = -1;
      continue;
    }

    if (character === '"') stringStart = offset;
    else if (character === "{" || character === "[") stack.push({ character, offset });
    else if (character === "}" || character === "]") {
      const expectedOpening = character === "}" ? "{" : "[";
      const lastOpening = stack.pop();
      if (!lastOpening || lastOpening.character !== expectedOpening) return offset;
    }
  }

  if (stringStart >= 0) return stringStart;
  if (stack.length > 0) return value.length;
  return null;
}
