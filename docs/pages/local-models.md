---
description: Agents can run on a model server you already have, on your network or on a rented GPU, instead of Claude's models.
updated: 2026-10-20
---
# Local models

cilly doesn't install or run a model server. You give it the address of one you have, and agents run Claude Code as always, on your model.

## Add a server

1. Run a server that speaks Anthropic's Messages API (`/v1/messages`). Ollama 0.14 or later, llama.cpp's `llama-server`, vLLM and LM Studio all do.
2. In **Settings → Local models**, add it with a name, like `gpu`, and its address, like `http://192.168.1.50:11434`. If it needs an API key, turn on **It needs an API key**, save, and paste the key in **Settings → Secrets**.
3. Press **Test**. cilly lists the server's models and sends one of them a short message, the way Claude Code does.
4. In an agent's model menu, pick one of the server's models under **Local**. It's used from the next message on, and you can switch back to a Claude model at any time.

**New agent** and a project's **Defaults for new agents** list the same models, so a project can start its agents on one of yours.

## How it's kept apart

- **Through the agent's own proxy.** The agent talks to `https://<name>.model.cilly.internal`, a name only its egress proxy knows. Other agents' proxies don't, so they can't reach the server at all.
- **Only the Messages API.** The proxy passes on the Messages API and the list of models, and nothing else. Ollama has no login, so this keeps an agent from pulling or deleting your models through Ollama's own API.
- **Only the model you picked.** A request for another of the server's models is refused, so an agent can't switch to a paid model the server forwards to, or one too big for your GPU.
- **No Claude login goes along.** On a local model, the agent's task doesn't get your Claude login at all. The VM never holds the server's API key either. The proxy adds it.
- **Never reach still wins.** An address on that list is refused, model server or not.

An agent gets certificates for the model servers you have when it starts. For a server you add later, stop the agent and start it again.

## Over SSH

A server on another machine, such as a GPU you rent, usually isn't open to the internet. cilly can open the SSH tunnel to it for you.

1. Add the server, set **Reach it** to **Over SSH**, and give the SSH server, its port, the user and a route. For **Address on that server**, give the model server's address as that machine sees it, like `http://127.0.0.1:11434`.
2. cilly makes a key pair just for this server. Add the line it shows to `~/.ssh/authorized_keys` on the server. The line lets the key forward to the model server's port and do nothing else.
3. Press **Get host key**, check the fingerprint on the server with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`, and press **It matches**. After that, cilly refuses any other host key.
4. Press **Test**.

cilly runs ssh with its own key and its own known hosts file only. It never reads `~/.ssh`, your SSH config or your keys. ssh runs as you inside bubblewrap, and the tunnel listens only on this PC's 127.0.0.1. With a route such as Tor or a VPN, the SSH connection itself leaves that way, so the server sees the route's address, not yours.

## Things to know

- **Context size.** Ollama gives a model only 4,096 tokens of context unless you set `OLLAMA_CONTEXT_LENGTH`, and Claude Code's instructions alone fill most of that. Set it to 32768 or more. **Test** warns you when it's too small.
- **Tool calls.** How well an agent works depends on how well the model handles Claude Code's tools. Models made for agentic coding work best.
- **MCP servers.** On your models, Claude Code sends every MCP tool with every message, so a server with many tools can fill the context by itself. Turn off the servers an agent on a local model doesn't need.
- **Switching back to Claude.** When a conversation ran on one of your models, the model menu asks first. You can start a new conversation, or continue and send the old one to Anthropic.
- **Effort.** Some chat templates only take their own words for the effort. **Test** names the ones the model takes.
