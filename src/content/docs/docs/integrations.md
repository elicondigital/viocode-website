---
title: GitHub, Bitbucket, and Jira
description: Per-board Git providers, pull requests, and optional Jira sync.
---

Prefer per-board settings in Board settings. Any workspace member can change Git and Jira settings. Environment variables are fallbacks when hosted mode is off. Hosted mode ignores `GITHUB_*`, `BITBUCKET_*`, and `JIRA_*` and requires each workspace to store its own keys. Outbound integration URLs in hosted mode must be https and must not resolve to private or local addresses. See [Configuration](/docs/configuration/).

## Git providers

Supported ids: `github`, `bitbucket-cloud`, `bitbucket-server`.

Board settings **GitHub and Bitbucket** stores provider, base URL, owner or workspace, repo slug, default base branch, optional Bitbucket username, and an encrypted token. `GET` returns a masked token.

Token preference for push and pull request:

1. Executing agent env: `GITHUB_TOKEN`, or `BITBUCKET_TOKEN` / `BITBUCKET_SERVER_TOKEN`
2. Project encrypted token
3. Matching environment fallback

Default base branch is the integration value, or `main`.

After approval, Viocode pushes `viocode/card-<id>` and opens or updates the pull request. Hosted mode uses the approving user's runner for that push. The push uses a host-scoped git credential helper. The token is not written into the remote URL. **Sync PR Comments & Status** imports remote comments that have an external id and skips duplicates.

## Jira

Jira is optional. The native board remains the source of truth unless you enable Jira on the project.

`JiraIssueTrackerAdapter` supports:

- Jira Cloud REST v3 with email plus API token
- Jira Server or Data Center REST v2 with Bearer PAT or Basic auth

Project Jira settings:

| Field | Notes |
| --- | --- |
| `enabled` | Enabling sets the project tracker to `jira` |
| `baseUrl` | Cloud or Server URL |
| `authMode` | `basic` or `bearer` |
| `email` | Used for Basic auth |
| `token` | Encrypted, masked on read |
| `projectKey` | Jira project key |
| `jqlFilter` | Optional extra JQL |
| `syncDirection` | `pull`, `push`, or `bidirectional` |
| `statusMapping` | Column key to Jira status name |
| `syncIntervalSeconds` | `0` disables background sync. Max 86400. |

Default status map:

| Card status | Jira status |
| --- | --- |
| `backlog` | To Do |
| `in_progress` | In Progress |
| `review` | In Review |
| `done` | Done |

Pull sync upserts cards by `externalKey` and creates the card room once. Repeated syncs do not duplicate cards. Push sync transitions the linked issue when a card moves, unless direction is `pull`. **Sync Now** calls `POST /api/projects/:id/sync`. Background sync checks every 15 seconds for enabled configs with a positive interval.

You can also post a Jira comment with `POST /api/cards/:id/jira-comment`.
