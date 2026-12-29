---
title: Workspaces and organizations
description: Personal workspaces, organizations, invite codes, and tenant isolation.
---

## Kinds

| Kind | Meaning |
| --- | --- |
| `personal` | Created for each user. Named `Personal` for the local owner, otherwise `<displayName>'s workspace`. |
| `organization` | Created from Settings. Can be joined with a name and invite code. |

Organization membership roles are `owner`, `admin`, and `member`. Creating an organization makes the creator the owner. Joining adds a `member`. There is no HTTP API to change a member role or remove a member.

## Active organization

The web client sends the active organization in the `x-viocode-org` header. If the header is missing, the server uses `user.activeOrganizationId`, then the personal workspace. If the requested id is not a membership, the server falls back to the personal workspace.

`POST /api/organizations/active` sets the active organization. The caller must be a member.

## Invite codes

Creating an organization generates an invite code of the form `word-word-NN`. Owners and admins can read the code and regenerate it with `POST /api/organizations/:orgId/invite-code`. Members receive `null` for the code.

Join with `POST /api/organizations/join` and `{ name, code }`. The name match is case-insensitive. Personal workspaces cannot be joined this way.

## Isolation

Projects, agents, provider configs, settings, memories, and connected runners are filtered by organization. Cards and rooms are checked through their project. Attachments must match the organization.

Organization routes themselves are not tenant-scoped in the same way: listing, creating, joining, and switching organizations use the signed-in user.

## UI

Settings includes an Organizations section: create, copy or regenerate an invite code, list members, and join with a name and code. The sidebar workspace switcher changes the active organization.
