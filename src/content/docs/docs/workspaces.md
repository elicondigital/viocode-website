---
title: Workspaces and organizations
description: Personal workspaces, organizations, invite codes, member roles, and tenant isolation.
---

## Kinds

| Kind | Meaning |
| --- | --- |
| `personal` | Created for each user. Named `Personal` for the local owner, otherwise `<displayName>'s workspace`. |
| `organization` | Created from Personal settings. Can be joined with a name and invite code. |

Organization membership roles are `owner`, `admin`, and `member`. Creating an organization makes the creator the owner. Joining adds a `member`. Owners and admins can promote, demote, and remove members. See [Settings](/docs/settings/).

## Active organization

The web client sends the active organization in the `x-viocode-org` header. If the header is missing, the server uses `user.activeOrganizationId`, then the personal workspace. If the requested id is not a membership, the server falls back to the personal workspace.

`POST /api/organizations/active` sets the active organization. The caller must be a member.

## Invite codes

Creating an organization generates an invite code of the form `word-word-NN`. Owners and admins can read the code and regenerate it with `POST /api/organizations/:orgId/invite-code`. Members receive `null` for the code.

Join with `POST /api/organizations/join` and `{ name, code }`. The name match is case-insensitive. Personal workspaces cannot be joined this way.

## Members

`GET /api/organizations/:orgId/members` lists members. Owners and admins can:

- `PATCH /api/organizations/:orgId/members/:userId` with `{ role: "admin" | "member" }`
- `DELETE /api/organizations/:orgId/members/:userId`

The organization owner cannot be changed or removed. The last admin cannot be demoted or removed. A personal workspace keeps its sole user as admin.

Removing a member closes that organization's room and runner sockets. The removed user cannot reopen those rooms. If that organization was active, the next request falls back to their personal workspace.

## Isolation

Projects, agents, provider configs, settings, memories, and connected runners are filtered by organization. Cards and rooms are checked through their project, except DMs. A DM belongs to the organization, has no project, and is visible only to its participants, including hiding it from organization admins who are not in the conversation. Attachments must match the organization, and DM attachments also require participation.

Organization routes themselves are not tenant-scoped in the same way: listing, creating, joining, and switching organizations use the signed-in user.

## UI

Personal settings includes an Organizations section: create, and join with a name and code. Organization settings, for admins, copy or regenerate an invite code and manage members. The sidebar workspace switcher changes the active organization.
