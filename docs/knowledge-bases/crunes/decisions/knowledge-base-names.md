---
type: decision
title: One full name and one layout for knowledge bases
description: "Everything that said kb says knowledge base in full since crunes 0.15.1, a knowledge base is recognised by its name alone, and its layout is defined in the plugin and copied into each project."
tags: [knowledge-base, okf, naming]
---

# One full name and one layout for knowledge bases

| Before | Since 0.15.1 |
|---|---|
| `crunes@kb`, `crunes run kb` | `crunes@knowledge-base`, `crunes run knowledge-base` |
| `docs/kb/<name>/` | `docs/knowledge-bases/<name>/` |
| `kb: <name>` | `knowledge_base: <name>` |
| `kb_version`, `kb_template` | `knowledge_base_version`, `knowledge_base_template` |
| links with `kb:` | links with `knowledge-base:` |

This changes names in [bundles, one per repository](/decisions/knowledge-base-format.md) and [knowledge ships with the tool](/decisions/knowledge-ships-with-the-tool.md). What those two decided stays, except that a project no longer writes down only where it differs.

## Why

**An abbreviation has to be known before it can be read.** Whoever meets `docs/kb/` for the first time, person or AI, has to look inside to learn what it is. The plugins `notepad` and `tracker` came with full names, and a folder beside them should not need a key.

**Fields have an underscore, names a hyphen.** OKF writes its fields as `stale_after` and `okf_version`, so ours look the same. Folders, plugins and commands have hyphens everywhere in crunes. In a link the hyphen is forced: the part of an address before the colon cannot hold an underscore.

**The name alone makes a knowledge base.** Before, `kb_version` did, and one without a name was listed as unnamed. A notepad and a tracker are recognised by their name too.

**There was more than one complete standard.** The page in the plugin and the one in this repository said nearly the same at different lengths, and drifted. Now the plugin defines the layout, and each project has a copy of it with its own additions at the end, as [this one](/specs/knowledge-base.md). A copy travels with the project and can be read without crunes, and because nothing is changed inside the copied text, it can be taken again.

## Turned down

- Reading both names for a while. A second name that still works is never cleaned up, and 0.15.0 had only just come out.
- A short form of the command. Two names for one thing are what this removes.

## What it costs

Knowledge bases written before 0.15.1 are not found until their folder, first index and links are changed. The version of the layout starts again at `0.1`, because nothing with the new fields existed before.
