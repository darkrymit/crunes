---
type: spec
title: Invocation output
description: What one crunes run invocation puts on standard output and standard error in each format, how section kinds render, and the shape of errors and exit codes, for isolate and script runes.
tags: [spec, output, run, script, section]
---

# Invocation output

One invocation runs one rune; running several is the shell's job, as [The next CLI surface](/decisions/next-cli-surface.md) decided. The caller chooses the format, and the format alone decides how output arrives.

## 1. Formats

| `--format` | Standard output | For |
|---|---|---|
| `text` (default) | The content of each section, as the rune emits it | reading, by a person or an agent |
| `json` | One document, `{ "rune", "sections": [...] }`, once the rune has finished | scripts and agents |
| `jsonl` | One event per line as the rune runs: sections, log lines, errors | `rune.exec`, jobs, streaming consumers |

Any other value is a usage error. `CRUNES_FORMAT` sets the default. A consumer that parses output uses `json` or `jsonl`; text output has no stable shape to parse.

## 2. Isolate runes

| Stream | `text` | `json`, `jsonl` |
|---|---|---|
| Standard output | Sections, separated by a blank line | The document or the events, nothing else |
| Standard error | The rune's log lines, unlabelled; crunes's own errors | Crunes's own errors; with `json`, log lines too |

**Text prints content only.** A heading appears only when the rune sets `title`. The section's `name` and `attrs` are never printed: they are what `-s` and the JSON formats use. A rune that wraps a server prints what the server prints.

**The section filter** is a run flag, `crunes run -s a,b <rune>`. It selects by name, with globs, from what the rune emits and returns. When a rune has sections and none matches, the run fails with status 1, the code `NO_SECTION` and the names there were: an empty success would read as "nothing found". A rune without any section is not an error.

## 3. Script runes

**In text format a script is not captured.** Its standard input, output and error are the caller's own, and its exit code is crunes's, unchanged. A terminal stays a terminal, so colour, pagers and prompts work as when the script is run by hand. A section filter is refused, because there is nothing to filter.

**In `json` and `jsonl` it is captured.** Its standard output becomes one section named `output`, its standard error passes through, and a non-zero exit code makes the rune failed. Crunes ends with that same code, so a check that reports "found nothing" as 7 means the same in every format and to a rune that calls it.

A script with `"output": "sections"` is read line by line in every format; see the [script rune contract](/specs/script-rune-contract.md).

## 4. Section kinds

| Kind | Data | Text output |
|---|---|---|
| `markdown`, `text`, `code` | `content` | As written |
| `tree` | `root` | A tree; ASCII with `--plain` |
| `table` | `columns`, `rows` | Aligned to the terminal's width; tab-separated when piped or with `--plain` |
| `kv` | `pairs` | An aligned key column |
| `list` | `items` | One bullet per item |
| `json` | `value` | Indented JSON |
| `problems` | `items`, each with `severity` (`error` or `warning`), `message`, and optionally `file` and `line` | One line per problem with its place, then the counts; `No problems` for an empty list |

`crunes docs utils section` prints the exact types.

**A section of an unknown kind, or without the data its kind needs, fails the rune** with the same message in every format. A number given as text content counts as text, and programs read it as a string. The check happens where the rune hands the section over, so a JSON consumer never receives as a success what text output could not show.

## 5. Timing

`crunes run --time <rune>` says how long the run took, from the start of Node to the end of the rune, split into starting crunes and the rune. The rune's part includes preparing its sandbox. What the shell or an npm launcher needs before that is not in it.

| Format | Where |
|---|---|
| `text` | One line on standard error, after the output |
| `json` | A `timing` object in the document, or in the error object: `totalMs`, `startMs`, `runeMs` |
| `jsonl` | A last event of type `timing` with the same object |

A run that fails or is stopped is timed too. When no rune ran, there is nothing to time.

## 6. Errors and exit codes

Errors go to standard error. In `json` and `jsonl` the failure, wrong usage included, is also an object on standard output: `{ "type": "error", "code", "message" }`, with a `hint` when one command fixes it. The codes of `crunes run`:

| Code | Meaning |
|---|---|
| `RUN_FAILED` | The rune threw, or handed over something that is not a section |
| `PERMISSION_DENIED` | It was denied a permission. The hint is the `crunes permissions allow` command that grants exactly that |
| `TIMEOUT` | Its time limit passed |
| `CALL_DEPTH` | It was called too deep in a chain of runes that wait for each other |
| `NO_SECTION` | `-s` matched none of its sections |
| `UNKNOWN_RUNE` | There is no such rune |
| `CONFIG_ERROR` | The config cannot be read |
| `USAGE_ERROR` | Wrong usage |

**Problems a rune found are not an error of the rune.** It reports them as a `problems` section. One entry with the severity `error` ends the run with status 1, also when `-s` leaves that section out; warnings alone do not. In the JSON formats the section arrives as data and no error object does, which is how a program tells a check that found something from one that broke.

| Exit | Meaning |
|---|---|
| 0 | Success |
| 1 | The rune failed or does not exist, it reported a problem of severity `error`, or `-s` matched none of its sections |
| 2 | Wrong usage: an unknown flag or format, no rune key, or an option the rune does not declare |
| 77 | It was denied a permission, also when that kept a REPL from starting |
| 124 | Stopped by its time limit, the convention of `timeout(1)` |

A script rune passes its own code through in every format, unless that is 0 and it reported errors, and one killed by a signal reports 128 plus the signal's number, as a shell does.

**A reader that leaves early is not an error.** Piping `crunes run` into `head` ends quietly with status 0.
