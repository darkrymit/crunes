---
type: spec
title: CLI surface (proposed)
description: The command surface after the value-filtered cleanup: global flags accepted anywhere before the rune key, the plugin flag clash fixed, a config command for every hand-edited field, and non-interactive consent that refuses rather than grants.
tags: [spec, proposal, cli, config, permission]
status: draft
generated: { by: claude-code/claude-opus-5-5 }
---

# CLI surface (proposed)

Decided in [The next CLI surface](/decisions/cli-v-next.md). Output and the run command are in [Invocation (proposed)](/specs/invocation.md); the REPL in [REPL (proposed)](/specs/repl.md).

## Would change

* `kb:crunes-cli/modules/cli.md` — global flag placement, the `config` command group.
* `kb:crunes-cli/modules/core.md` — config writes through the CLI, unknown-key validation.
* `kb:crunes-cli/modules/plugin.md` and `kb:crunes-cli/flows/plugin-install.md` — consent order and non-interactive consent.
* `kb:crunes/concepts/permission.md` — granting through `config allow`.
* `kb:crunes/specs/rune-config.md` — unknown keys are rejected.

## 1. The rule for changing the surface

A command or flag changes only when the change removes code or complexity, or fixes misuse people actually hit. A rename that behaves the same is not made: nobody gains from it and it can break something whose reason was never written down. Every command not named below keeps its current name and behaviour.

## 2. Flags

* Global flags (`--cwd`, `--ccd`, `-p/--plain`, `--verbose`, `-y/--yes`) are accepted anywhere before the rune key, not only before the subcommand.
* `-p` means `--plain` everywhere. The plugin filter on `cache` and `sqlite` subcommands becomes `--plugin <id>`, with no short form.
* Other existing short flags keep their meaning.
* An unknown flag or subcommand exits 2 with a did-you-mean suggestion.

## 3. Config command

```text
crunes config get <path>            [--layer global|project|local] [--show-origin]
crunes config set <path> <json>     [--layer …]        default layer: project
crunes config unset <path>          [--layer …]
crunes config list                  [--layer …] [--show-origin] [--format json]
crunes config allow <rune> <grant>  [--repl] [--layer …]    appends; never replaces the list
crunes config deny  <rune> <grant>  [--repl] [--layer …]
```

* `<path>` is a dotted path into the config (`runes.m.run.vars.depth`).
* `--show-origin` names the layer and file each value came from.
* Writes keep the current atomic write and validate before writing.
* A permission denial prints the exact `crunes config allow …` command instead of a JSON snippet.
* Unknown keys at any level are reported with a did-you-mean, on load and on write.

## 4. Non-interactive consent

When standard output is not a terminal (agents, CI, pipes) and `--yes` was not given, `plugin install` and `plugin update` refuse to grant new permissions. They exit 1 with the permissions listed and the command that grants them. Plugin dependencies install after consent, never before. This matches `plugin trust`, which already refuses without a terminal.

## 5. Listing commands

Every command that lists things accepts `--format json`: `list`, `plugin list`, `marketplace list|search`, `job list`, `cache list`, `sqlite list`, `doctor`, `shell explain`.
