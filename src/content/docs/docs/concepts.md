---
title: Concepts
description: Rooms, cards, worktrees, agents, memory, guardrails, and the local runner.
---

## Control plane and runner

The control plane is the web app and API. The runner is a small process on a developer machine. The browser talks HTTP and WebSocket to the control plane. The runner talks an outbound WebSocket to `/ws/runner`. You do not need inbound port forwarding for the runner.

One runner can serve many projects. The runner allowlists folders the user approved locally. Each user stores their own folder for a project and for a room.

## Organizations and projects

A signed-in user has a personal workspace and can create or join organizations. Projects belong to the active organization. In the UI, a project is often called a board. Each project has a workflow, cards, and channels. Direct messages belong to the organization, not to a board.

Settings is split into Personal settings, admin-only Organization settings, and Board settings. See [Settings](/docs/settings/).

## Rooms

A room is the conversation primitive. `rooms.kind` is one of:

| Kind | How it is created | On the board |
| --- | --- | --- |
| `card` | Created with a card, or by promoting a channel | Yes |
| `channel` | Created from Rooms or the sidebar | No |
| `dm` | Created from the Direct Messages picker | No |

Cards and channels belong to a project. A DM is a private one-to-one conversation with one agent or one teammate. All three store messages in the same table and stream over `GET /ws?roomId=`.

## Cards and worktrees

Creating a card also creates a card room. Viocode plans:

- branch: `viocode/card-<id>`
- worktree path: `.viocode/worktrees/<card id>`

The worktree is created when an agent runs, if materialization is enabled and a git checkout is attached for that user.

## Agents

An agent profile has a name, unique handle, provider, optional model, and instructions. In a channel or card room, mentions such as `@claude` or a custom handle such as `@backend` start a run. Built-in aliases include `@mock`, `@claude`, `@codex`, and `@opencode`. In an agent DM, every message goes to that agent with no mention.

## Memory

Memories have three tiers:

| Tier | Role |
| --- | --- |
| `consciousness` | Core facts loaded in full on every run for that agent |
| `memory` | Lookup facts retrieved when they match the prompt |
| `collective` | Workspace facts shared by every agent |

Memory writes, card actions, and handoffs stay off in DMs.

## Guardrails

`guardrails.yaml` in the target repository describes allowed paths, denied paths, budgets, recorded checks, and actions that wait for a person. Push and opening a pull request are held in the example policy.

## Review-first diffs

The card room shows the worktree diff next to chat. A person can comment on a line, then approve or reject a pending push and pull request.

## Local subscriptions

CLI adapters spawn `claude`, `codex`, or `opencode`. Those tools use the subscriptions already installed on the runner machine. Viocode does not send those subscription tokens to a remote server.
