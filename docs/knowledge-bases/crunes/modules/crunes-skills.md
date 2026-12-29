---
type: module
title: crunes-skills
description: AI coding-agent integration (`crunes-ai-plugins`): 7 pointer-only skills, 4 subagents, a zero-dependency SessionStart hook, and Claude/Gemini plugin manifests, carrying no API surface or knowledge bundle of its own.
tags: [repository, skills, agent]
---

# crunes-skills (`crunes-ai-plugins`)

Seven DOT-guided agent skills (`crunes`, `crunes-author`, `crunes-repl`, `crunes-debug`, `crunes-permissions`, `crunes-packages`, `crunes-docs-author`), four focused subagents (`agents/`), a zero-dependency `SessionStart` orientation hook (`hooks/session-orient.mjs`), and multi-host plugin manifests (`.claude-plugin/` and `gemini-extension.json`). Installable via `npx skills add darkrymit/crunes-ai-plugins`, the Claude plugin marketplace, or Gemini CLI extensions. Each skill is standalone; installing `skills/` alone works in any agent.

They teach judgement: when a rune is the right move instead of re-scanning a tree, how to read a permission denial back to the grant it wants, what shape a rune or package should take. They state no signatures, namespace lists, flag tables or command inventories, because the installed CLI generates all of that — see [skills state no API surface](/decisions/skills-state-no-api.md), which is this repository's entire architecture. Recipes are not in them either: a skill names the page of `crunes docs` to read.

**It has no knowledge bundle.** Everything true of it is the decision above plus the skill/agent/hook files themselves, and a bundle here would hold a heading and a link. The rule that produced that is in [the knowledge base format decision](/decisions/knowledge-base-format.md).

## What replaced what

It supersedes `crunes-aci`, which integrated through a Claude Code `UserPromptSubmit` hook and injected rune output into prompts automatically. That repository is deprecated and its notice points here.

The `UserPromptSubmit` hook and its `$$key(args)` token injection were **not** carried forward and have no replacement. They worked in exactly one tool, which contradicts the reason the project has a CLI at all — see [the vision](/vision/context-runes.md). The opt-in `SessionStart` hook only announces which runes exist via `crunes -p list`; an agent still calls runes through the CLI the way a person does.
