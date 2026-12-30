---
title: Workflows and cards
description: Custom board columns, card fields, and card rooms.
---

## Default workflow

New projects get four columns:

| Key | Label |
| --- | --- |
| `backlog` | Backlog |
| `in_progress` | In Progress |
| `review` | Review |
| `done` | Done |

## Custom workflows

Open **Workflow** on the board, or the Workflow section in Board settings, to:

- Rename labels (keys stay read-only)
- Move a column left or right
- Delete a column, unless it is the last one
- Add a status (the key is slugified from the label)
- Save with `PUT /api/projects/:projectId/workflow`

A workflow must have 1 to 20 columns. Keys must match `^[a-z][a-z0-9_]*$`.

## Card fields

| Field | Notes |
| --- | --- |
| `title` | Required, up to 200 characters |
| `body` | Optional, up to 20,000 characters |
| `spec` | Markdown, up to 50,000 characters |
| `plan` | Markdown, up to 50,000 characters |
| `status` | Workflow column key |
| `branchName` | `viocode/card-<id>` |
| `worktreePath` | `.viocode/worktrees/<card id>` |
| `externalKey`, `externalUrl` | Set by Jira sync |
| `pullRequestUrl`, `pullRequestNumber`, `pullRequestStatus` | Set after an approved push |

Card Details edits title, status, spec, and plan.

## Card rooms

Creating a card creates a room of kind `card`. Open the card to chat, review the diff, and edit details. Deleting a card room from the card header removes that room.

Agents can create or update cards with directives, and they mark finished card work with `[[CARD:READY]]`. See [Agent directives](/docs/directives/).
