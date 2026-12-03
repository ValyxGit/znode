import {
  completeTdsRun,
  sendTdsDraft,
  tdsPeriod,
  validTdsScope,
  TDS_STATEMENT,
  type TdsData,
} from "./tdsReconciliation";
import type { TdsCase, TdsChat, TdsCredit } from "./tdsTypes";
import { append, nextId, question } from "./tdsChatState";
import { answerTdsFollowUp } from "./tdsFollowUpReplies";
function parseScope(state: TdsCase, text: string, data: TdsData): TdsCase {
  const chat = state.conversation!;
  const scope = { ...state.scope };
  let periodKnown = chat.periodKnown;
  let customersKnown = chat.customersKnown;
  const dateRange = text.match(/(2026-\d{2}-\d{2}).*?(2026-\d{2}-\d{2})/);
  if (dateRange) {
    scope.start = dateRange[1];
    scope.end = dateRange[2];
    periodKnown = validTdsScope(
      {
        ...scope,
        customerIds: scope.customerIds.length ? scope.customerIds : data.customers.map((c) => c.id),
      },
      data.customers,
    );
  } else if (/jul|sep|last quarter|q2/i.test(text)) {
    scope.start = "2026-07-01";
    scope.end = "2026-09-30";
    periodKnown = true;
  } else if (/financial year|\bfy\b|year.to.date/i.test(text)) {
    scope.start = "2026-04-01";
    scope.end = "2026-11-20";
    periodKnown = true;
  }
  const customers = data.customers.filter((c) =>
    new RegExp(`\\b${c.name.split(" ")[0]}\\b`, "i").test(text),
  );
  if (/all (?:sample )?customers|all three|everyone/i.test(text)) {
    scope.customerIds = data.customers.map((c) => c.id);
    customersKnown = true;
  } else if (customers.length) {
    scope.customerIds = customers.map((c) => c.id);
    customersKnown = true;
  }
  return { ...state, scope, conversation: { ...chat, periodKnown, customersKnown } };
}
export function ensureTdsConversation(state: TdsCase, data: TdsData): TdsCase {
  if (state.conversation) return state;
  const chat: TdsChat = {
    version: 1,
    messages: [{ id: 1, role: "user", text: state.prompt }],
    question: null,
    periodKnown: false,
    customersKnown: false,
  };
  let result: TdsCase = parseScope({ ...state, conversation: chat }, state.prompt, data);
  const run = state.runs.at(-1);
  if (run && state.stage === "report") {
    result = append(
      {
        ...result,
        conversation: { ...result.conversation!, periodKnown: true, customersKnown: true },
      },
      {
        role: "assistant",
        text: "Your reconciliation is ready. We can pick up where you left off.",
        kind: "summary",
        runId: run.id,
      },
    );
    for (const draft of state.drafts.filter(
      (d) => d.runId === run.id && !state.receipts.some((r) => r.id === d.id),
    ))
      result = append(result, {
        role: "assistant",
        text: `Here is the saved follow-up for ${draft.row.customer.name}.`,
        kind: "drafts",
        draftIds: [draft.id],
        runId: run.id,
      });
    for (const receipt of state.receipts.filter((r) => r.draft.runId === run.id))
      result = append(result, {
        role: "assistant",
        text: "The sample follow-up was sent. The credit difference remains open.",
        kind: "receipt",
        receiptId: receipt.id,
        runId: run.id,
      });
    return result;
  }
  return {
    ...result,
    stage: "setup",
    conversation: {
      ...result.conversation!,
      pending: { id: 2, kind: "understand", input: state.prompt, phase: 0, status: "running" },
    },
  };
}
export function finishTdsThinking(
  state: TdsCase,
  operationId: number,
  data: TdsData,
  at: string,
): TdsCase {
  const pending = state.conversation?.pending;
  if (!pending || pending.id !== operationId || pending.status !== "running") return state;
  let result: TdsCase = { ...state, conversation: { ...state.conversation!, pending: undefined } };
  if (pending.kind === "understand") {
    if (result.conversation!.messages.length === 1)
      result = append(result, {
        role: "assistant",
        text: "I’ll compare recorded TDS deductions with the tax-credit statement and help you follow up on any differences.",
      });
    if (!result.conversation!.periodKnown) return question(result, "period");
    if (!result.conversation!.customersKnown) return question(result, "customers");
    return question(result, "source");
  }
  if (pending.kind === "send" && pending.draft) {
    const draft = pending.draft;
    return sendTdsChatEmail(
      { ...result, drafts: result.drafts.map((item) => (item.id === draft.id ? draft : item)) },
      draft.id,
      at,
      data,
    );
  }
  if (pending.kind === "fetch") {
    return attachTdsStatement(
      result,
      TDS_STATEMENT,
      data.credits,
      at,
      result.source === "portal" ? "portal" : "sample",
    );
  }
  if (pending.kind === "reconcile") {
    result = completeTdsRun({ ...result, stage: "running" }, at, data);
    const run = result.runs.at(-1);
    if (!run) return question(result, "period");
    return append(result, {
      role: "assistant",
      kind: "summary",
      runId: run.id,
      text: run.rows.length
        ? `I compared ${run.rows.length} ${run.rows.length === 1 ? "customer" : "customers"} for ${tdsPeriod(run.scope)}.`
        : `I did not find any recorded TDS deductions for ${tdsPeriod(run.scope)}.`,
    });
  }
  return answerTdsFollowUp(result, pending.input, data, at);
}
export function pauseTdsThinking(state: TdsCase): TdsCase {
  if (!state.conversation?.pending) return state;
  return {
    ...state,
    conversation: {
      ...state.conversation,
      pending: { ...state.conversation.pending, status: "stopped" },
    },
  };
}
export function resumeTdsThinking(state: TdsCase): TdsCase {
  if (!state.conversation?.pending) return state;
  return {
    ...state,
    conversation: {
      ...state.conversation,
      pending: {
        ...state.conversation.pending,
        id: state.conversation.pending.id + 1,
        status: "running",
      },
    },
  };
}
export function returnToTdsStatementSource(state: TdsCase): TdsCase {
  return state.conversation?.question === "upload" ? question(state, "source") : state;
}

