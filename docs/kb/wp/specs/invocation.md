---
type: spec
title: Invocation (proposed)
description: One rune per run invocation, a run-level section filter, content-only text output with opt-in titles, typed section kinds, and one error and exit-code contract for text, JSON and JSONL.
tags: [spec, proposal, output, run, section]
status: draft
generated: { by: claude-code/claude-opus-5-5 }
---

# Invocation (proposed)

Proposed replacement for the batch-shaped parts of [Invocation output](kb:crunes/specs/invocation-output.md). Decided in [The next CLI surface](/decisions/cli-v-next.md).

## Would change

* `kb:crunes/specs/invocation-output.md` — framed batch mode, `--fail-fast`, the open question on single-section headings.
* `kb:crunes/concepts/section.md` — section kinds, what text output prints.
* `kb:crunes/specs/rune-config.md` — the `batch` field of a rune entry is removed.
* `kb:crunes-cli/flows/run.md` — segment parsing and the batch gate.

## 1. One rune per invocation

`crunes run` runs exactly one rune. Composition is the shell's job (`crunes run a && crunes run b`). Removed: `-b/--batch`, the `+` separator, the per-rune `batch` config gate, `--fail-fast`, and the framed text mode that existed to keep several runes' output apart.

## 2. Section filter

```text
crunes run [run-flags] <rune> [rune-args…]
crunes run -s summary,deps m rune        # run flags precede the rune key
```

`-s/--section a,b` is a run flag, parsed before the rune key like `--format`. Everything after the key belongs to the rune, so the filter never takes a rune's own `-s`. The bracket form `key[-s a]` is removed. A filter that matches no section prints a warning on standard error listing the section names the rune returned.

## 3. Formats

| `--format` | Standard output | Used by |
|---|---|---|
| `text` (default) | Section content as below; styled on a terminal, plain when piped or with `--plain` | people |
| `json` | One JSON document `{ rune, sections: [...] }` after the rune finishes | scripts, agents |
| `jsonl` | One event per line as the rune runs (`section`, `log`, `error`, `end`) | `rune.exec`, jobs, the REPL daemon front end |

Any other value is a usage error. `CRUNES_FORMAT` sets the default.

## 4. What text output prints

**Content only.** A section prints its rendered data and nothing else: no `## name` heading, no attribute line, no code fences around tables. A heading is printed only when the rune sets `title`; the section `name` is never printed in text — it is the identifier `-s`, JSON and completion use. Attributes appear only in `json` and `jsonl`. A rune that wraps a dev server prints exactly what the server prints.

This settles the invocation-output open question without making output depend on the number of sections, which crunes cannot know while sections stream.

## 5. Section kinds

| Kind | Data | Text rendering |
|---|---|---|
| `markdown` | `content: string` | Rendered markdown on a terminal, source when piped |
| `text` | `content: string` | Verbatim |
| `tree` | `root` | Box tree; ASCII under `--plain` |
| `table` | `columns`, `rows` | Aligned to terminal width, cells truncated with `…`; tab-separated when piped |
| `kv` | `pairs: [key, value][]` | Aligned key column |
| `list` | `items: string[]` | Bulleted |
| `code` | `content`, `lang?` | Highlighted on a terminal, verbatim when piped |
| `json` | `value` | Pretty JSON; the raw value in `json`/`jsonl` formats |

An unknown kind is an error, not an empty body. Colour follows `NO_COLOR` > `CLICOLOR_FORCE` > terminal detection.

## 6. Errors and exit codes

Errors go to standard error as `✗ <message>` and, when crunes knows the fix, `hint: <one command>`. In `json`/`jsonl` the error is also emitted on standard output as `{ "type": "error", "code", "message", "hint" }`.

| Exit | Meaning |
|---|---|
| 0 | Success |
| 1 | The rune failed or was denied |
| 2 | Usage error: unknown flag, bad `--format`, missing rune key |

A script rune's own exit code still passes through unchanged.
