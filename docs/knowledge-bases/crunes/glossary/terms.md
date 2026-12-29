---
type: glossary
title: Terms
description: Quick definitions of the vocabulary every repository in the project uses, each linking to the document that owns the term.
tags: [glossary, vocabulary]
---

# Terms

**Rune** — a declared, discoverable command declared with a `run` block — either an isolate module (`*.rune.js`) or a native script (`.sh`, `.py`, `.js`, program). See [Rune](/concepts/rune.md).

**Section** — the named, typed container a rune returns instead of printing. See [Section](/concepts/section.md).

**Output format** — `text`, `json` or `jsonl`, chosen by the caller. Text prints section content, and gives a script the caller's own streams and exit code; the JSON formats capture everything as data. See [Invocation output](/specs/invocation-output.md).

**Script rune** — a rune whose `run.command` names a script or a program on PATH rather than an isolate module. Runs natively with caller access, validated against its argument schema. See [Script rune contract](/specs/script-rune-contract.md).

**Native code** — code that runs outside the sandbox, with the user's full access: a script rune, or the native half of a library.

**Native trust** — the user's agreement to run the native code of an installed package, given after seeing it and ended by any change to it. See [Plugin](/concepts/plugin.md).

**Permission** — a capability token plus a scope, granted in configuration per lifecycle. See [Permission](/concepts/permission.md).

**Plugin** — a package that gives you runes to run. Installed per machine, turned on per project. See [Plugin](/concepts/plugin.md).

**Library** — a package that gives runes functions to import, as `@lib/<name>`. See [Library](/concepts/library.md).

**Extension** — a package that changes crunes itself, such as what happens before or after a run. The word is reserved; there are none yet.

**Marketplace** — a named source publishing an index of plugins and libraries to install. See [Marketplace](/concepts/marketplace.md).

**Rune key** — how a rune is named on the command line. Bare (`api`) for a project or global rune, qualified (`marketplace@plugin:rune`) for one inside a plugin.

**Lifecycle** — which entry point is being invoked, `run` for a single call or `repl` for a session. Permissions are granted per lifecycle and neither inherits from the other.

**Store** — the machine-wide directory, `~/.crunes/` or `$CRUNES_STORE`, holding the global config, installed plugins, marketplace caches, jobs, and cache and sqlite data.

**Rootless** — running in a directory that is not a project. Local state redirects into the store and nothing is written beside the working directory.

**Isolate** — the V8 sandbox a rune runs in. Fresh per invocation, no Node built-ins, every capability injected as a host reference.

**Utils bridge** — the `@utils` object inside the isolate. Each namespace is a set of host functions injected as references, because a callback cannot be serialised across the isolate boundary.

**Job** — a process a rune spawned that outlives the invocation, tracked by the CLI as one file per job.

**Bundle** — a knowledge base directory under `docs/knowledge-bases/<dir>/` obeying [the layout spec](/specs/knowledge-base.md), identified by a qualified `knowledge-base:` name rather than its directory.
