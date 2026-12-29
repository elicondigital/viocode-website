---
title: Boards
description: Native Kanban columns, filters, live agent activity, and card chips.
---

The board is the source of truth for card status. Default columns are Backlog, In Progress, Review, and Done. You can replace them with a custom workflow. See [Workflows and cards](/docs/workflows-and-cards/).

## Board view

- Columns come from the project workflow.
- The board polls about every 2 seconds.
- **Filter** matches title, body, external key, and branch name.
- **New Card** asks for title, spec, and plan.
- Each column **+** creates a card in that column.
- Cards show spec and plan tags, branch, assignees, addition and deletion counts when a diff is available, and message count.
- A live strip appears while agents are running.
- The footer shows card count, a link to Collective Consciousness, and agent and human counts.
- **Board settings** opens that board's folder, workflow, Git, Jira, and agent roles.

The web UI does not drag cards between columns. Change status in Card Details, through an agent card directive, or through the API.

## Jira

If the project issue tracker is `jira`, the board shows **Sync Now**. See [GitHub, Bitbucket, and Jira](/docs/integrations/).

## Search

**Search workspace** (`Cmd+K` or `Ctrl+K`) finds projects, card rooms, channels, and direct messages.
