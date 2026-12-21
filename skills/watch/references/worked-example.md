# Watch job prompt for sheets

## The scheduled prompt

The prompt opens `watch check:`, names each sheet's id, and says: "`drive_file_get` each. If this conversation holds no earlier `modifiedTime` for a sheet, a read fails, or any `modifiedTime` differs from the one held, invoke the Skill tool with `syafiqkit:watch` and <the user's wording>. Otherwise reply one quiet line giving each sheet's `modifiedTime`, and stop."

The times in each quiet line keep the baseline visible through a compaction summary.

A watched Chat space joins the same prompt: `messages_list` on it with `since` set to the newest message time held, as an ISO timestamp with offset (the tool takes `1h`, `7d` or a timestamp, not `20m`), and a message newer than the one held (compared by its `message:` name, since `since` can list the held one again) counts as moved, and invokes the skill as a sheet change does. As for a sheet, no message held or a failed read counts as moved too; the first `since` is the newest message time from the setup read, and the quiet line also gives each space's newest message time.

An alert route in the user's wording stays out of the job too: args that only name one ("use telegram") become a plain "watch <the sheets>".
