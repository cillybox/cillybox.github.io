---
description: Use cilly from your phone through a reverse proxy on the same PC, with a smaller role than the panel on your PC.
updated: 2026-10-20
---
# Paired devices

The panel only ever listens on 127.0.0.1. To reach it from your phone, put an HTTPS reverse proxy on the same PC in front of it, give it a local DNS name, and pair the phone.

## Set up the reverse proxy

Tell the panel the name in `~/.config/cilly/config.json`. It can't be set from the panel itself.

```json
"remote_hosts": ["cilly.home"]
```

Caddy on the PC that runs the panel, for example, where `tls internal` uses Caddy's own local certificate authority:

```text
{
	auto_https disable_redirects
}

cilly.home {
	tls internal
	reverse_proxy 127.0.0.1:8765
}
```

Every device that opens it must trust Caddy's root certificate. With Arch's caddy package, it's `/var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt`. On Android, install it under **Settings → Security → Encryption & credentials → Install a certificate**. On an iPhone, open the file, install the profile, then turn it on under **Settings → General → About → Certificate Trust Settings**.

> [!WARNING] Keep the proxy on the same PC
> The panel refuses the name on any request that didn't come in over HTTPS, so the token never crosses your Wi-Fi in plain text. If the proxy ran on another machine, the hop to the panel would be plain HTTP on your network.

With nginx instead of Caddy, add `proxy_set_header X-Forwarded-Proto $scheme;`.

## Pair the phone

1. Open `https://cilly.home` on the phone, and add it to the home screen.
2. Tap **Pair this device**. The phone shows a 6-digit code.
3. On your PC, the request shows up in the inbox. Open it with **Review**, which shows the whole code and is the only place with **Pair**.
4. Pair it only if the codes match.

The phone then has its own token and stays signed in, also after the panel restarts, until you remove it under **Settings → Devices**. Requests expire after 5 minutes. The panel stores only a hash of each device's token.

## What a paired device may do

| It can | It can't |
|---|---|
| Chat with agents, start, stop and create them | Open or inject folders from your PC |
| Pick a model, MCP servers and time limits | Export, download builds, delete or reset an agent |
| Open and download the files inside an agent's VM | Change a project or open Settings |
| Answer the inbox and see pull requests | Open the Claude policy, secrets or the paired devices |
| Allow a site for one agent, on the usual ports | Allow a site for all agents, or approve another device |

The server refuses those calls. It isn't just the buttons being hidden. The startup link from your PC still works everywhere and keeps the full role.

## If you lose a paired phone

Remove it under **Settings → Devices**, and it's signed out at once. An agent can show the keys it holds, so to be safe also sign out your Claude login and rotate the bot's GitHub token.

## Notifications

Turn them on per browser under **Settings → Devices**. You get one when a task finishes and when an agent needs you, never with what you wrote. They come from the open panel page, with no push service and no outside calls, so nothing arrives when every panel tab is closed.
