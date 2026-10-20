---
description: Send agents' traffic on through a proxy, a WireGuard VPN or Tor, so the sites they reach see that address instead of yours.
updated: 2026-10-20
---
# Privacy routes

Off by default. A route is for when you need it, such as privacy for a research agent's searches, a VPN's exit, or Tor. Set routes up in **Settings → Network → Routes**.

## Kinds of route

- **SOCKS5 or an HTTP proxy**, at a host and port, with an optional user. A VPN provider's SOCKS5 server, your own server or `ssh -D` all work. Its password goes under **Settings → Secrets**, never into the config file.
- **A WireGuard VPN**, from its `.conf` file. Paste it under **Add a WireGuard VPN**. Its keys go straight to **Settings → Secrets**, and cilly never runs anything the file says, such as `PostUp`. It runs [wireproxy](https://github.com/windtf/wireproxy) for it, as you, with no root and no network interface.
- **Tor**, built in. cilly runs its own `tor` as you, the first time an agent's route needs it, inside bubblewrap when that's installed. It never sees your home folder and listens only on a private socket. Each agent gets its own Tor circuits, so sites can't tie two agents together.

`wireproxy` and `tor` are optional installs. **Settings → This PC** lists them.

## Which route an agent takes

An agent takes its own route first, from the **Route** row on its **Sandbox** tab or **Route** on New agent. Without one, it takes its project's, and without that, the **Standard route** in Settings. **Straight out** is a choice too, so an agent can skip the standard on purpose. A change applies at once, also to running agents.

## Every check still runs first

The allowlist, the block on your own network and Never reach all apply as before, on your PC. cilly looks the name up itself, checks the address, and asks the route for a connection to that exact address, so a name can't answer one way to the check and another way to the route. Then the name is looked up again where it can't give you away:

- **With Tor,** at the Tor exit, never on your PC.
- **With a WireGuard VPN,** at the VPN's own DNS server, through the tunnel.
- **With SOCKS5 or HTTP,** with what you pick under **Look names up with**: this PC's DNS, or DNS over HTTPS at Quad9, Mullvad, Cloudflare, AdGuard or your own resolver, through the route.

## A kill switch

If the route is down, refuses, or can't be worked out, the agent's connections are refused. Nothing ever falls back to going out directly. A blocked site then says which route failed and how. Allowing the site doesn't help, since the route is what failed.

> [!TIP] Test a route
> **Test** on a saved route connects through it to a site, as an agent would, and checks the site's certificate. It shows how long that took, or what went wrong.

## Private hosts on a route

Your own network is blocked for agents on every route. A route can still list private hosts it may reach, such as a Git server behind your VPN. They're exact names or private addresses, never a wildcard, and they're reached only through that route. An agent also needs each one among its allowed sites, so agents on the open web never reach them.

## cilly's own downloads

With **Also for cilly's own downloads** on, the panel's GitHub calls, the Debian image download and image builds take the standard route too. They send a generic user agent rather than one that names cilly.
