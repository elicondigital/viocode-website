---
title: Troubleshooting
description: Common local, auth, runner, CLI, memory, Git, DM, and settings problems.
---

## The UI asks me to sign in

`npm run dev` defaults to local auth and should open immediately. If you set `VIOCODE_AUTH_MODE=required`, register or log in. Docker Compose uses required auth.

## `npm run dev` fails on Node version

Viocode requires Node.js 22 or newer. Check with `node -v`.

## An agent says the CLI is not on PATH

Install Claude Code, Codex, or OpenCode on the machine that runs the agent. If you use a runner, install the CLI on the runner machine, not only on the control plane. The background runner service extends `PATH`, but the binary still has to exist. Mention `@mock` only in a channel or card room if you want the mock adapter. A DM does not suggest `@mock`.

## The runner stays offline

- Confirm the control plane URL in the install command from Personal settings.
- In required auth mode, use a fresh Bearer token from Personal settings.
- Check logs: macOS `~/Library/Logs/viocode-runner/runner.log`, Linux `~/.local/state/viocode-runner/runner.log`.
- A rejected token stops reconnecting. Generate a new install command and re-run it.
- Linux user services need a systemd user session. On a headless host, enable lingering for that user if the service does not start at boot.

## The runner is outdated or still pins one repository

Older installs used `--repo`. Rerun the install command from Personal settings so the runner writes an allowlist and `~/.local/bin/viocode-runner`. Until that reinstall, Viocode uses that runner only when the configured folder matches the repository it still reports. A runner older than protocol 5 cannot update itself. Personal settings and the room ask you to rerun the install command once.

## A card says it needs a folder on your computer

Open Board settings and set **Your folder on this computer**. Each person sets their own folder. The runner does not fall back to another repository or to the home directory. If the folder is outside the allowlist, add it with `~/.local/bin/viocode-runner allow /path/to/folder`. The folder must already exist.

## An agent DM ran with no project folder

That is expected. With no DM folder, the job uses the runner scratch directory. Card work still requires a folder.

## A DM is missing or returns Room not found

Direct messages are private to the two participants. Organization admins cannot open someone else's DM. Use the Direct Messages picker to open or reopen a conversation with an agent or teammate.

## Install script cannot download the bundle

`GET /runner/bundle.tgz` returns 503 if the server cannot build the bundle. Run `npm run build` or `make bundle-runner` on a checkout, or use the published Docker image after a successful image build.

## Docker starts, but agents cannot edit files

Compose sets `VIOCODE_MATERIALIZE_WORKTREES=0`. Install a runner on the host, allow the folder, and set your project folder in Board settings to a path that exists on that host.

## Hosted mode says no runner is connected

Hosted CLI agents run only on a runner connected by the same signed-in user. Start `viocode-runner` on your machine and connect it to that workspace. Hosted mode does not run CLI agents on the server.

## Hosted approve cannot push

Hosted mode does not push from the control plane. Keep the approving user's runner connected on the machine that holds the worktree. The runner must be protocol 4 or newer, and its permission maximum cannot be `read`.

## Hosted mode refuses to start

`VIOCODE_HOSTED=1` requires `VIOCODE_PUBLIC_URL` and a `VIOCODE_SECRET_KEY` of at least 32 characters that is not a placeholder. Generate one with `openssl rand -hex 32`.

## Uninstall when the control plane is offline

Run `sh ~/.local/share/viocode-runner/uninstall.sh`. The installer leaves that script on disk.

## Review panel shows a preview diff

Viocode falls back to a preview when there is no worktree diff, no runner diff, and no usable Git provider pull request. Run an agent on the card after setting your folder to a git checkout, or connect a runner that has the repo.

## Push approval fails

- The worktree must exist.
- A Git provider and token must be configured on the board, agent, or environment.
- The token needs permission to push the branch and open a pull request.
- Guardrails must currently require approval for push or open pull request, otherwise approve returns `approval_required`.
- The agent must mark the work ready with `[[CARD:READY]]`, or you can use **Push manually**.
- Approval and push wait while a run on the card is queued or running.

## Secrets warning in Organization settings

Set `VIOCODE_SECRET_KEY` and restart. Re-save secrets after changing the key. Old ciphertext cannot be decrypted with a new key. Members do not see this warning.

## Organization settings is missing

Organization settings is admin only. Members still have Personal settings and Board settings. Ask an owner or admin to change providers, agents, or members.

## Memory search feels weak

Default embeddings are a local hash vector. Set `VIOCODE_EMBEDDING_PROVIDER` to `openai` or `ollama` and restart. Changing embedding fields in `/api/settings` does not reconfigure the running process. Docker Compose already sets `QDRANT_URL`.

## Jira sync does nothing

Enable Jira in Board settings, save base URL, credentials, and project key, then use **Sync Now**. Background sync runs only when `syncIntervalSeconds` is greater than 0.

## Health check

```bash
curl -s http://127.0.0.1:8787/api/health
```

Confirm `dialect`, `qdrant`, and `authMode` match the deployment you intended.
