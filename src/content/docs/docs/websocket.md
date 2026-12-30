---
title: WebSocket protocol
description: Room fanout frames and the local runner protocol.
---

## Room socket

Connect to `GET /ws?roomId=<id>`. Optional `token` query is treated as a Bearer token. Cookie auth also works.

- Missing `roomId`: close `1008` with `roomId is required`
- Required auth and no user: close `1008` with `Sign in required`
- Room missing, the user is not a member of the room's organization, or the room is a DM the user does not participate in: close `1008` with `Room not found`
- First frame: `{ "type": "ready", "roomId": "..." }`

Server to client payloads include:

| Type | Purpose |
| --- | --- |
| `ready` | Subscription accepted |
| `message` | New or updated chat message |
| `agent` | Streaming agent status or tokens |
| `card` | Card created or updated |
| `reaction` | Reaction counts changed |
| `ping` | Keepalive about every 25 seconds |

The server also sends WebSocket ping frames and drops sockets that stop answering. The browser reconnects with backoff and reloads messages after a reconnect.

Client to server frames are ignored. Post messages over HTTP.

The room socket authenticates the user and checks organization membership before subscribing. For a DM it also checks that the user is a participant. Organization admins who are not participants cannot subscribe.

## Runner socket

Connect to `GET /ws/runner`. Auth is a Bearer header or `?token=`. The session kind must be `bearer`, except in local auth mode, which can accept a runner without a token. Rejection closes `1008` with `Runner token rejected`.

### Runner to server

| Type | Fields |
| --- | --- |
| `runner:hello` | `runnerId`, `name`, `hostname`, `clis`, `repos`, optional `protocolVersion`, optional `allowedFolders`, optional `permissionLevel`, `version`, and `autoUpdate` |
| `runner:heartbeat` | `runnerId` |
| `runner:inspect-result` | `requestId`, `ok`, optional allowlist, repos, inspection, or `message` |
| `runner:chunk` | `jobId`, `stream` (`stdout` or `stderr`), `text` |
| `runner:complete` | `jobId`, `status`, `output`, `changedFiles`, `unifiedDiff`, `worktreePath`, optional `guardrails` |
| `runner:error` | `jobId`, `message` |
| `runner:diff-result` | `requestId`, `ok`, optional diff fields or `message` |
| `runner:push-result` | `requestId`, `ok`, optional branch, head SHA, commit flag, remote URL, or a redacted error |

Current runners send `protocolVersion` 5. A missing version is treated as 1. Protocol 4 or newer can push. Protocol 5 or newer can self-update.

### Server to runner

| Type | Purpose |
| --- | --- |
| `runner:welcome` | Ack after hello |
| `runner:ping` | Every 20 seconds. Client answers with heartbeat. |
| `runner:execute` | Start a job with prompt, instructions, memories, env, repo, and card worktree |
| `runner:diff` | Fetch a fresh worktree diff. Server waits 10 seconds. |
| `runner:inspect` | Validate a folder or list allowed folders and discovered repos |
| `runner:push` | After a person approves, commit leftover worktree changes and push the card branch |

Job commands are `claude`, `codex`, `opencode`, and `mock`. Detected CLI commands also include `git`.

On execute, a protocol version 2 or newer runner creates or reuses `.viocode/worktrees/<card id>` on branch `viocode/card-<id>` when a folder is configured and allowed. With no folder and no card, the job uses a scratch directory. Card work with no folder fails. The execute frame can include `requestedPermission`. Chat jobs are capped at `read`.

The server drops runner sessions whose last heartbeat is older than 45 seconds.
