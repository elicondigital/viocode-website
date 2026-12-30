---
title: Configuration
description: Every environment variable and Makefile target used by Viocode.
---

Copy `.env.example` if you want to override defaults. For a public instance, copy `.env.production.example` to `.env.production`. The tables below include variables the code reads, including some that `.env.example` does not list.

## Server

| Variable | Default | Purpose |
| --- | --- | --- |
| `VIOCODE_HOST` | `127.0.0.1` | Bind address. Docker sets `0.0.0.0`. |
| `VIOCODE_PORT` | `8787` | HTTP and WebSocket port. Invalid values fall back to 8787. |
| `VIOCODE_DATA_DIR` | `./data` | SQLite file, uploads, and avatars. |
| `VIOCODE_REPO_ROOT` | empty | Fallback git checkout, and the root used to load the server guardrail policy at startup. Empty walks parents for `guardrails.example.yaml`. Hosted mode does not read user-supplied server paths. |
| `VIOCODE_MATERIALIZE_WORKTREES` | on | Set to `0` to skip `git worktree add` on in-process agent runs. Hosted mode forces this off. |
| `DATABASE_URL` | empty | Postgres URL. Empty keeps SQLite. |
| `QDRANT_URL` | empty | Qdrant URL. Empty uses in-database cosine search. |
| `VIOCODE_AUTH_MODE` | `local` | `required` demands login. Any value other than `required` is treated as `local`, unless hosted mode is on. |
| `VIOCODE_SECRET_KEY` | unset | Key material for AES-256-GCM. Unset uses a development fallback and a warning, unless hosted mode is on. |
| `NODE_ENV` | unset | Docker runtime sets `production`. |

## Hosted mode

Hosted mode is off unless `VIOCODE_HOSTED` is `1`, `true`, `yes`, or `on`. See [Hosted deployment](/docs/hosted/).

| Variable | Default | Purpose |
| --- | --- | --- |
| `VIOCODE_HOSTED` | unset | Enables hosted mode. Forces required auth, disables in-process worktrees and CLI fallback, and ignores global Git and Jira env credentials. |
| `VIOCODE_PUBLIC_URL` | unset | Public origin, for example `https://app.viocode.dev`. Required in hosted mode. Must be https except on loopback hosts. |
| `VIOCODE_ALLOW_SIGNUP` | on | Set to `0`, `false`, `no`, or `off` to close public registration. |
| `VIOCODE_TRUST_PROXY` | on when hosted | Trust `X-Forwarded-*` for HTTPS detection and client IP. Hosted mode turns this on automatically. |
| `VIOCODE_PUBLIC_HOST` | unset | Hostname used by the bundled Caddy profile. |
| `VIOCODE_PUBLISH_PORT` | `8787` | Host port published on `127.0.0.1` by production Compose. |
| `POSTGRES_PASSWORD` | unset | Required by `docker-compose.prod.yml`. |

`.env.production.example` sets `VIOCODE_PUBLIC_URL=https://app.viocode.dev`, `VIOCODE_PUBLIC_HOST=app.viocode.dev`, `VIOCODE_PUBLISH_PORT=8787`, and `VIOCODE_ALLOW_SIGNUP=1`. Fill in generated values for `VIOCODE_SECRET_KEY` and `POSTGRES_PASSWORD`. Never commit the filled file.

## Embeddings

