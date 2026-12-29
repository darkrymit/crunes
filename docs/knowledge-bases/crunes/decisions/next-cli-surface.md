---
type: decision
title: The next CLI surface
description: Change only what removes complexity or fixes real misuse, so batch goes, pure renames stay, text output drops its wrappers and the REPL moves to pi-tui with a separate daemon front end — chosen over a full rename pass and over patching the existing surface.
tags: [decision, cli, output, repl]
---

# The next CLI surface

**Status: decided 2026-12-09, built for crunes 0.15.** The resulting contracts are [Invocation output](/specs/invocation-output.md) and [Rune configuration](/specs/rune-config.md); the REPL is described in the [crunes repl flow](knowledge-base:crunes-cli/flows/repl.md).

## Context

An audit of the CLI against tools known for their developer experience (gh, Vercel, Supabase, Deno, Turborepo, Charm) found the core permission model sound but the surface rough:

* the same short flag meaning different things (`-p` plain or plugin);
* global flags rejected after a subcommand;
* `--format` values silently ignored;
* every grant a hand edit of JSON;
* text output wrapped in `## name` headings;
* a REPL with no saved history, no search and no way to cancel a running input.

Crunes is pre-1.0 with a handful of users, so breaking changes were allowed.

## Decisions

| Fork | Taken | Traded away |
|---|---|---|
| How much to change | Only what removes complexity or fixes real misuse. In the owner's words: "avoid stuff that changes nothing … no one appreciates a change, but killing batch really allows us to clean up and simplify." | A first draft that renamed `docs rune`, `template apply`, `schema` and more. It broke a hidden reason (`docs <rune>` collides with a rune named `api`) and gained nothing. |
| Batch | Removed: `-b`, `+`, the per-rune `batch` gate, `--fail-fast`, framed text mode. Agents chain runes in their own shell. Batch was built when runs were slow; now it "only puts sticks in the wheels." | One-call multi-rune context loading. |
| Section filter | A run flag before the rune key (`run -s a,b <rune>`). | The bracket form `key[-s a]`, which existed for per-segment filters. |
| Flags | Fix only real clashes: `-p` is plain everywhere, the plugin filter becomes `--plugin`. Global flags are accepted anywhere before the rune key. Unknown flags exit 2. | "One meaning per short flag everywhere": `shell explain -s` and `create --format` stay as they are. |
| Config | `config get/set/unset/list` plus `allow/deny` verbs, `--layer`, `--show-origin`. Denials print the command to run. | `config edit`, which agents cannot drive. |
| Section kinds | `markdown`, `text`, `tree`, `table`, `kv`, `list`, `code`, `json`. | A smaller set covering only the kinds in current use. |
| Text wrappers | Content only. A heading only when the rune sets `title`. Attributes in JSON only. | The section name as a free heading. |
| REPL base | pi-tui, chosen after trying a demo against `node:repl`. It is a runtime dependency because its Windows native helper fails when bundled. | `node:repl`'s built-in Ctrl+R and history file, which are now ours to build. |
| REPL modes | One `crunes repl`: terminal interface on a terminal, headless protocol with `--format jsonl`, in separate code paths. | A separate `crunes serve` command. |
| Multiline keys | Enter sends; Shift+Enter or Alt+Enter inserts a newline. | A rune-side "input incomplete" hook. The owner found `;` continuation confusing. |
| Plugin consent | Unchanged. Agents install plugins on the owner's behalf, and a harness can deny commands. In the owner's words: "don't overbuild layers nobody asks for, creating more bugs rather than actual security." | Refusing to grant without a terminal; installing dependencies after consent; a plugin lockfile. |
| Activity record | Not built. | A ledger of every run, grant and denial. The owner rejected it. |

## Left out on purpose

* Parallel batch, rune-to-rune dependencies and result caching. They would make crunes a general task runner, which [Context runes](/vision/context-runes.md) refuses.
* Every command and flag not named above. A command or flag changes only when the change removes code or complexity, or fixes misuse people actually hit.

## Decided while building

* **An option a rune does not declare stops it**, with status 2, before `run` is called. `builder.allowUnknownOptions()` is the way out. It was opt-in through `rune.guard`, so a typo such as `--limt 3` was silently ignored by every rune that had not opted in.
* **A called rune has the same limit on computing as one run directly.** A caller that only waits never reaches its own limit, so it cannot stand in for the rune it called.
* **A denied permission is an error of its own in JSON**, with the granting command as its hint, because an agent should not have to find it inside a paragraph.

## Not built

`crunes run` prints markdown and code as written, also on a terminal; styling them there was part of the design. The proposed `end` event in JSONL does not exist either: the stream ends when the process does.

## Amendments (later in 0.15)

* **`config allow/deny` → `crunes permissions show|allow|deny`** (with `--remove` and `settings.lockPermissions`).
* **Run history (`crunes history list|show|clear`)** was added later in 0.15 for local run timing and diagnostics, separate from a grant/denial audit ledger.
