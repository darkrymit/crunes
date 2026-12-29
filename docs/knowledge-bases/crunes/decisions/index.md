# Decisions

Forks that bind the whole crunes project, each recorded once with what was traded away.

## Documents

* [OKF bundles, one per repository that has something to say](/decisions/knowledge-base-format.md) - Knowledge is an Open Knowledge Format bundle per repository rather than one shared tree, because a repository's knowledge has to travel with the repository.
* [Four repositories with gitignored mounts](/decisions/repo-topology.md) - The umbrella repository holds documentation and examples and mounts the three published repositories as ignored directories rather than submodules.
* [Skills state no API surface](/decisions/skills-state-no-api.md) - The agent skills carry no signatures, namespace lists, flag tables or command inventories, because the installed CLI generates all of it and a copy in a skill would describe a different version.
* [Single invocations are direct](/decisions/direct-single-invocation.md) - A single rune invoked in text mode reaches the caller directly — results on standard output, diagnostics on standard error, a script's own streams and exit code — and the framing that keeps several streams apart is kept for batches, JSONL and the paths that capture output.
* [Shape of a rune entry](/decisions/rune-entry-shape.md) - Lifecycle blocks replace path, each naming its handler with a single command field resolved like a shell resolves one, and nothing is resolved by convention — chosen over keeping path or adding a runtime field.
* [The next CLI surface](/decisions/next-cli-surface.md) - Change only what removes complexity or fixes real misuse, so batch goes, pure renames stay, text output drops its wrappers and the REPL moves to pi-tui with a separate daemon front end — chosen over a full rename pass and over patching the existing surface.
* [Knowledge ships with the tool](/decisions/knowledge-ships-with-the-tool.md) - What goes beyond the help of a command, such as recipes, traps and specifications, ships inside crunes and its packages as knowledge bases that crunes docs reads and fills in for the project, and skills only point there.
* [One full name and one layout for knowledge bases](/decisions/knowledge-base-names.md) - Everything that said kb says knowledge base in full since crunes 0.15.1, a knowledge base is recognised by its name alone, and its layout is defined in the plugin and copied into each project.
