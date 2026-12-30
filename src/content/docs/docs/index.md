---
title: Introduction
description: What Viocode is, how the control plane and local runner fit together, and where to go next.
---

Viocode is an open-source Agentic Development Environment for orchestrating AI coding agents like Claude Code, Codex, and OpenCode across your repositories. Teams collaborate with specialized agents in multiplayer rooms and Kanban boards, backed by isolated git worktrees, review-first diffs, persistent memory, and a lightweight local CLI runner.

This documentation describes the project in [github.com/elicondigital/viocode](https://github.com/elicondigital/viocode). It is derived from the current `main` branch, including opt-in hosted mode.

## Two layers

1. **Web control plane** (`apps/server` and `apps/web`). A browser app for desktop and mobile. It stores accounts, organizations, provider settings, agent profiles, rooms, Kanban boards, diffs, reviews, and memories. Local development uses SQLite. Docker Compose uses Postgres and Qdrant. The web client can be installed as a standalone app from a supported browser.
2. **Local CLI runner** (`packages/runner`). A Node daemon, `viocode-runner`, that runs on the machine that already has Claude Code, Codex, or OpenCode. It opens an outbound WebSocket to the control plane. Local subscription tokens stay on that machine.

You can run everything on one computer with `npm run dev`. When a runner is connected, CLI jobs go to that runner. When no runner is connected, the control plane can still run local CLI adapters in process. Hosted mode never uses that in-process fallback.

## What you get

- Multiplayer rooms: channels and card rooms on a project, plus private one-to-one direct messages
- Native Kanban, where each card is a room with a planned branch `viocode/card-<id>`
- Review-first diffs beside the conversation, with inline comments
- Path rules, budgets, and approval-gated push and pull requests. Hosted mode uses the control plane policy. Self-hosted mode loads that policy from the server checkout at startup.
- Layered memory, with Qdrant when configured
- GitHub, Bitbucket Cloud, Bitbucket Server, and optional Jira sync
- A permanent local runner install via a curl command from Personal settings. One runner can serve many projects.

## Requirements

- Node.js 22 or newer
- Git
- Optional: Docker, for the Postgres and Qdrant stack
- Optional: `claude`, `codex`, or `opencode` on the runner machine

## Next steps

Use the hosted app, or run Viocode yourself.

### Hosted

The public app is live at [https://app.viocode.dev](https://app.viocode.dev). Sign in at `/login` and sign up at `/signup`. CLI jobs and approved pushes run on a runner connected by the same signed-in user. See [Hosted deployment](/docs/hosted/) for hosted mode behavior and for running your own hosted instance.

### Self-hosted

- [Quick start](/docs/quick-start/) for `npm run dev` or Docker Compose
- [Self-hosting](/docs/self-hosting/) for a shared server
- [Local runner](/docs/local-runner/) to install `viocode-runner`

### Learn the product

- [Concepts](/docs/concepts/)
- [Settings](/docs/settings/)
- [Architecture](/docs/architecture/)

The source is MIT licensed. The project is maintained with [Elicon](https://elicon.io).
