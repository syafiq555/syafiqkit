---
name: pull-db
description: >
  Pull a server's MySQL or MariaDB database to local dev or onto staging, or an allowlist copy of non-personal tables where client data may not sit here. Use whenever someone wants real or production data on their machine or a test server. Phrases: "pull db", "copy production to staging", "get real data".
---

# Pull Remote Database to Local

**Refreshing a staging server from production is a different job:** the dump moves server to server, and staging's own settings, test logins and seeded test data have to survive it. 📖 `references/staging-refresh.md` before the first dump.

**Checking a screen or a change against a server's real rows needs only the tables that screen reads**, copied into a throwaway test database and driven by a test, not a whole pull: it leaves the developer's database alone, and no real account comes with it. When the ask mentions testing, e2e or "check with staging's data", read 📖 `references/test-copy.md` before planning or dumping: a plan written from this paragraph alone leaves out matching ids between the two databases, stopping on a short load, and clearing the server's folder.

## Default Configuration

These defaults match the common setup but can be overridden by user context or CLAUDE.local.md:

| Setting | Default | Override source |
|---------|---------|----------------|
| Remote access | plain `ssh <host>` (or the `remote` CLI, from `~/.config/remote-cli/servers.json`, if set up) | User can specify SSH alias directly |
| Local MySQL | Docker container named `mysql`, root user, no password | Adapt if native MySQL or different container |
| Transfer method | scp via SSH alias, or `remote --get` for servers reached through the `remote` CLI | Always binary-safe (never pipe a decorating wrapper's raw stdout to a local file) |
| Post-import | Reset all passwords + clean up dump files | User can skip with "just the data" |

## Workflow

### Step 1: Gather Parameters

⚠️ **A dump copies personal client data off the server, and a copy cannot be uncopied, so check first whether the data may leave at all** (unenforced). Grep the project's `CLAUDE.md`, `CLAUDE.local.md` and task docs for an NDA or personal-data rule (`NDA`, `personal data`, `PDPA`, `GDPR`, `no client data`) before the first dump, since an unsearched client dump is the failure here. Where a rule exists, a whole-database dump breaks it the moment the file lands, however soon it is deleted: users, orders, customer addresses and synced POS or CRM records all come with it. Do an allowlist dump instead (structure for every table, data only for tables you named as non-personal, filtered posts, meta and options), verify it finished, and audit what arrived before anyone uses it. 📖 `references/allowlist-dump.md` for the recipe.

Determine from context or ask the user:

1. **Source server** — which remote alias or SSH host (check `~/.config/remote-cli/servers.json` or `~/.ssh/config`)
2. **Database name** — list the databases on the remote server, or infer it from server config
3. **Credentials**: a password printed into the transcript stays there, so prefer the app's own `.env` on the server, loaded inside the remote shell (`set -a; . ./.env; set +a`, then `-u"$DB_USERNAME" -p"$DB_PASSWORD"`), which keeps it out; else CLAUDE.local.md, server config, or ask the user
4. **Local database name** — from project `.env` (`DB_DATABASE=`)
5. **Local MySQL access** — the name of the running MySQL container, or a native install

### Step 2: Dump on Server, Transfer via scp

Dump and compress on the server itself, then move the resulting file with `scp`, since a mysqldump piped through the SSH command's stdout into a local file passes through any wrapper that decorates its output (plain `ssh` can allocate a TTY, and older `remote` CLI builds put their banner on stdout), which corrupts a binary stream silently while text looks fine:

```bash
ssh <host> "mysqldump -u USER -pPASS DBNAME --single-transaction --routines --triggers --no-tablespaces 2>/dev/null | gzip > ~/public_html/db_dump.sql.gz && ls -lh ~/public_html/db_dump.sql.gz"
```

Cloudways-style hosts often can't write to `~/` directly, so if the dump command fails, retry against `~/public_html/` (the app directory is usually writable), then `/tmp/` as a last resort before asking the user for a writable path.

Download and verify immediately:

```bash
scp <ssh-alias>:~/public_html/db_dump.sql.gz /tmp/db_dump.sql.gz
gunzip -t /tmp/db_dump.sql.gz
```

If `gunzip -t` fails, the dump likely sits somewhere scp can't reach (a chroot jail) rather than being genuinely corrupt — retry against whichever app-directory path the dump command's `ls -lh` output actually showed.

**Server reached through the `remote` CLI (no SSH alias, often password-only):** download with its SFTP command, which reuses the stored login, so no `sshpass` is needed. It refuses to finish unless the byte count matches the remote file:

```bash
remote --get <server> '~/public_html/db_dump.sql.gz' --to /tmp/
gunzip -t /tmp/db_dump.sql.gz
```

### Step 3: Import Locally

MariaDB dumps commonly fail importing into MySQL 8.x with error 6125 (non-unique column referenced by FK) — a cross-version incompatibility, not a data problem. Dropping the database destroys everything in it, so take the name from the project `.env` (`DB_DATABASE=`). Drop and recreate it, then strip the offending FK before importing:

```bash
docker exec -i <container> mysql -u root -e "DROP DATABASE IF EXISTS <dbname>; CREATE DATABASE <dbname> CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

gunzip -c /tmp/db_dump.sql.gz | sed '/<problematic_fk_name>/d' | (echo "SET FOREIGN_KEY_CHECKS=0;" && cat) | docker exec -i <container> mysql -u root <dbname> --default-character-set=utf8mb4 --force
```

If error 6125 names a different FK than the one already stripped, add that name to the sed filter and repeat (recreate the database first — a partial `--force` import can leave stale rows behind). Then count the tables in the imported database and confirm the number is what the source had; `--force` finishes and reports success on an import that dropped tables along the way.

### Step 4: Post-Import Safety

Reset passwords through Laravel tinker rather than raw SQL — bcrypt hashes contain `$` characters that the shell interprets when passed through a raw `mysql -e` command, so tinker (or the ORM) sidesteps that entirely:

```bash
php <project-path>/artisan tinker --execute="\App\Models\User::query()->update(['password' => bcrypt('secret')]); echo \App\Models\User::count() . ' users updated';"
```

If the project isn't Laravel, use a direct SQL update with a bcrypt hash generated fresh for that call (still avoids the escaping issue).

If the user wants sensitive data truncated, the usual candidates are `personal_access_tokens` (API tokens), `oauth_access_tokens`/`oauth_refresh_tokens`, and `password_resets`/`password_reset_tokens`.

### Step 5: Cleanup and Report

Remove the dump file from both the server and `/tmp/` locally, then report: table count imported, any FKs that had to be stripped and why, password reset confirmation, and — this is the one that actually matters — that the local app now holds production data, so write operations there carry real consequences.
