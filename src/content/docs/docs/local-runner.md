---
title: Local runner
description: Install, connect, and uninstall viocode-runner, including the permanent curl install and offline uninstall.
---

`viocode-runner` is a Node daemon. It detects `claude`, `codex`, `opencode`, and `git`, opens an outbound WebSocket to `/ws/runner`, creates card worktrees, streams CLI output, and returns `git status` plus `git diff`.

Node.js 22 or newer is required. The permanent install supports macOS and Linux.

In hosted mode, CLI jobs run only on a runner connected by the same signed-in user.

## Permanent install

Settings shows a copyable install command:

```bash
curl -fsSL http://127.0.0.1:8787/runner/install.sh | sh -s -- --server http://127.0.0.1:8787 --token <token> --repo /path/to/repo
```

Flags:

| Flag | Purpose |
| --- | --- |
| `--server` | Control plane URL. Required unless the served script injects a default origin. |
| `--token` | Bearer token. Required when auth mode is `required`. |
| `--repo` | Optional local repository path. `~/` is expanded. |
| `--name` | Optional runner label |

The installer:

1. Checks for `curl`, `tar`, and Node.js 22+
2. Resolves a stable Node path when a Homebrew or `/usr/local` binary matches the current executable
3. Downloads `{server}/runner/bundle.tgz` and `{server}/runner/uninstall.sh`
4. Installs `viocode-runner.mjs` and `uninstall.sh` to `~/.local/share/viocode-runner` (or `$XDG_DATA_HOME`)
5. Writes `config.json` and, if provided, `token` under `~/.config/viocode-runner` with owner-only permissions
6. Starts a per-user service

| Platform | Service | Logs |
| --- | --- | --- |
| macOS | `~/Library/LaunchAgents/io.viocode.runner.plist` | `~/Library/Logs/viocode-runner/runner.log` |
| Linux | `~/.config/systemd/user/viocode-runner.service` | `~/.local/state/viocode-runner/runner.log` |

The service starts on login and restarts after crashes. A git checkout of Viocode and sudo are not required. Re-running the install command updates the existing install. On macOS the installer waits for launchd to unload the old job and retries bootstrap.

The installer keeps the `PATH` of the shell that ran it, adds the directory of the Node used at install, the global npm bin directory when available, and then appends fallbacks such as `~/.local/bin`, `~/.opencode/bin`, `~/.bun/bin`, `~/Library/pnpm`, and Homebrew. The runner also appends those fallbacks at startup, so a user's own `PATH` order still wins.

If the token is rejected, the runner exits with code 78. The install wrapper logs that a new install command is needed and waits 300 seconds before retrying. Other failures restart after 5 seconds.

## Uninstall

Settings always shows the uninstall command, even when no fresh token is on screen:

```bash
curl -fsSL http://127.0.0.1:8787/runner/uninstall.sh | sh
```

If the control plane is offline, use the local copy left by the installer:

```bash
sh ~/.local/share/viocode-runner/uninstall.sh
```

Uninstall stops the service and removes the installed runner, service definition, stored config and token, and logs. It only removes directories whose names end in `viocode-runner`. It does not delete repositories or worktrees. Running it twice is harmless.

## Foreground use from a checkout

```bash
npm run runner -- detect
npm run runner -- connect --server http://127.0.0.1:8787 --repo /path/to/repo
```

`connect` also accepts `--token`, `--name`, and `--config-dir`. Config precedence is flags, then `config.json` and `token`, then `VIOCODE_CONTROL_PLANE_URL` and `VIOCODE_RUNNER_TOKEN`, then `http://127.0.0.1:8787`.

In `VIOCODE_AUTH_MODE=required`, pass `--token` from Settings or `/api/auth/tokens`. Local mode can connect without a token.

## Connection behavior

After connect, the runner sends `runner:hello` with id, name, hostname, detected CLIs, and repo paths. It heartbeats every 15 seconds. The server pings every 20 seconds and drops sessions older than 45 seconds. Reconnect backoff is `min(30s, 1000 * 2^attempt)`. A rejected token stops reconnecting.

See [WebSocket protocol](/docs/websocket/).
