---
title: Self-hosting
description: Run the Viocode control plane with SQLite, Docker Compose, or opt-in hosted mode.
---

## Choose a runtime

| Mode | Database | Vectors | Auth default | UI |
| --- | --- | --- | --- | --- |
| `npm run dev` | SQLite | In-database cosine search | `local` | Vite on port 5173, API on 8787 |
| `npm start` after `npm run build` | SQLite unless `DATABASE_URL` is set | Qdrant if `QDRANT_URL` is set | `local` unless you set `required` | Built UI on the API port |
| `make up` | Postgres 16 | Qdrant | `required` | Port 8787 |
| `docker-compose.prod.yml` | Postgres 16 | Qdrant | `required` because hosted mode is on | Localhost publish port, usually 8787 |

`npm run dev` and `make up` leave hosted mode off. Public hosted deployment is a separate opt-in path. See [Hosted deployment](/docs/hosted/).

## Data directory

`VIOCODE_DATA_DIR` holds:

- `viocode.sqlite` when using SQLite
- `uploads/` for message attachments
- `uploads/avatars/` for agent avatars

Local Compose mounts `/data` as `viocode-data`. Production Compose uses `viocode-hosted-data`.

## Bind address

`VIOCODE_HOST` defaults to `127.0.0.1`. Local and production Docker images set `0.0.0.0` inside the container. Production Compose publishes the app on `127.0.0.1` only. Put a reverse proxy in front if you expose the server beyond localhost. Forward `X-Forwarded-Proto` and `X-Forwarded-Host` if the public URL differs from the bind address, because the runner installer uses the request origin. Hosted mode also requires those headers for secure cookies and client IP rate limits.

## Auth for a shared server

Set `VIOCODE_AUTH_MODE=required`. Register the first account. That first non-local user becomes `owner`. Later accounts become `member`. Hosted mode forces required auth even if `VIOCODE_AUTH_MODE` is unset. See [Auth](/docs/auth/).

## Secrets

Set `VIOCODE_SECRET_KEY` before storing provider API keys, project Git tokens, Jira tokens, or per-agent env vars. Values are encrypted with AES-256-GCM. If the key is unset and hosted mode is off, Viocode uses a development fallback and Organization settings shows a warning to admins. Hosted mode refuses to start without a generated key of at least 32 characters.

## Git checkout

Each user sets their own folder per project in Board settings or on the board. `VIOCODE_REPO_ROOT` is the fallback checkout used when a project has no `repoRoot`. If that variable is empty, the server walks parent directories looking for `guardrails.example.yaml`. The control plane also loads its guardrail policy from that same root at startup. See [Diffs and guardrails](/docs/diffs-and-guardrails/).

The published Docker image includes Git. Worktree materialization is off in both Compose files. Use a local runner for agent edits.

In hosted mode the control plane never reads the server filesystem. A project folder must come from a runner connected to the signed-in user. The runner only uses folders that user allowed locally.

## Runner downloads

These paths are unauthenticated:

- `GET /runner/install.sh`
- `GET /runner/uninstall.sh`
- `GET /runner/bundle.tgz`
- `GET /runner/manifest.json`

They contain no secrets. The install command still needs a runner token when auth is required.

## Health

`GET /api/health` returns `ok`, `service`, `version`, `dialect`, `qdrant`, `authMode`, `hosted`, `allowSignup`, and `publicUrl`. `GET /api/auth/status` returns the auth and hosted flags without a session.

## Backups

For local installs, back up the SQLite file or the Postgres volume, plus `VIOCODE_DATA_DIR` uploads, plus the Qdrant volume if you use Qdrant. Runner machines keep their own git worktrees under each attached repository.

For the production Compose stack, use `scripts/prod-backup.sh` and `scripts/prod-restore.sh`. See [Hosted deployment](/docs/hosted/).

## Makefile targets

| Target | What it does |
| --- | --- |
| `make up` | `docker compose up --build -d` |
| `make down` | `docker compose down` |
| `make logs` | `docker compose logs -f` |
| `make migrate` | Build core and db packages, then run `scripts/migrate.ts` |
| `make dev` | `npm run dev` |
| `make runner ARGS="detect"` | Run the runner CLI with extra args |
| `make test` | `npm test` |
| `make typecheck` | `npm run typecheck` |
| `make build` | `npm run build` |
| `make bundle-runner` | Build `packages/runner` bundle via `scripts/bundle-runner.mjs` |
| `make prod-up` | Start `docker-compose.prod.yml` with `.env.production` |
| `make prod-down` | Stop the production Compose stack |

The server also migrates automatically when it opens SQLite or Postgres.
