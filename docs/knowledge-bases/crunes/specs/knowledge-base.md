---
type: spec
title: Knowledge base layout
description: "The knowledge base layout as applied to this project: the standard from the plugin knowledge-base, copied without its comments, with this project's registered extensions."
tags: [knowledge-base, okf, spec]
---

<!-- Copied from crunes-marketplace: plugins/knowledge-base/docs/specs/layout.md, crunes 0.15.1. To refresh, copy it again without its comments and keep Registered extensions. -->

# Knowledge base layout

The directory layout, metadata, cross-referencing and categorization every knowledge bundle that adopts it follows.

**This is the whole standard, stated rather than diffed**, and nothing else has to be open to read it. It is a reading of what a knowledge base should be, built on two sources. OKF v0.2 means the specification published at `github.com/GoogleCloudPlatform/open-knowledge-format` (SPEC.md); third-party guides such as okf.md are not the source. Each rule is marked with where it comes from, and a rule drawing on two sources carries both marks (**OKF+KB.**). **OKF** marks Google's Open Knowledge Format v0.2, restated here. **KB** marks the crunes knowledge-base layout and its `knowledge-base` tooling, which brings bundle ids, cross-bundle links, a set of categories with rules for choosing between them, and index bullets that repeat descriptions. **EXT** marks what this standard adds or chooses beyond both.

How strictly a rule binds is in its wording: MUST, SHOULD and MAY, as OKF uses them. An OKF reader accepts a bundle that ignores every KB and EXT rule; a lint that holds a bundle to this standard does not. Where this document is silent, OKF v0.2 governs.

## Bundle structure

**OKF.** A bundle is a directory tree of markdown files, organized however suits the knowledge in it. Documents may sit at the bundle root or in subdirectories at any depth. Two filenames are reserved at every level and are never documents: `index.md` (see Indexes) and `log.md` (see History). Every other `.md` file is a document.

```
<bundle>/
  index.md          # optional: what this folder holds, for progressive disclosure
  log.md            # optional: dated history of this scope
  <document>.md     # a document at the root
  <folder>/         # folders group documents
    index.md
    <document>.md
    <folder>/
      ...
```

**KB.** A bundle lives at `docs/knowledge-bases/<bundle-id>/`. In a crunes plugin or library it is the folder `docs/`, which `crunes docs` shows; `README.md` and `AGENTS.md` are left out there.

**OKF+KB.** Documents sit in folders named for their kind, using the common category names under Categories, the way OKF's own example keeps its metrics in `metrics/` and types each `Metric`.

**EXT.** Category names are a shared vocabulary, not a fixed top level. A category folder MAY sit at any depth, and folders around it are topic folders with free names; either nests in the other as the bundle needs (`specs/`, `auth/specs/`, `specs/wire/`). Every folder holding documents or subfolders carries its own `index.md` listing one level only (see Indexes); `log.md` is not used (see History). A folder is created with its first document, never ahead of use.

```
docs/knowledge-bases/<bundle-id>/
├── index.md              # root: okf_version, knowledge_base, knowledge_base_version; one bullet per folder
├── README.md             # what this is, for people (see README and AGENTS)
├── AGENTS.md             # what to know before changing a page, for an AI
├── specs/                # a category folder at the top
│   ├── index.md          # H1, one paragraph that is the folder's description, one level of bullets
│   └── wire-format.md    # type: spec
└── auth/                 # a topic folder, free name
    ├── index.md
    ├── specs/            # a category folder under a topic
    │   ├── index.md
    │   └── tokens.md     # type: spec
    └── decisions/
        ├── index.md
        └── sessions.md   # type: decision
```

The categories a bundle uses are listed in its indexes, not drawn here.

## Documents

### Front matter

Every document begins with a YAML front matter block between two `---` lines.

```yaml
---
type: <kind>                  # OKF: required
title: <Human-readable title> # OKF: recommended
description: <One sentence>   # OKF+KB: required here
tags: [<tag1>, <tag2>]        # OKF: optional
resource: <url or path>       # OKF: optional, the asset the document describes
knowledge_base_template: mustache # KB: optional, see Values
# status, sources, generated, verified: see Provenance, trust and lifecycle
---
```

**OKF.** `type` is the only key OKF requires, and its value is free: a reader treats an unknown type as a generic document. `resource` takes any form from Links and paths. A producer MAY add keys of its own; a reader keeps keys it does not know and never rejects a document for them.

