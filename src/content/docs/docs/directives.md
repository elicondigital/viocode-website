---
title: Agent directives
description: Memory and card directives that agents can emit, and how Viocode applies them.
---

Agents receive instructions for memory and card directives on profiled runs in channels and card rooms. Directives are stripped from the chat body and replaced with badges. DMs do not apply memory or card directives.

## Memory directives

One fact per line:

```text
[[MEMORY:CONSCIOUSNESS]] <fact>
[[MEMORY:STORE]] <fact>
[[MEMORY:COLLECTIVE]] <fact>
```

| Directive | Tier | Badge |
| --- | --- | --- |
| `[[MEMORY:CONSCIOUSNESS]]` | `consciousness` | Saved to Consciousness |
| `[[MEMORY:STORE]]` | `memory` | Saved to Memories |
| `[[MEMORY:COLLECTIVE]]` | `collective` | Saved to Collective Consciousness |

The parser is case-insensitive on the directive name. Empty facts are ignored.

## Card directives

Tagged form:

```text
[[CARD:UPDATE]]
{"cardId":"optional card id","title":"optional","spec":"optional Markdown","plan":"optional Markdown","status":"optional column key"}
[[/CARD]]

[[CARD:CREATE]]
{"title":"required","spec":"optional Markdown","plan":"optional Markdown","status":"optional column key"}
[[/CARD]]
```

Fenced form:

````text
```viocode-card
{"action":"update","spec":"..."}
```
````

Rules:

- `CREATE` requires `title`
- `UPDATE` without `cardId` targets the current card room
- Only cards in the same workspace and project can change
- Invalid JSON, missing cards, or invalid status are no-ops so the chat message still lands
- Successful creates also create a card room
- Chat shows a clickable badge such as `Created card: Title` or `Updated card spec`

History neutralization prevents older directives from being applied again.
