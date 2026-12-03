import type { SearchKind } from "../engine";
import {
  canonicalQueryField,
  compareQueryDecimals,
  queryFieldType,
  queryKinds,
  type UniversalPredicate,
  type UniversalQueryPlan,
} from "../query.js";

export function parseUniversalQuery(
  text: string,
  fallbackKind?: SearchKind,
): { plan?: UniversalQueryPlan; error?: string } {
  try {
    if (text.length > 512) throw new Error("Keep your search under 512 characters.");
    const tokens: string[] = [];
    let consumed = 0;
    for (const match of text.matchAll(/"(?:[^"\\]|\\.)*"|[():]|>=|<=|>|<|=|[^\s():<>="]+/g)) {
      if (text.slice(consumed, match.index).trim()) throw new Error("Close the quotation mark.");
      tokens.push(match[0]);
      consumed = match.index + match[0].length;
    }
    if (text.slice(consumed).trim()) throw new Error("Close the quotation mark.");
    if (
      tokens[0]?.toUpperCase() !== "SHOW" &&
      !tokens.some((token) => [":", "=", ">", "<", ">=", "<="].includes(token))
    ) {
      return {
        plan: {
          textQuery: text,
          textTerms: tokens.map((token) =>
            token.startsWith('"') ? (JSON.parse(token) as string) : token,
          ),
          predicate: undefined,
          interpretation: [],
        },
      };
    }
    let position = 0;
    let returnKind: SearchKind | undefined;
    if (tokens[0]?.toUpperCase() === "SHOW") {
      returnKind = queryKinds[tokens[1]?.toLowerCase()];
      if (!returnKind) throw new Error("Choose a supported entity after SHOW.");
      position = 2;
      if (tokens[position]?.toUpperCase() !== "WHERE")
        throw new Error("Add WHERE after the entity.");
      position++;
      if (position === tokens.length) throw new Error("Add a condition after WHERE.");
    }
    const anchors = new Set<SearchKind>();
    for (let i = position; i < tokens.length; i++) {
      if (tokens[i + 1] === ":" && queryKinds[tokens[i]?.toLowerCase()])
        anchors.add(queryKinds[tokens[i].toLowerCase()]);
      if (tokens[i]?.toLowerCase() === "type" && [":", "="].includes(tokens[i + 1])) {
        const rawKind = tokens[i + 2];
        const kind = queryKinds[rawKind?.replace(/^"|"$/g, "").toLowerCase()];
        if (!kind) throw new Error("Unknown entity type.");
        if (returnKind && returnKind !== kind)
          throw new Error("SHOW and type: must name the same entity.");
        returnKind = kind;
      }
    }
    const anchor = anchors.size === 1 ? [...anchors][0] : (returnKind ?? fallbackKind);
    const textTerms: string[] = [];
    const lexicalClauses: string[] = [];
    const interpretation: string[] = [];
    const readValue = () => {
      const value = tokens[position++];
      if (!value || ["(", ")", ":", "AND", "OR", "NOT"].includes(value.toUpperCase()))
        throw new Error("Add a value for the condition.");
      return value.startsWith('"') ? (JSON.parse(value) as string) : value;
    };
    const atom = (): UniversalPredicate | undefined => {
      if (tokens[position]?.toUpperCase() === "NOT") {
        position++;
        const child = atom();
        if (!child) throw new Error("NOT requires a supported condition.");
        return { type: "not", child };
      }
      if (tokens[position] === "(") {
        position++;
        const child = expression();
        if (tokens[position++] !== ")" || !child) throw new Error("Close the condition group.");
        return child;
      }
      const key = tokens[position++];
      if (!key || key === ")") throw new Error("Add a condition.");
      if (![":", "=", ">", "<", ">=", "<="].includes(tokens[position])) {
        if (["AND", "OR", "WHERE"].includes(key.toUpperCase()))
          throw new Error("Add a condition after the operator.");
        textTerms.push(key.startsWith('"') ? (JSON.parse(key) as string) : key);
        lexicalClauses.push(key);
        return undefined;
      }
      const separator = tokens[position++];
      const symbol =
        separator === ":" && [">", "<", ">=", "<=", "="].includes(tokens[position])
          ? tokens[position++]
          : separator;
      const value = readValue();
      if (key.toLowerCase() === "type") {
        if (![":", "="].includes(symbol) || !queryKinds[value.toLowerCase()])
          throw new Error("Use type: with a supported entity.");
        returnKind = queryKinds[value.toLowerCase()];
        return undefined;
      }
      const parts = key.toLowerCase().split(".");
      const entity = queryKinds[key.toLowerCase()];
      const kind = parts.length === 2 ? queryKinds[parts[0]] : (entity ?? anchor);
      const rawField =
        parts.length === 2
          ? parts[1]
          : entity
            ? entity === "communication"
              ? "subject"
              : entity === "receipt" || entity === "payment"
                ? "reference"
                : entity === "bank-transaction"
                  ? "narration"
                  : entity === "customer" || entity === "product" || entity === "fee"
                    ? "name"
                    : "number"
            : key.toLowerCase();
      if (!kind) throw new Error(`Qualify “${key}” with an entity, such as invoice.${key}.`);
      const field = canonicalQueryField(kind, rawField);
      const fieldType = queryFieldType(kind, field);
      if (!fieldType) throw new Error(`Unsupported search field “${key}”.`);
      if (fieldType === "money" && compareQueryDecimals(value, "0") === undefined)
        throw new Error(
          "Use an exact decimal amount without currency symbols or commas; add currency: separately.",
        );
      if (
        fieldType === "date" &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
          !Number.isFinite(Date.parse(value)) ||
          new Date(value).toISOString().slice(0, 10) !== value)
      )
        throw new Error("Use a valid date in YYYY-MM-DD format.");
      if (fieldType === "boolean" && !["true", "false"].includes(value.toLowerCase()))
        throw new Error("Use true or false for this condition.");
      if (field === "currency" && !/^[a-z]{3}$/i.test(value))
        throw new Error("Use a three-letter currency code, such as INR.");
      if ((fieldType === "text" || fieldType === "boolean") && ![":", "="].includes(symbol))
        throw new Error("Text and boolean fields support equality only.");
      const operator = (
        { ":": "eq", "=": "eq", ">": "gt", ">=": "gte", "<": "lt", "<=": "lte" } as const
      )[symbol as ":"];
      interpretation.push(`${kind}.${field} ${symbol === ":" ? "=" : symbol} ${value}`);
      return { type: "predicate", kind, field, operator, value };
    };
    const conjunction = (): UniversalPredicate | undefined => {
      const children: UniversalPredicate[] = [];
      if (tokens[position]?.toUpperCase() === "AND") throw new Error("Add a condition before AND.");
      while (
        position < tokens.length &&
        tokens[position] !== ")" &&
        tokens[position].toUpperCase() !== "OR"
      ) {
        if (tokens[position].toUpperCase() === "AND") {
          position++;
          if (
            position === tokens.length ||
            [")", "OR", "AND"].includes(tokens[position].toUpperCase())
          )
            throw new Error("Add a condition after AND.");
        }
        const child = atom();
        if (child) children.push(child);
      }
      return children.length > 1 ? { type: "and", children } : children[0];
    };
    const expression = (): UniversalPredicate | undefined => {
      const children: UniversalPredicate[] = [];
      const first = conjunction();
      if (first) children.push(first);
      while (tokens[position]?.toUpperCase() === "OR") {
        position++;
        const child = conjunction();
        if (!child || !first) throw new Error("OR requires supported conditions on both sides.");
        children.push(child);
      }
      return children.length > 1 ? { type: "or", children } : children[0];
    };
    const predicate = expression();
    if (position !== tokens.length) throw new Error("Unexpected closing parenthesis.");
    return {
      plan: {
        textTerms,
        textQuery: lexicalClauses.join(" "),
        returnKind,
        predicate,
        interpretation,
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Invalid search query." };
  }
}