**OKF+KB.** A document's `type` SHOULD be the singular of the nearest category folder above it (`auth/specs/tokens.md` is a `spec`); a document under no category folder takes any short descriptive type.

**OKF+KB.** `description` is one sentence. OKF recommends it; here it MUST be present, because every index bullet naming the document repeats it exactly (see Indexes), so it is written once and read wherever the document is listed.

### Body

**OKF.** The body is markdown with no required sections; headings, lists, tables and fenced code are preferred over free prose. `Schema` (an asset's fields) and `Examples` are conventional section names.

**EXT.** The body SHOULD open with an H1 equal to `title`, so the title survives when a tool shows the body without its front matter. Sections are `##`, and OKF's conventional names are used at that level (`## Schema`, `## Examples`).

**EXT.** An HTML comment (`<!-- … -->`) in a spec is guidance for whoever applies the spec, at the place it applies. A copy shipped with a tool or skill keeps the comments. A bundle's applied copy in `specs/` drops them and puts the bundle's own additions in a closing `## Registered extensions` section, never edited into the copied text, so the copy can be taken again from its source without losing them.

**EXT.** Where OKF prefers lists and tables, this standard prefers prose: a body is written in sections of short paragraphs, with bold only on a few key words, lists only for real sequences or short sets of like items, and a table only for truly two-dimensional lookup data.

## Provenance, trust and lifecycle

**OKF.** These fields are optional; a document without them is valid and reads as unverified.

```yaml
status: stable                # draft | stable | deprecated; absent means stable
sources:                      # what the document derives from
  - id: <key>                 # needed when the body cites the source
    resource: <url, path or scope>
    title: <label>
generated: { by: <actor> }    # who last changed the content meaningfully
verified:                     # who confirmed it against its sources or resource, and when
  - { by: <actor>, at: <datetime> }
```

**OKF.** In each `sources` entry, `resource` is required: an absolute URL, a bundle path (`/specs/x.md`), a repository path, or a scope a reader cannot follow (`all sessions in October`). A claim cites a source with a markdown footnote whose label is the entry's `id` (`…sharded daily.[^schema]`); the label is the join key, so reordering the list never misattributes a claim. A source that is another document in a bundle carries its own `sources`, and a reader may follow that chain.

**OKF.** `generated.by` is required within `generated`. `verified` is a list of checks, each with `by` and `at`, where `at` is ISO 8601 with an explicit offset (`2026-10-19T14:00:00Z`); a single check may be written as one mapping, and a reader treats it as a one-item list. The two are independent: content can change without being checked again, and be checked again without changing.

**OKF.** A reader derives a trust tier from `verified`: none is unverified; checks only by actors without the `human:` prefix is machine-confirmed; any check by a `human:` actor is human-reviewed. A tier is a signal, not access control.

**OKF.** An actor takes one of three forms: `<producer>/<version>` for an agent or tool, `human:<id>` for a person, `process:<id>` for an automated job. A producer MUST use `human:` for content a person wrote or confirmed.

**EXT.** An agent SHOULD be named `<harness>/<model>` (`claude-code/claude-opus-5-5`), read from the session's own environment rather than recalled. A person SHOULD be named by their public handle, lowercase, never a real name (`human:jdoe`).

**OKF.** `status` is `draft` (not yet reviewed, possibly incomplete), `stable` (ready) or `deprecated` (no longer current, kept for links and history).

**OKF+EXT.** A deprecated document stays in place with its links and index bullet, and its body says what replaced it.

**EXT.** Trust fields record what happened, never a reconstruction: `generated` and `verified` are written when a document is written, edited or checked, and history nobody recorded is left absent rather than guessed.

**EXT.** Not used here: `generated.at` and `stale_after`, since version control dates every change and nothing here expires on a date; the per-source signals `author`, `last_modified`, `usage_count` and `usage_window`; and attested computations.

## Categories: common names for folders and types

**KB.** The categories below are common names, each used for a folder and for the `type` of the documents in it, and each defined by the question it answers and a rule for telling it from its neighbors.

**EXT.** They are a recommendation, not a fixed layout: a category folder sits wherever the bundle needs it (see Bundle structure). A bundle uses the categories it needs, and MAY add one with an entry stating its primary question, scope and how it differs from its neighbours.

### `guides/`

*How does a person get from nothing to a working thing?* A guide is an ordered path through what is already documented, written for a reader who has read none of it. It teaches rather than states, and it says plainly what does not work yet. A flow traces what the system does, while a guide traces what a person does. A concept explains one primitive, while a guide puts several to work in an order. A spec is the contract, and a guide is a path through it that repeats only as much as the path needs.

### `recipes/`

*How do I do this one thing well?* A recipe helps somebody in the middle of work with a single job. A guide teaches from the start, and a practice waits for its moment.

### `vision/`

*What is this meant to be, and why this shape?* A vision holds intent, the model taken whole, and the reasoning that produced it; what the design refuses is as much its business as what it allows. A vision holds the whole position and is rewritten as it changes, while a decision records one fork at one moment and is never rewritten. A concept explains a primitive as it stands, while a vision says what the model is for.

### `specs/`

*What is the formal contract or wire format?* A spec covers binary framing, protocols, serialization schemas, register layouts, domain-specific language grammars, and any behaviour more than one implementation owes. It defines the external interface, where a subsystem defines internal implementation. It binds every implementation, and stays a spec when it is written as a procedure rather than as a layout, which is what separates it from a flow.

### `subsystems/`

*What are the module boundaries and responsibilities?* A subsystem document covers the architecture, dependencies and state ownership of a discrete structural component. It describes static module architecture, where a flow traces a lifecycle across modules over time.

### `modules/`

*What are the codebase packages and their internal boundaries?* A module document covers a top-level application module or package, binds to its source code through `resource:`, and explains its architectural responsibilities and state boundaries. A README beside the code catalogs symbols, CLI flags and classes, while a module document explains the boundaries and why the module exists apart.

### `flows/`

*What is the end-to-end runtime execution path?* A flow covers multi-stage execution sequences, event lifecycles and data processing pipelines. It traces what one implementation does in order, where a spec states what every implementation owes, and it is a sequence over time, where a subsystem is a boundary that holds still.

### `patterns/`

*What design rules must all code follow?* A pattern covers universal idioms, allocation policies and concurrency constraints. It is a permanent guideline, where a decision is a point-in-time evaluation.

### `concepts/`

*What are the domain primitives?* A concept covers core model entities, nouns and mental models, in depth, where a glossary entry is one paragraph.

### `decisions/`

*Why this approach over that one?* A decision record captures context, alternatives and trade-offs. It is historical rationale, where a pattern is the actionable rule.

**EXT.** A record holds one settled fork: what holds now, the words of whoever decided, the reason, what was turned down, and where it was said. Two choices that could be reversed separately are two records. A quote is copied and never made up. A reason nobody gave is reported as missing or marked as the writer's reading, and a number or limit that a model put in is marked as the model's. A record an agent wrote stays `draft` until whoever decided has read it.

### `practice/`

*What do I do now that it has happened?* **EXT.** A practice holds the steps for a moment that has come, such as a handover, an outage or an order, with the craft of people who meet that moment for a living and why it holds. A vision argues for what is wanted and may show how it is done, a guide leads through one thing already documented, and a pattern is a rule all code follows.

### `gotchas/`

*What non-obvious trap will bite you?* A gotcha covers an edge case, subtle bug, or tooling or platform quirk found during development. It is a specific trap, where a pattern is the practice that avoids traps.

### `glossary/`

*What does this term mean at a glance, and what is it confused with?* **KB+EXT.** A glossary mirrors `vision/`: the root `glossary/` stays thin (only cross-cutting steering words and workshop-wide principles), while local vocabulary lives in `<topic>/glossary/`. Files take single-focus descriptive names (`flow.md`, `chat-marks.md`, `lab-language.md`) rather than rigid `terms.md`/`names.md` dumps; avoid compound `X-and-Y` files and cross-reference between focused files instead of cross-polluting. Group entries by concept and contrast (naming what a word is confused with and linking to its owning page), where a concept document is the full guide.

### `log/`

*What changed, and when?* **EXT**, optional, for a bundle read without its version control history: one document per dated entry, named `YYYY-MM-DD-<slug>.md`, its index newest first. A decision records a fork and what was traded away, while a log entry records only that something changed. A case is an episode that taught something, while a log entry teaches nothing on its own.

### Choosing when two categories both fit

**KB.** The definitions above separate most documents on sight. Three questions settle the rest, and they are asked in this order.

**Who owes it?** More than one implementation owes a contract, so it is a spec however it is written — a procedure binding several readers is still a contract, and writing it as steps is a choice about clarity rather than about category. One implementation owes its own order, so that is a flow.

**Is its spine a sequence or a boundary?** A document whose shape is *this, then this, then this* is a flow, even where every stage lives in one module. A document whose shape is *this side owns that, and here is what crosses* is a subsystem or module, even where it lists the stages in passing.

**Is it rewritten as the design moves, or never again?** The whole position, kept current, is a vision. One fork at one moment, left standing as a record of what was traded away, is a decision.

A document that answers two of these differently is two documents, and Granularity says how to tell that from a subsection.

**A vision document precedes the categories derived from it.** Where a bundle has one, its specifications, concepts and decisions are written from it rather than transcribed from an implementation, and they say so.

## Granularity: when to create, when to fold

### Create a standalone document

**KB.** A topic gets its own document when it is a first-class domain primitive with its own identity, lifecycle or syntax; a system-wide architecture or constraint that governs several modules; a full multi-stage pipeline; a formal protocol or schema, which is a verifiable external contract; a discrete historical fork between options with distinct trade-offs; or a documented trap, a non-obvious failure mode citing specific sources.

### Fold into an existing document

**KB.** A topic is folded into its parent as a `##` subsection instead when it is a sub-mechanism of one entity, whose rule applies to one parent only; a single internal stage of a larger pipeline; a field or parameter variation, such as the flags of a broader operation; or tightly coupled state detail, such as the timers, thresholds and transitions of one module.

### Use the glossary

**KB+EXT.** Add a short contrast-driven entry to the root `glossary/` only when a word crosses topics and steers shared work, or to `<topic>/glossary/` when a local term would be misread or collides with an everyday meaning. Leave ordinary single-page terms on their own page instead of bloating a glossary.

## Links and paths

**OKF.** A document links to another with a standard markdown link, either bundle-absolute (`[Title](/specs/document.md)`, resolved from the bundle root) or relative (`[Title](../specs/document.md)`). A link asserts a relationship; the surrounding prose says which. A reader tolerates a link whose target does not exist yet. A path-valued field (`resource`, `sources[].resource`) takes an absolute URL, a bundle-absolute path or a relative path. A `references/` folder conventionally mirrors outside material inside the bundle, for sources to point at.

**OKF+EXT.** Links SHOULD be bundle-absolute, since they survive moving the linking document. A source file is named in `resource:` by its repository path.

**EXT.** The lint reports a broken link as a fault, though an OKF reader would accept it: a producer holds itself to more than a reader may demand.

**KB.** A link into another bundle uses `[Title](knowledge-base:<bundle-id>/category/document.md)`, where `<bundle-id>` is the target root index's `knowledge_base` key. An OKF reader sees an unknown link scheme and tolerates it as it tolerates a broken link.

**KB.** Documents form a navigable graph through these links. A glossary entry links to the full concept or spec, a flow's step links to whatever performs it, and a decision links to the patterns and specs that resulted from it. A spec links to the vision whose intent it came from, and a gotcha names its source files through `resource:`. A guide is a path and links out at every step, so a reader who wants the whole rule leaves for it; nothing links back to a guide, because a document that needed one would be saying too little on its own.

## Which bundle a document belongs to

**KB.** A repository that has been built carries its own bundle, and the question of what goes where is answered by how Categories tells categories apart rather than by convenience.

**The umbrella bundle holds what is derived from the vision and what more than one consumer answers to.** The model, the languages, the wire schemas, the flows that cross actors, the decisions that bind the whole project — and one brief subsystem page per repository, saying what that repository is for and why it exists apart.

**A repository's bundle holds what is true of its code and nowhere else.** The order its passes run in, the shape of its command line, what its toolchain does to it, what a shape there costs. A note there earns its place by being unguessable from the source: if the code says it plainly, the code is the record.

**The cut is the one Categories already makes.** A spec states an external contract and is written from the vision, so it sits with the vision. A subsystem or module states internal implementation, so it sits with the implementation. A document that is half of each is split, not filed under whichever half is larger.

**A brief points and does not restate.** A subsystem page in the umbrella links into the repository's bundle for the detail; the repository's bundle links back for the intent. Both links are checked, so neither can quietly rot into a copy.

## Indexes

**OKF.** An `index.md` MAY sit in any folder and lists what that folder holds, so a reader sees what is there before opening anything. It carries no front matter, except `okf_version` at the bundle root. Its body groups bullets under headings, each bullet a link, a dash and a short description.

**EXT.** Every folder holding documents or subfolders MUST carry its own `index.md`, and each index lists one level only: its own direct documents, then one bullet per direct subfolder. A reader goes down the tree an index at a time rather than reading the whole bundle at once, and each document is listed in exactly one index. An index opens with an H1 naming the folder and one paragraph saying what it holds; that paragraph is the folder's description. Bullets are grouped under `##` headings.

**KB.** A document's bullet repeats its `description` byte for byte. **EXT.** A subfolder's bullet repeats that folder's index paragraph the same way. One fact lives in one place, so a description rewritten with its document cannot leave a stale summary behind in an index nobody thought to open. A bullet that has drifted is a fault, and it is machine-checkable.

The root index declares the bundle:

```markdown
---
okf_version: "0.2"
knowledge_base: shop
knowledge_base_version: "0.1"
---

# <Bundle title>

<One paragraph on the bundle's scope and purpose.>

## Categories

* [Specifications](/specs/) - The first paragraph of specs/index.md, repeated exactly.
* [Vision](/vision/) - The first paragraph of vision/index.md, repeated exactly.

## Documents

* [Document title](/document.md) - A root document's description, repeated exactly.

## About this knowledge base

* [README](README.md) - What this is, for people.
* [AGENTS](AGENTS.md) - What to know before changing a page, for an AI.
```

**OKF.** `okf_version` is the only front matter OKF permits in an index. **KB.** `knowledge_base` is the bundle id that `knowledge-base:` links name, and it marks the index as a bundle root for the tooling. **EXT.** `knowledge_base_version` is the version of this layout the bundle follows (see Versioning). A strict OKF check flags these two keys; an OKF reader still MUST NOT reject a bundle for unknown front matter keys.

## README and AGENTS

**EXT.** `docs/knowledge-bases/` and the root of every bundle also have a `README.md` and an `AGENTS.md`, for readers who do not know this format. They say what this is, what to open first, and what to know before changing a page. `docs/knowledge-bases/` has an `index.md` as well, which lists the bundles and has no front matter.

**EXT.** At a bundle's root these two files are not documents and need no front matter. The root index links them under `## About this knowledge base`, or `knowledge-base page dead` reports them. A strict OKF check will ask for their front matter.

The templates are copied and may be changed when there is more to say.

`docs/knowledge-bases/README.md`

```markdown
# Knowledge bases
Each folder here is a knowledge base: pages on how something is meant to be and why. Open its `index.md` and follow the links from there.
```

`docs/knowledge-bases/AGENTS.md`

```markdown
# AGENTS.md
- To find something, start at the `index.md` of a knowledge base and open only the pages that fit your question.
- Before changing a page, read the `AGENTS.md` of its knowledge base.
```

`docs/knowledge-bases/<name>/README.md`

```markdown
# Knowledge base: <name>
<What this knowledge base is about, in one sentence.> [index.md](index.md) leads to every page.

Folders with the same name hold the same kind of page everywhere: `vision/` explains, `specs/` has exact rules, `decisions/` says what was settled and why, `practice/` has steps for a certain moment, and `glossary/` explains words.
```

`docs/knowledge-bases/<name>/AGENTS.md`

```markdown
# AGENTS.md
- Before writing a new page, look for one that already covers the subject.
- The front matter of a page has `type`, `title` and `description`. Its line in the `index.md` of its folder repeats the description word for word, so change both together.
- A page in `decisions/` is not rewritten when the decision changes. Write a new one that names the old one.
- All rules are in [specs/knowledge-base.md](specs/knowledge-base.md).
- With crunes installed, run `crunes run knowledge-base page broken --all` and `crunes run knowledge-base page dead --all` afterwards.
```

## Values

**KB.** A document with `knowledge_base_template: mustache` is a Mustache template, filled in when it is read. In a project the values stand in `values.json` at the bundle root; in a plugin or library crunes provides them. A name without a value is an error the reader sees, never an empty place.

## History

**OKF.** `log.md` is reserved at every level for a dated change history.

**EXT.** `log.md` is not used; version control is the history. A bundle that must carry its history inside itself, for a reader without the repository, uses the `log/` category (see Categories).

## Conformance

**OKF.** A bundle conforms to OKF v0.2 when every non-reserved `.md` file has parseable front matter, every front matter has a non-empty `type`, and every `index.md` and `log.md` follows its section. A reader never rejects a bundle for missing optional fields, unknown types or keys, broken links or missing indexes.

**EXT.** A bundle here also follows every KB and EXT rule above, and the lint checks them: descriptions repeated in indexes, links resolving, the shape of trust fields, and each bundle extension's own rules. The lint holds the producer to this document; it never decides what an OKF reader accepts.

## Versioning

**OKF.** `okf_version` names the OKF version a bundle targets. A minor version adds without breaking; a major version may rename or retire. A reader that does not know the declared version reads the bundle as best it can.

**EXT.** `knowledge_base_version` is the version of this layout. It changes when a bundle written to the old layout would read wrongly under the new one. `0.1` is this document.

## Registered extensions

This project uses `modules/` where a page describes a part of the code, and not `subsystems/`.

### The bundles

| Repository | Directory | Name |
|---|---|---|
| `crunes` (umbrella) | `docs/knowledge-bases/crunes/` | `crunes` |
| `crunes` (umbrella), work proposals | `docs/knowledge-bases/wp/` | `crunes-wp` |
| `crunes-cli` | `docs/knowledge-bases/crunes-cli/` | `crunes-cli` |
| `crunes-marketplace` | `docs/knowledge-bases/crunes-marketplace/` | `crunes-marketplace` |

**A design that is not yet true of any repository lives in `crunes-wp`.** Nothing in it describes shipped behaviour: where it and another bundle disagree, the other one describes what exists. A page there names the pages it would change. When its proposal is accepted, the content is written into the bundle that owns it, as if it had never been a proposal, and the page leaves `crunes-wp`. A proposal is never accepted by moving its file.

### Module pages

There is one page in `modules/` for each directory directly under `src/`: what it is responsible for, the border it defends, what state it owns, and which modules it depends on and why. It carries `resource:` with that directory. A gotcha carries one where it names a specific file.

### Which bundle a page belongs to

This project is four git repositories, three of which are mounted inside the first as ignored directories; see [the repository topology decision](/decisions/repo-topology.md).

**The umbrella holds what is true of the ecosystem**: the model, the vocabulary every repository uses, the contracts more than one repository implements, the decisions that bind everyone, and one brief module page for each repository, saying what it is for and why it exists apart.

**A repository's bundle holds what is true of its code and nowhere else**, and only what cannot be read from the source.

**A brief points and does not restate.** It links into the repository's bundle for the detail, and that bundle links back for the intent. Nothing compares the two, which is why neither may become a copy.

**A repository with nothing of its own to say has no bundle.** The contract of `crunes-ai-plugins` is that it states no API surface, and that one decision is in the umbrella.

**A link between bundles is a string nothing checks** when the other repository is not there. So it names a bundle and a page, never a path into another repository.

### Registering a bundle

A bundle nobody registered is invisible rather than broken: the files are there, and `crunes run knowledge-base` does not know it. Registration is one edit in the project's `.crunes/config.json`:

```json
{
  "runes": {
    "crunes@knowledge-base:knowledge-base": {
      "vars": { "roots": ["docs/knowledge-bases/crunes"] }
    }
  }
}
```

The plugin's grants follow `roots`. An entry with its own `allow` replaces them and has to list a pair for every root itself.

Roots are configured rather than discovered because a grant is matched against the pattern the rune passes to `fs.glob`, not against the paths it resolves to. A pattern built from a directory the rune just found could never have been granted in advance.

### Diagrams

A flow page that has a diagram has it early, before the prose that walks the same sequence. A node's id says what the node is, in lower snake case and short: `resolve_key`, `check_grant`, `spawn_isolate`. With `A` and `B` a diagram has to be rendered before it can be read.

### Numbers

**A number in a page is either the argument or it is generated.** Where it is the point, such as a timeout, it stays, and the paragraph names what recomputes it. A total a tool can count, such as namespaces or subcommands, stands where a tool checks it and nowhere else. A count in a sentence that makes some other point is deleted.
