# What two running versions share {#two-versions}

For about a minute both versions answer visitors, and the old one may finish work for longer. Check each row against the app; the last column is how it was missed or found on a real app.

| Shared | What goes wrong | Fix | Seen |
|---|---|---|---|
| Database | Old code meets the new schema, and stays on it if the new version fails to start | Adding is safe. Drop or rename a column one deploy after the code stops using it | Rule only, nothing enforces it |
| Web sessions kept in files | A form opened on one version fails on the other | Sessions in the database or Redis | `SESSION_DRIVER=file` in the live env file; set in the compose file, which overrides it |
| Hashed build files (`app-3f2a.js`) | A page from one version asks the other for a file it lacks; tabs opened before the deploy break too | Set `BUILD_FILES` and `KEPT_FILES` (a folder on a shared volume), have the entrypoint copy its own files there and delete those over 14 days old, and let the web server fall back to that folder | An age limit alone deleted the outgoing version's files after two quiet weeks, so the script also copies them as it leaves |
| Files that keep their address (`/logo.css?v=2`) | The old container answers the new address with the old file, and browsers cache it | Set `SAME_ADDRESS_FILES` | Cached for 30 days |
| Scheduled jobs | Both schedulers run the same job | Laravel: `onOneServer()` on each, with a cache both share (database or Redis, not file) | The switch from the old setup still has one scheduler without it, so avoid the minute of a job that must not run twice |
| Queue jobs | The old worker is killed mid-job and the job runs again, paying any outside service twice | Below | Had happened on every deploy, unseen |
| New job classes | The old worker picks up a job its code does not know | Ship the class one deploy before dispatching it | Rule only |
| The container's name | Two containers can't share one, and `docker exec <name>` in docs, cron and CI stops working | Drop `container_name`; set `NAME` to rename the survivor | Search the server and other repos for the name, not just this one |
| Other services in the compose file | A second copy of something that must be single | The script touches only `SERVICE` | A WhatsApp link that would have logged its owner out |

## Letting work finish {#finish-work}

Three limits nest, outermost largest: `STOP_SECONDS` and `stop_grace_period` > the process manager's stop wait > the longest job's own time limit. The queue's retry delay stays above that limit too, or a running job is handed to a second worker.

- **PHP needs the `pcntl` extension**, which the official images leave out. Without it a Laravel worker cannot hear a stop and dies at once, and no job `$timeout` ever fires; nothing reports either. Check the live container with `php -m`. Adding it switches those time limits on, so compare each job's limit with its longest honest run first, and make sure a timeout on your side is not charged to the user.
- **supervisor:** `stopasgroup=false` on the worker, or the stop also ends the ffmpeg or other program inside the job. Keep `killasgroup=true`. nginx and php-fpm get `stopsignal=QUIT` with a stop wait.
- **php-fpm:** `process_control_timeout` defaults to 0, which cuts running requests even on a polite stop. Set it to the longest request.

The outgoing container of the very first switch has none of this. Its running requests get the script's 15 seconds, and a job running then is cut as it always was, so pick a moment when the queue is empty.
