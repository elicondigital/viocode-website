---
title: Agents and providers
description: Agent profiles, CLI and API adapters, detection, and stored secrets.
---

## Providers

| Id | Kind | How it runs |
| --- | --- | --- |
| `mock` | local | In-process adapter. Always available. Writes a small file when a worktree cwd is set. |
| `cli-claude` | cli | Spawns `claude` with `-p` plus per-job permission flags. When the CLI supports it, Viocode also passes `--output-format stream-json --verbose`. Chat uses `dontAsk` and a read-only command allowlist. Default card work uses auto mode when available. |
| `cli-codex` | cli | Spawns `codex` with approval never when supported, then `exec --sandbox ...`. Chat uses `read-only`. Default card work uses `danger-full-access`. |
| `cli-opencode` | cli | Spawns `opencode run` and sets job-scoped `OPENCODE_PERMISSION`. Default card work uses `--auto`. |
| `api-claude` | api | Anthropic Messages API streaming. Default model `claude-sonnet-4-5`. |
| `api-openai` | api | OpenAI Chat Completions streaming, with Responses as a fallback. Default model `gpt-4.1`. |
| `api-codex` | api | Same OpenAI-compatible path as `api-openai`. |

CLI adapters use `spawn` with an argument array. They do not pass the prompt through a shell string. Per-agent env vars are merged into that subprocess environment only after Viocode drops escalating keys such as `PATH`, `NODE_OPTIONS`, and CLI config variables.

The local runner permission maximum defaults to `full`. Chat in a DM or channel is capped at `read`. Card jobs use the local maximum. The stricter `workspace` level stays available locally. The server cannot raise a job above that maximum. Agent jobs disable `git push` on `origin` for that process. See [Local runner](/docs/local-runner/).

When a local CLI agent is invoked and a matching runner is online, the control plane dispatches `runner:execute`. When no runner is connected, local development keeps the in-process fallback. Hosted mode never uses that fallback. CLI jobs run only on a runner connected by the same signed-in user.

If a CLI binary is missing, the run fails with a message that names the command. In a channel or card room the message also suggests `@mock`. In a DM it does not. If an API key is missing, the run fails and asks an admin to add one in Organization settings.

## Organization secrets

Stored provider kinds are `cli-claude`, `cli-codex`, `cli-opencode`, `api-anthropic`, `api-openai`, and `api-openrouter`. Agent profiles use `api-claude`, which reads the `api-anthropic` secret. `api-openai` and `api-codex` try the OpenAI secret, then the OpenRouter secret.

`GET /api/providers` returns masked previews only to owners and admins. Members see provider rows without secret previews. `GET /api/providers/detect` reports whether `claude`, `codex`, and `opencode` are on the control plane `PATH` or on a connected runner. Hosted mode reports runner detection only.

## Agent profiles

Members can list and use agents. Owners and admins create, edit, and delete profiles in Agents or with the agent profile API.

| Field | Rules |
| --- | --- |
| `name` | 1 to 120 characters |
| `handle` | Starts with a letter, then letters, digits, `_`, or `-`. Stored lowercase without `@`. |
| `provider` | One of the agent provider ids |
| `model` | Optional, up to 120 characters |
| `instructions` | Up to 20,000 characters |

Handles are unique in an organization.

### Env vars

`PUT /api/agent-profiles/:id/env` stores `{ key, value }`. Keys must be identifiers. Values are encrypted. The API returns a masked preview to admins. Members do not receive env vars.

If the executing profile has `GITHUB_TOKEN` or `BITBUCKET_TOKEN`, that token is preferred for push and pull request.

### Avatars

Upload a png, jpeg, webp, or gif up to 5 MiB, or set an `http(s)` URL. Avatars are served from `/api/agent-profiles/:id/avatar`.

## Seeded agents

A new local workspace seeds Mock `@mock`, Claude `@claude`, Codex `@codex`, and OpenCode `@opencode`.
