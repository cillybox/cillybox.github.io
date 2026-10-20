---
description: cilly runs each AI coding agent in its own small VM on your Linux PC. Nothing leaves the VM unless it's on your allowlist or you approve it.
updated: 2026-10-20
---
# Introduction

## How it works

```diagram
╔═ your PC ════════════════════════════════════════════════╗
║                                                          ║
║  ┌────────────┐      ┌────────────┐      ┌────────────┐  ║
║  │ You        │─────▶│ Panel      │─────▶│ Agent VM   │  ║
║  │ browser    │      │ 127.0.0.1  │ task │ QEMU + KVM │  ║
║  │            │      │            │      │            │  ║
║  └────────────┘      └────────────┘      └────────────┘  ║
║        ▲                                       │         ║
║        │ you decide                      every │         ║
║        │                               request ▼         ║
║  ┌────────────┐      ┌────────────┐      ┌────────────┐  ║
║  │ Inbox      │◀─────│ Blocked    │◀─────│ Egress     │──╫──▶ allowed hosts
║  │ approve    │      │ not on the │  no  │ proxy      │  ║
║  │ or deny    │      │ allowlist  │      │ allowlist  │  ║
║  └────────────┘      └────────────┘      └────────────┘  ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```

The panel runs on `127.0.0.1` and starts one QEMU VM per agent, as your normal user. Before an agent starts, its VM checks that it has no way out except the egress proxy, and it doesn't start if it finds one. Every outside request goes through that proxy, which only lets through hosts on your allowlist. Anything else shows up in your inbox, where you allow it or leave it blocked.

Agents work on their own branch and open draft pull requests, through a separate GitHub account for agents. The VM only holds stand-ins for that account's token and your Claude login. cilly puts the real ones in on your PC, on the way out. Research agents browse the open web in a VM of their own, with no tokens, and their findings stay untrusted until you forward them.

## Quickstart

```bash
$ git clone https://github.com/cillybox/cilly ~/cilly && cd ~/cilly
$ less install.sh            # read it first, it's the only step that runs as root
$ sudo sh install.sh         # once, for the packages and the kvm group
$ python3 -m cilly setup     # opens the panel, where setup continues
```

The setup in the panel checks your PC, builds a VM image, asks for your Claude login and the agents' GitHub token, and starts a first agent. The panel's link holds a token that's new at every start. It's kept for that browser tab only, and `python3 -m cilly open` opens the panel again later. See [Install](install.md) for each step.

> [!WARNING] Linux only
> cilly needs KVM on an x86_64 PC. It runs on Linux with hardware virtualization turned on. macOS and Windows aren't supported.

## What cilly does

- **Isolated VMs.** One VM per agent, with its own disk, CPUs and memory. Nothing from your home folder is mounted.
- **An egress allowlist.** The hosts agents may reach, for all of them, a project or one agent. See [Network allowlist](network-allowlist.md).
- **An inbox.** Blocked sites, research questions and findings wait there for you.
- **Tokens that stay on your PC.** The VM gets stand-ins, so an agent can use a token while it works but can't take it anywhere. See [Security model](security-model.md).
- **Pull requests.** Each agent pushes only to its own branches and opens a draft pull request.
- **Projects.** Shared instructions, sites, files and notes for agents that work on the same thing. See [Projects](projects.md).
- **Research agents.** The open web, in a separate VM with no tokens. See [Research agents](research-agents.md).
- **Your own models.** Ollama, llama.cpp, vLLM or LM Studio, on your network or a rented GPU. See [Local models](local-models.md).

### Lifecycle modes

| Mode | Disk | Use it for |
|---|---|---|
| Ephemeral | Deleted on stop | One-off or untrusted tasks. The safest choice. |
| Persistent | Kept across restarts | A helper you talk to for weeks, with its checkout, tools and history. |
| Ephemeral + memory | Deleted, but Claude's conversations and memory are kept | Long-lived context with a clean machine every time. |

## Next steps

```cards
- @nav-new-agent [Install](install.md): Run the one-time setup, build a VM image and open the panel.
- @header-sandbox [Security model](security-model.md): What cilly protects against, and what's left.
- @nav-policy [Network allowlist](network-allowlist.md): Allow a site for one agent, a project or all of them.
- @file-file [The full guide](https://github.com/cillybox/cilly/blob/main/docs/guide.md): Every feature in detail, in the repository.
```
