---
type: concept
title: Library
description: A package that runes import functions from as @lib/<name> — a module in the rune's sandbox, with an optional native half for what needs Node, which the user trusts once and crunes checks on every call.
tags: [concept, library, sandbox, trust]
resource: crunes-cli/src/rune/isolation/libraries.js
generated: { by: claude-code/claude-opus-5-6 }
---

# Library

A [plugin](/concepts/plugin.md) gives you runes to run. A library gives runes functions to import:

```js
import { db } from '@lib/db'

export async function run() {
  const shop = await db.connect('postgres://localhost/shop', { readOnly: true })
  return `${(await shop.query('SELECT id FROM orders')).length} orders`
}
```

It comes from a [marketplace](/concepts/marketplace.md) and is managed as plugins are: `crunes library install crunes@db`, `list`, `update`, `enable`, `disable`, `uninstall`. `crunes docs library db` shows what it offers.

## Who may import it

* **A rune of a project**: the libraries its config turns on, under `libraries`.
* **A rune of a plugin**: those the plugin's `.crunes-package/manifest.json` lists under `libraries`, whatever the project's config says. They are installed along with the plugin. A name alone means the plugin's own marketplace; `other@name` names another.
* **A library**: the same, from its own `.crunes-package/manifest.json`.

## What it is made of

```json
{
  "format": "1",
  "kind": "library",
  "main": "src/index.js",
  "native": "native/index.js",
  "types": "index.d.ts",
  "dependencies": { "some-driver": "1.2.3" }
}
```

* **`main`** is a module in the rune's own [sandbox](/concepts/sandbox.md). What it exports is what runes import. It may use its own files, `@utils`, and the npm packages under `dependencies`.
* **`native`**, optional, runs outside the sandbox, with Node.
* **`types`** is a type file, and the documentation: `crunes docs library` makes a page from it, with a section for each member. A `docs/` folder adds pages of its own.

Most code needs no native half. Without one, a library can do no more than the rune that imports it, and there is nothing to trust.

## The native half

It is for what the sandbox cannot do, such as keeping a connection open. `main` reaches it as `@native`; a rune cannot.

```js
// native/index.js
export default $ => ({
  open: {
    permission: title => `notes.open:${title}`,
    run: async title => {
      const { default: driver } = await $.import('some-driver')
      const book = await driver.open(title, { signal: $.signal })
      return $.handle({ add: line => book.add(line), close: () => book.end() })
    },
  },
})
```

```js
// src/index.js
import native from '@native'
export const notes = { open: title => native.open(title) }
```

`$.handle` returns something that stays open, `$.signal` is aborted when the rune ends, and `$.import` finds the packages under `dependencies`; a plain `import` may not, because crunes installs them in its own folder.

Anything that takes a function of the rune, such as a transaction, belongs in `main`: a function cannot leave the sandbox.

### What crunes sees to

* **Permission first.** `permission` is asked before `run`, and starts with the library's name, so a user can tell where it comes from. The rune needs that [permission](/concepts/permission.md) like any other.
* **Only plain things cross**: text, numbers, dates, bytes, lists, plain objects, streams, and handles on the way to the rune. Anything else is refused by name. An error keeps its name, message and code.
* **Nothing stays open.** What the rune did not close is closed when it ends, the newest first, also after an error or a time limit.
* **Loaded on first use.** The native half is read when a rune first calls it.

## Trust

A native half can do whatever the user can. [Native trust](/concepts/plugin.md) says how that is agreed to.
