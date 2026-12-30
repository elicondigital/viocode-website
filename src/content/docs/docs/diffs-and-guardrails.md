---
title: Diffs and guardrails
description: Review sources, inline comments, the server guardrail policy, and approval-gated push and pull requests.
---

## Review sources

`GET /api/cards/:id/review` prefers:

1. Local worktree diff, `source: "worktree"`
2. Connected runner diff for the current user's folder, still reported as `source: "worktree"`
3. Configured Git provider, if credentials exist and the card has a pull request number
4. Local preview, `source: "preview"`

The worktree diff runs `git add -N .` and `git diff` against the review base, then appends synthetic diffs for untracked files. The review base is the merge-base with a non-card branch from `git worktree list`, or with `main`, `master`, `origin/HEAD`, `origin/main`, or `origin/master`. If none of those exist, the diff uses `HEAD`.

## Review panel

The card room Review panel has **Changes** and **Guardrails** tabs. Click a new-side line to leave an inline comment. The comment is stored and posted into the card room as `file:line: body`.

**Resolve** on a comment is local UI state. There is no persist or delete API for resolve.

When a pending approval exists, the panel shows **Reject** and **Approve Push & Open PR**. If the agent finished without `[[CARD:READY]]`, the panel shows **Push manually**. While a run on the card is queued or running, the diff stays visible and approval or push is refused. **Sync PR Comments & Status** imports remote review comments and check state.

## Policy source

The control plane loads one policy when the process starts:

1. `guardrails.yaml` in the server `repoRoot`
2. Otherwise `guardrails.example.yaml` in that same root

`repoRoot` is `VIOCODE_REPO_ROOT` when that variable is set. When it is empty, the server walks parent directories looking for `guardrails.example.yaml`. The published Docker image includes `guardrails.example.yaml` at `/app`.

Hosted mode uses this server policy. It does not read `guardrails.yaml` from the user's repository on the runner. Self-hosted mode uses the same server policy. Attaching a project folder does not reload policy from that folder. Changing the file requires a server restart.

The runner can also evaluate changed paths against `guardrails.yaml` or `guardrails.example.yaml` in the worktree. The control plane records its own evaluation from the server policy.

`guardrails.example.yaml` looks like this:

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
| Budgets | Evaluated after the run. A breach marks the run failed. Writes are not reverted. |
| Approval gates | Creates an `approval_requests` row after the agent marks the work ready. Push and pull request wait for a person. |
| Required checks | Recorded as hold events. The commands are not executed by a chat mention. |
| `merge` gate | Present in the schema. There is no merge implementation. |

Chat mentions do not run `npm test`.

For a runner job, the budget step count is the number of changed files, or 1. Elapsed time and tokens stay 0 unless a local adapter supplies a plan. The mock adapter supplies a fixed plan.

A denied path or budget breach marks the run failed, so the ready signal is not applied. **Push manually** can still publish a worktree diff after the card is idle.

## Approval flow

Default approval action is `push_and_pr`. Status is `pending`, `approved`, or `rejected`. Creating an approval is idempotent while one is pending. The approval is bound to the card branch and a fingerprint of the reviewed diff.

The agent marks finished card work with `[[CARD:READY]]`. That signal is stripped from chat. Moving a card into a Review column is not treated as ready. Starting new work on the card clears readiness and supersedes a pending approval.

Approve:

1. Refuses while a run on the card is queued or running
2. Requires readiness, a pending approval, a pull request retry, or `{ "manual": true }`
3. Commits leftover worktree changes
4. Pushes `HEAD` to `refs/heads/<branch>`
5. Opens or updates the GitHub or Bitbucket pull request
6. Stores `prUrl`, `prNumber`, and `prStatus` on the card
7. Posts a system message

Hosted mode uses the approving user's connected runner for the commit and push. If that runner is missing, approve returns `hosted_runner_required` or `runner_offline`. A runner older than protocol 4 cannot push. A runner set to the `read` permission level will not push.

Outside hosted mode, Viocode uses a local worktree on the control plane when that worktree already exists. Otherwise it uses a connected runner in the organization. The control plane push uses a host-scoped git credential helper. The token is not written into the remote URL.

If no Git token is configured, the push can still use the machine's existing git credentials. Opening the pull request still needs a token. The room explains that gap.

Bitbucket Cloud with a username uses the stored username with the token. Other providers use the matching token.

Reject records the decision and posts a system message. The branch is not pushed.

If the branch was pushed and the pull request did not open, **Approve Push & Open PR** retries that step.
