---
title: Memory and Qdrant
description: Consciousness, lookup memory, Collective Consciousness, embeddings, and Qdrant.
---

## Tiers

| Tier | Loaded into a run | Scope |
| --- | --- | --- |
| `consciousness` | All consciousness facts for that agent, not a search | Agent |
| `memory` | Semantic search, limit 6 | Agent |
| `collective` | Semantic search across the organization, limit 6 | Workspace, `agentId` null |

Consciousness text is placed in instructions. Lookup and collective texts are passed as the memories list.

The Agents view has a Memory tab for consciousness and lookup memories. Collective Consciousness is opened from the board footer, not the main sidebar. Members can read memories. Owners and admins add, edit, and delete them.

Agent runs in a DM skip memory directive writes and the automatic lookup memory. Memories whose source room is a DM are hidden from list and search APIs. Existing memories that did not come from a DM can still be read as context.

## Embeddings

At process start:

| Provider | When | Dimensions |
| --- | --- | --- |
| `hash` | Default | 64 |
| `openai` | `VIOCODE_EMBEDDING_PROVIDER=openai` and `OPENAI_API_KEY` | 1536 |
| `ollama` | `VIOCODE_EMBEDDING_PROVIDER=ollama` | 768 |

If OpenAI is requested without a key, Viocode uses hash embeddings.

## Qdrant

When `QDRANT_URL` is set, vectors are indexed in collection `viocode_memories` with cosine distance. Search asks Qdrant for `limit * 3` hits, then filters in the app. If Qdrant fails or returns nothing, search falls back to cosine similarity over organization memory rows in the database.

When `QDRANT_URL` is empty, search is in-database cosine only. That is the `npm run dev` path.

## API

- Per-agent memories: `/api/agent-profiles/:id/memories` and `/search`
- Posting `tier: collective` on the agent memories route is rejected
- Collective routes: `/api/collective-consciousness`
- Search default limit on the memory store is 8. Collective search uses 20.

## Automatic lookup memory

After a profiled agent run with a non-empty display body, Viocode stores a lookup memory: `Run <id>: <first 500 characters of the reply>`, tagged `run`. That write is skipped in DMs.

Agents can also write memories with directives. See [Agent directives](/docs/directives/).
