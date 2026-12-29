---
title: Diffs and guardrails
description: Review sources, inline comments, guardrails.yaml, and approval-gated push and pull requests.
---

## Review sources

`GET /api/cards/:id/review` prefers:

1. Local worktree diff, `source: "worktree"`
2. Connected runner diff for the current user's folder, still reported as `source: "worktree"`
3. Configured Git provider, if credentials exist and the card has a pull request number
4. Local preview, `source: "preview"`

The worktree diff runs `git add -N .` and `git diff HEAD`, then appends synthetic diffs for untracked files.

## Review panel

The card room Review panel has **Changes** and **Guardrails** tabs. Click a new-side line to leave an inline comment. The comment is stored and posted into the card room as `file:line: body`.

**Resolve** on a comment is local UI state. There is no persist or delete API for resolve.

When a pending approval exists, the panel shows **Reject** and **Approve Push & Open PR**. **Sync PR Comments & Status** imports remote review comments and check state.

## guardrails.yaml

Place `guardrails.yaml` in the repository agents may edit. If it is missing, Viocode loads `guardrails.example.yaml` from that repository root.

```yaml
version: 1
paths:
  allow:
    - "src/**"
    - "packages/**"
    - "apps/**"
    - "tests/**"
    - "docs/**"
  deny:
    - ".env"
    - ".env.*"
    - "**/*.pem"
    - "**/*.key"
    - "secrets/**"
    - ".git/**"
checks:
  required:
    - name: typecheck
      command: "npm run typecheck"
    - name: test
      command: "npm test"
budgets:
  maxSteps: 40
  maxMinutes: 30
  maxTokens: 200000
gates:
  requireHumanApproval:
    - push
    - open_pull_request
```

Schema rules:

- `version` must be `1`
- Path globs support `*`, `?`, and `**`
- Deny wins over allow
- An empty allow list allows paths that are not denied
- Absolute paths and `..` escapes are denied
- `gates.requireHumanApproval` values: `commit`, `push`, `open_pull_request`, `merge`
- Budgets: `maxSteps`, `maxMinutes`, `maxTokens`

## What is enforced

| Mechanism | Behavior |
| --- | --- |
| Path allow and deny | Evaluated after the run on `git status` paths. A deny marks the run failed. Writes are not reverted. |
| Budgets | Evaluated after the run. A breach marks the run failed. |
| Approval gates | Creates an `approval_requests` row. Push and pull request wait for a person. |
| Required checks | Recorded as hold events. The commands are not executed by a chat mention. |
| `merge` gate | Present in the schema. There is no merge implementation. |

Chat mentions do not run `npm test`.

## Approval flow

Default approval action is `push_and_pr`. Status is `pending`, `approved`, or `rejected`. Creating an approval is idempotent while one is pending.

In hosted mode, approve returns `hosted_runner_required`. The control plane does not push from the server. Keep a runner connected on the machine that holds the worktree.

Approve, when hosted mode is off:

1. Commits if the worktree is dirty
2. Pushes `HEAD` to `refs/heads/<branch>` with an HTTP extra header, never by writing the token into the remote URL
3. Opens or updates the GitHub or Bitbucket pull request
4. Stores `prUrl`, `prNumber`, and `prStatus` on the card
5. Posts a system message

Bitbucket Cloud with a username uses Basic auth. Other providers use a Bearer header.

Reject records the decision and posts a system message. The branch is not pushed.
