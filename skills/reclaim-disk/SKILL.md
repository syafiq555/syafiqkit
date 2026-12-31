---
name: reclaim-disk
description: >
  Free space on this Mac: measure what uses disk, plan caches and build output that rebuild, clear only what they confirm. Use whenever the Mac is low on room or someone asks what takes it. Phrases: "disk is full", "free up space", "what's eating my disk". Not for docs or a server's disk.
---

# Reclaim Disk

Free the most space for the least risk. Almost all of a developer's disk is things that rebuild themselves, so the job is telling those apart from the few things that don't.

The commands and paths here are macOS ones, so on another OS say so and stop. Skip silently any tool that isn't installed.

## 1. Measure before deleting

The number the user feels is free space on the Data volume, so start there (`df -h /System/Volumes/Data` on macOS; `/` reports only the sealed system volume). Five or six items usually fill most of it, so to find them, size the top of the home folder (dot folders such as `~/.cache` included), `~/Library` one level down, and every projects folder the user works in (ask or look for `~/Herd`, `~/code`, `~/Projects`, `~/dev`), sorted by size. A `du` over the whole home folder can run for minutes, so send one call per large folder, side by side, a few at a time.

The rest hides in kinds of thing no single folder shows, so total those too and give each a row: `node_modules` and build folders across all repos, rendered frames, AI model caches, old temp folders in `/private/tmp`, chat and session history. Otherwise the user has to ask what else is big in total.

`du` on a Docker VM disk (`Docker.raw`) reports blocks actually used, while `ls` shows the sparse maximum, so quote the `du` figure. Size what sits outside home too (`/Applications`, `/Library`, `/opt`, `/private/var/vm`; leave `/private/var/folders`, where cloned app copies read as terabytes). Together with home it should roughly add up to the volume's used figure; a large gap points at Time Machine local snapshots (`tmutil listlocalsnapshots /`) or iOS simulator runtimes, about 8 GB each and stored outside home (`xcrun simctl runtime list -v`). Swap shares the same free space and grows over weeks without a restart (28 GB after 20 days on a 24 GB Mac), so read the VM volume too (`df -h /System/Volumes/VM`, `sysctl vm.swapusage`, `uptime`); a large figure there makes "restart" the plan's first recommendation. The opposite sign, a folder whose `du` is larger than the disk, means APFS clones that share blocks: say the gain is unknown, since the gap gives no estimate.

