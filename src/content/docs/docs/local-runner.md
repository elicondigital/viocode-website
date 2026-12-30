---
title: Local runner
description: Install, allow folders, permissions, updates, connect, and uninstall viocode-runner.
---

`viocode-runner` is a Node daemon. It detects `claude`, `codex`, `opencode`, and `git`, opens an outbound WebSocket to `/ws/runner`, creates card worktrees, streams CLI output, and returns `git status` plus `git diff`.

Node.js 22 or newer is required. The permanent install supports macOS and Linux.

One runner can serve many projects. The install command no longer pins a repository. Each user stores their own local folder for a project, and room folders follow the same per-user model.

In hosted mode, CLI jobs and approved pushes run only on a runner connected by the same signed-in user. Outside hosted mode, runner listing, inspection, detection, and job dispatch use any runner in the organization.

## Permanent install

Personal settings shows a copyable install command:

```bash
curl -fsSL http://127.0.0.1:8787/runner/install.sh | sh -s -- --server http://127.0.0.1:8787 --token <token> --allow ~/Projects
```

Flags:

| Flag | Purpose |
| --- | --- |
| `--server` | Control plane URL. Required unless the served script injects a default origin. |
| `--token` | Bearer token. Required when auth mode is `required`. |
| `--allow` | Folder the runner may use. Repeat to permit more than one folder. `~/` is expanded. |
| `--name` | Optional runner label |
| `--repo` | Legacy alias. Adds that folder to the allowlist. It no longer pins the runner to one repository. |

`--allow` defaults to `~/Projects` when no folder is given. The installer records that default even if `~/Projects` does not exist yet, and it does not create the folder. An explicit `--allow` path that is missing fails the install. The default permission maximum is `full`.

The installer:

1. Checks for `curl`, `tar`, and Node.js 22+
2. Resolves a stable Node path when a Homebrew or `/usr/local` binary matches the current executable
3. Downloads `{server}/runner/bundle.tgz` and `{server}/runner/uninstall.sh`
4. Installs `viocode-runner.mjs` and `uninstall.sh` to `~/.local/share/viocode-runner` (or `$XDG_DATA_HOME`)
5. Writes `config.json` and, if provided, `token` under `~/.config/viocode-runner` with owner-only permissions
6. Writes `~/.local/bin/viocode-runner`
7. Starts a per-user service

| Platform | Service | Logs |
| --- | --- | --- |
| macOS | `~/Library/LaunchAgents/io.viocode.runner.plist` | `~/Library/Logs/viocode-runner/runner.log` |
| Linux | `~/.config/systemd/user/viocode-runner.service` | `~/.local/state/viocode-runner/runner.log` |

The service starts on login and restarts after crashes. A git checkout of Viocode and sudo are not required. Re-running the install command updates the existing install. On macOS the installer waits for launchd to unload the old job and retries bootstrap. After this install, the background runner can also update itself.

The installer keeps the `PATH` of the shell that ran it, adds the directory of the Node used at install, the global npm bin directory when available, and then appends fallbacks such as `~/.local/bin`, `~/.opencode/bin`, `~/.bun/bin`, `~/Library/pnpm`, and Homebrew. The runner also appends those fallbacks at startup, so a user's own `PATH` order still wins.

If the token is rejected, the runner exits with code 78. The install wrapper logs that a new install command is needed and waits 300 seconds before retrying. Other failures restart after 5 seconds.

## Allowed folders

The server cannot make the runner work outside the folders the user approved locally. Paths are resolved through symlinks before the check. The runner never falls back to another repository or to the home directory.

Add another folder later:

```bash
~/.local/bin/viocode-runner allow /path/to/folder
```

The folder must already exist. The running service reloads the allowlist without a manual restart. `~/.local/bin/viocode-runner allow` with no path lists the current folders.

Set each project or room folder in the UI after the runner is online. Board settings stores the current user's folder for that board. Channel and agent DM rooms can store a per-user working directory. `POST /api/runners/inspect-path` asks the connected runner to validate a folder before it is saved.

A job with no folder uses a scratch directory under the runner data dir, typically `~/.local/share/viocode-runner/scratch/<job id>`. Card work with no folder fails in the room with `This card needs a folder on your computer. Open Settings and set your local folder for this project.` Set that folder in Board settings.

## Permission maximum

Each runner has a local maximum the server cannot raise: `read`, `workspace`, or `full`. The default is `full`. Chat jobs in a channel or DM stay at `read`. Card jobs use the local maximum.

```bash
~/.local/bin/viocode-runner permissions
~/.local/bin/viocode-runner permissions workspace
```

`full` lets card work edit files and run ordinary project commands, including package managers, tests, and Docker. `workspace` keeps the stricter allowlist. `read` refuses an approved push. Personal settings shows the current maximum.

## Updates

The installed background runner updates itself from the control plane when the published `viocode-runner.mjs` hash differs from the installed file. It checks on connect and about every 30 minutes, waits until no jobs are running, downloads and verifies the bundle, swaps it atomically, and restarts through the existing supervisor. If the new runner fails to start, the previous bundle is restored.

```bash
~/.local/bin/viocode-runner update
~/.local/bin/viocode-runner update --disable
```

`update --enable` turns automatic updates back on. Runners older than protocol 5 cannot self-update. The room, runner card, and Personal settings say so when that runner is used. Copy the install command from Personal settings and rerun it once.

## Existing users

If you installed an older runner that used `--repo`, or a runner from before the permission controls, rerun the install command from Personal settings. Until that reinstall, Viocode uses a `--repo` runner only when the configured folder matches the repository it still reports. A mismatched folder fails with `This runner is outdated and still pins a single repository. Copy the install command in Settings and rerun it on your computer.` A runner older than protocol 4 cannot push after approval.

Migration `007_user_local_paths` copies existing project `repoRoot` and room `workingDir` values onto the project owner.

Local `npm run dev` in-process execution still works when no runner is connected.

## Uninstall

Personal settings always shows the uninstall command, even when no fresh token is on screen:

```bash
curl -fsSL http://127.0.0.1:8787/runner/uninstall.sh | sh
```

If the control plane is offline, use the local copy left by the installer:

```bash
sh ~/.local/share/viocode-runner/uninstall.sh
```

Uninstall stops the service and removes the installed runner, wrapper, service definition, stored config and token, and logs. It only removes directories whose names end in `viocode-runner`. It does not delete repositories or worktrees. Running it twice is harmless.

## Foreground use from a checkout

```bash
npm run runner -- detect
npm run runner -- connect --server http://127.0.0.1:8787 --allow ~/Projects
```

`connect` also accepts `--token`, `--name`, and `--config-dir`. Config precedence is flags, then `config.json` and `token`, then `VIOCODE_CONTROL_PLANE_URL` and `VIOCODE_RUNNER_TOKEN`, then `http://127.0.0.1:8787`. `--repo` is still accepted as an allowlist alias.

In `VIOCODE_AUTH_MODE=required`, pass `--token` from Personal settings or `/api/auth/tokens`. Local mode can connect without a token.

## Connection behavior

After connect, the runner sends `runner:hello` with id, name, hostname, detected CLIs, discovered repo paths, `protocolVersion` 5, `allowedFolders`, `permissionLevel`, `version`, and `autoUpdate`. It heartbeats every 15 seconds and reloads the allowlist from config. The server pings every 20 seconds and drops sessions older than 45 seconds. Reconnect backoff is `min(30s, 1000 * 2^attempt)`. A rejected token stops reconnecting.

See [WebSocket protocol](/docs/websocket/).
