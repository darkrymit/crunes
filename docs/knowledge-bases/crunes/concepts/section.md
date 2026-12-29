---
type: concept
title: Section
description: The unit a rune returns — a named, typed container the caller renders, filters or pipes, so a rune never decides how its output is displayed.
tags: [concept, section, output]
---

# Section

A rune does not print. It returns sections, and the CLI renders them.

A section has a name, a type and its data:

```js
section.create('api-endpoints', { type: 'markdown', content: data })
```

The type is what makes a section more than a string. A `table` carries columns and rows, a `tree` a hierarchy, `kv` pairs, `problems` what a check found, `json` any value; `markdown`, `text` and `code` carry prose and source. The renderer knows how to display each; the rune knows neither how wide the terminal is nor whether anything is being piped. The kinds and what they carry are in [Invocation output](/specs/invocation-output.md).

**The kind that matches the data is worth choosing.** A table sent as markdown reads the same to a person, but a program asking for JSON gets one string instead of rows.

## Why the rune does not print

**The caller is not always a terminal.** The same rune is invoked by a person reading colour output, by an agent parsing text, and by a script redirecting to a file. A rune that formatted its own output would have made that decision once, for all three, at the moment it was written.

So colour, box-drawing and plain mode are a process-wide setting applied at render time, and `--plain` changes how everything displays without any rune knowing it exists.

**Sections are addressable.** Because each is named, a caller can ask for one: `crunes run -s endpoints api` filters by name. A rune returning one undifferentiated blob could not be narrowed, and an agent that needed one part of it would pay for all of it.

## Only the content is printed

Text output is what the section contains, with a heading only when the rune sets a `title`. The name is an identifier for filters and programs, not something to read, and a rune's output should look like what it is about rather than like crunes.

A markdown section keeps its triple-backtick fences even in plain mode. They tell whatever reads the output that the content is code rather than prose, and plain mode is what a pipe and an agent get.

## Empty is fine, wrong is not

A section with no title and empty content is left out of text output, so a rune can return a section conditionally without branching its return shape.

A section whose data does not fit its type fails the rune, in every format. A misnamed field used to vanish just as an empty section does, and the author had no way to tell the two apart.
