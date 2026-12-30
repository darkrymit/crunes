---
type: module
title: crunes-marketplace
description: The first-party marketplace — a repository that serves its own plugin index, holding the plugins that ship with the project rather than any runtime.
tags: [repository, plugin, marketplace]
---

# crunes-marketplace

The official [marketplace](/concepts/marketplace.md), called `crunes`, and the plugins and libraries it publishes: `crunes plugin install crunes@knowledge-base`. It executes nothing on its own: every rune here runs inside the CLI's isolate under grants the installing project consented to.

The repository is its own marketplace source. `.crunes-package/marketplace.json` at the root lists each package by relative path, so adding the repository as a marketplace and installing from it are the same act against the same tree.

**Its knowledge base is [`crunes-marketplace`](knowledge-base:crunes-marketplace/index.md)** — what a plugin manifest owes, how commands are scoped and enabled, and the traps in pairing grants to commands.

## What it publishes

### Plugins

| Plugin | Purpose |
|---|---|
| `knowledge-base` | Reads and checks knowledge bases, including the ones this project keeps |
| `notepad` | Reads and checks stickies, thoughts nobody has agreed to work on yet |
| `tracker` | Reads and checks tasks that have been agreed to |
| `qdev` | Quarkus Dev UI CLI (logs, health, config, flyway, endpoints, datasources) |
| `db` | Browse and query named PostgreSQL and MySQL databases via `@lib/db` — read-only by default |
| `token` | Estimate token counts (OpenAI & Claude) and inspect context weight before reading |
| `outline` | Structural code outline collapsing function and method bodies |
| `secret` | Read config/env files with secret values masked, check keys, or run a command with loaded env |
| `session` | Discover and read Claude Code, Antigravity, Codex, and Gemini web chat transcripts |
| `media` | Download, transcribe, pack/unpack, and prepare video media and keyframe timelines |
| `source` | Check whether registered outside sources (channels, repos, sites, files) moved |
| `bucket` | Register folders anywhere on disk and find them by id, label, or README |
| `signal` | Named timers that run a command when they expire |
| `tla` | Run TLC model checking on TLA+ specs and render counterexamples as Mermaid statecharts |
| `worker` | Register and run named CLI worker profiles |
| `workspace` | Manage task-isolated git worktrees with an optional project setup rune |
| `usage` | Show how much of each AI subscription is left and when it resets |

### Libraries

| Library | Purpose |
|---|---|
| `db` (`@lib/db`) | PostgreSQL and MySQL database client (`connect`, `readOnly` transactions) |

## Why it is separate

A marketplace is something a user adds by name and then trusts. It should be readable on its own terms by someone deciding whether to trust it, without cloning the runtime to audit a plugin. Folding it into `crunes-cli` would also tie a plugin fix to an npm release of the CLI — see [the repository topology](/decisions/repo-topology.md).

## Where it dogfoods the project

The `knowledge-base` plugin is what reads these bundles. Registering a bundle means granting that rune the roots it should see, which the [knowledge base layout spec](/specs/knowledge-base.md) states as part of the layout rather than as deployment trivia — an unregistered bundle is invisible rather than broken, and that is a property of this project reading its own documentation through its own plugin.
