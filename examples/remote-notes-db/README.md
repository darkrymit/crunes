# Remote Notes Database Example

A sample project that uses a Postgres database from sandboxed Crunes runes, through the `db` library.

## Quick Start

1. Add the `db` library, once per computer. This project already turns it on:
   ```bash
   crunes marketplace add darkrymit/crunes-marketplace
   crunes library install crunes@db
   crunes library trust db
   ```

2. Initialize the project environment and database:
   ```bash
   crunes run init
   ```

3. Manage notes:
   ```bash
   # List notes (default active list)
   crunes run notes

   # Filter by tag
   crunes run notes list --tag database

   # Search note content
   crunes run notes list --search "vectors"

   # Add a new note with native array tags
   crunes run notes add --title "AI Study" --content "Research embedding models" --tags ai,research

   # Soft-delete a note
   crunes run notes delete --id 1

   # View all notes including soft-deleted ones
   crunes run notes list --all
   ```
