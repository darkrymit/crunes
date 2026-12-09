---
type: spec
title: REPL (proposed)
description: One REPL session engine behind two front ends — a pi-tui terminal interface for people and a headless JSONL protocol for daemons and agents — with the keys, history, search and cancellation each owes.
tags: [spec, proposal, repl, tui]
status: draft
generated: { by: claude-code/claude-opus-5-5 }
---

# REPL (proposed)

Decided in [The next CLI surface](/decisions/cli-v-next.md). Section output follows [Invocation (proposed)](/specs/invocation.md).

## Would change

* `kb:crunes-cli/flows/repl.md` — front ends, keys, cancellation, the JSONL protocol.
* The lifecycle declarations for `inputRepl` and `completeInputRepl` — an abort signal per input, completion items with descriptions.

## 1. One engine, two front ends

The session engine is unchanged in shape: `repl()` once, `inputRepl()` per input, `disposeRepl()` at the end, all in one isolate. In front of it sit two front ends chosen by the invocation, in separate code paths so the terminal interface can change without touching daemons:

| Invocation | Front end |
|---|---|
| `crunes repl <rune>` on a terminal | Terminal interface (section 2) |
| `crunes repl <rune>` piped | Plain line loop: one input per line, no interface loaded |
| `crunes repl --format jsonl <rune>` | Headless protocol (section 3); the terminal interface is never loaded |

`rune.exec` and `rune.job` already start `crunes repl --format jsonl`, so daemons keep working unchanged.

## 2. Terminal interface

Built on `@earendil-works/pi-tui`, pinned to an exact version and shipped as a runtime dependency outside the esbuild bundle, like `isolated-vm`. Inlined into the bundle, its Windows native helper (terminal input mode, Shift+Enter detection, clipboard) silently fails to load.

* Input line pinned at the bottom; section output scrolls above it in the terminal's own scrollback.
* Enter sends. Shift+Enter, Alt+Enter, Ctrl+J or a trailing `\` insert a newline. There is no "input incomplete" continuation.
* Up on the first line browses history. History persists per rune in the store across sessions.
* Ctrl+R searches history.
* Tab completes built-in commands (`/help`, `/clear`, `/exit`), the rune's commands and the rune's own completions, each with its description.
* Ctrl+C cancels the running input (its abort signal fires); with nothing running it clears the line, and on an empty line it exits. Ctrl+D on an empty line exits.
* A spinner shows while an input runs; an unknown `/command` reports itself instead of reaching the rune.
* `/help <command>` shows that command's options and examples.

## 3. Headless protocol

One JSON object per line in each direction.

* **Input:** `{ "id", "type": "line" | "command" | "interrupt" | "eof", … }`.
* **Output:** events carry the input's `id`.
* **End of turn:** every input ends with exactly one `{ "type": "done", "id" }` or `{ "type": "error", "id", "code", "message" }`, so a caller never infers a turn boundary from silence.
* **Interrupt:** `interrupt` aborts the running input rather than queueing behind it.
* **Step limit:** each input has a timeout, configurable per rune.
* **Dead session:** after a fatal isolate error the session ends with `session-end` instead of accepting further input.
