---
description: A reusable setup for agents that work on the same thing, with shared instructions, sites, files and notes.
updated: 2026-10-20
---
# Projects

A project is like a project in Claude or ChatGPT. Create one with the **+** next to **Projects** in the sidebar, or with **New project** under **More** on a phone. Its name in the sidebar opens its page.

## What a project gives its agents

- **Instructions.** Added to each agent's CLAUDE.md after your Claude policy. Use them for what's true of the whole project, like the platform, the build and the conventions. What only one agent should know goes in that agent's own **Instructions**.
- **Notes.** Short, lasting facts every agent should know. You can write them yourself, and agents can suggest them by adding a line to `~/outbox/project-notes.md`. Each suggestion arrives in your inbox as a **Project note**, and nothing is added until you press **Add**.
- **Files.** Reference files such as an API guide or your style rules. Each coding agent in the project gets them read-only at `/attachments/project/`, when it starts and right away when you change them. Up to 50 files, 25 MiB each and 100 MiB together.
- **Allowed sites.** Added to the global allowlist for the project's coding agents, and applied at once. The agent's **Sandbox** tab marks them "from project".
- **A research agent.** The project's coding agents ask it their web questions, with YOLO mode if you turn it on for the project.

> [!NOTE] Notes come from agents
> Notes become part of every agent's CLAUDE.md, so read a suggested note like any other text from an agent before you add it.

## Defaults for new agents

Pick the project in **New agent**, or press **New agent** on its page. Its repositories come first in the list, and its defaults are filled in: the lifecycle, Stop after each task, the VM image, the model, the effort, MCP servers and the sites of the global allowlist it leaves out. You can still change each of them.

New agent always starts on **No repository**, so a private session never gets one by accident.

## Moving agents

An agent's **⋮** menu has **Move to project**. Moving an agent in gives it the project's instructions, sites, files and research agent, live. Moving it out takes the instructions and sites away again. Its own sites stay its own either way. Deleting a project keeps its agents, with their own settings.

## Research agents in a project

A research agent can be in a project too, next to the agents it answers. It doesn't get the project's files, instructions or notes, because it has the open web and anything it holds could leak.

## From a phone

On a paired phone you can open a project, see its agents and make new agents in it. Everything else in the project is there to read only. Changing a project, and adding suggested notes, is for the panel on your PC.

## Example: a Rust web service

A project for a sync server written in Rust. Paste each part into the project page.

**Instructions:**

```text
We build Lantern's sync server, a web service in Rust.
- Rust stable. Run cargo fmt, cargo clippy and cargo test before you finish.
- Use axum for HTTP and sqlx for the database, and keep handlers thin.
- Never log note contents or tokens, not even at debug level.
- Don't bump dependency versions unless the task asks for it.
```

**Allowed sites:**

```text
docs.rs
sqlite.org
```

Turn on the **crates.io** preset in **Settings → Network** as well, for the crate registry. For the defaults, pick **Persistent** with Stop after each task off, so each agent keeps its build cache, and the image with Rust.

Projects are stored in `~/.config/cilly/projects.json`, with no secrets in it.
