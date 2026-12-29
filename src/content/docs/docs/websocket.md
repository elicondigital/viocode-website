---
title: WebSocket protocol
description: Room fanout frames and the local runner protocol.
---

## Room socket

Connect to `GET /ws?roomId=<id>`. Optional `token` query is treated as a Bearer token. Cookie auth also works.

- Missing `roomId`: close `1008` with `roomId is required`
- Required auth and no user: close `1008` with `Sign in required`
- Room missing, or the user is not a member of the room's organization: close `1008` with `Room not found`
- First frame: `{ "type": "ready", "roomId": "..." }`

Server to client payloads include:

| Type | Purpose |
| --- | --- |
| `ready` | Subscription accepted |
| `message` | New or updated chat message |
| `agent` | Streaming agent status or tokens |
| `card` | Card created or updated |
| `reaction` | Reaction counts changed |

Client to server frames are ignored. Post messages over HTTP.

The room socket authenticates the user and checks organization membership before subscribing.

## Runner socket

Connect to `GET /ws/runner`. Auth is a Bearer header or `?token=`. The session kind must be `bearer`, except in local auth mode, which can accept a runner without a token. Rejection closes `1008` with `Runner token rejected`.

### Runner to server

| Type | Fields |
| --- | --- |
| `runner:hello` | `runnerId`, `name`, `hostname`, `clis`, `repos` |
| `runner:heartbeat` | `runnerId` |
| `runner:chunk` | `jobId`, `stream` (`stdout` or `stderr`), `text` |
| `runner:complete` | `jobId`, `status`, `output`, `changedFiles`, `unifiedDiff`, `worktreePath`, optional `guardrails` |
| `runner:error` | `jobId`, `message` |
| `runner:diff-result` | `requestId`, `ok`, optional diff fields or `message` |

### Server to runner

| Type | Purpose |
| --- | --- |
| `runner:welcome` | Ack after hello |
| `runner:ping` | Every 20 seconds. Client answers with heartbeat. |
| `runner:execute` | Start a job with prompt, instructions, memories, env, repo, and card worktree |
| `runner:diff` | Fetch a fresh worktree diff. Server waits 10 seconds. |

Job commands are `claude`, `codex`, `opencode`, and `mock`. Detected CLI commands also include `git`.

The server drops runner sessions whose last heartbeat is older than 45 seconds.
