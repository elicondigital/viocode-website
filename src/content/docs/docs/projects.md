---
title: Projects
description: Create projects, set each user's folder, and assign agent roles.
---

A project is the board container. The UI often says board: **New board**, **Board name**, and **Your folder on this computer**. The API entity is a project.

## Create and update

`POST /api/projects` accepts `name` (required), optional `slug`, `description`, `repoRoot`, `gitProvider`, `gitRemote`, `issueTracker` (`native` or `jira`), and `groupId`. The creator is added as project member `owner`.

If `repoRoot` is sent, it is stored as the current user's folder for that project. In hosted mode the project `repoRoot` stays empty. The path must pass runner inspection when a runner is connected.

`PATCH /api/projects/:projectId` updates the same fields, including the board name. Any workspace member can rename a board. Sending `repoRoot` updates the signed-in user's folder. Other members keep their own folders.

`DELETE /api/projects/:projectId` is limited to owners and admins. It removes the board's cards, rooms, messages, workflow, integrations, agent roles, approvals, and saved folders, and it cancels running agent runs. Memories from that board are kept with the board link cleared. The repository, worktrees, branches, remotes, and private DMs stay in place.

## Project groups

`GET` and `POST /api/project-groups` list and create organization groups. `PATCH` and `DELETE /api/project-groups/:id` rename or delete a group. A project belongs to at most one group. Deleting a group keeps its projects and clears `groupId`.

## Attach a folder

Board settings **Your folder on this computer** calls `POST /api/projects/:projectId/attach-repo` with `{ repoPath }`. The board working-directory pill uses the same per-user path.

When a runner is connected, the path must exist on that runner and sit inside an allowed folder. Card attach also requires a git checkout on protocol version 2 runners. In hosted mode the control plane does not read the server filesystem. The path must come from a runner connected to the signed-in user.

Outside hosted mode, if no runner is connected, the control plane can still attach a git checkout that exists on the server. `VIOCODE_REPO_ROOT` is only the fallback when a project has no repo root.

Each person on a board sets their own folder. Card work with no folder fails in the room. The runner does not silently use another repository.

## Agent roles

Each project can assign one role per agent:

- `GET /api/projects/:projectId/agent-roles`
- `PUT /api/projects/:projectId/agent-roles/:agentId` with `{ role, responsibilities? }`
- `DELETE /api/projects/:projectId/agent-roles/:agentId`

Any workspace member can change roles. Suggested role labels in Board settings are Coder, DevOps, Sysadmin, Reviewer, and Architect. The API accepts any role string up to 80 characters. See [Roles and handoffs](/docs/roles-and-handoffs/).

## Seeded project

If the personal workspace has no projects at startup, Viocode creates a project named Viocode with slug `viocode`.
