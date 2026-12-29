---
title: Roles and handoffs
description: Project agent roles, roster injection, and agent-to-agent mentions.
---

## Roles

Assign a role in Board settings, or with `PUT /api/projects/:projectId/agent-roles/:agentId`. Any workspace member can change roles. Agents still shows the current board role.

Suggested labels: Coder, DevOps, Sysadmin, Reviewer, Architect. Responsibilities are optional, up to 2,000 characters. One role is stored per project and agent.

## Roster in the prompt

If the project has a roster, the agent instructions include:

```text
Project roster:
- @handle (Name), Role: responsibilities
```

and a note that the agent can hand work to another agent by mentioning that agent's `@handle`.

If the project has no roster, the prompt lists workspace agent profiles instead.

## Handoffs

After a successful agent reply, Viocode looks for mentions of other profile handles in that reply. A match starts another run in the same room and thread.

- The first human-triggered run is hop 0.
- Further agent-to-agent hops stop when hop depth reaches 3.
- An agent cannot hand off to itself.
- Handoff detection uses profile handles. Built-in aliases such as `@claude` still work for human mentions through the normal mention router.

History neutralization prevents older messages from starting a new handoff.

Handoffs stay off in direct messages. An agent DM replies only as that agent. A teammate DM does not start agent runs.
