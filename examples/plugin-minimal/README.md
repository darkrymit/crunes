# Minimal Plugin

The smallest possible publishable crunes plugin — a single rune with no permissions.

## What it demonstrates

- The required file layout for a crunes plugin package
- `.crunes-package/marketplace.json` at the root for self-registration and discovery
- `.crunes-package/manifest.json` inside the plugin directory declaring runes and permissions
- A sandboxed rune using only `@utils` — no Node.js built-ins

## File layout

```
plugin-minimal/
├── .crunes-package/
│   └── marketplace.json      ← marketplace registry (lists this plugin)
└── plugins/
    └── greeter/
        ├── .crunes-package/
        │   └── manifest.json ← plugin manifest (declares runes + permissions)
        └── src/
            └── index.rune.js ← sandboxed rune code (the .rune.js suffix runs it in the isolate)
```

### `.crunes-package/marketplace.json`

The marketplace registry sits at `.crunes-package/marketplace.json` at the root of any plugin repository. It lists all plugins available in this source. The `source` field is a relative path to the plugin directory.

### `.crunes-package/manifest.json`

Lives at `plugins/<name>/.crunes-package/manifest.json`. Declares each rune the plugin exposes in format `"1"`: a `run` block naming its module, with the exact permissions it needs inside the block. No `name` or `version` fields here — those belong in `.crunes-package/marketplace.json`.

### `src/index.rune.js`

Rune code runs inside a V8 isolate. All I/O goes through the `@utils` API injected by the crunes CLI. No `require()`, no Node.js built-ins.

## How to test locally

```bash
cd examples/plugin-minimal
crunes marketplace add .
crunes plugin install greeter-marketplace@greeter
crunes run greeter:greet World
```

## Contributing to `crunes-marketplace/`

To publish this plugin to the official marketplace:

1. Copy `plugins/greeter/` into `crunes-marketplace/plugins/greeter/`
2. Add an entry to `crunes-marketplace/.crunes-package/marketplace.json`:

```json
{
  "name": "greeter",
  "description": "Greets the user by name",
  "version": "1.0.0",
  "author": { "name": "your-name" },
  "source": "./plugins/greeter",
  "category": "runes"
}
```

3. Open a pull request to `darkrymit/crunes-marketplace`
