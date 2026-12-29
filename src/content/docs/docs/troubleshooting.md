---
title: Troubleshooting
description: Common local, auth, runner, CLI, memory, and Git problems.
---

## The UI asks me to sign in

`npm run dev` defaults to local auth and should open immediately. If you set `VIOCODE_AUTH_MODE=required`, register or log in. Docker Compose uses required auth.

## `npm run dev` fails on Node version

Viocode requires Node.js 22 or newer. Check with `node -v`.

## An agent says the CLI is not on PATH

Install Claude Code, Codex, or OpenCode on the machine that runs the agent. If you use a runner, install the CLI on the runner machine, not only on the control plane. The background runner service extends `PATH`, but the binary still has to exist. Mention `@mock` only if you want the mock adapter.

## The runner stays offline

- Confirm the control plane URL in the install command.
- In required auth mode, use a fresh Bearer token from Settings.
- Check logs: macOS `~/Library/Logs/viocode-runner/runner.log`, Linux `~/.local/state/viocode-runner/runner.log`.
- A rejected token stops reconnecting. Generate a new install command and re-run it.
- Linux user services need a systemd user session. On a headless host, enable lingering for that user if the service does not start at boot.

## Install script cannot download the bundle

`GET /runner/bundle.tgz` returns 503 if the server cannot build the bundle. Run `npm run build` or `make bundle-runner` on a checkout, or use the published Docker image after a successful image build.

## Docker starts, but agents cannot edit files

Compose sets `VIOCODE_MATERIALIZE_WORKTREES=0`. Install a runner on the host and attach the repository path that exists on that host.

## Hosted mode says no runner is connected

Hosted CLI agents run only on a runner connected by the same signed-in user. Start `viocode-runner` on your machine and connect it to that workspace. Hosted mode does not run CLI agents on the server.

## Hosted approve cannot push

Hosted mode does not push from the control plane. Keep a runner connected on the machine that holds the worktree.

## Hosted mode refuses to start

`VIOCODE_HOSTED=1` requires `VIOCODE_PUBLIC_URL` and a `VIOCODE_SECRET_KEY` of at least 32 characters that is not a placeholder. Generate one with `openssl rand -hex 32`.

## Uninstall when the control plane is offline

Run `sh ~/.local/share/viocode-runner/uninstall.sh`. The installer leaves that script on disk.

## Review panel shows a preview diff

Viocode falls back to a preview when there is no worktree diff, no runner diff, and no usable Git provider pull request. Run an agent on the card after attaching a git checkout, or connect a runner that has the repo.

## Push approval fails

- The worktree must exist.
- A Git provider and token must be configured on the project, agent, or environment.
- The token needs permission to push the branch and open a pull request.
- Guardrails must currently require approval for push or open pull request, otherwise approve returns `approval_required`.

## Secrets warning in Settings

Set `VIOCODE_SECRET_KEY` and restart. Re-save secrets after changing the key. Old ciphertext cannot be decrypted with a new key.

## Memory search feels weak

Default embeddings are a local hash vector. Set `VIOCODE_EMBEDDING_PROVIDER` to `openai` or `ollama` and restart. Changing embedding fields in `/api/settings` does not reconfigure the running process. Docker Compose already sets `QDRANT_URL`.

## Jira sync does nothing

Enable Jira on the project, save base URL, credentials, and project key, then use **Sync Now**. Background sync runs only when `syncIntervalSeconds` is greater than 0.

## Health check

```bash
curl -s http://127.0.0.1:8787/api/health
```

Confirm `dialect`, `qdrant`, and `authMode` match the deployment you intended.
