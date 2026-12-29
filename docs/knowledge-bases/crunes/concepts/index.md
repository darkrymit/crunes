# Concepts

The primitives every crunes repository shares: runes, plugins, marketplaces, permissions and sections.

## Documents

* [Marketplace](/concepts/marketplace.md) - A named source publishing an index of installable plugins, cached locally for remote sources and read live for local ones, and never refreshed without being asked.
* [Permission](/concepts/permission.md) - A capability a rune may exercise, written as a token and a pattern, granted per lifecycle in configuration and checked at every call rather than assumed.
* [Library](/concepts/library.md) - A package that runes import functions from as @lib/<name> — a module in the rune's sandbox, with an optional native half for what needs Node, which the user trusts once and crunes checks on every call.
* [Plugin](/concepts/plugin.md) - A package that gives you runes and templates, installed once per machine from a marketplace and enabled per project with permissions the user consented to.
* [Rune](/concepts/rune.md) - A declared, discoverable command declared with a run block — either an isolate module (*.rune.js) or a native script (.sh, .py, .js, program) — that returns structured output.
* [Sandbox](/concepts/sandbox.md) - What a sandboxed rune finds around it — the web standards and crunes's own tools, never Node — with the names that are missing, the known gaps, and how npm packages and bytes work there.
* [Section](/concepts/section.md) - The unit a rune returns — a named, typed container the caller renders, filters or pipes, so a rune never decides how its output is displayed.
