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
| `guardrails.example.yaml` | Copy-ready factory policy |

## Request path

1. Browser calls `/api/*` with a cookie or Bearer token.
2. In required mode, missing auth returns 401.
3. Tenant middleware resolves the organization from `x-viocode-org`, the active organization, or the personal workspace.
4. Posting a room message stores the message, publishes it on `/ws`, and starts agent runs for resolved mentions.
5. Agent output streams as `agent` frames, then a final `message`.
6. Card worktrees produce the review diff. Guardrails may create an approval request.

## Storage

SQLite is the default. Postgres uses the same table names. Migrations run when the database opens. Connected runners are in-memory sessions, not database rows.

Hosted mode is opt-in with `VIOCODE_HOSTED=1`. It requires login, dispatches CLI jobs only to the signed-in user's runner, and does not execute git or CLIs on the control plane. See [Hosted deployment](/docs/hosted/).

Main tables include organizations, members, projects, board columns, cards, rooms, messages, reactions, saved messages, attachments, agents, env vars, memories, provider configs, users, sessions, Git and Jira configs, review comments, approval requests, agent runs, and guardrail events.

## Web UI

The web client is a single-page app. Views are in-memory selections, not URL routes. Settings copy notes that the UI works in mobile browsers.

## Health version

`GET /api/health` currently reports version `0.3.0`. The root package version is `0.1.0`.
