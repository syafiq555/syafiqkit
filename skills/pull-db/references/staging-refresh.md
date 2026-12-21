# Refreshing a staging server from production

Use when testers want production's latest data on staging: the database moves server to server and stays off this machine. Run the skill's data-rule check (Step 1 of `SKILL.md`) first: a personal-data rule can forbid real customers on a test server too, not only on this machine. The load takes minutes. What goes wrong is what staging held that production lacks: its settings, test logins and the test data its scripts rely on. A load replaces all three silently, and real customers' rows arrive on a box that may still send mail.

## 1. Compare the two boxes first (read-only)

Snapshot both sides with one script that prints only non-personal data: code version, active plugins or packages, names only (no values) of environment or config constants, database-stored on/off switches (payment gateway modes, SMS or notification switches, integration push switches, staff copy addresses), API keys and webhooks by label, and row counts. Diff the two. Two kinds of rows matter:

- **Staging-only settings** to save and put back: test payment mode, SMS off, integration test-app ids, the site URL, a hidden-orders guard.
- **Real behaviour differences**, where staging ran other rules than production. The copy fixes those, so name them to the user.

Settings in environment files or config constants survive a load; settings in database tables arrive with production's values. Check per setting: a notification switch can sit in an app config table rather than the options table.

## 2. List what the staging tests need that production lacks

Grep the test scripts (UAT workbooks, their CSV sources, seed scripts) for every login and made-up record they name, and check each against production. Test logins are often deleted from production before launch, and seeded test records (made-up agents, customers, sales with worked figures) never existed there, so a check of the settings alone misses them. Whatever only staging holds is re-added after the load from the pre-load backup (step 6).

## 3. Make staging safe before any data arrives

1. A full backup of staging, for rollback.
2. A dump of the staging-only setting and API key rows from step 1.
3. **A mail stop that is a file, not a database setting**, working before the first real customer's row arrives: a WordPress must-use plugin, or a Laravel mail listener or `MAIL_MAILER=log` in the environment file. Allow only test and staff domains. Filter at two points: recipients before sending, and To, Cc and Bcc at the mailer's last step, which catches a Bcc another plugin adds later. Test once with a blocked and an allowed address.
4. Maintenance mode, and stop cron, queue workers and timers. WordPress ignores `.maintenance` after 10 minutes, so write a future timestamp into it: `<?php $upgrading = time() + 3600;`.

## 4. Move the dump server to server

Dump on production with `--single-transaction`, gzip it, and stream it straight to staging. When both boxes share an internal network, a port that refuses (rather than timing out) means the box is reachable: test with 100 KB first, then listen on staging with `sudo -S sh -c 'nc -d -l <port> > file < /dev/null'` and send from production with `| nc -N <staging-ip> <port>`. Keep the redirect inside `sh -c`, or it takes sudo's own stdin and the password never arrives; `-d` stops nc sending its stdin to the sender. The listener takes the first connection from any host, so start the sender straight away and compare `sha256sum` on both ends. If the boxes can't see each other, use a jump host the team controls. Where a personal-data rule applies, never route the dump through this machine (unenforced).

Check the checksum, `gunzip -t` and the dump's final "Dump completed" line before loading.

## 5. Load, then put staging back

- Load the dump into staging's database.
- **Flush the object cache (Redis, Memcached) straight away, before any app command or lookup.** Until then it serves staging's old settings and users: an app command that compares against the cached value skips its write ("no change") while the database keeps production's value, "username already registered" describes rows that no longer exist, and a key attached to that id lands on a real customer. Read switches back with direct SQL, which sidesteps the cache.
- Put the saved setting rows back by their natural key (`option_name`, a config key) rather than primary key, since a `REPLACE` carrying the old id deletes whatever production row holds that id.
- Delete production's API keys and webhooks, then re-insert staging's own.
- Turn notification and SMS switches off through the app's own command, so the change is audited.
- Remove production's queued jobs that call outside services (payment re-checks, integration pushes). Move any "since" timestamp that would read production's recent records as overdue to now.
- Replace production's URL in every table, including its JSON-escaped form (`https:\/\/`).
- Flush the object cache again after these writes.

Keep the box in maintenance until the SMS-off check reads back 0 in SQL, then lift it, restart the app server, start the timers and delete the dump file.

## 6. Re-add the test data

Re-create test logins through the app's own commands, so its hooks build linked rows (customer records, categories, links). Copy seeded test records from the pre-load backup, loaded into a scratch database:

- one SQL transaction
- each id moved by an offset past production's highest
- references between the copied rows remapped by the same offsets
- references to rows outside the copied set set to NULL
- unique generated values (customer numbers built from the row id) rebuilt from the new id

Before copying, check for clashes on every unique column against production. Drop the scratch database afterwards.

## 7. Verify by reading back

- Run step 1's comparison again: only the intended staging-only differences remain.
- Send a mail to a blocked and an allowed address.
- Read through each integration key staging keeps and confirm it sees nothing it should not (an orders feed returning `[]`).
- Check every test password with the app's own password check.
- Run the app's own calculation over the seeded records and compare each worked figure the test scripts quote.

Record in the task doc: copy date, what was put back, the mail stop's file path, which test records were re-added and which were not.