A deleted file is gone, with no Trash to recover it from, so nothing that deletes (an `rm`, `clean` or `prune`, an app's cleanup job, a snapshot thin) runs before the user has seen the plan and picked (unenforced). Show the plan as one table (item, size, class from step 2, what the user will notice afterwards) and collect their pick of batches in one question. An item earns its row once its size, its in-use check and the trap in its `references/ecosystems.md` row are settled, since "not yet checked" asks the user to approve a guess; group small caches so the table stays near ten rows, and list what you left out in one line. At almost no free space, some cleanup commands fail for lack of room, so make emptying the Trash or deleting a downloaded installer the plan's first row, and wait for a yes, since that deletes too.

## 2. Three classes, three rules

Calling an item "regenerable" sets its label; the user still picks before it is deleted.

**Regenerable: offer it in batches.** Package-manager caches, build output, IDE and simulator derived data, Docker build cache and unused images. The cost is a re-download or a slower next build. A repo's build folder may hold more than build output: release bundles, keys and local databases are often gitignored too, so `git check-ignore` alone does not show that a folder rebuilds. Look inside before it goes in the plan. A private-registry image needs credentials to pull again and one built on this Mac may have no other copy, so list the Docker images that would go. 📖 `references/ecosystems.md` has the command per tool and the trap each one carries.

**App-owned temp files: let the app delete them.** A web app's temp folder of generated PDFs or exports often already has a cleanup job that runs on a scheduler, and the scheduler never runs on a laptop, so the folder grows for months. The job deletes for good wherever the app's configuration points it, so before running it, find it (grep the scheduler for "temp" or "cleanup") and read it: confirm it deletes only from the local folder you measured, and that the app's environment doesn't point its storage disk or database at a shared or remote server. Once that holds, give it a row in the plan, and when the user picks it, run it once (`php artisan tinker --execute='dispatch_sync(new App\Jobs\X)'`, or the framework's equivalent), since that applies the app's own retention rule instead of inventing one, and leaves anything the app still considers live.

**Data: report, and ask item by item.** Nothing rebuilds these: Docker volumes (local databases live there), an app's uploaded-files storage, iPhone backups (`~/Library/Application Support/MobileSync/Backup`), Photos, Mail and chat apps' media, the Trash, Claude Code's `~/.claude/projects` and `file-history` (conversation resume and rewind), a repo's uncommitted work, and anything personal in Downloads or Documents: DB dumps, archives, project zips. List these with size and date for the user to choose one by one. A name can mislead (a folder under `storage/app` is usually customer uploads), so judge by what is inside.

## 3. Doing it safely

**Before and while deleting.** A daemon, a build or an open simulator may be using a tool's cache, so check what is running before clearing it (`pgrep -f <tool>`, `lsof +D <folder>`). If something is using it, leave the item, say what holds it, and clear it once the user has closed that. `flutter clean` and `rm -rf node_modules` leave tracked files alone, so a repo's uncommitted edits survive them, but say the repo had some.

Anything another file can name (a simulator or emulator, a test database, a backup folder, a Downloads file) may be something a project still needs, and deleting it cannot be undone, so first grep the user's docs, env files, test configs and scripts for its name or id, feeding the list itself to grep (`grep -rhowFf names.txt --exclude='*.jsonl' --exclude-dir=node_modules <projects folders> ~/.claude`, piped to `sort -u`; `names.txt` holds one name a line and sits outside those folders, and session transcripts are left out since they repeat every name you listed): a pattern you write to describe the names misses some (one missed every name with two underscores, and six databases the projects' tests needed were dropped). Keep what a project still uses, or fix the note in the same pass, so a later session doesn't follow a recipe to something that is gone.

A document in a temp folder may be the only copy, so search the projects folders for a file of the same name and compare hashes (`shasum -a 256`); with no match, hold it for the user. A copy in the Trash is not a safe one. Where the project's git ignores that file type, `git log` may still hold the source it was built from, so look there before telling the user it exists nowhere else.

Docker's `--volumes` flag would delete the local databases, so prune build cache and unused images only. Pruning needs the Docker daemon, so if it was off, start it for the prune and quit it afterwards, leaving it as you found it.

**Between batches.** Every report states free space before and after, in GB, so re-run the `df` from step 1 after each batch. Check the item is gone too: macOS puts a special space before AM/PM in screenshot and recording names, so a typed name misses the file (`11.34.47?PM.mov` matches it). macOS can take a minute or more to hand space back after a large delete, so re-measure before calling a batch a disappointment. Current Docker Desktop hands freed space back to macOS by itself, so re-measure `Docker.raw` with `du` after a short wait before reaching for older reclaim recipes.

When an approved batch is paused for a reason (a busy disk, a restart coming), resume it once the reason is gone: time a handful, and finish it if they run well, rather than leaving the rest for the user to ask about.

## 4. Stopping it coming back

A large item usually grew for a reason that will fill it again: a temp folder whose cleanup needs a scheduler, a plugin or tool cache with no pruning, an AI tool's cache of old versions. Each is usually a one-line fix, worth more than the space, so find what made each one grow and name the fix and its owner rather than only deleting.

For a recurring sweep across many repos, Mole (`github.com/tw93/Mole`, `mo clean --dry-run`, then `mo purge` for `node_modules`, `build`, `.dart_tool` and the like) is the community's current tool of choice. It deletes permanently, not to Trash, and `clean` empties the Trash unless told otherwise, so run `mo clean --dry-run` and `mo purge --dry-run` first, and leave out any repo whose `build` holds a release (the Flutter row in `references/ecosystems.md`).

## Report

The user should see what changed and what is still theirs to decide. Lead with free space before and after. Then one table: what was cleared (the path or command, so the user can tell later what went), size freed, what the user will notice (slower first build, a re-download, `npm install` before a repo runs). Then what was deliberately kept and why, and anything still waiting for the user's call.
