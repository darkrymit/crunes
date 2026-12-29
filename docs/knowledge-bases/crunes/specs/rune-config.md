---
type: spec
title: Rune configuration
description: The shape of a rune entry — one block per lifecycle crunes executes in its own context, each naming its handler with command, with nothing resolved by convention — and the migration from the path-and-permissions entry.
tags: [spec, config, rune, lifecycle]
---

# Rune configuration

The outcome of [Shape of a rune entry](/decisions/rune-entry-shape.md), written from [Runes in any language](/vision/multi-runtime-runes.md). It defines the entry described in [Rune](/concepts/rune.md) and the block-scoped grants of [Permission](/concepts/permission.md).

## 1. Principle: nothing is found that was not declared

Every handler a rune has is named in its entry. There is no default file, no probing of extensions, and no lifecycle that exists because a module happens to export it. A rune without a `run` block does not run; a rune without a `repl` block has no REPL.

This replaces two fallbacks that exist today: an entry without `path` resolving to `.crunes/runes/<key>.js` (`runes/<key>.js` in the global layer and in a plugin), and `crunes repl` working for any rune whose module exports the REPL functions.

## 2. Blocks

**A lifecycle crunes executes in its own context has its own block, named after its export. Lifecycles that share state belong to the block of the one that owns the state.**

| Block | Lifecycles it holds | Executes in |
|---|---|---|
| `args` | `args` | its own isolate; the schema is cached |
| `run` | `run`, `dispose` | the run context; `dispose` shares it |
| `argsRepl` | `argsRepl` | its own isolate; the schema is cached |
| `commandsRepl` | `commandsRepl` | its own isolate; the schema is cached |
| `repl` | `repl`, `bannerRepl`, `inputRepl`, `completeInputRepl`, `disposeRepl` | the session isolate; module state is the session |

`completeInputRepl` stays in the session because completion routinely depends on session state.

**"Lifecycle" here means one export**, such as `args` or `argsRepl`. In `crunes` the word currently means the *mode* — `run` for a single call, `repl` for a session — and grants are scoped by mode. This bundle calls those two **modes**: the run mode holds the `args` and `run` blocks, the REPL mode holds `argsRepl`, `commandsRepl` and `repl`. Accepting this proposal renames the term in `crunes`, not only its uses.

### 2.1 Fields

| Block | Fields |
|---|---|
| `run` | `command` (required), `argv`, `permissions`; for a script handler also `cwd`, `env`, `output` (`text` or `sections`) and `pass` (`raw` or `mapped`); `timeout` in seconds for either |
| `args`, `argsRepl`, `commandsRepl` | `command`, `permissions` |
| `repl` | `command`, `permissions`, and `timeout` in seconds for each input |

A key that is not one of these is refused when the file is read, at any level, with the closest known name suggested. A misspelled key that was ignored would look like a setting that has no effect.

A block may be written as a string, which is shorthand for `{ "command": <string> }`.

`run` may also be a list of such blocks, for scripts and programs only. They start one after the other; see the [script rune contract](/specs/script-rune-contract.md). A higher layer replaces a list whole.

A rune needs no `run` when every command of its inline `args` schema has one of its own.

An `args` block in front of a script may instead be the argument schema itself, written inline, or name a `.json` schema file as its `command`. An inline schema is replaced whole by a higher layer rather than merged key by key. See [Script rune contract](/specs/script-rune-contract.md).

### 2.2 The top level

`name`, `description` and `vars` describe the rune as a whole and stay at the top level. `plugin` stays as the alternative to `run`: an entry has exactly one of the two.

## 3. `command`

`command` is always a single token; crunes never splits it on spaces. It is resolved the way a shell resolves a command:

