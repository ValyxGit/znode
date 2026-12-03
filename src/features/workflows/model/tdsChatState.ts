import { tdsPeriod } from "./tdsReconciliation";
import type { TdsCase, TdsMessage, TdsQuestion } from "./tdsTypes";
export const nextId = (state: TdsCase) => (state.conversation?.messages.at(-1)?.id ?? 0) + 1;
export function append(state: TdsCase, message: Omit<TdsMessage, "id">): TdsCase {
  if (!state.conversation) return state;
  return {
    ...state,
    conversation: {
      ...state.conversation,
      messages: [...state.conversation.messages, { ...message, id: nextId(state) }],
    },
  };
}
export function question(state: TdsCase, kind: TdsQuestion): TdsCase {
  const copy = {
    period: "Which period would you like me to reconcile?",
    customers: "Which customers should I include?",
    connection: "Connect the Income Tax Portal to retrieve the statement for your company.",
    upload: "Upload your tax-credit statement, or try the sample CSV.",
    source:
      kind === "source"
        ? `I’ll compare recorded deductions for ${tdsPeriod(state.scope)}. Where should I get the tax-credit statement?`
        : "",
  };
  return append(
    { ...state, conversation: { ...state.conversation!, question: kind, pending: undefined } },
    { role: "assistant", kind: "question", question: kind, text: copy[kind] },
  );
}
