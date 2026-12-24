# Test copy: checking new code against a server's real rows {#test-copy}

Use when the question is "does this work on what staging (or production) really holds?": a changed settings, pricing, area or catalogue screen, before a release. Clicking through the server answers it once, changes its data, and cannot try the broken case. A copy of the few tables the feature reads, loaded into a throwaway database and driven by a browser or feature test, answers it every time.

Not here: a whole local database to develop on → `../SKILL.md` § Workflow; a site copy without personal data → `allowlist-dump.md`; running a browser suite on its own database → `../../setup-playwright/references/isolated-database-run.md`.

## What a plan or a finished run states {#states}

Each of these is a way this goes wrong without looking wrong, so the reader is told all seven, in the plan and again in the report:

1. The tables that cross, and those that stay: people, orders, and **every column of text someone typed**, named.
2. The clone's name, and that it is cloned from the local test database for its test logins.
3. The key ids are matched by.
4. What is checked before loading: the end marker, and personal data.
5. The row counts compared with the source, and that a difference **stops** the run.
6. The clean case and the broken case.
7. The one exit trap, and that it removes the server's folder as well as this machine's pieces, on failure too.

## The shape {#shape}

Three pieces kept in the project beside the spec and run by one command, so they change with the schema and the next release only has to run them:

1. **A dump script** that runs on the server, only reads there, and writes to one temporary folder closed to other users (`umask 077`). It takes the password from the server's own env file and never prints it. It may clear a leftover folder first, and leaves its own output in place, or the file is gone before the download.
2. **A load script** (SQL) that runs inside the clone, empties the feature's own tables there, and copies the server's rows in from a second throwaway database holding the dump.
3. **A runner on this machine** that takes a lock, dumps, downloads, checks the file, clones the local test database, loads, runs the spec, and cleans up both machines (§ Cleaning up).

So there are two throwaway databases: **the pull** (the server's rows as dumped) and **the clone** (the local test database with those rows swapped in, which the test runs on). The clone matters because an empty database has nobody to sign in as, while the test database already holds the test logins, roles and unrelated seed rows, so no real account has to cross. Name the clone by whatever pattern the project's test runner accepts, and point the app at it with a runner that does not create, reload or empty it, as Django's and Rails' own test commands do by default.

## Choosing what crosses {#choose}

List the tables the feature reads, then sort each one, and put the list in the plan:

- **Stays on the server**: people, orders, messages, and any table that points at a person, such as a refusal log with customer ids, even when the screen shows it.
- **Crosses without some columns**: a table whose only problem is free text someone typed (a `reason`, a note) or a link to a user (`created_by`). Select the other columns into `create table pulled_<name>` plus `insert` lines, passing each nullable value through `quote()`, since `concat_ws` skips a NULL and shifts the columns.
- **Crosses in full**: the feature's own rows, and its lookup tables (goods types, countries, currencies), since a missing lookup makes rows vanish quietly in a join.

The project's rule on personal data still decides whether anything may leave (`../SKILL.md` § Step 1).

## Traps, each of which reads as a pass {#traps}

The SQL ones are for MySQL and MariaDB, the servers this skill pulls from.

| Trap | What happens | What prevents it |
|---|---|---|
| Ids differ between the two databases | Rows attach to the wrong shop or type | Map by a stable key (slug, code) through a small old-id to new-id table |
| A lookup row exists only on the server | An inner join drops its rows and the test still passes | Insert and update lookup rows from the source before mapping, then compare the count of every table that went through a join with the source and stop on a difference |
| An owner that may be empty (a platform-wide row with no shop) | An inner join to the id map drops exactly those rows | Left join where the owner is nullable, and stop if a row that had an owner in the source has none after mapping |
| Two default collations | "Illegal mix of collations" on the first join, after a partial load | Create the pull and the clone with the app's own character set and collation |
| `mysql -N -B` building `INSERT` lines with `quote()` | Batch mode escapes backslashes a second time, so a name with an apostrophe breaks the load | Add `--raw` |
| The dump stops half way | A short file loads cleanly | A last line as an end marker, checked after download (`allowlist-dump.md#prove-finished`) |
| Personal data slips in through a new column | It is on this machine | The column list is the real guard, since a search misses names and phones. Search the dump for an email pattern on the server, before the download, and stop on a hit |
| The test runner seeds after the load | Its seeder rewrites rows you mapped onto its fixtures | Read what the seeder writes; a server row with no match by key gets its own record, never a fixture renamed to fit |
| Two runs at once | The second drops the first one's database | One lock taken before anything else (`mkdir` on a fixed path), released by the cleanup, and a stop when the test port is already busy |
| Saved logins from an earlier copy | Every page shows the sign-in form | Delete the login state folder with the database |

## What the spec proves {#spec}

Two cases, run one after the other, the clean one first, since the second damages the copy:

- **The server's rows are fine as they are**: the screen lists them all, read from the copy rather than typed into the spec, and shows no warning. Assert the list read from the copy is not empty, or an empty copy passes. When this one fails, the server's data is the first suspect, not the code.
- **The broken case still shows**: break one row in the copy (delete a fee, blank a setting) and check the screen names that row and nothing else. Append-only tables may refuse the delete, so drop that trigger in the copy, behind a check that the database name is the throwaway one.

Skip the spec in normal runs with an environment variable the runner sets, since the usual test database lacks these rows.

## Cleaning up {#cleanup}

One exit trap in the runner, set before the first server command and fired whether the run passed, failed or was stopped, removes all five: the pull, the clone, the downloaded file with the saved logins, **the server's temporary folder**, and the lock. The server's folder is the one plans forget, and it holds the rows nobody meant to leave there. If removing it fails, print its path and exit with an error. Prove the cleanup once by listing all five after a run.
