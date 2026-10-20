---
description: Web research runs in a separate agent with the open web and no tokens, and you read its findings before they reach a coding agent.
updated: 2026-10-20
---
# Research agents

The dangerous combination is one agent that reads untrusted web pages, holds valuable credentials, and can send data anywhere. So cilly splits it in two. A coding agent has your repository and an allowlist. A research agent has the open web and nothing else.

## How they differ

| | Coding agent | Research agent |
|---|---|---|
| Network | Your allowlist, plus sites you allow | Any public site on port 443, and 80 if you add it. Never this PC or your own networks. |
| GitHub token and repository | Yes | No |
| Host folders and project files | Yes | No, since anything it holds could leak |
| Claude login | The agents' login | A slot of its own |
| What it hands back | Branches and pull requests | Text files in `~/outbox/` |

## How work flows

```diagram
coding agent ── writes ~/requests/<topic>.md ──▶ panel: request
                                                   │ you approve
                                                   ▼
                                    research agent researches,
                                    writes ~/outbox/*.md
                                                   │ panel checks: text only,
                                                   │ safe names, at most 2 MB
                                                   ▼
                                     panel: you read the findings,
                                     then Forward
                                                   │
coding agent ◀── /inbox/<id>/ (read-only), told to continue
```

1. Link a coding agent to a research agent under **Answered by** on the coding agent's **Research** tab. Linked agents are told how to ask, one question per file in `~/requests/`.
2. Each question waits in your inbox until you approve it.
3. The research agent writes its findings, and the panel checks them before it keeps them.
4. You read the findings, marked untrusted, and press **Forward**. They arrive read-only in the coding agent's `/inbox/`, and it's told to continue.

You can also give a research agent instructions yourself, and forward its findings to any coding agent.

## Review or YOLO

- **Review** is the default. You approve each request and read the findings before they're forwarded.
- **YOLO**, per coding agent, approves requests and forwards findings without you. Untrusted web text then reaches the agent that holds your GitHub token with nobody reading it first. The allowlist, the token's scope and branch protection still apply.

YOLO allows 3 automatic rounds in a row by default, so an agent that keeps asking can't run on without you. After that, its new questions wait in your inbox until you send it a message. Change the number under **Settings → VM limits**.

> [!WARNING] Keep YOLO for agents you don't mind
> Keep YOLO off for coding agents whose tokens or repositories you care about.

## When something goes wrong

- **Findings the panel refuses**, because they're too large or have a file name it doesn't take, show as an error on the research agent. The question they answered fails with the reason, so you can approve it again.
- **A deleted research agent** takes its findings with it. Its open questions fail, so **Approve** can send them to your current research agent.
- **A coding agent that's off** gets forwarded findings when it next starts.

## Its own login

A research agent browses the open web while it can use its Claude login, so it's the agent most exposed to a page trying to misuse it. It can't take the login with it, but it could spend it. Consider an Anthropic API key with a low spend limit for research agents, which you can revoke on its own. A research agent can also use one of your [local models](local-models.md), and then it gets no Claude login at all.
