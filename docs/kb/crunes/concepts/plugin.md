---
type: concept
title: Plugin
description: A distributable bundle of runes, templates and at most one extension of @utils, installed once per machine from a marketplace and enabled per project with permissions the user consented to.
tags: [concept, plugin, marketplace]
---

# Plugin

A plugin is a directory with a `.crunes-plugin/plugin.json` manifest declaring runes, their variables, and the permissions those runes need. It is how a rune written by someone else reaches a project.

## Installed globally, enabled per project

The split is the whole design:

* **The global registry** (`<store>/plugins.json`) records what is installed on the machine — where its files are, what version, and which permission patterns the user consented to.
* **The project config** records which of those are enabled *here*, as a boolean map.

So a plugin is downloaded and consented to once, and then switched on per project. A project may also restrict it — narrow its grants, or disable it outright even when a global config layer enabled it.

The map is a map rather than a list for exactly that reason: a list structurally cannot express *off*, so with a global layer beneath it a project could never turn off something the layer above had turned on. Legacy list form is still read and converted on the next write.

## Identity is `marketplace@name`

A plugin's registry key is composite: the [marketplace](/concepts/marketplace.md) it came from, then its name. Two plugins with the same name from different marketplaces coexist without either shadowing the other, and a bare name that matches more than one is an error naming the qualified forms rather than a guess.

A rune inside a plugin is reached as `marketplace@plugin:rune`, and that fully-qualified form is also the key a project uses to override the rune's permissions or variables.

## Consent is a snapshot, and the diff is what you are asked about

Every permission pattern approved at install is stored. On update, the new manifest is diffed against that snapshot, and **only new or escalated patterns are shown.** Patterns already approved are never re-prompted.

The snapshot is keyed per rune rather than per plugin. Adding a rune to a plugin is a new capability boundary, so it triggers consent even when every existing rune is untouched.

This is a deliberate trade against consent fatigue: a user who is asked to re-approve an unchanged list on every patch release stops reading the list, at which point the prompt protects nothing.

## Extensions: new functions for runes

Runes and templates are content for a project. An **extension** adds to crunes itself: a rune imports its functions from `@utils`, as if crunes had them.

```js
import { notes } from '@utils'

export async function run() {
  const book = await notes.open('todo')
  await book.add('buy milk')
}
```

It is for what the [sandbox](/concepts/sandbox.md) cannot do, such as keeping a connection to a database open: the plugin `db` of the official marketplace is one. Anything an npm package or a script rune can do needs no extension.

A plugin has at most one, declared in the manifest:

```json
"extension": {
  "name": "notes",
  "description": "Notebooks on a server",
  "host": "extension/host.js",
  "sandbox": "extension/sandbox.js",
  "functions": { "open": "open(title): a notebook with add(line)" }
}
```

`functions` is what `crunes docs utils` shows, so the list can be read without running any code of the plugin. A name crunes uses itself, such as `fs`, is refused.

### Two halves

| Half | Runs | Job |
|---|---|---|
| `host` | outside the sandbox, with Node and the user's full access | does the work, and names the permission each function needs |
| `sandbox` (optional) | in the sandbox, with web standards only and in one file | nicer functions, and all that calls the rune's own code, such as a transaction |

```js
// host.js
export default $ => ({
  open: {
    permission: title => `notes.open:${title}`,
    run: async title => {
      const book = await connect(title, { signal: $.signal })
      return $.handle({ add: line => book.add(line), close: () => book.end() })
    },
  },
})
```

`$.handle` returns an open connection, and `$.signal` is aborted when the rune ends. `$.import('pg')` loads an npm package the manifest lists under `dependencies`; a plain `import` may not find it, because crunes installs packages in its own folder. The sandbox half exports a function that takes the host's functions and returns those the rune gets.

### What crunes sees to

* **Permission first.** `permission` is asked before `run`, and starts with the name of the extension, so a user can tell where it comes from. The rune needs that [permission](/concepts/permission.md) like any other.
* **Only plain things cross**: text, numbers, dates, bytes, lists, plain objects, streams, and handles on the way to the rune. A Node object or a function is refused by name. An error keeps its name, message and code.
* **Nothing stays open.** What the rune did not close is closed when it ends, the newest first, also after an error or a time limit.
* **Loaded on first use.** The host half is read when a rune first calls one of its functions.

### Trust

The host half can do whatever the user can, so installing the plugin is not enough: a rune that imports the extension is refused until the user has seen the file with `crunes plugin trust <plugin>`. A change to that file needs trusting again. What the file imports is not covered, as with script runes.

The extension is there where its plugin is turned on, for all runes, also those of other plugins. A rune that imports it elsewhere is told which plugin to turn on.

## What a plugin may assume

Very little, on purpose. A plugin rune gets read access to its own installation directory automatically and **nothing else** — reaching project files requires declaring it, and a plugin rune that reads a project path without the grant fails rather than silently returning nothing.

There is no mechanism for a plugin to declare which CLI version it needs; the manifest has no `engines` field and the CLI checks none. A plugin calling an API the installed CLI lacks fails at the call site. See [the repository topology](/decisions/repo-topology.md) for why that edge is currently left open.
