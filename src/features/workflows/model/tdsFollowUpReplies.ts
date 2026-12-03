import { append, question } from "./tdsChatState";
import { prepareTdsDrafts, tdsMoney, tdsPeriod, type TdsData } from "./tdsReconciliation";
import type { TdsCase } from "./tdsTypes";
export function answerTdsFollowUp(
  state: TdsCase,
  text: string,
  data: TdsData,
  at: string,
): TdsCase {
  const run = state.runs.at(-1);
  if (!run) return question(state, "period");
  const mentioned = run.rows.find((r) =>
    new RegExp(`\\b${r.customer.name.split(" ")[0]}\\b`, "i").test(text),
  );
  const requestedCustomer = data.customers.find((c) =>
    new RegExp(`\\b${c.name.split(" ")[0]}\\b`, "i").test(text),
  );
  if (requestedCustomer && !mentioned)
    return append(state, {
      role: "assistant",
      text: `${requestedCustomer.name} is outside this reconciliation’s selected scope. Start another reconciliation to include that customer.`,
      choices: [{ label: "New reconciliation", prompt: "Start another reconciliation" }],
    });
  const pendingDrafts = state.drafts.filter(
    (d) => d.runId === run.id && !state.receipts.some((r) => r.id === d.id),
  );
  const targetDraft = mentioned
    ? pendingDrafts.find((d) => d.row.id === mentioned.id)
    : pendingDrafts.length === 1
      ? pendingDrafts[0]
      : undefined;
  if (/shorter|concise|shorten/i.test(text)) {
    if (!targetDraft)
      return append(state, {
        role: "assistant",
        text: pendingDrafts.length
          ? "Which email should I shorten: Apex or Northstar?"
          : "Select a customer difference first and I can draft a short follow-up.",
        choices: pendingDrafts.map((d) => ({
          label: d.row.customer.name,
          prompt: `Make the ${d.row.customer.name} email shorter`,
        })),
      });
    const contact = targetDraft.row.customer.contacts.find((c) =>
      text.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()),
    );
    const existingName = targetDraft.row.customer.contacts
      .find((c) => c.id === targetDraft.contactId)
      ?.name.split(" ")[0];
    const greeting = contact?.name.split(" ")[0] ?? existingName;
    const message = `Hello${greeting ? ` ${greeting}` : ""},\n\nPlease share the TDS payment challan or proof of deposit for ${tdsPeriod(run.scope)}. We recorded ${tdsMoney(targetDraft.row.expected)} in deductions for ${targetDraft.row.deductions.map((d) => d.invoice).join(", ")}, but found ${tdsMoney(targetDraft.row.credited)} in the statement: a ${tdsMoney(targetDraft.row.difference)} difference at customer level.\n\nThank you,\nFinance team`;
    return append(
      {
        ...state,
        drafts: state.drafts.map((d) =>
          d.id === targetDraft.id
            ? { ...d, message, contactId: contact?.id ?? d.contactId, savedAt: undefined }
            : d,
        ),
      },
      {
        role: "assistant",
        text: contact
          ? `I shortened the message and selected ${contact.name}. The subject, invoice references and amounts are unchanged. Please review the draft before sending.`
          : "I shortened the draft. Your recipient, subject and included deductions are unchanged.",
      },
    );
  }
  if (/\b(?:priya|rohan|meera|amit)\b/i.test(text) && targetDraft) {
    const contact = targetDraft.row.customer.contacts.find((c) =>
      text.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()),
    );
    if (contact)
      return append(
        {
          ...state,
          drafts: state.drafts.map((d) =>
            d.id === targetDraft.id ? { ...d, contactId: contact.id } : d,
          ),
        },
        {
          role: "assistant",
          text: `I selected ${contact.name} (${contact.email}). Review the draft above, then use Send email when you are ready.`,
        },
      );
  }
  if (/finish for now|pause here/i.test(text))
    return append(state, {
      role: "assistant",
      text: `Your conversation and drafts are saved for later. ${
        run.rows
          .filter(
            (row) =>
              row.difference > 0 &&
              !state.receipts.some((receipt) => receipt.id === `${run.id}-${row.id}`),
          )
          .map((row) => row.customer.name)
          .join(" and ") || "The customer credit differences"
      } still ${run.rows.filter((row) => row.difference > 0 && !state.receipts.some((receipt) => receipt.id === `${run.id}-${row.id}`)).length === 1 ? "needs" : "need"} review. No tax-credit difference has been resolved.`,
      choices: [{ label: "View Activity", prompt: "Open Activity" }],
    });
  if (/finish review|complete review/i.test(text)) {
    if (pendingDrafts.length)
      return append(state, {
        role: "assistant",
        text: "There is an unsent draft. Send or discard it before completing the review.",
      });
    return append(
      { ...state, runs: state.runs.map((r) => (r.id === run.id ? { ...r, reviewedAt: at } : r)) },
      {
        role: "assistant",
        text: "Review recorded. Any short or missing credits remain open until new evidence verifies them. You can return to this conversation and Activity at any time.",
        kind: "activity",
        runId: run.id,
      },
    );
  }
  if (/what (?:is|does)|what.*mean/i.test(text))
    return append(state, {
      role: "assistant",
      text: "A missing or short credit means this statement shows less TDS credit than the deductions recorded in Valyx for the same customer TAN and period. It is a difference to investigate, not proof that the customer did not deposit the tax.",
    });
  if (/activity|audit|history/i.test(text))
    return append(state, {
      role: "assistant",
      text: "Here is the reconciliation and follow-up history.",
      kind: "activity",
      runId: run.id,
    });
  if (
    /new reconciliation|reconcile again|another reconciliation|change.*(?:period|customer)/i.test(
      text,
    )
  ) {
    if (pendingDrafts.length)
      return append(state, {
        role: "assistant",
        text: "You have an unsent draft. Send or discard it before changing the reconciliation scope.",
      });
    return question(
      {
        ...state,
        stage: "setup",
        selectedIds: [],
        conversation: { ...state.conversation!, periodKnown: false, customersKnown: false },
      },
      "period",
    );
  }
  if (/\bsend\b/i.test(text))
    return append(state, {
      role: "assistant",
      text: targetDraft
        ? "The draft is ready for your review above. Use Send email to confirm this exact recipient and message."
        : "Choose the customer difference and prepare a draft first. I will ask you to review the recipient and message before sending.",
    });
  if (/draft|follow.?up|email/i.test(text)) {
    let selectedIds = mentioned ? [mentioned.id] : state.selectedIds;
    if (/all|both|remaining/i.test(text))
      selectedIds = run.rows
        .filter(
          (r) =>
            r.difference > 0 &&
            !state.receipts.some((receipt) => receipt.id === `${run.id}-${r.id}`),
        )
        .map((r) => r.id);
    const result = prepareTdsDrafts({ ...state, selectedIds });
    const draftIds = result.drafts
      .filter(
        (d) =>
          d.runId === run.id &&
          selectedIds.includes(d.row.id) &&
          !result.receipts.some((r) => r.id === d.id),
      )
      .map((d) => d.id);
    if (!draftIds.length)
      return append(result, {
        role: "assistant",
        text:
          result.note ||
          "Which customer should I follow up with? Choose a difference in the report.",
        kind: "report",
        runId: run.id,
      });
    // A draft already visible stays in place so manual edits and focus are preserved.
    const visible = new Set(state.conversation!.messages.flatMap((m) => m.draftIds ?? []));
    const added = draftIds.filter((id) => !visible.has(id));
    return append(result, {
      role: "assistant",
      text: added.length
        ? "I prepared a separate follow-up for each selected customer. Who should receive it?"
        : "Your draft is above. You can edit it, choose the recipient, or ask me to make it shorter.",
      ...(added.length ? { kind: "drafts" as const, draftIds: added, runId: run.id } : {}),
    });
  }
  if (mentioned && /\b(?:why|explain|how|short|missing)\b/i.test(text))
    return append(state, {
      role: "assistant",
      text: `${mentioned.customer.name} has ${tdsMoney(mentioned.expected)} of recorded TDS and ${tdsMoney(mentioned.credited)} of credit in this statement, leaving ${tdsMoney(mentioned.difference)} to clarify. This comparison is for the customer and period; it does not establish which invoice a credit covers.`,
      kind: "evidence",
      runId: run.id,
      rowId: mentioned.id,
    });
  if (/remaining/i.test(text)) {
    const remaining = run.rows.filter(
      (r) =>
        r.difference > 0 && !state.receipts.some((receipt) => receipt.id === `${run.id}-${r.id}`),
    );
    return append(state, {
      role: "assistant",
      text: remaining.length
        ? "These differences do not have a follow-up yet. Which would you like to review next?"
        : "All customer differences have a follow-up. The credits remain unresolved until proof is verified.",
      kind: "report",
      runId: run.id,
      rowIds: remaining.map((r) => r.id),
    });
  }
  if (/show|report|review|difference|only/i.test(text))
    return append(state, {
      role: "assistant",
      text: mentioned
        ? `Here is ${mentioned.customer.name} from the same reconciliation. The original report scope is unchanged.`
        : "Here are the recorded deductions and statement credits. Select the differences you want to follow up on.",
      kind: "report",
      runId: run.id,
      rowId: mentioned?.id,
    });
  return append(state, {
    role: "assistant",
    text: "What would you like to look into: the Apex difference, the full reconciliation, or a follow-up email? You can ask a question in your own words.",
  });
}