The live embedding provider is chosen at process start from environment variables. Admins can store embedding fields with `PATCH /api/settings` from Organization settings, but the running `MemoryStore` does not reload them.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VIOCODE_EMBEDDING_PROVIDER` | `hash` | `hash`, `openai`, or `ollama`. |
| `VIOCODE_EMBEDDING_MODEL` | provider default | OpenAI default `text-embedding-3-small`. Ollama default `nomic-embed-text`. |
| `OPENAI_API_KEY` | unset | Required for the OpenAI embedding provider. If missing, Viocode falls back to hash. |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Ollama base URL. Hosted mode checks outbound URLs. |

Hash embeddings are 64 dimensions. OpenAI embeddings are 1536. Ollama embeddings are 768.

## Git provider fallbacks

Per-board Git settings in Board settings take priority. Environment fallbacks apply only when the project `gitProvider` matches, and only when hosted mode is off.

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | GitHub token fallback |
| `GITHUB_OWNER` | GitHub owner or organization |
| `GITHUB_REPO` | GitHub repository name |
| `GITHUB_API_BASE_URL` | Optional GitHub API base URL |
| `BITBUCKET_TOKEN` | Bitbucket Cloud token |
| `BITBUCKET_USERNAME` | Bitbucket Cloud username, used for Basic auth on push |
| `BITBUCKET_WORKSPACE` | Bitbucket Cloud workspace |
| `BITBUCKET_REPO` | Bitbucket Cloud repository |
| `BITBUCKET_API_BASE_URL` | Optional Bitbucket Cloud API base URL |
| `BITBUCKET_SERVER_BASE_URL` | Bitbucket Server base URL |
| `BITBUCKET_SERVER_TOKEN` | Bitbucket Server token |
| `BITBUCKET_SERVER_PROJECT` | Bitbucket Server project key |
| `BITBUCKET_SERVER_REPO` | Bitbucket Server repository |

## Jira fallbacks

Used when a project tracker is `jira`, the stored Board settings config is incomplete, and hosted mode is off.

| Variable | Purpose |
| --- | --- |
| `JIRA_BASE_URL` | Jira Cloud or Server base URL |
| `JIRA_EMAIL` | Email for Basic auth |
| `JIRA_API_TOKEN` | API token or personal access token |
| `JIRA_PROJECT_KEY` | Jira project key |

## Runner

| Variable | Purpose |
| --- | --- |
| `VIOCODE_CONTROL_PLANE_URL` | Default server URL for `viocode-runner connect` |
| `VIOCODE_RUNNER_TOKEN` | Default Bearer token for the runner |
| `VIOCODE_RUNNER_SKIP_SERVICE` | Set to `1` to skip launchd or systemd during install tests |
| `VIOCODE_RUNNER_OS` | Optional override of `uname -s` during install tests |
| `HOME` | Home directory for config, data, logs, and services |
| `XDG_CONFIG_HOME` | Config root. Default `~/.config` |
| `XDG_DATA_HOME` | Install root. Default `~/.local/share` |
| `XDG_STATE_HOME` | Linux log root. Default `~/.local/state` |

## Scripts

| Variable | Purpose |
| --- | --- |
| `VIOCODE_DEMO_SEED` | Must be `1` or `npm run demo-seed` exits |
| `VIOCODE_DEMO_URL` | Demo seed API base. Default `http://127.0.0.1:8787` |
| `VIOCODE_TEST_POSTGRES_URL` | Test-only Postgres URL |

## Local Docker Compose environment

The local Compose service sets:

- `VIOCODE_HOST=0.0.0.0`
- `VIOCODE_PORT=8787`
- `VIOCODE_DATA_DIR=/data`
- `DATABASE_URL=postgres://viocode:viocode@postgres:5432/viocode`
- `QDRANT_URL=http://qdrant:6333`
- `VIOCODE_SECRET_KEY` from the host, or `change-me-before-storing-real-keys`
- `VIOCODE_MATERIALIZE_WORKTREES=0`
- `VIOCODE_AUTH_MODE=required`

Postgres credentials in local Compose are `viocode` / `viocode`. Change them before any shared deployment, and keep `DATABASE_URL` in sync. Local Compose does not set `VIOCODE_HOSTED`.

## Production Compose environment

`docker-compose.prod.yml` sets:

- `VIOCODE_HOSTED=1`
- `VIOCODE_AUTH_MODE=required`
- `VIOCODE_TRUST_PROXY=1`
- `VIOCODE_MATERIALIZE_WORKTREES=0`
- `DATABASE_URL` from `POSTGRES_PASSWORD`
- `VIOCODE_PUBLIC_URL`, `VIOCODE_ALLOW_SIGNUP`, and `VIOCODE_SECRET_KEY` from `.env.production`

The app publishes `127.0.0.1:${VIOCODE_PUBLISH_PORT:-8787}`. Postgres and Qdrant stay on the Compose network.

## Makefile targets

See [Self-hosting](/docs/self-hosting/) for the target list. Root npm scripts are `dev`, `build`, `typecheck`, `test`, `test:e2e`, `start`, `runner`, `migrate`, and `demo-seed`.
