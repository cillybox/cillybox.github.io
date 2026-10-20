---
description: What each tab in Settings is for. Only the panel on your PC can change them.
updated: 2026-10-20
---
# Settings

Settings opens from the sidebar, one tab at a time. On GitHub access, Network, VM limits, Speech to text and Advanced, changes wait until you press **Save settings**. The other tabs apply each change right away. A paired phone can't open Settings.

## Secrets

Each secret's name, who uses it, how it's stored and when it was set, never any part of its value. Missing ones come first. Leave **Save on this PC** on when you paste one, and it's stored encrypted with `systemd-creds`, or in your login keyring on an older systemd, so you type it once. Otherwise it stays in the panel's memory until the panel stops.

## GitHub access

For each token, the repositories GitHub says it reaches, as a checklist. Ticked ones are the ones agents get the token for. **Commits by** sets the name and email in agents' commits: the bot's handle and its noreply address, so your own address never appears. **Fill in from the bot's token** asks GitHub for them. **Branch names** picks how cilly names an agent's branches.

## Network

The global allowlist with its presets, **Never reach**, and **Routes** (see [Privacy routes](privacy-routes.md)). **Tokens** has **Keep tokens on this PC** and the switch that holds pushes to an agent's own branches, both on by default.

## Local models

The model servers agents may use, each with **Test**. See [Local models](local-models.md).

## VM images

Each image with its size and the agents that use it. **Make default** sets the image for new coding agents, **Use for research** the one for research agents. **Rebuild** builds a fresh image from the same preset, or queues it while another build runs.

## VM limits

The vCPUs and memory new agents start with, the most any agent may have, and how long a persistent agent may sit idle before it stops. The YOLO round limit for research agents is here too.

## This PC

The host check from setup, with the command for each missing piece on your distribution, and **Start when you log in**, which writes a systemd user service that runs cilly as you.

## Speech to text

Your own whisper.cpp server for the **Talk** button. Paste its URL, press **Test connection**, then turn on **Show the microphone**. Audio goes from your browser to the panel, then to that server, and nowhere else.

## Devices

The phones and other browsers you paired, with a way to remove each one, and notifications for this browser. See [Paired devices](paired-devices.md).

## Appearance

The panel's themes, **Dusk**, **Dystopian** and **Classic**, as small previews. Click one and it becomes the theme on this PC and your paired devices. **Customize** opens an editor for a copy, with its fonts, text sizes and every color. **Add font** takes a font file of your own.

## Advanced

The whole configuration as JSON. The config file keeps only what you changed, so a setting you never touched follows cilly's default when a new version changes it.

> [!NOTE] Some settings are only in the file
> Anything that makes your PC run a program, such as a command that fetches a secret, and the switch for bubblewrap around QEMU can only be changed in `~/.config/cilly/config.json`. The panel can never turn the sandbox around QEMU off.
