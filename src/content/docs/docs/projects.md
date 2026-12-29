---
title: Projects
description: Create projects, attach a git checkout, and assign agent roles.
---

A project is the board container. The UI often says board: **New board**, **Board name**, and **Working directory**. The API entity is a project.

## Create and update

`POST /api/projects` accepts `name` (required), optional `slug`, `description`, `repoRoot`, `gitProvider`, `gitRemote`, and `issueTracker` (`native` or `jira`). The creator is added as project member `owner`.

`PATCH /api/projects/:projectId` updates the same fields. The board working-directory pill uses this path to set `repoRoot`.

## Attach a repository

Settings **Local git repository** calls `POST /api/projects/:projectId/attach-repo` with `{ repoPath }`. The path must exist as a git checkout on the control plane, or be an absolute path already known to a connected runner. In hosted mode the control plane does not read the server filesystem. The path must come from a runner connected to the signed-in user.

`VIOCODE_REPO_ROOT` is only the fallback when a project has no repo root.

## Agent roles

Each project can assign one role per agent:

- `GET /api/projects/:projectId/agent-roles`
- `PUT /api/projects/:projectId/agent-roles/:agentId` with `{ role, responsibilities? }`
- `DELETE /api/projects/:projectId/agent-roles/:agentId`

Suggested role labels in the UI are Coder, DevOps, Sysadmin, Reviewer, and Architect. The API accepts any role string up to 80 characters. See [Roles and handoffs](/docs/roles-and-handoffs/).

## Seeded project

If the personal workspace has no projects at startup, Viocode creates a project named Viocode with slug `viocode`.