| Value | Resolved as |
|---|---|
| Contains `/` or `\`, begins with `.`, is absolute, or names an isolate module (`*.rune.js`, `*.rune.mjs`) | A file, relative to the directory of the configuration layer that declared it (for a plugin, the plugin root) |
| `crunes` | The crunes that is running |
| Any other bare name | A program, executed directly with no shell: one the project installed in `node_modules/.bin`, `.venv` or `venv`, then one on `PATH`. For the global config and plugins, `PATH` only |

On Windows a program may be a `.com`, `.exe`, `.cmd` or `.bat` file, and a file without an ending, such as `./mvnw`, stands for the one with such an ending beside it.

**An isolate module is always a file**, because it can never be a program. Every other name follows the shell: `deploy.sh` on its own is a program looked up on `PATH`, and a script beside the config is written `./deploy.sh`.

A file's runtime comes from its name:

| File | Runtime |
|---|---|
| `*.rune.js`, `*.rune.mjs` | isolate |
| `*.js`, `*.mjs`, `*.cjs` | Node |
| `*.py` | Python |
| `*.sh` | bash |
| any other name | executed directly — a shebang, or an executable format on Windows |

How the interpreter for a script is found is part of the [script rune contract](/specs/script-rune-contract.md).

**Only a path is resolved against its layer.** Today every `path` is made absolute against the directory of the layer that declared it, before layers merge, so that a partial override in a higher layer keeps the file the lower layer meant. `command` keeps that rule for files and never applies it to a bare name: `git` declared in the global layer is still the `git` on `PATH`, not a file under the store.

## 4. `argv`, `cwd` and `env`

Arguments always placed before the caller's own, on `run` only. `{ "command": "git", "argv": ["log", "--oneline"] }` invoked as `crunes run log -n 5` executes `git log --oneline -n 5`. An argument's default value when the caller omits it belongs to the argument schema, not here. A rune that names a program and adds nothing to it re-exposes the program unchanged, which the vision's reading of [wrapping a command](/vision/multi-runtime-runes.md) does not count as earning an entry.

`cwd` is the folder a script or program starts in, relative to the project root, which it is without `cwd`. The path in `command` never depends on it. `env` is an object of variables added to the environment, with text values.

## 5. Defaults between blocks

A block may omit `command` only where another block names the module it belongs in. None of these defaults searches for anything: each reads an export from a file the entry already declares.

| Block | `command` when omitted | `permissions` when omitted |
|---|---|---|
| `args` | `run.command`, if it is an isolate module; otherwise the rune has no schema | `run`'s |
| `argsRepl` | `repl.command` | `repl`'s |
| `commandsRepl` | `repl.command` | `repl`'s |
| `repl` | — the block must name its `command` | — |

`argsRepl` and `commandsRepl` describe a REPL session, so either one without a `repl` block is a configuration error.

The grant defaults reproduce today's behaviour, in which `args` is built under the run grants and `argsRepl` and `commandsRepl` under the REPL grants.

## 6. Constraints in MVP0

* **`run`** accepts any `command`, and `argv` with any of them. `permissions` is allowed only when `command` is an isolate module, because grants on anything else would read as a sandbox that is not there.
* **`args`, `argsRepl`, `commandsRepl` and `repl`** accept isolate modules only. A separate schema module contributes only its schema export: exporting `run` or `repl` from it is a configuration error.
* **An `args` block stands only in front of a native `run` handler.** An isolate `run` module declares its schema with its own `args` export, so section 5's default is the only way it gets one in MVP0.
* **Plugin runes** accept isolate modules in every block except `run`, which may also name a script or program in the plugin. Such a rune is refused until the user trusts it in its current form — see the [script rune contract](/specs/script-rune-contract.md).
* **An override entry** keyed `marketplace@plugin:rune` carries `vars` and `permissions` inside blocks, never a `command`: it grants, it does not replace.

## 7. Merging across layers

Entries merge per block and key by key, so a local entry that sets only `vars` or `run.permissions` keeps the `run.command` of the layer that defined the rune. `allow`, `deny` and each entry in `vars` are separate keys: a higher layer replaces the ones it names and inherits the rest.

A higher layer may extend a value instead of replacing it: `key+` adds entries and `key-` removes them, as the [Permission concept](/concepts/permission.md) sets out. Both take a list, or for `key+` an object whose fields are merged in.

The same rule governs a plugin rune, with the plugin's manifest as the lowest layer: a project that declares `allow` in a block of a `marketplace@plugin:rune` entry replaces the plugin's grants for that block, and only that block; `allow+` adds to them.

**Placeholders are filled after the merge.** `${env:NAME}`, `${env:NAME:-default}` and `${vars:name}` work in `allow`, `deny`, `run.argv`, `run.cwd` and `run.env`, and the `env` forms in `vars`; names, descriptions and `command` are taken as written. A list var gives one rule, or one argument, per entry, and is refused in `cwd` and `env`. An unknown placeholder is refused when the file is read; a missing variable is an error only when the rune runs, so it does not affect the project's other runes. The [Permission concept](/concepts/permission.md) sets out what a missing or unusual value does to a rule.

**Validation runs twice for the same reason.** Each layer is checked as it is read, for what a single layer can get wrong on its own: a block's shape, an unknown field, `path` beside `run` in the same entry. The merged entry is then checked whole, for what only the combination can show — a `run` block whose command no layer declares, or grants one layer adds to a native command another declares.

## 8. Examples

```jsonc
"runes": {
  "check": { "run": "scripts/check.sh" },

  "log": {
    "description": "Recent commits",
    "run": { "command": "git", "argv": ["log", "--oneline", "-n", "20"] }
  },

  "deploy": {
    "description": "Deploy to an environment",
    "args": {
      "command": ".crunes/runes/deploy.args.rune.js",
      "permissions": { "allow": ["fs.glob:deploy/envs/*"] }
    },
    "run": { "command": "scripts/deploy.sh", "argv": ["--region", "eu"] }
  },

  "db": {
    "description": "Query the local database",
    "run":  { "command": ".crunes/runes/db.rune.js", "permissions": { "allow": ["sqlite.read:@local-sqlite::app"] } },
    "repl": { "command": ".crunes/runes/db.rune.js", "permissions": { "allow": ["sqlite.read:@local-sqlite::app"] } }
  }
}
```

## 9. Registering an existing script

`crunes add <key> <command>` writes a `run` block naming an existing file or program, with an optional `--description`. It creates no file and declares no grants — it is the one-line way to put a script a project already has into the list, where `crunes create` scaffolds a new isolate module.

### Changing an entry

`crunes config get`, `set`, `unset` and `list` read and change any field by its dotted path, in the layer `--layer` names. `crunes permissions allow` and `deny` add (or with `--remove`, remove) permissions without replacing the list beneath them. All of them validate the file before writing it.

## 10. Migrating from the current entry

The old shape is refused, not reinterpreted. Each refusal prints the entry rewritten.

| Current | Becomes |
|---|---|
| `path` | `run.command` |
| no `path` | `run.command` naming the file the fallback used to find |
| `permissions.run` | `run.permissions` |
| `permissions.repl` | `repl.permissions` |
| a module exporting the REPL functions | a `repl` block naming that module |
| an isolate module named `*.js` | renamed to `*.rune.js` |

`crunes migrate` makes these rewrites in the project and local layers (`-g` for the global layer) and renames the modules. The refusal at load is narrower than the table: `path` and `permissions` are refused in the layer that holds them, with the entry printed rewritten, but an entry with no handler at all cannot be told from a partial override by one layer alone, so it is the merged check — no `run` command in any layer — that refuses it and names the migration.

**There is no compatibility period.** Crunes's users are few and known, so migrating is a single sitting: the old shape is not read alongside the new one, and nothing warns before it refuses.

**Installed plugins need no new consent.** The permissions a user consented to are stored as a flat list per rune, not by lifecycle, so moving grants into blocks changes where they are collected from and not what was agreed to.

## Open questions

Each needs a decision before implementation; none is settled above.

* **Whether a default grant follows the declared or the effective grants.** `args` without its own `permissions` takes `run`'s. When a project override replaces `run.permissions` for a plugin rune, it is not stated whether the `args` default follows the plugin's declaration or the project's replacement.
* **Templates.** `config.templates` entries share the rune entry's shape today, `path` included, and `crunes template apply` writes a rune entry from one. Neither is described here.
* **The `name` field.** It survives at the top level unchanged, but whether it still earns a place beside `description` was never discussed.
