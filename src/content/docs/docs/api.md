---
title: HTTP API
description: HTTP routes, auth requirements, and request bodies for the Viocode control plane.
---

Errors use `{ error: { code, message } }`. Validation errors may include `issues`. Send `x-viocode-org` to select an organization. Browser clients send the `viocode_session` cookie. API clients may send `Authorization: Bearer <token>`.

Unless noted, `/api/*` routes require a signed-in user, or the local owner in `local` mode.

Organization mutations for members, providers, settings, agents, env vars, and memories require an owner or admin. Board workflow, Git, Jira, and agent roles stay available to any workspace member. Folder attach is per user.

## Health and auth

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | public | `{ ok, service, version, dialect, qdrant, authMode, hosted, allowSignup, publicUrl }` |
| GET | `/api/auth/status` | public | `{ authMode, hosted, allowSignup, publicUrl }` |
| POST | `/api/auth/register` | public | `{ email, password, displayName, handle? }`. Closed when signup is disabled. |
| POST | `/api/auth/login` | public | `{ email, password }` where email may be a handle |
| POST | `/api/auth/logout` | optional | Clears the cookie |
| GET | `/api/auth/me` | user | `{ user, authMode, hosted, allowSignup, publicUrl }` |
| PATCH | `/api/auth/me` | user | `{ displayName?, handle? }` |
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
| PATCH | `/api/organizations/:orgId/members/:userId` | Owner or admin. `{ role: "admin" \| "member" }`. Owner cannot be changed. Last admin cannot be demoted. |
| DELETE | `/api/organizations/:orgId/members/:userId` | Owner or admin. Owner cannot be removed. Last admin cannot be removed. Closes that member's room and runner sockets. |

## Settings, providers, runners

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/settings` | `controlPlaneUrl`, embedding fields. Secret warning is admin only. |
| PATCH | `/api/settings` | Owner or admin. `controlPlaneUrl`, embedding fields |
| GET | `/api/providers` | Members see rows without secret previews. Admins see masked secrets. |
| PUT | `/api/providers` | Owner or admin |
| GET | `/api/providers/detect` | CLI availability |
| GET | `/api/agents` | Adapter descriptors |
| GET | `/api/runners` | Connected runners. Hosted mode lists the signed-in user's runners. Includes `allowedFolders`, `protocolVersion`, `needsUpgrade`, `permissionLevel`, `version`, `autoUpdate`, and `canSelfUpdate`. |
| GET | `/api/runners/folders` | Allowed folders and discovered repos from a connected runner |
| POST | `/api/runners/inspect-path` | `{ path }`. Validate a folder on the connected runner. |

## Agents and memory

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/agent-profiles` | List. Members do not receive env vars. |
| POST | `/api/agent-profiles` | Owner or admin |
| GET | `/api/agent-profiles/:id` | Read. Members do not receive env vars. |
| PATCH, DELETE | `/api/agent-profiles/:id` | Owner or admin |
| PUT | `/api/agent-profiles/:id/env` | Owner or admin. `{ key, value }` |
| DELETE | `/api/agent-profiles/:id/env/:key` | Owner or admin |
| POST, DELETE | `/api/agent-profiles/:id/avatar` | Owner or admin |
| GET | `/api/agent-profiles/:id/avatar` | Fetch avatar |
| GET | `/api/agent-profiles/:id/memories` | List. DM-sourced memories are hidden. |
| POST | `/api/agent-profiles/:id/memories` | Owner or admin. Collective tier rejected. DM source rooms rejected. |
| POST | `/api/agent-profiles/:id/memories/search` | `{ query, limit?, projectId?, tier? }` |
| PATCH, DELETE | `/api/memories/:memoryId` | Owner or admin |
| GET | `/api/collective-consciousness` | List. `?q=` searches. |
| POST | `/api/collective-consciousness` | Owner or admin |
| PATCH, DELETE | `/api/collective-consciousness/:memoryId` | Owner or admin |

## Projects, boards, cards

