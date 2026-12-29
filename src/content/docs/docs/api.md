---
title: HTTP API
description: HTTP routes, auth requirements, and request bodies for the Viocode control plane.
---

Errors use `{ error: { code, message } }`. Validation errors may include `issues`. Send `x-viocode-org` to select an organization. Browser clients send the `viocode_session` cookie. API clients may send `Authorization: Bearer <token>`.

Unless noted, `/api/*` routes require a signed-in user, or the local owner in `local` mode.

## Health and auth

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | public | `{ ok, service, version, dialect, qdrant, authMode, hosted, allowSignup, publicUrl }` |
| GET | `/api/auth/status` | public | `{ authMode, hosted, allowSignup, publicUrl }` |
| POST | `/api/auth/register` | public | `{ email, password, displayName, handle? }`. Closed when signup is disabled. |
| POST | `/api/auth/login` | public | `{ email, password }` where email may be a handle |
| POST | `/api/auth/logout` | optional | Clears the cookie |
| GET | `/api/auth/me` | user | `{ user, authMode, hosted, allowSignup, publicUrl }` |
| POST | `/api/auth/tokens` | user | Optional `{ label }`. Returns a Bearer token. |

## Organizations

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/organizations` | List memberships |
| POST | `/api/organizations` | `{ name }` |
| POST | `/api/organizations/join` | `{ name, code }` |
| POST | `/api/organizations/active` | `{ organizationId }` |
| POST | `/api/organizations/:orgId/invite-code` | Owner or admin |
| GET | `/api/organizations/:orgId/members` | Members of that organization |

## Settings, providers, runners

| Method | Path | Notes |
| --- | --- | --- |
| GET, PATCH | `/api/settings` | `controlPlaneUrl`, embedding fields |
| GET, PUT | `/api/providers` | Masked secrets |
| GET | `/api/providers/detect` | CLI availability |
| GET | `/api/agents` | Adapter descriptors |
| GET | `/api/runners` | Connected runners for the organization |

## Agents and memory

| Method | Path | Notes |
| --- | --- | --- |
| GET, POST | `/api/agent-profiles` | List or create |
| GET, PATCH, DELETE | `/api/agent-profiles/:id` | Read, update, delete |
| PUT | `/api/agent-profiles/:id/env` | `{ key, value }` |
| DELETE | `/api/agent-profiles/:id/env/:key` | Remove env var |
| POST, GET, DELETE | `/api/agent-profiles/:id/avatar` | Upload, fetch, clear |
| GET, POST | `/api/agent-profiles/:id/memories` | List or add. Collective tier rejected. |
| POST | `/api/agent-profiles/:id/memories/search` | `{ query, limit?, projectId?, tier? }` |
| PATCH, DELETE | `/api/memories/:memoryId` | Update or delete |
| GET, POST | `/api/collective-consciousness` | List or create. `?q=` searches. |
| PATCH, DELETE | `/api/collective-consciousness/:memoryId` | Update or delete |

## Projects, boards, cards

| Method | Path | Notes |
| --- | --- | --- |
| GET, POST | `/api/projects` | List or create |
| GET, PATCH | `/api/projects/:id` | Read or update |
| POST | `/api/projects/:id/attach-repo` | `{ repoPath }` |
| GET | `/api/projects/:id/agent-roles` | Roster |
| PUT, DELETE | `/api/projects/:id/agent-roles/:agentId` | Set or clear role |
| GET | `/api/projects/:id/board` | Board payload |
| GET, PUT | `/api/projects/:id/workflow` | 1 to 20 columns |
| GET | `/api/projects/:id/issues` | Native issue list |
| POST | `/api/projects/:id/sync` | Jira or native sync |
| GET, PUT | `/api/projects/:id/git` | Git integration |
| GET, PUT | `/api/projects/:id/jira` | Jira config |
| POST | `/api/cards` | Create card and card room |
| GET, PATCH | `/api/cards/:id` | Read or update |
| POST | `/api/cards/:id/jira-comment` | `{ body }` |
| GET | `/api/cards/:id/approval` | Pending or latest approval |
| POST | `/api/cards/:id/approval/approve` | Optional `{ detail }` |
| POST | `/api/cards/:id/approval/reject` | Optional `{ detail }` |
| POST | `/api/cards/:id/sync-pr` | Import pull request comments and status |
| GET | `/api/cards/:id/review` | Review model |
| GET, POST | `/api/cards/:id/comments` | Inline review comments |

## Rooms and messages

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/rooms` | Requires `?projectId=`. Optional `kind`. |
| POST | `/api/rooms` | `{ projectId, kind: channel or dm, title, workingDir? }` |
| GET, PATCH, DELETE | `/api/rooms/:id` | Read, update, delete |
| POST | `/api/rooms/:id/promote` | Promote to a card |
| GET, POST | `/api/rooms/:id/messages` | List root messages or post |
| GET | `/api/messages/:id/thread` | Parent and replies |
| POST | `/api/messages/:id/reactions` | `{ emoji }` toggle |
| POST, DELETE | `/api/messages/:id/save` | Save or unsave |
| GET | `/api/saved-messages` | Saved messages for the user and organization |
| GET | `/api/agent-runs/active` | Runs in `running` status |
| POST | `/api/uploads` | Multipart `roomId` and `file` |
| GET | `/api/uploads/:id` | Authenticated download with Range |

## Runner downloads

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/runner/install.sh` | none |
| GET | `/runner/uninstall.sh` | none |
| GET | `/runner/bundle.tgz` | none |

WebSocket endpoints are documented in [WebSocket protocol](/docs/websocket/).
