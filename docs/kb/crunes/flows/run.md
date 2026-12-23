---
type: flow
title: crunes run
description: The execution path of one crunes run invocation from key to output — where the entry's blocks are read, where the schema is built and the call parsed, where the path splits between the isolate and a native process, and where a script gets the caller's streams or is captured.
tags: [flow, run]
---

# `crunes run`

The sequence of a `crunes run` invocation across both isolate runes and script runes. Flag parsing and key resolution precede this path; how output reaches the caller is described in [Invocation output](/specs/invocation-output.md).

```mermaid
flowchart TD
    resolve_key([resolved rune entry]) --> read_blocks[read the run and args blocks]
    read_blocks --> classify_run{run.command}
    classify_run -->|bare name| program[program on PATH]
    classify_run -->|path| runtime_by_name[runtime from the file name]
    runtime_by_name --> rename_guard{plain .js importing @utils?}
    rename_guard -->|yes| refuse([refuse with the rename])
    rename_guard -->|no| schema_source
    program --> schema_source{schema source}
    schema_source -->|args block, or an isolate run module's export| build_schema[build the schema in its own isolate<br/>or read it from the cache]
    schema_source -->|none| pass_through[pass arguments through unparsed]
    build_schema --> parse_call[parse the call against the schema<br/>answer --help here]
    parse_call --> dispatch{run runtime}
    pass_through --> dispatch
    dispatch -->|isolate| check_options{undeclared option?}
    check_options -->|yes| usage_error([say so, exit 2])
    check_options -->|no| isolate_run[run in a fresh isolate]
    dispatch -->|native| find_interpreter[find the interpreter]
    find_interpreter --> script_format{format}
    script_format -->|text| spawn_inherit[spawn with the caller's streams<br/>command, argv, caller arguments, CRUNES_ variables]
    spawn_inherit --> pass_status([script's exit code is crunes's])
    script_format -->|json or jsonl| spawn_capture[spawn capturing output]
    spawn_capture --> captured_result[standard output is the result<br/>non-zero exit marks the rune failed]
    isolate_run --> isolate_format{format}
    isolate_format -->|text| print_content([section content on stdout<br/>logs on stderr])
    isolate_format -->|json or jsonl| print_json([document or events on stdout])
    captured_result --> print_json
```

## 1. The entry is read, not searched

The resolved entry must have a `run` block. Nothing is looked up by convention: an entry without one is a configuration error raised at load, before this flow starts.

## 2. The runtime is known before anything runs

`run.command` is classified once. A bare name is a program, installed in the project or on `PATH`. A path is a file, and its name selects the runtime. A plain `.js` or `.mjs` file that imports `@utils` stops here, with the rename that fixes it — the one point in the flow where the file's content is read to decide anything, and it only refuses.

## 3. The schema is settled before the handler is touched

The schema comes from the `args` block if there is one, or from the `args` export of an isolate `run` module if there is not. Either way it is built in an isolate of its own under the grants the configuration spec assigns, and cached unless the module opts out.

With a schema, the call is parsed against it here and `--help` is answered by crunes; no script is spawned for it. What is enforced for a script is in the [script rune contract](/specs/script-rune-contract.md). An isolate rune is stopped with status 2 on an option its `args` export does not declare, unless it calls `allowUnknownOptions()`; `--help` is answered for it unless it declares that option itself. Without a schema, arguments pass through unparsed, `--help` included.

## 4. The path splits twice

**By runtime.** An isolate `run` module gets a fresh isolate, the utils bridge, `run`, then `dispose`. A native handler has its interpreter found — or none needed for a program — and is started from the project root with `command`, then `argv`, then the caller's arguments, and the environment the contract lists.

**By format.** In text format output reaches the caller as it is; in `json` and `jsonl` it is structured data. The caller chooses the format; the rune has no say.

## 5. Text: nothing in between

A script is spawned with the caller's standard input, output and error, and crunes reads none of them. When it exits, its code is crunes's. An isolate rune's sections are printed as it emits or returns them, content only, and its `console` output goes to standard error.

## 6. JSON: captured

A script is captured: its standard output becomes its result, handled as a string returned from an isolate `run`, and a non-zero exit marks it failed. From there it is a section like any other, which is why `rune.exec`, jobs and section filters need no knowledge of which runtime produced it.
