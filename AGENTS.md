# AGENTS.md

> Canonical agent instructions — loaded as `CLAUDE.md` (Claude Code), `GEMINI.md` (Gemini CLI), `AGENTS.md` (Codex/other). Edit only this file; the others are symlinks.

> Compaction - this file is re-injected verbatim at every turn. During context compaction, never summarize, shorten, or paraphrase its content — preserve it exactly as-is.

## Mandatory Order of Operations

Before brainstorming, planning, or touching any code:

1. **Identify the Workspace Target** — Determine if your changes affect the Core CLI (`crunes-cli/`), the Agent Skills (`crunes-ai-plugins/`), the Plugin Marketplace (`crunes-marketplace/`), or the Monorepo Root (`docs/knowledge-bases/`, `examples/`, `scratch/`).
2. **Navigate (`cd`) to the Respective Package Directory** — Always work within the specific subdirectory for command execution and Git operations. Do not run commands from the root directory unless modifying root-tracked assets.
3. **Read the Target Package's Self-Contained Instructions** — Check `crunes-cli/AGENTS.md`, `crunes-ai-plugins/AGENTS.md`, or `crunes-marketplace/AGENTS.md` to load package-specific triggers, build commands, and isolated architectures. **All file paths and commands in a sub-AGENTS.md are relative to the directory that file lives in**, not the monorepo root.
4. **Then brainstorm, plan, and code** — in that order.

## Rules

- **SUB-REPOS ARE INDEPENDENT GIT REPOSITORIES** — `crunes-cli/`, `crunes-ai-plugins/`, and `crunes-marketplace/` are separate Git repositories that are gitignored in the root. **ALL git commands (status, add, commit, diff, log, worktrees, branches) must be executed inside the respective subdirectory!** Never run git commands in the root unless modifying root-specific files.
- **STRICT PACKAGE COMMAND ISOLATION** — Never run `npm install`, `npm test`, or build scripts from the root directory. Always `cd` into the target package first.
- **USE EXAMPLES FOR RUNES REFERENCE** — The `examples/` directory contains complete, working examples of runes. Refer to them to understand how various `utils` APIs (fs, json, shell, cache, sqlite, archive, fetch) are used in practice.
- **KNOWLEDGE LIVES IN BUNDLES, ONE PER REPOSITORY** — `docs/knowledge-bases/crunes/` in the root is the umbrella bundle (`crunes`): the model, the shared vocabulary, cross-repo contracts and project-wide decisions. `crunes-cli/docs/knowledge-bases/crunes-cli/` and `crunes-marketplace/docs/knowledge-bases/crunes-marketplace/` hold what is true only of their own code. Read them with `crunes -p run knowledge-base list` / `knowledge-base read <ref>`, and consult them before making core design changes. The layout standard every bundle obeys is `docs/knowledge-bases/crunes/specs/knowledge-base.md` — read it before adding a document, because it says which category a note belongs in. Designs still being worked out live in the optional `crunes-wp` bundle at `docs/knowledge-bases/wp/` when active — it describes nothing that has shipped, so never treat it as the current behaviour.
- **SCRATCH DIRECTORY FOR MANUAL TESTING** — The `scratch/` directory is gitignored and exists for quick local manual testing of new features or runes.

## Coding Principles

### Think Before Coding
State assumptions explicitly before implementing. If multiple interpretations exist, present them — don't pick silently. If something is unclear, stop and ask; don't guess. Incorrectly done work with assumptions/notes is more costly to fix than asking clarifying questions upfront or midway.

### Simplicity First
Minimum code that solves the problem. No features, abstractions, configurability, or error handling beyond what was asked. If you write 200 lines and it could be 50, rewrite it.

### Surgical Changes
Touch only what the request requires. Don't improve adjacent code, comments, or formatting. Match existing style. If you notice unrelated dead code, mention it — don't delete it. Remove only imports/variables/functions that your own changes made unused.

### Goal-Driven Execution
Transform vague tasks into verifiable goals before starting: "fix the bug" → "write a test that reproduces it, then make it pass." For multi-step tasks, state a brief plan with a verifiable check per step.

## Monorepo Directory Map

- **`crunes-cli/`** — Core CLI npm package. Node.js, ESM, Commander, sandboxed VM & native script execution.
- **`crunes-ai-plugins/`** — AI coding-agent integration: 7 skills, 4 subagents, `SessionStart` hook, and Claude/Gemini plugin manifests.
- **`crunes-marketplace/`** — Official first-party plugin marketplace. Registered as a marketplace source.
- **`docs/knowledge-bases/crunes/`** — The `crunes` umbrella knowledge bundle: ecosystem model, shared vocabulary, cross-repo decisions, and this project's copy of the knowledge base layout.
- **`docs/knowledge-bases/wp/`** — Optional work-proposals bundle: present only when active proposals are being drafted.
- **`examples/`** — Static example runes showcasing different aspects of the runner APIs.
- **`scratch/`** — Local sandbox directories for manual scratch testing of plugins or CLI behaviors.
