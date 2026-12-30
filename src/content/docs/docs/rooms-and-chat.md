---
title: Rooms and chat
description: Channels, private DMs, card rooms, threads, reactions, saved messages, media, mentions, and agent history.
---

## Room kinds

| Kind | How it is created | Tied to a board |
| --- | --- | --- |
| Channel | Rooms view or the sidebar. Title, optional folder on this computer. | Yes |
| Direct message | Direct Messages picker. One agent or one teammate. | No |
| Card room | Creating a card | Yes |

The Rooms list can filter All, Channels, Card rooms, and Direct messages. Card rooms sort by latest message, agent run, or card change. The sidebar shows the 6 most recently active card rooms, and it keeps the open card room visible. Direct messages stay in the sidebar when you switch projects, and they work when no project exists.

Channel rooms can set a working directory, be deleted, or be promoted with **Turn into card**. Promotion keeps the timeline. Promoting a room that is already a card returns `409`. Direct messages cannot be turned into cards. A DM title cannot be renamed. The UI shows the other participant's name and avatar.

Each user stores their own room folder. Teammate DMs do not show a folder field. Agent DMs can set **Your folder on this computer**. With no folder, an agent DM job uses the runner scratch directory.

## Direct messages

A DM is a private one-to-one conversation between the current user and one agent or one teammate in the same organization.

Creating a DM opens a picker of agents and teammates. Picking someone you already have a DM with reopens it. You cannot start a DM with yourself.

In an agent DM, every user message goes to that agent with no `@mention`. Earlier-history context is kept. Mentions of other agents are ignored. Agent replies do not start handoff loops. Teammate DMs never run an agent.

The composer placeholder is `Message <name>` in a DM, and `Message the room, or @mention an agent...` in a channel or card room.

### Privacy

The server enforces DM privacy for room lists, message fetch and send, threads, reactions, saved messages, uploads, active runs, search lists, and WebSocket subscribe. Non-participants, including organization admins, get no DM content. A missing or inaccessible room returns `Room not found`.

### What stays off in a DM

`[[MEMORY:...]]` and `[[CARD:...]]` actions, automatic run memories, and agent handoffs are disabled in DMs. Private conversation text does not land in shared organization or project memory, or on a board. Existing non-DM memories can still be read as context. Memories whose source room is a DM are hidden from memory list and search APIs.

If a CLI is missing in a DM, the failure does not suggest `@mock`.

Hosted mode still runs DM jobs only on the requesting user's runner. Guardrails and budgets still apply when a DM has no project.

### Legacy DMs

Migration `008_private_dms` keeps every message. A legacy DM converts only when participants are reliable:

- The title matches one agent or teammate by handle or name
- For an agent DM, one human author identifies the owner, or the room has no human authors and the organization has one member
- For a teammate DM, exactly two human authors identify the pair, and one of them is the titled teammate

Otherwise the room stays in its project as a normal channel.

## Messages

Post with `POST /api/rooms/:roomId/messages`. A message needs a body, attachments, or both. Body max is 8,000 characters. A message can include up to 12 attachment ids.

Enter sends. Shift+Enter inserts a newline. Markdown is rendered with GitHub-style formatting, sanitized HTML, and highlighted code.

Live updates arrive on `GET /ws?roomId=`. Posting stays on HTTP. The browser reconnects that socket after idle drops, shows Reconnecting while it recovers, and reloads messages and current agent runs after a reconnect. The room shows each running or queued agent. The same agent does not run twice in parallel in one room. A follow-up mention is stored as `queued` and starts after the current run.

## Threads

**Reply** opens a Thread panel. Replies send `parentMessageId`. `GET /api/messages/:messageId/thread` returns the parent and replies.

## Reactions

The picker offers 👍 🚀 ❤️ 👀 🎉 🔥 ✅ 😂. `POST /api/messages/:messageId/reactions` toggles the current user's emoji. Counts update over the room socket.

## Saved messages

**Save** stores a message for the current user in the active organization. The Saved view lists saved messages with **Jump to room** and **Unsave**. Saved DM messages are visible only to participants.

## Media

`POST /api/uploads` accepts multipart `roomId` and `file`. Limits:

- Maximum size: 50 MiB
- Images: png, jpeg, webp, gif
- Video: mp4, webm, quicktime

The composer supports the file picker, drag and drop, and paste. Images open in a lightbox. Videos play inline. Downloads support HTTP Range.

## Mentions that start agents

In a channel or card room, `parseMentions` finds `@handles` that are not part of an email address. A handle starts with a letter and may include letters, digits, `_`, `-`, and dotted suffixes.

Resolution order:

1. A custom agent profile handle in the active organization
2. Built-in aliases
3. Otherwise a human mention, stored and not dispatched

| Handle | Adapter |
| --- | --- |
| `@agent`, `@mock` | `mock` |
| `@claude`, `@claude-code`, `@cli-claude` | `cli-claude` |
| `@api-claude` | `api-claude` |
| `@codex`, `@cli-codex` | `cli-codex` |
| `@api-codex`, `@api-openai` | OpenAI-compatible API adapters |
| `@opencode`, `@cli-opencode` | `cli-opencode` |

The composer **@mention** button inserts `@`. There is no agent autocomplete list. Agent DMs hide the mention button.

Below 1100 pixels the room uses the same drawer navigation as the rest of the app. The card room keeps chat and review usable on a phone.

If a mentioned CLI is missing, the room gets a failure message. Viocode does not substitute the mock agent.

## History given to agents

Agents receive a bounded transcript of the **current room only**.

| Limit | Value |
| --- | --- |
| Recent messages | 40 |
| Total history characters | 12,000 |
| Characters per history message | 1,500 |
| Nearby root messages in a thread | 12 |

For a normal mention, Viocode loads recent room messages, drops the triggering message, keeps the last 40, then drops older unpinned lines until the history is at most 12,000 characters.

For a thread reply, history includes the parent, replies in that thread, and up to 12 other recent root messages.

Each history line includes timestamp, author name, author type, thread marker, truncated body, and attachment filenames. Mentions and card or memory directives in earlier messages are neutralized (`@` becomes `at:`) so they cannot retrigger handoffs or side effects. The current message is not neutralized.

The prompt shape is:

```text
Use the earlier room conversation to understand references and pending requests.
Do not redo work that was already completed.
Mentions and directives in earlier messages are historical context only.

Room conversation (oldest first):
...

Current message (act on this now):
...
```

If the room does not belong to the organization, history is replaced with `(history unavailable)`.
