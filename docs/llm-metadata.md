# What the model needs from the LLM metadata

`schemas/chat-llm-metadata.json` is the model's only guide to znode. It reads the file and decides which component to
ask with and what props to set. This page explains what the file must make clear and why. The generator is
`scripts/llm-metadata.test.ts`.

## What went wrong on stage

Asked to start a ledger recon, the stage agent answered with its own form format:

```json
{
  "type": "RUN_WORKFLOW",
  "inputs": [
    { "name": "sellerLedger", "type": "FILE", "label": "Seller's ledger", "required": true },
    { "name": "periodFrom", "type": "TEXT", "label": "Period from (YYYY-MM-DD)", "required": true }
  ]
}
```

It made four mistakes. The metadata caused some of them, and the response format caused the rest.

| Mistake                                                        | Cause                                                                                                                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A form format of its own instead of `{ component, props }`     | The response format. The metadata never said where the entries go or that the host draws the card, so the model filled the gap.                                   |
| Dates asked as `TEXT`, with the format in the label            | The response format allowed only `FILE` and `TEXT`. The metadata had no rule against it either.                                                                   |
| File types and size limit written in the message, not in props | The metadata. No rule said limits go in props, and FileUpload's guidance never mentioned `accept` or `maxSize`.                                                   |
| Two date fields instead of one range                           | The metadata. Nothing said one DateRangeFields covers a from/to pair. DateRange's guidance ("the period to reconcile") pointed at a component that needs presets. |

No metadata can fix the first two while the backend's response format only allows `FILE` and `TEXT`. The backend has
to let the model emit znode entries, or map its inputs onto them.

## What the research says

1. **Descriptions matter most.** Anthropic calls detailed descriptions "by far the most important factor in tool
   performance". It asks for at least 3–4 sentences: what the tool does, when to use it and when not to, and what each
   parameter means. Small wording fixes gave "dramatic improvements" in their own evaluations.
2. **Names steer the output.** In Instructor's tests, renaming one field from `final_choice` to `answer` moved accuracy
   from 4.5% to 95%. Use names whose meaning is obvious, such as `user_id` rather than `user`.
3. **Prefer structure to prose.** OpenAI says to "use enums and object structure to make invalid states
   unrepresentable". Anthropic says to describe expected inputs and enforce them with strict data models. A limit that
   lives in a prop can be enforced; a limit written in a label cannot.
4. **Valid examples help with nested or format-sensitive input.** Claude's `input_examples` must validate against the
   schema. Examples help Claude more than some other models, so include them and check them.
5. **Generative UI catalogs constrain the model.** A2UI and Vercel's json-render both give the model a catalog of
   allowed components, and they validate its output against the same catalog. The model can only ask for what the app
   has registered. A2UI notes that a component name existing only in the prompt is not enough: the agent, a validating
   server and the renderer must share one catalog.
6. **Tell the model what it can't see.** Anthropic suggests describing a tool as you would to a new hire, spelling out
   formats and terms. Here, that means saying that the host adds the card and the submit, and that the component shows
   and enforces its limits.

## What the file contains now

The file is the model's only source, so it explains itself. Nothing in it relies on outside knowledge.

`contract`, which the model reads first:

- **`readMe`:** what the file is for, the order to read it in, what every key of a component entry means, and which
  parts to ignore (the change and error events are between components and the host).
- **`glossary`:** host, card, entry, answer and option, each defined once.
- **`output`:** the exact entry and card shape, plus a `never` list (other form formats, own submit buttons, props not
  in the schema). This closes the gap the stage agent filled with its own format.
- **`rules`:** 14 imperative rules, each with an example. They cover:
  - limits go in props (`accept`, `maxSize`, `min`, `max`, `maxLength`);
  - `label` holds only the question;
  - `fieldName` is camelCase and matches workflow inputs;
  - read a component's `answer` before using it.
- **`chooseComponent`:** what you need → which component, with a `how` line where several fit. A test checks that it
  covers every LLM-facing component and names nothing else.
- **`examples`:** two complete cards, both validated against the real schemas by a test:
  - the ledger recon start card: two FileUploads with limits and one DateRangeFields;
  - a review card: SummaryCards plus a SingleSelect with options.

Each entry in `components`:

- **`whenToUse` and `whenNotToUse`:** when to pick the component, and each case where it is wrong, naming what to use
  instead.
- **`answer`:** what a field or action sends back and what it means. This matters where a value is a request, not an
  answer. ReconciliationSummary, BalanceBreakdown, SummaryCards and ResultsTable send "the user wants to see these
  rows"; EmailDraft's `improve` asks for a rewrite.
- **`propsSchema`:** every prop has a description, nested props and array items included (87 were missing before). A
  test keeps it that way.

## Still to do

- **The card envelope.** zoolander owns it (restructure plan, "No card envelope"). `output.card` only says the entries
  are an ordered list that the host wraps.
- **The backend.** While its run-input format only allows `FILE` and `TEXT`, the model cannot follow this file. It has
  to emit znode entries, or map its inputs onto them.
- **Evaluation.** Run the stage agent on a fixed set of requests, check each entry against `propsSchema`, and count
  invalid entries and wrong component choices. Change the wording by what the numbers show.
- **Size.** The file is about 250 KB pretty-printed (it was 196 KB). If prompt cost matters, a compact variant could
  state the shared field props once. The full schemas would still be used for validation.

## Sources

- [Anthropic: Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [Claude docs: Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
- [OpenAI: Function calling](https://developers.openai.com/api/docs/guides/function-calling/index.html)
- [Instructor: Bad schemas could break your LLM structured outputs](https://python.useinstructor.com/blog/2024/09/26/bad-schemas-could-break-your-llm-structured-outputs/)
- [vercel-labs/json-render](https://github.com/vercel-labs/json-render)
- [CrewAI: A2UI overview](https://docs.crewai.com/en/learn/a2ui) and
  [Better Stack: A2UI](https://betterstack.com/community/guides/ai/a2ui-agent-native-interfaces.md)
- [JSONSchemaBench](https://arxiv.org/pdf/2501.10868)
