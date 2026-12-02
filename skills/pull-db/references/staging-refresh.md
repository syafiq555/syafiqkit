# Refreshing a staging server from production

Use when testers want production's latest data on a staging server: the database moves server to server and never lands on this machine. The load itself takes minutes. What goes wrong is everything the staging box held that production does not: its own settings, its test logins, and the test data its test scripts are written around. A database load replaces all three silently, and real customers' rows arrive on a box that may still send mail.

## 1. Compare the two boxes first (read-only)

Snapshot both sides with one script that prints no personal data: the app's code version, active plugins or packages, the names (never values) of the environment or config constants, the on/off switches stored in the database (payment gateway modes, SMS or notification switches, integration push switches, staff copy addresses), API keys and webhooks by label, and row counts. Diff the two. Two kinds of rows matter:

- **Staging-only settings** to save and put back: test payment mode, SMS off, integration test-app ids, the site URL, a hidden-orders guard.
- **Real differences in behaviour**, where staging was running other rules than production. The copy fixes those, so name them to the user.

Settings held in environment files or config constants survive a database load; settings held in database tables come across with production's values. Check which is which per setting: a notification switch can sit in an app config table rather than the options table.

## 2. List what the staging tests need that production lacks

Grep the test scripts (UAT workbooks, their CSV sources, seed scripts) for every login and made-up record they name, and check each one against production. Test logins are often deleted from production before launch, and seeded test records (made-up agents, customers, sales with worked figures) never existed there. **Tell: you checked the settings and not the test scripts' data.** Whatever only staging holds is re-added after the load from the pre-load backup (step 6).

## 3. Make staging safe before any data arrives

1. A full backup of staging, so the whole step can be rolled back.
2. A dump of the staging-only setting rows and API key rows from step 1.
3. **A mail stop that is a file, not a database setting**, so it is already working when the first real customer's row arrives: a WordPress must-use plugin, or a Laravel mail listener or `MAIL_MAILER=log` in the environment file. Allow only test and staff domains. Filter at two points: the recipients before sending, and To, Cc and Bcc at the mailer's last step, so a Bcc another plugin adds later is caught too. Test it once with a blocked and an allowed address.
4. Maintenance mode (WordPress `.maintenance` ignores itself after 10 minutes unless `$upgrading` is set ahead), and stop cron, queue workers and timers.

## 4. Move the dump server to server

Dump on production with `--single-transaction`, gzip it, and stream it straight to staging. When both boxes sit on one internal network, a port that refuses (rather than timing out) means the box is reachable: test with 100 KB first, then listen on staging with `nc -d -l <port> > file < /dev/null` and send from production with `| nc -N <staging-ip> <port>`. The `-d` matters when the listener runs under `sudo -S`: without it, nc sends its stdin, the sudo password, to the sender. Where the boxes can't see each other, use a jump host the team controls. Never route it through this machine where a personal-data rule applies.

Check `gunzip -t` and the dump's final "Dump completed" line before loading.

## 5. Load, then put staging back

- Load the dump into staging's database.
- Put the saved setting rows back by their natural key (`option_name`, a config key), never by primary key: a `REPLACE` carrying the old id deletes whatever production row holds that id.
- Delete production's API keys and webhooks, then re-insert staging's own.
- Turn notification and SMS switches off through the app's own command, so the change is audited.
- Remove production's queued jobs that call outside services (payment re-checks, integration pushes). Move any "since" timestamp that would read production's recent records as overdue to now.
- Replace production's URL in every table, including its JSON-escaped form (`https:\/\/`).
- **Flush the object cache (Redis, Memcached) before any user lookup.** Until then the cache still serves staging's old users, so "username already registered" and a user lookup can both describe rows that no longer exist, and a key attached to that id lands on a real customer.

Keep the box in maintenance until the SMS-off check reads back 0, then lift it, restart the app server and start the timers.

## 6. Re-add the test data

Re-create test logins through the app's own commands, so its hooks build the linked rows (customer records, categories, links). Copy seeded test records from the pre-load backup loaded into a scratch database:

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

Record in the project's task doc: when the copy was taken, what was put back, the mail stop's file path, which test records were re-added, and which were not.