export function submitTdsMessage(state: TdsCase, text: string, data: TdsData): TdsCase {
  if (!text.trim() || state.conversation?.pending?.status === "running") return state;
  let result = append(ensureTdsConversation(state, data), { role: "user", text });
  const q = result.conversation!.question;
  if (q) {
    result = parseScope(result, text, data);
    if (q === "period" && !result.conversation!.periodKnown)
      return append(result, {
        role: "assistant",
        text: "Choose a period below, or enter a date range such as 2026-07-01 to 2026-09-30.",
      });
    if (q === "customers" && !result.conversation!.customersKnown)
      return append(result, {
        role: "assistant",
        text: "I have Apex Industries, Northstar and Meridian in the sample. Which should I include?",
      });
    if (q === "source" || q === "connection" || q === "upload") {
      const answer = text.trim().replace(/[.!]$/, "");
      if (
        q !== "upload" &&
        /^(?:i(?:’|')ll )?upload(?: (?:the |a |my )?(?:statement|csv|file))?(?: instead)?$/i.test(
          answer,
        )
      )
        return question(result, "upload");
      if (
        q === "source" &&
        /^(?:fetch from |use |connect to )?(?:the )?(?:income tax )?portal$/i.test(answer)
      )
        return question({ ...result, source: "portal" }, "connection");
      const approvedPortal =
        q === "connection" && answer === "Connect securely using the sample portal";
      const sample = q === "source" && /^Use sample (?:Form 26AS|statement)$/i.test(answer);
      if (!approvedPortal && !sample)
        return append(result, {
          role: "assistant",
          text: "Choose a statement source to continue.",
        });
      const source = approvedPortal ? "portal" : "sample";
      return {
        ...result,
        source,
        statement: undefined,
        stage: "running",
        conversation: {
          ...result.conversation!,
          question: null,
          pending: {
            id: Math.max(nextId(result), result.conversation?.pending?.id ?? 0) + 1,
            kind: "fetch",
            input: text,
            phase: 0,
            status: "running",
          },
        },
      };
    }
    return {
      ...result,
      conversation: {
        ...result.conversation!,
        question: null,
        pending: {
          id: Math.max(nextId(result), result.conversation?.pending?.id ?? 0) + 1,
          kind: "understand",
          input: text,
          phase: 0,
          status: "running",
        },
      },
    };
  }
  return {
    ...result,
    conversation: {
      ...result.conversation!,
      pending: {
        id: Math.max(nextId(result), result.conversation?.pending?.id ?? 0) + 1,
        kind: "reply",
        input: text,
        phase: 0,
        status: "running",
      },
    },
  };
}
export function sendTdsChatEmail(
  state: TdsCase,
  draftId: string,
  at: string,
  data: TdsData,
): TdsCase {
  const result = sendTdsDraft(state, draftId, at);
  if (result === state) return state;
  const receipt = result.receipts.find((r) => r.id === draftId)!;
  return append(
    append(ensureTdsConversation(result, data), {
      role: "user",
      text: `Send the sample email to ${receipt.recipient.name}.`,
    }),
    {
      role: "assistant",
      text: `The sample email was sent to ${receipt.recipient.email}. The difference remains open while we wait for proof. Would you like to review the remaining differences?`,
      kind: "receipt",
      receiptId: draftId,
      runId: receipt.draft.runId,
    },
  );
}

export function attachTdsStatement(
  state: TdsCase,
  fileName: string,
  credits: TdsCredit[],
  at: string,
  source: "sample" | "portal" | "upload",
): TdsCase {
  if (source === "upload") state = append(state, { role: "user", text: `Upload ${fileName}` });
  const statement = {
    fileName,
    source,
    importedAt: at,
    credits: credits.map((credit) => ({ ...credit })),
  };
  const result = append(
    {
      ...state,
      source,
      statement,
      stage: "running",
      conversation: { ...state.conversation!, question: null, pending: undefined },
    },
    {
      role: "assistant",
      text:
        source === "upload"
          ? "I read the uploaded statement. Here is the source I’ll use for the comparison."
          : "The sample statement is ready. I’ll compare it with the recorded deductions next.",
      kind: "statement",
      statement,
      scope: { ...state.scope, customerIds: [...state.scope.customerIds] },
    },
  );
  return {
    ...result,
    conversation: {
      ...result.conversation!,
      pending: {
        id: Math.max(nextId(result), state.conversation?.pending?.id ?? 0) + 1,
        kind: "reconcile",
        input: fileName,
        phase: 0,
        status: "running",
      },
    },
  };
}
export function beginTdsChatSend(state: TdsCase, draftId: string): TdsCase {
  if (
    state.conversation?.pending?.status === "running" ||
    state.receipts.some((r) => r.id === draftId)
  )
    return state;
  const draft = state.drafts.find((d) => d.id === draftId);
  if (
    !draft ||
    !draft.row.customer.contacts.some((c) => c.id === draft.contactId) ||
    !draft.subject.trim() ||
    !draft.message.trim()
  )
    return state;
  return {
    ...state,
    conversation: {
      ...state.conversation!,
      pending: {
        id: Math.max(nextId(state), state.conversation?.pending?.id ?? 0) + 1,
        kind: "send",
        input: draftId,
        draft: { ...draft },
        phase: 0,
        status: "running",
      },
    },
  };
}
export function saveTdsChatDraft(state: TdsCase, draftId: string, at: string): TdsCase {
  if (state.conversation?.pending?.status === "running") return state;
  const draft = state.drafts.find((d) => d.id === draftId);
  if (
    !draft ||
    state.receipts.some((r) => r.id === draftId) ||
    !draft.subject.trim() ||
    !draft.message.trim()
  )
    return state;
  const saved = { ...draft, savedAt: at };
  return append(
    {
      ...state,
      drafts: state.drafts.map((d) => (d.id === draftId ? saved : d)),
      savedDrafts: [
        ...(state.savedDrafts ?? []),
        {
          id: `${draftId}-saved-${(state.savedDrafts?.length ?? 0) + 1}`,
          savedAt: at,
          draft: saved,
        },
      ],
    },
    {
      role: "assistant",
      text: `Saved the ${draft.row.customer.name} draft for later. Nothing has been sent. Your recipient, message and deductions will be here when you return.`,
    },
  );
}
