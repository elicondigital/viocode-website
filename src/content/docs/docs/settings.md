---
title: Settings
description: Personal settings, admin-only organization settings, and per-board settings.
---

Settings is split into three areas. Deep links `#/settings`, `#/settings/personal`, `#/settings/runners`, `#/settings/organization`, and `#/settings/board` open the matching area.

## Personal settings

Every signed-in user can open Personal settings. The page covers:

- Profile display name and handle
- Creating or joining an organization
- The browser control plane URL, except in hosted mode
- The user's own runners, runner version, permission maximum, CLI detection, and the install, allow-folder, and uninstall commands

The sidebar runner card opens the runner section. Members who save the control plane URL keep it in the browser. Admins also store that URL in organization settings.

See [Local runner](/docs/local-runner/) for the install command and allowed folders.

## Organization settings

Organization settings are admin only. Owners and admins count as admins. The Organization tab is hidden for members. The server also rejects mutating organization endpoints for members.

Admins manage:

- Members and invites
- Promote, demote, and remove
- Shared API keys and provider credentials
- Embedding settings
- Agent create, edit, delete, env vars, avatars, and memories

Members can still list and use agents. They do not receive provider secret previews or agent env vars. `GET /api/settings` omits the secret-key warning for members.

### Member management

`PATCH /api/organizations/:orgId/members/:userId` accepts `{ role }` of `admin` or `member`. `DELETE /api/organizations/:orgId/members/:userId` removes a member.

- Only owners and admins can change roles or remove members.
- The organization owner cannot be changed or removed.
- The last admin cannot be demoted or removed.
- A personal workspace keeps its sole user as admin.

Removing a member closes that organization's room and runner sockets. If that organization was active, the next request falls back to the removed user's personal workspace.

Migration `009_org_admins` keeps existing data. If an organization has no owner or admin, the creator is promoted to owner. If the creator is not a member, the oldest member is promoted.

## Board settings

Open a board and choose **Board settings**. The page is labeled with that board's name. It covers:

- The board name
- The current user's folder on this computer
- Workflow
- GitHub or Bitbucket
- Jira
- Agent roles
- Delete board, for owners and admins

The board **Workflow** button still opens the same editor.

Any member of the workspace can change shared board settings: name, workflow, Git, Jira, and agent roles. Every member can set their own folder. Folder attach stays per user. Owners and admins can delete the board.

## Who can change what

| Action | Who |
| --- | --- |
| Profile, own runner, own folders | Any signed-in user |
| Create or join an organization | Any signed-in user |
| Organization members, invites, providers, embeddings, agents, memories | Owner or admin |
| Board name, workflow, Git, Jira, agent roles | Any workspace member |
| Delete a board | Owner or admin |
| Board or room folder | The signed-in user, for their own path |
