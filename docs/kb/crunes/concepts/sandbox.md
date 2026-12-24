---
type: concept
title: Sandbox
description: What a sandboxed rune finds around it — the web standards and crunes's own tools, never Node — with the names that are missing, the known gaps, and how npm packages and bytes work there.
tags: [concept, sandbox, web-standards, npm]
generated: { by: claude-code/claude-opus-5-6 }
---

# Sandbox

A sandboxed rune sees two things: the web standards, and what crunes adds. Node stays outside.

Code written against web standards runs in browsers, servers and edge platforms alike, so a rune's code is not tied to crunes, and many npm packages work in it unchanged. A Node module would be the opposite: a way around the permissions, since `node:fs` asks nobody.

A [script rune](/specs/script-rune-contract.md) is the way to use Node, or any other program, directly.

## Which standard

The sandbox follows the Minimum Common Web API of WinterTC (ECMA-429), the list of web features every JavaScript runtime on servers should share. `crunes docs globals` shows what there is, with types.

**This is crunes's own description, not a certificate.** crunes says *follows*, not *conforms*, for as long as anything below is missing. A test compares the sandbox with the list on every change, so it cannot fall behind unnoticed.

Node is the measure where the standard leaves room: the tests run the same code in both and expect the same result.

### Names that are missing

Node 24 lacks these seven as well:

| Missing | What a rune does instead |
|---|---|
| `self` | `globalThis` |
| `reportError`, `onerror`, `ErrorEvent` | Throw: an error nobody catches ends the rune and is shown |
| `onunhandledrejection`, `onrejectionhandled`, `PromiseRejectionEvent` | The same: a rejection nobody handles ends the rune |

### Known gaps

These exist but do less than the standard asks:

* A `fetch` that fails throws an `Error`, not a `TypeError`; the reason is in `code`.
* `structuredClone` and `MessagePort` copy plain data, not a `Blob`, `File`, `CryptoKey` or another port.
* `crypto.subtle` cannot derive keys with ECDH, and its errors have no name of their own.
* `console` has `log`, `warn` and `error`, and shows objects as `[object Object]`.

`WebSocket` and `Buffer` are not in the standard. For the first there is `ws` in `@utils`; the second is below.

## What crunes adds

* **`@utils`**, the only way to files, programs, SQLite and everything else outside. Each call is checked against the rune's [permissions](/concepts/permission.md).
* **`@lib/<name>`**, the functions of a [library](/concepts/library.md), such as `db` for PostgreSQL and MySQL.
* **`logger`**, for messages with a level.
* **`CRUNES_PLUGIN_ROOT`**, the folder of the plugin, in a plugin's runes.

`fetch` is the standard one with two additions. It needs an `http.fetch` permission for each address, also for those a redirect leads to: otherwise a server the rune may ask could send it anywhere. And a server that has not started to answer after 30 seconds is given up on, unless the request has a `signal`.

## npm packages

A rune may import a package its permissions allow with `module:<name>`. For a rune of a project, the package is installed in `.crunes/node_modules`; for a plugin, crunes installs what the manifest lists under `dependencies`.

**The version for browsers is used when a package has one**, because that one relies on web standards and not on Node. A rule for a package covers its parts: `module:date-fns` also allows `date-fns/format`.

A package that needs Node itself cannot run in the sandbox, and crunes says which part of Node it asked for. It works in a script rune.

## Bytes without Buffer

`Buffer` is Node's own. The standard has `Uint8Array`, and what is left is short:

```js
// Text to bytes and back; other encodings are read with new TextDecoder('latin1')
const bytes = new TextEncoder().encode('Привіт')
const text = new TextDecoder().decode(bytes)

// Join
const joined = await new Blob([first, second]).bytes()

// Compare
const same = a.length === b.length && a.every((byte, i) => byte === b[i])

// Hex and base64
import { codec } from '@utils'
codec.toHex(bytes)
codec.toBase64(bytes)
```

Text that arrives in pieces needs one decoder for all of them, with `decode(piece, { stream: true })`, or `stream.pipeThrough(new TextDecoderStream())`. A new decoder for each piece breaks a character that is cut between two.
