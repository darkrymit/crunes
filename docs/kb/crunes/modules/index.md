# Modules

One page per crunes repository: what it is for and why it exists apart.

## Documents

* [crunes-cli](/modules/crunes-cli.md) - The CLI, the sandbox and the permission engine — the only repository that executes anything, published to npm as the package every other part assumes is installed.
* [crunes-plugins](/modules/crunes-plugins.md) - The first-party marketplace — a repository that serves its own plugin index, holding the plugins that ship with the project rather than any runtime.
* [crunes-skills](/modules/crunes-skills.md) - AI coding-agent integration (`crunes-ai-plugins`): 7 pointer-only skills, 4 subagents, a zero-dependency SessionStart hook, and Claude/Gemini plugin manifests, carrying no API surface or knowledge bundle of its own.
