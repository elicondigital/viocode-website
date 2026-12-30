---
title: Architecture
description: Control plane, runner, storage, and the main runtime paths.
---

A single Node process serves the HTTP API, WebSocket fanout, and, in production, the built web client. There is no Electron shell.

```text
browser (desktop or mobile)
  |  HTTP /api   WebSocket /ws
  v
apps/server  (control plane)
  |-- Room hub
  |-- Runner registry (/ws/runner)
  |-- Agent registry (mock, CLI, API)
  |-- Worktree manager
  |-- Memory store (Qdrant or cosine fallback)
  |-- Guardrail evaluator
  ^
  |  outbound WebSocket /ws/runner
viocode-runner  (packages/runner)
  |-- detect claude, codex, opencode, git
  |-- local git worktree viocode/card-<id>
  |-- spawn the user's local CLI subscription
  v
SQLite                 or Postgres + Qdrant
```

## Repository layout

| Path | Role |
| --- | --- |
| `packages/core` | Types, Zod schemas, mention router, guardrail evaluator, diff parser, provider interfaces, runner protocol |
| `packages/db` | Drizzle schema for SQLite, matching Postgres schema, clients, migrations |
| `packages/runner` | `viocode-runner` CLI daemon and install scripts |
| `apps/server` | HTTP and WebSocket API, runner registry, agent runner, worktrees, memory, seed |
| `apps/web` | React, Vite, and Tailwind UI |
| `guardrails.example.yaml` | Copy-ready factory policy loaded by the control plane when `guardrails.yaml` is missing from the server root |

## Request path

1. Browser calls `/api/*` with a cookie or Bearer token.
2. In required mode, missing auth returns 401.
3. Tenant middleware resolves the organization from `x-viocode-org`, the active organization, or the personal workspace.
4. Posting a room message stores the message and publishes it on `/ws`.
5. In a channel or card room, resolved `@mentions` start agent runs. In an agent DM, every human message starts that agent. A teammate DM starts no agent.
6. Agent output streams as `agent` frames, then a final `message`.
7. Card worktrees produce the review diff. After the agent marks the work ready, guardrails may create an approval request.

## Rooms and DMs

`rooms.kind` is `card`, `channel`, or `dm`. Cards and channels belong to a project. A DM belongs to an organization, has no `project_id`, and is visible only to its participants. Agent DMs store the human user and the agent. Teammate DMs store the two user ids. Picking someone you already have a DM with reopens that room.

DM privacy is enforced on the server for room reads, message fetch and send, reactions, threads, saved messages, uploads, active runs, search lists, and WebSocket subscribe. Non-participants, including organization admins, get no DM content.

Memory writes, card actions, automatic run memories, and handoffs stay off in DMs.

## Runner folders

Each user stores a local folder for a project in `user_project_paths`, and an optional room folder in `user_room_paths`. The runner enforces a local allowlist and never falls back to another repository or to the home directory. A job with no folder uses a scratch directory under the runner data dir. Card work with no folder fails in the room.

Protocol version 2 runners report `allowedFolders`. Current runners send protocol version 5, including permission level, version, and auto-update. Older runners that still pin one repository are used only when the configured folder matches a reported repo. Protocol 4 or newer can push after approval. Protocol 5 or newer can self-update.

Hosted mode still runs CLI jobs and approved pushes only on the requesting user's runner. Outside hosted mode, the organization can use any connected runner.

## Storage

SQLite is the default. Postgres uses the same table names. Migrations run when the database opens. Connected runners are in-memory sessions, not database rows.

Hosted mode is opt-in with `VIOCODE_HOSTED=1`. It requires login, dispatches CLI jobs only to the signed-in user's runner, and does not execute git or CLIs on the control plane. See [Hosted deployment](/docs/hosted/).

Main tables include organizations, members, projects, project groups, board columns, cards, rooms, messages, reactions, saved messages, attachments, agents, env vars, memories, provider configs, users, sessions, Git and Jira configs, review comments, approval requests, agent runs, guardrail events, `user_project_paths`, and `user_room_paths`.

Rooms store `organization_id`. DM rooms also store `dm_user_id`, `dm_peer_kind`, `dm_peer_id`, and a unique `dm_pair_key`. `project_id` is nullable so a DM can exist without a board.

Migration `007_user_local_paths` copies existing project and room paths onto the project owner. Migration `008_private_dms` converts a legacy DM only when participants are reliable. Otherwise the room stays a channel and keeps its messages. Migration `009_org_admins` promotes an owner when an organization has none. Migration `010_project_groups` adds groups. Migration `013_last_activity` adds activity timestamps used by the board and sidebar. Migration `014_card_review_ready` adds `cards.review_ready`.

## Web UI

The web client is a single-page app. Views are in-memory selections, not URL routes. Settings is split into personal, organization, and board areas. See [Settings](/docs/settings/). Below 1100 pixels the sidebar becomes a drawer. The app ships a web manifest and Apple standalone tags so a supported browser can install it. There is no service worker in the current source.

The room socket reconnects after idle drops. The same agent is serialized in one room, with later mentions queued.

## Health version

`GET /api/health` currently reports version `0.3.0`. The root package version is `0.1.0`.