| Method | Path | Notes |
| --- | --- | --- |
| GET, POST | `/api/project-groups` | List or create organization groups. `{ name }` |
| PATCH, DELETE | `/api/project-groups/:id` | Rename or delete a group. Delete keeps the projects and ungroups them. |
| GET, POST | `/api/projects` | List or create. `repoRoot` is stored as the caller's folder. Optional `groupId`. |
| GET, PATCH | `/api/projects/:id` | Read or update, including the board name. `repoRoot` updates the caller's folder. |
| DELETE | `/api/projects/:id` | Owner or admin. Deletes the board. Does not touch the repository or private DMs. |
| POST | `/api/projects/:id/attach-repo` | `{ repoPath }`. Saves the caller's folder. |
| GET | `/api/projects/:id/agent-roles` | Roster |
| PUT, DELETE | `/api/projects/:id/agent-roles/:agentId` | Set or clear role. Any workspace member. |
| GET | `/api/projects/:id/board` | Full board when `limit` is omitted. `limit`, `offset`, `status`, `q`, and `limits` page each column, keep true totals, and search every card |
| GET, PUT | `/api/projects/:id/workflow` | 1 to 20 columns. Any workspace member. |
| GET | `/api/projects/:id/issues` | Native issue list |
| POST | `/api/projects/:id/sync` | Jira or native sync |
| GET, PUT | `/api/projects/:id/git` | Git integration. Any workspace member. |
| GET, PUT | `/api/projects/:id/jira` | Jira config. Any workspace member. |
| POST | `/api/cards` | Create card and card room |
| GET, PATCH | `/api/cards/:id` | Read or update |
| POST | `/api/cards/:id/jira-comment` | `{ body }` |
| GET | `/api/cards/:id/approval` | Pending or latest approval |
| POST | `/api/cards/:id/approval/approve` | Optional `{ detail, manual }` |
| POST | `/api/cards/:id/approval/reject` | Optional `{ detail }` |
| POST | `/api/cards/:id/sync-pr` | Import pull request comments and status |
| GET | `/api/cards/:id/review` | Review model |
| GET, POST | `/api/cards/:id/comments` | Inline review comments |

## Rooms, DMs, and messages

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/rooms` | Requires `?projectId=`. Optional `kind` of `channel` or `card`. `kind=dm` returns `Use /api/dms for direct messages.` |
| GET | `/api/dms` | Direct messages for the current user |
| GET | `/api/dms/candidates` | Agents and teammates the current user can DM |
| POST | `/api/dms` | `{ peerKind: "user" \| "agent", peerId }`. Opens or reopens a DM. |
| POST | `/api/rooms` | `{ projectId, kind: "channel", title, workingDir? }` |
| GET, PATCH, DELETE | `/api/rooms/:id` | Read, update, delete. DM access requires participation. DM titles cannot change. |
| POST | `/api/rooms/:id/promote` | Promote a channel to a card. DMs cannot be promoted. |
| GET, POST | `/api/rooms/:id/messages` | List root messages or post |
| GET | `/api/messages/:id/thread` | Parent and replies |
| POST | `/api/messages/:id/reactions` | `{ emoji }` toggle |
| POST, DELETE | `/api/messages/:id/save` | Save or unsave |
| GET | `/api/saved-messages` | Saved messages for the user and organization |
| GET | `/api/agent-runs/active` | Runs in `running` or `queued` status |
| GET | `/api/rooms/:id/agent-runs` | Running or queued agent runs in one room. DM privacy matches the room. |
| POST | `/api/uploads` | Multipart `roomId` and `file` |
| GET | `/api/uploads/:id` | Authenticated download with Range |

DM message, thread, reaction, save, upload, and active-run routes hide rooms the caller does not participate in.

## Runner downloads

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/runner/install.sh` | none |
| GET | `/runner/uninstall.sh` | none |
| GET | `/runner/bundle.tgz` | none |
| GET | `/runner/manifest.json` | none |

WebSocket endpoints are documented in [WebSocket protocol](/docs/websocket/).
