---
title: Quick start
description: Run Viocode locally with npm, or with Docker Compose.
---

Requires Node.js 22 or newer.

To use the hosted app instead of running Viocode yourself, open [https://app.viocode.dev](https://app.viocode.dev), sign up, and install a runner from Personal settings.

## Local development

```bash
git clone https://github.com/elicondigital/viocode.git
cd viocode
npm install
npm run dev
```

- Web: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:8787](http://localhost:8787)

This path is zero-config:

- SQLite is the database, stored under `VIOCODE_DATA_DIR` (default `./data`)
- `VIOCODE_AUTH_MODE` defaults to `local`, so the local owner is signed in automatically
- Semantic search uses a local hash embedding and in-database cosine similarity when Qdrant is not running

On first start, if the personal workspace has no projects, Viocode seeds a project named Viocode, agents `@mock`, `@claude`, `@codex`, and `@opencode`, a few cards, the `Engineering` channel, and a private Mock direct message.

### First run

1. Open Personal settings for your profile and your own runner, including the install, allow-folder, and uninstall commands. The sidebar runner card opens that runner section.
2. If you are an admin, open Organization settings for members and invites, shared API keys, provider credentials, embeddings, and agent administration. Members can still see and use agents.
3. Open a board and choose Board settings for that board's name, your folder on this computer, workflow, GitHub or Bitbucket, Jira, and agent roles. Each person sets their own folder.
4. Open Agents to view profiles such as `@backend`. Admins choose `cli-claude` or `api-claude`, add instructions, and set env vars such as `BITBUCKET_TOKEN`.
5. Open a card and send `@mock draft a fix`.
6. Open Direct Messages, pick an agent or teammate, and send a message. Agent DMs use your runner when one is connected. With no folder, the job uses the runner scratch directory.

To populate a richer local workspace, start the app and run:

```bash
VIOCODE_DEMO_SEED=1 npm run demo-seed
```

That script is opt-in. It does not run on server start.

### Local runner from a checkout

```bash
npm run runner -- detect
npm run runner -- connect --server http://127.0.0.1:8787 --allow ~/Projects
```

`make runner ARGS="detect"` does the same. For a permanent background install, copy the command from Personal settings. See [Local runner](/docs/local-runner/).

## Docker Compose

```bash
git clone https://github.com/elicondigital/viocode.git
cd viocode
make up
```

This starts PostgreSQL 16, Qdrant, and the Viocode server. Schema migrations run when the database opens. Docker sets `VIOCODE_AUTH_MODE=required`, so register the first account at [http://localhost:8787](http://localhost:8787).

Set a real secret before storing API keys:

```bash
export VIOCODE_SECRET_KEY='replace-with-a-long-random-value'
make up
```

Compose defaults `VIOCODE_SECRET_KEY` to `change-me-before-storing-real-keys` when the variable is unset. Change that value for any shared deployment.

Install a runner on the host with the install command in Personal settings. The control plane serves the installer and runner bundle even when auth is required. Those download endpoints expose no secrets or tenant data.

Useful Compose commands:

```bash
make logs
make migrate
make down
```

Docker Compose sets `VIOCODE_MATERIALIZE_WORKTREES=0`, so the container does not create worktrees. Attach a runner on a machine that has the git checkout, then set your folder in Board settings.

## Production-style Node process

```bash
npm run build
npm start
```

`npm start` serves the API and the built UI on port 8787.

The public hosted app is live at [https://app.viocode.dev](https://app.viocode.dev). To run your own hosted instance, see [Hosted deployment](/docs/hosted/). That path uses `VIOCODE_HOSTED=1` and `docker-compose.prod.yml`.

## Checks

```bash
npm test
npm run typecheck
npm run build
```
