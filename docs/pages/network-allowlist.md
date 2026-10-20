---
description: Coding agents can only reach the sites you allow. Everything else is blocked and shows up in your inbox.
updated: 2026-10-20
---
# Network allowlist

## How requests are checked

A VM has no direct route to the internet. Its only way out is its egress proxy on your PC, which lets a coding agent reach a site when it's on one of these:

1. The **global allowlist** in **Settings → Network**, which every coding agent gets.
2. Its project's **allowed sites**, for the agents in that project.
3. The agent's **own sites**, for that agent only.

If the site is on none of them, the connection is refused, and the site shows up as blocked in the inbox and on the agent's **Sandbox** tab. Coding agents can never get the open web.

## Allow a blocked site

Blocked sites show up in the inbox, right above the message box, and on the agent's **Sandbox** tab. Before you allow one, you can edit it into a wildcard, such as `*.gradle.org`.

| Choice | What it does |
|---|---|
| Allow for this agent | Adds the site to that agent's own sites. |
| Everywhere | Adds it to the global allowlist, after you confirm. Only from the panel on your PC. |
| Deny | Dismisses it. The site stays blocked. |

Either way it applies on the agent's next connection, with no restart.

> [!TIP] Prefer one agent
> Allow a site for a single agent unless every agent really needs it. It keeps each agent's reach as small as it can be.

To give one agent a whole list of sites, use **··· → Allowed sites for this agent** and paste it, one per line or separated by commas. URLs and `#` comments are fine. The panel keeps the host names and tells you what it skipped.

## Leave out a default

The global allowlist holds the defaults every coding agent gets, such as `github.com`, `pypi.org` and `registry.npmjs.org`. To leave some of them out for one agent, uncheck them under **New agent → Options → Advanced**, or later under **Global allowlist** on its **Sandbox** tab. A project can leave some out for all its new agents.

- An agent on a repository needs `github.com` to clone and push, and `api.github.com` for its pull request. The panel warns when you leave one of those out.
- The package sites are often only needed while an agent sets up, so you can take them out after its first task.

If the agent then tries a site you left out, it shows up as blocked, and **Allow** puts it back for that agent.

## Ports

A site without a port gets the ports in `egress.ports`, which is only 443 unless you add more. A site can also carry its own port, like `sync.example.net:8080`, which opens just that port on that host.

The proxy only tunnels connections. HTTPS and git over HTTPS work, but a plain `http://` request is refused.

## What no agent can reach

Some refusals can't be fixed by allowing a site, so the blocked list only offers **Dismiss** for them and says why.

- **This PC and your own networks.** The proxy reads your PC's routes for every connection and refuses its own addresses and anything inside a route other than the default one. That covers your local network, its IPv6 addresses, VPNs and Docker bridges.
- **Never reach.** Addresses and networks you list under **Settings → Network → Never reach**, checked after the name is looked up, so a dynamic DNS name doesn't help. Add your home's public IPv4 address and your IPv6 prefix there, since cilly never asks a service on the internet for them.
- **Ping and UDP.** The VM can't send either. QEMU's network lets only the connection to the proxy through.

## Research agents

[Research agents](research-agents.md) work differently. They can reach any public site on port 443, and 80 if you add it to `egress.ports`, but never this PC, your own networks or anything in Never reach. They have no GitHub token and no repository, and their findings stay untrusted until you forward them.
