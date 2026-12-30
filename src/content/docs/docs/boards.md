---
title: Boards
description: Native Kanban columns, filters, paging, groups, live agent activity, and card chips.
---

The board is the source of truth for card status. Default columns are Backlog, In Progress, Review, and Done. You can replace them with a custom workflow. See [Workflows and cards](/docs/workflows-and-cards/).

## Board view

- Columns come from the project workflow.
- The board polls about every 2 seconds.
- Each column loads the 20 most recently active cards. **Load more** fetches the rest. Column counts stay at the full totals.
- **Filter** matches title, body, spec, plan, external key, and branch name, and searches every card.
- **New Card** asks for title, spec, and plan.
- Each column **+** creates a card in that column.
- Cards show spec and plan tags, branch, assignees, addition and deletion counts when a diff is available, and message count.
- A card marked ready shows **Awaiting PR approval**.
- A live strip appears while agents are running.
- The footer shows card count, a link to Collective Consciousness, and agent and human counts.
- **Board settings** opens that board's name, folder, workflow, Git, Jira, and agent roles.

Change status with **Move** on a card, in Card Details, through an agent card directive, or through the API. On a touch screen, a long press can drag a card to another column. A horizontal swipe scrolls the board.

## Jira

If the project issue tracker is `jira`, the board shows **Sync Now**. See [GitHub, Bitbucket, and Jira](/docs/integrations/).

## Rename and delete

Any workspace member can rename a board from the project menu or Board settings. Owners and admins can delete a board from the same places. Deleting a board removes its cards, rooms, messages, workflow, integrations, agent roles, approvals, and saved folders. It cancels agent runs on that board. Memories from that board are kept, with their link to the board removed. The code repository, worktrees, branches, and remote GitHub, Bitbucket, or Jira issues stay in place. Private direct messages stay in place.

## Project groups

The folder button in the sidebar Projects section creates a group. Move a project into a group from the project menu. Groups are shared in the organization. Deleting a group keeps its projects and leaves them ungrouped.

## Narrow screens

Below 1100 pixels the sidebar becomes a drawer. The board uses a compact action row.

## Search

**Search workspace** (`Cmd+K` or `Ctrl+K`) finds projects, card rooms, channels, and direct messages.
