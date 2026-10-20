---
description: Run the one-time setup as root, then everything else as your user, from the panel.
updated: 2026-10-20
---
# Install

## What you need

- Linux on an x86_64 PC with KVM (`/dev/kvm`), and hardware virtualization (Intel VT-x or AMD-V) turned on in the firmware.
- Python 3.11 or newer.
- QEMU (`qemu-system-x86_64` and `qemu-img`), bubblewrap, xorriso to build VM images, and openssl.
- A GitHub account for the agents, separate from yours.
- A Claude subscription or an Anthropic API key.

`install.sh` installs the packages on Arch, Debian, Ubuntu, Fedora and openSUSE. Other distributions work too if you install them yourself.

> [!NOTE] Bubblewrap, when it's there, is not optional
> When bubblewrap is installed, QEMU runs inside it or not at all. If bubblewrap can't build its sandbox, the VM doesn't start, and the error says why.

## Run the one-time setup

This is the only step that needs root. Read `install.sh` first, then run it:

```bash
$ git clone https://github.com/cillybox/cilly ~/cilly && cd ~/cilly
$ less install.sh
$ sudo sh install.sh         # sh install.sh --dry-run only prints what it would do
```

It installs the packages your distribution is missing and adds you to the `kvm` group if you can't use `/dev/kvm` yet. Log out and back in if it did. On Ubuntu 23.10 and newer, it also turns on Ubuntu's own AppArmor profile for bubblewrap. It asks once before it changes anything.

To install the packages yourself on Debian or Ubuntu instead:

```bash
$ sudo apt install python3 qemu-system-x86 qemu-utils bubblewrap xorriso openssl
$ sudo usermod -aG kvm "$USER"     # then log out and back in
```

## Start the setup

Everything from here runs as your user.

```bash
$ cd ~/cilly
$ python3 -m cilly setup
```

It writes `~/.config/cilly/config.json`, with no secrets in it, starts the panel and opens it in your browser. A short setup there walks you through the host check, building a VM image, your Claude login, the GitHub token, the network presets and a first agent.

To open the panel later, run `python3 -m cilly open`. If your browser doesn't open, `python3 -m cilly open --print` prints the link to paste.

> [!NOTE] Keep the link private
> The `#t=…` part of the link controls your agents. It's new at every start, and cilly never prints it unless you ask. It keeps it in a file only you can read, and the panel keeps it for that browser tab only.

## Build a VM image

The setup's first step has a **Build VM image** button, and **Settings → VM images** builds them too. From a terminal:

```bash
$ python3 -m cilly build-base --download --preset full   # for coding agents
$ python3 -m cilly build-base --download --preset slim   # for research agents
```

cilly downloads the Debian 13 cloud image and keeps it only when its SHA-512 matches Debian's list. A build boots the image once behind the same egress proxy, installs Claude Code and the toolchains, and saves a read-only image. Rebuild now and then for a newer Claude Code and security updates.

## Give the agents their own GitHub account

This keeps your own account out of it.

1. Create a separate GitHub account for agents, and give it Write access only to the repositories agents may touch.
2. As that account, create a fine-grained token for only those repositories, with `Contents` and `Pull requests` set to read and write. Give it a short expiry.
3. Also create a read-only token, which the panel uses to list pull requests.
4. On each repository, add a ruleset for the default branch that requires a pull request with one approval and blocks force pushes. The bot can't approve its own pull request, so it can't merge it.

The [Security model](security-model.md#what-an-agent-reaches-on-github) says exactly what an agent can do with that token.

## Your Claude login

Run `claude setup-token` on your PC to get a token for your subscription, and paste it when the panel asks. Leave **Save on this PC** on, and it's stored encrypted, so you type it once. An Anthropic API key works too.

## Start it when you log in

Turn on **Start when you log in** in **Settings → This PC**, or run `python3 -m cilly service install`. It writes a systemd user service that runs cilly as you, never as root.

To have a `cilly` command instead of `python3 -m cilly`, install it as your user with `pipx install ~/cilly`. `cilly doctor` checks QEMU, `/dev/kvm`, bubblewrap and the rest from a terminal.
