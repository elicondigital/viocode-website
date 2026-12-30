---
title: Worktrees
description: Isolated git worktrees and branches for each card.
---

## Plan

When a card is created, Viocode stores:

- `branchName`: `viocode/card-<id>`
- `worktreePath`: `.viocode/worktrees/<card id>`

Card ids look like `crd_` plus hex. Creating a card plans the paths. It does not run `git worktree add` yet.

## When a worktree is created

| Who | When |
| --- | --- |
| Control plane | On an in-process agent run, if materialization is on, no matching runner is used, and the user's project folder is a git checkout |
| Local runner | On `runner:execute` when `cardId` and `branchName` are present and the user's folder is set |
| Card create | Plan only |
| Approve push | Requires the worktree to already exist. Hosted mode asks the approving user's runner to commit and push. |

If the branch already exists, Viocode runs `git worktree add <path> <branch>` without `-b`.

Relative worktree paths resolve against the folder used for that run. Absolute paths are used as-is. Card work with no folder fails in the room. The runner does not fall back to another repository.

## Materialization flag

`VIOCODE_MATERIALIZE_WORKTREES` is on unless set to `0`. Both Compose files set `0`, so the container does not create worktrees. Hosted mode also forces materialization off and never runs git on the control plane. Use a runner on a machine that has the checkout.

## Diffs

The review panel reads `git diff` from the local worktree or from `runner:diff`. Diff requests do not create a missing worktree. See [Diffs and guardrails](/docs/diffs-and-guardrails/).
