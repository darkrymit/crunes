# Specifications

Proposed contracts for the next crunes CLI surface, each naming the shipped documents it would change.

## Documents

* [Invocation (proposed)](/specs/invocation.md) - One rune per run invocation, a run-level section filter, content-only text output with opt-in titles, typed section kinds, and one error and exit-code contract for text, JSON and JSONL.
* [CLI surface (proposed)](/specs/cli-surface.md) - The command surface after the value-filtered cleanup: global flags accepted anywhere before the rune key, the plugin flag clash fixed, a config command for every hand-edited field, and non-interactive consent that refuses rather than grants.
* [REPL (proposed)](/specs/repl.md) - One REPL session engine behind two front ends — a pi-tui terminal interface for people and a headless JSONL protocol for daemons and agents — with the keys, history, search and cancellation each owes.
