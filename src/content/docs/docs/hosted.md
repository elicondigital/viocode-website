---
title: Hosted deployment
description: Opt-in hosted mode, docker-compose.prod.yml, reverse proxies, backups, and runner execution for CLI jobs.
---

Hosted mode is opt-in. `npm run dev` and `make up` keep the local and self-hosted behavior. Set `VIOCODE_HOSTED=1` to enable hosted mode. The production Compose file already does this.

The public app is live at [https://app.viocode.dev](https://app.viocode.dev). The marketing site at `https://viocode.dev` can link to it. Self-hosting remains the default for the open-source repository. The rest of this page is for running a hosted instance yourself.

## What hosted mode changes

- Login is required. `VIOCODE_AUTH_MODE` is treated as `required`.
- The local owner account is not created, and the startup seed does not run.
- CLI agents run only on a runner connected by the same signed-in user. If none is connected, the room gets a clear message. The control plane does not fall back to in-process CLI execution.
- The control plane does not run git, worktrees, or CLI tools on the server, and it does not read user-supplied server paths.
- Global server credentials such as `GITHUB_TOKEN`, `BITBUCKET_*`, and `JIRA_*` are ignored. Each workspace stores its own keys.
- Outbound integration URLs must be https and must not resolve to private or local addresses.
- Session cookies are `Secure` behind HTTPS. The app trusts `X-Forwarded-*` from the reverse proxy.
- Public sign-up stays open unless `VIOCODE_ALLOW_SIGNUP=0`.
- The control plane does not run git on the server. After a person approves, the approving user's connected runner commits leftover worktree changes and pushes the card branch. The control plane then opens or updates the pull request.
- Guardrails come from the control plane policy loaded at server start, by default `guardrails.example.yaml` in the Viocode install. Hosted mode does not read `guardrails.yaml` from the user's repository.
- API agents, when an admin stores a provider key, still run on the control plane.

Stable entry points:

- Sign in: `/login`. `/signin` also works.
- Sign up: `/signup`. `/register` also works.

On the public instance those paths are `https://app.viocode.dev/login` and `https://app.viocode.dev/signup`.

## Secrets

Copy `.env.production.example` to `.env.production` and generate secrets:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

Use one value for `VIOCODE_SECRET_KEY` and one for `POSTGRES_PASSWORD`. Hosted mode refuses to start if `VIOCODE_SECRET_KEY` is missing, shorter than 32 characters, or still a placeholder. `VIOCODE_PUBLIC_URL` is required and must use https, except for loopback hosts used in local tests.

Do not use the local Compose defaults.

## Deploy behind an existing reverse proxy

Use this path when the server already has nginx, Caddy, or another proxy on ports 80 and 443.

1. Clone the repository and create `.env.production`.
2. Start the stack. The app binds to localhost only:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up --build -d
```

`make prod-up` runs the same command. `make prod-down` stops that stack.

3. Point the existing proxy at `127.0.0.1:8787`. Example configs in the Viocode repo:

- `deploy/nginx.example.conf`
- `deploy/Caddyfile.external.example`

The proxy must forward WebSocket upgrades for `/ws` and `/ws/runner`, and it must send `Host`, `X-Forwarded-For`, and `X-Forwarded-Proto`. Keep proxy idle timeouts above the 25 second room-socket keepalive. The example nginx config already allows long-lived sockets.

If port 8787 is already taken, set `VIOCODE_PUBLISH_PORT` in `.env.production` and update the proxy target.

4. Open `/signup` and create the first account.

If DNS is proxied through Cloudflare, enable WebSockets on the zone. Use Full or Full (strict) TLS between Cloudflare and the origin proxy.

## Deploy with the bundled reverse proxy

Use this path only when nothing else needs ports 80 and 443.

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production --profile bundled-proxy up --build -d
```

Caddy obtains certificates for `VIOCODE_PUBLIC_HOST` and proxies to the app, including WebSockets.

The app still publishes `127.0.0.1:${VIOCODE_PUBLISH_PORT}` so you can debug locally on the server.

## Compose names

The production stack uses Compose project name `viocode-hosted` and these volumes:

- `viocode-hosted-pg`
- `viocode-hosted-qdrant`
- `viocode-hosted-data`
- `viocode-hosted-caddy-data`
- `viocode-hosted-caddy-config`

Those names stay distinct from the local `make up` stack. Postgres 5432 and Qdrant 6333 are not published on the host.

## Close public sign-up

Set `VIOCODE_ALLOW_SIGNUP=0` in `.env.production` and recreate the app container. Existing users can still sign in. Workspace invite codes still work for people who already have an account.

## Backup and restore

```bash
scripts/prod-backup.sh
scripts/prod-restore.sh backups/20261229T120000Z
```

The backup writes a Postgres dump plus archives of the Qdrant and upload volumes. Restore stops the app, replaces those stores, and starts the app again. Keep copies off the server.

## Upgrade

```bash
scripts/prod-upgrade.sh
```

That script takes a backup, fast-forwards the git checkout, rebuilds the images, and starts the stack. Schema migrations run automatically on server start.

If you use the bundled proxy profile, start with the `--profile bundled-proxy` command after the upgrade script, because the script itself runs Compose without that profile.

## Runner connect command

After sign-in, Personal settings shows an install command like:

```bash
curl -fsSL https://app.viocode.dev/runner/install.sh | sh -s -- --server https://app.viocode.dev --token <token> --allow ~/Projects
```

The runner uses `wss://` when the server URL is `https://`. After install, the permission maximum defaults to `full`. View or change it with `~/.local/bin/viocode-runner permissions`. If this machine still has a runner that cannot update itself, rerun the install command once. See [Local runner](/docs/local-runner/).

## Rate limits and headers

Hosted mode rate-limits register, login, and invite joins in memory on the single app process:

| Action | Limit |
| --- | --- |
| Register | 5 per 15 minutes per client IP |
| Login | 10 per 15 minutes per client IP |
| Invite join | 10 per 15 minutes per client IP |

Responses include security headers such as `X-Content-Type-Options`, `X-Frame-Options`, and a Content-Security-Policy. Hosted HTTPS responses also send `Strict-Transport-Security`.

## Operational notes

- Keep the firewall closed except for SSH and the proxy ports, or only SSH if another host terminates TLS.
- A small VPS with 2 vCPU, 4 GB RAM, and 40 GB disk is the size described in the upstream hosted guide. Postgres, Qdrant, and the Node process share that machine.
