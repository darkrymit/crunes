# Specifications

The contracts more than one crunes repository implements.

## Documents

* [Knowledge base layout](/specs/knowledge-base.md) - The knowledge base layout as applied to this project: the standard from the plugin knowledge-base, copied without its comments, with this project's registered extensions.
* [Rune configuration](/specs/rune-config.md) - The shape of a rune entry — one block per lifecycle crunes executes in its own context, each naming its handler with command, with nothing resolved by convention — and the migration from the path-and-permissions entry.
* [Script rune contract](/specs/script-rune-contract.md) - The contract between crunes and a Node, Python or bash script registered as a rune — how the interpreter is found, what the script receives and what crunes does with what it returns.
* [Invocation output](/specs/invocation-output.md) - What one crunes run invocation puts on standard output and standard error in each format, how section kinds render, and the shape of errors and exit codes, for isolate and script runes.
