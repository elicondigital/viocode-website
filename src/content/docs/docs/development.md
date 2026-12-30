---
title: Development and contributing
description: Work on the Viocode repository, run tests, and send changes.
---

## Setup

```bash
git clone https://github.com/elicondigital/viocode.git
cd viocode
npm install
npm run dev
```

Node.js 22 or newer is required. The repo uses npm workspaces for `packages/*` and `apps/*`.

## Useful commands

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
npm run migrate
make runner ARGS="detect"
```

Playwright e2e tests need Chromium. CI installs it with `npx playwright install --with-deps chromium`.

## Layout

See [Architecture](/docs/architecture/) for package roles. Server tests live under `apps/server/test`. Core tests live under `packages/core/test`. Runner tests live under `packages/runner/test`.

## Demo data

```bash
VIOCODE_DEMO_SEED=1 npm run demo-seed
```

The API must already be running. This is separate from the startup seed.

## Continuous integration

`.github/workflows/ci.yml` runs on push and pull request: typecheck, unit tests, e2e tests, and build. Postgres 16 is provided as a service.

## Contributing

Open issues and pull requests on [github.com/elicondigital/viocode](https://github.com/elicondigital/viocode). Keep changes covered by tests when you touch server, runner, or guardrail behavior.

The public website is moving to [https://viocode.dev](https://viocode.dev). The documentation Markdown stays in [github.com/elicondigital/viocode-website](https://github.com/elicondigital/viocode-website) for now, under `src/content/docs/docs/`. Documentation should describe behavior that exists in the Viocode source.

## License

Viocode is MIT licensed.
