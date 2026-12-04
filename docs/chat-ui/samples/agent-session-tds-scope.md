# Sample: TDS scope turn (LLM → zoolander)

This walkthrough matches [`schemas/samples/agent-session-tds-scope.json`](../../../schemas/samples/agent-session-tds-scope.json).

## What zoolander does

1. Parse `type: "agent.session"`.
2. Apply `session.layout` with `AgentConversationLayout` (`contained: true`).
3. For each block in `turn.blocks`, resolve `component` against [`chat-ui-registry.json`](../../../schemas/chat-ui-registry.json).
4. `const ui = await import("znode/ChatUI")`.
5. Render `AgentUserMessage`, then `AgentAssistantText`.
6. Render `QuestionFrame` with child `CustomerQuestion`.
7. Wire `CustomerQuestion` `onAnswer` / `onOther` to post `agent.userEvent` (see [`agent-user-event-answer.json`](../../../schemas/samples/agent-user-event-answer.json)).

## LLM payload (session)

```json
{
  "type": "agent.session",
  "version": "1",
  "conversationId": "conv-q3-tds-001",
  "session": {
    "title": "Q3 TDS reconciliation",
    "layout": {
      "component": "AgentConversationLayout",
      "props": {
        "title": "Q3 TDS reconciliation",
        "label": "Agent conversation",
        "contained": true
      }
    }
  },
  "turn": {
    "turnId": "turn-3",
    "blocks": [
      {
        "blockId": "u1",
        "component": "AgentUserMessage",
        "props": { "children": "Reconcile Q3 Form 26AS for our top customers." }
      },
      {
        "blockId": "a1",
        "component": "AgentAssistantText",
        "props": { "text": "Sure — pick which customers or segment to include in scope." }
      },
      {
        "blockId": "qf1",
        "component": "QuestionFrame",
        "props": { "label": "Reconciliation customers" },
        "children": [
          {
            "blockId": "q1",
            "component": "CustomerQuestion",
            "props": {
              "customers": [
                { "id": "apex", "name": "Apex Industries", "buyerId": "BUY-001" },
                { "id": "northstar", "name": "Northstar", "buyerId": "BUY-002" }
              ]
            },
            "awaitUser": true,
            "outputs": ["answer", "other"]
          }
        ]
      }
    ]
  }
}
```

## User event back to LLM

```json
{
  "type": "agent.userEvent",
  "version": "1",
  "conversationId": "conv-q3-tds-001",
  "turnId": "turn-3",
  "blockId": "q1",
  "event": "answer",
  "payload": {
    "selection": ["Apex Industries", "Northstar"]
  }
}
```

## Follow-up turn (example)

After `answer`, the LLM may emit another `agent.session` with:

- `AgentAssistantText` confirming scope
- `ChatCardHeader` + `ToolStatus` + `TurnStepper` (`kind: "scope"`, `state: "complete"`)

See registry entries for exact `inputs` on each component.
