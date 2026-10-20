---
description: What cilly protects against, what's left, and which parts of the code the protection rests on.
updated: 2026-10-20
---
# Security model

cilly starts from the idea that an agent may be tricked by something it reads. So the VM has to be the safe part, not the agent.

## What it protects against

- **An agent damaging your PC.** It runs in a KVM guest, as an unprivileged user, on a throwaway disk. QEMU runs as you, inside bubblewrap, with no network and only that VM's files.
- **An agent reaching hosts you didn't allow.** The only way out of the VM is an allowlisting proxy on your PC. See [Network allowlist](network-allowlist.md).
- **An agent reaching your own machines.** The proxy refuses this PC's own addresses, your local network, VPNs and anything you list under Never reach.
- **An agent reading your files or credentials.** Nothing from your home folder is mounted. The VM gets only stand-ins for the GitHub token and your Claude login.
- **An agent pushing to `main`.** The proxy refuses pushes outside the agent's own branches, and a ruleset on GitHub blocks `main`.
- **An agent changing a folder you gave it.** Folders go in as a copy on a read-only disk, and links that point outside the folder are left out.
- **An agent becoming root in its VM.** The image has no `sudo` and no setuid programs.
- **A web page driving the panel.** The panel listens only on 127.0.0.1, needs a token on every request, and checks the Host and Origin of each one.
- **A lost phone reaching your PC.** A paired device can't open your PC's folders, settings or secrets. See [Paired devices](paired-devices.md).

## Tokens stay on your PC

The VM never holds the real GitHub token or Claude login. At every start, cilly makes a certificate authority that may only vouch for the few hosts that need a token, and deletes its key once it has signed their certificates. The agent's proxy opens only those connections, puts the real token in the login header on the way out, and masks it in the reply.

So an agent can use a token while it works, but it can't take it anywhere, and a stand-in it copies is worth nothing outside its VM. This is **Keep tokens on this PC** in **Settings → Network**, on by default.

## What an agent reaches on GitHub

With the bot's token, an agent reaches exactly these, and the proxy sends anything else to GitHub without a login:

- git (clone, fetch and push) for its own repository, with pushes held to its own branches.
- The REST API under `/repos/` for its own repository, where it can't change branches, tags, releases, rulesets or the repository itself.
- GraphQL queries, which only read. A mutation is refused before it reaches GitHub.
- Reading `/user` and `/rate_limit`.

An agent without a repository gets no GitHub token at all. On github.com and api.github.com, the proxy also drops every login and cookie that isn't the bot's. So a token an agent picked up from something it read can't push your code to someone else's repository or make a gist.

> [!WARNING] A classic token reaches more
> A fine-grained token covers only the repositories you pick. A classic token reaches every repository the bot can see, and agents can read all of them through GraphQL. With one, give the bot access only to the repositories agents may use.

## What's left

No sandbox removes every risk from an agent that holds a token and can reach the internet. These apply to any setup like this, on your PC, in Docker or in the cloud. cilly narrows each one.

| Risk | What limits it | What you can do |
|---|---|---|
| The agent misuses the tokens it works with, while it runs. | It holds only stand-ins, the GitHub token goes only with its own repository, and pushes go only to its own branches. | Give tokens a short expiry. |
| The agent sends data to a host you allowed, such as a package registry, with a login it found. | Only allowed hosts are reachable. On GitHub it can only be the bot. | Keep the allowlist short and secrets out of your repositories. |
| Prompt injection changes what the agent writes. | Everything it writes arrives as a draft pull request, which needs your approval. | Review pull requests before you merge them. |
| You run something the agent built. | Builds and exports arrive in a new folder, with executable bits removed. | Look at them first, or run them in a VM. |
| Research findings from the open web. | You read them before they reach a coding agent. | Keep YOLO mode off for agents whose tokens you care about. |
| A bug in KVM or QEMU lets a VM escape. | QEMU runs as you inside bubblewrap, with few virtual devices. | Keep your system updated. |

## The security core

The protections rest on a small part of cilly. If you want to check it before you run it, read these first:

| Part | Files | What it does |
|---|---|---|
| The VM | `vm.py`, `base_image.py`, `debian_image.py` | Builds the images, starts QEMU inside bubblewrap, and hides secrets in what a VM sends back. |
| The way out | `egress_proxy.py`, `relay.py`, `tlsca.py` | The allowlist, the stand-in tokens and the rules for GitHub. |
| The panel | `server.py`, `launch.py` | The token, Host and Origin checks, and what a paired device may do. |
| Files in and out | `inject.py`, `memory.py`, `exports.py`, `handoff.py`, `filecheck.py`, `projects.py` | Everything that moves files between your PC and a VM. |
| Inside the VM | `guest/cilly-runner.py` | Runs each task as the unprivileged agent user. |
| Setup | `install.sh` | The one-time setup that runs as root. |

All of them are in the `cilly/` folder. Routes, local models, SSH tunnels, a paired phone, voice input, MCP servers, plugins and skills are optional, and off until you set them up. None of them gets around the core. An agent that uses one still runs in its VM, behind the same proxy.

## Report a security problem

Please don't open a public issue. [SECURITY.md](https://github.com/cillybox/cilly/blob/main/SECURITY.md) says how to report one privately.
