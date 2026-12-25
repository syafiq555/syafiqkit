---
name: rolling-deploy
description: >
  Stop deploys taking a Docker app behind Traefik down: start the new version beside the old one, swap
  when healthy, go back a version. Use whenever pushing or restarting causes 502s or downtime, even if
  unnamed. Phrases: "don't let the system go down when deploying", "zero downtime". Not running a
  release (ship).
---

# Rolling Deploy

`docker compose up -d` stops the old container before the new one is ready, so every deploy is an outage: 10 to 15 seconds each on the two apps this came from. Here the new version starts beside the old one, takes over once it is healthy, and is thrown away if it never gets there. The job is done when a deploy to the real site, with requests running all through it, fails none.

It fits a Docker Compose service on one server behind Traefik. nginx-proxy works on the same idea but is untested here. An app that publishes its own `ports:`, or that must never run twice (a chat login, a single-writer file), can't overlap: say so, leave that service out, and for `ports:` offer to put Traefik in front first. A worker on the same image as the site is not swapped by the script: after it, run `docker compose up -d --no-deps <worker>`, with a `stop_grace_period` long enough for its jobs.

## 1. Measure first

Read the app's deploy docs, then its workflow, compose file, Dockerfile, entrypoint, process manager and scheduled jobs, plus the compose file **on the server**, which can differ from git. Then settle:

- **How long is it down now?** Traefik's access log holds the failed requests around past deploys; without one, test today's setup in the rig (step 4).
- **How many deploys carry no code?** `git log` over a few days. Docs, tests and task notes need no deploy, so `paths-ignore` in the workflow can remove most of the outages by itself. Check first that nothing in the build or the app reads those paths.
- **Room for two:** memory for a second copy, disk for two or three images.
- **Is the image built on the server?** The script needs one from a registry, so that build moves to CI first. It also leaves the server's CPU to visitors.

## 2. What two running versions share

This is where the work is; the swap itself is a script. Go through 📖 `references/two-versions.md` for this app: migrations, sessions, page files, scheduled jobs, queue jobs, container name. Each has a cheap fix, and each one missed is a fault visitors or staff meet, not one a deploy log shows.

## 3. Build it

1. Copy `scripts/deploy.sh` into the repo and fill in the block at its top. In a shared checkout, work in a worktree.
2. **Compose file:** a registry `image:` at `:latest` (the script moves that tag itself), no `container_name`, `stop_grace_period` equal to `STOP_SECONDS`, and a health check every 5 seconds with about 6 retries, so a busy moment does not drop the only container. `HEALTH_TOOL` is the program that check runs (curl, wget). Keep the `traefik.*` labels exactly as the live container has them: Traefik drops the route while two containers disagree. A label change ships on its own at a quiet time the user agrees to, with `docker compose up -d`, since the script would leave the route dropped for the whole overlap.
3. **Entrypoint:** migrate and cache before anything serves, so a failed migration means the new version never takes visitors.
4. **Workflow:** build and push the image tagged with the full commit and labelled `org.opencontainers.image.revision`, then run `./deploy.sh <commit>` on the server with `< /dev/null`, since commands inside it would eat a script piped over ssh. Refuse a commit that is an ancestor of the live one, or re-running an old run puts old code back. Limit it to the deploy branch, one run at a time, never cancelled midway.
5. Where the server has a checkout, the workflow pulls before running the script. Where it has none, it copies `deploy.sh` and the compose file over each time. Back up the server's own copies before the first run.

## 4. Prove it before pushing

Run old to new, new to new, a broken migration, and `previous`, with requests going all the time, on this computer: 📖 `references/test-rig.md`. The first switch is the riskiest and the one people forget, because the old container was built without any of this. Have someone who did not write it review the diff, since the script restarts a live site.

## 5. Go live

The push restarts a live service, so it waits for the user's yes, with the rig's figures in front of them. If they want to skip the rig, name the cases left unproven, the first switch above all, and let them decide. Check that no paid or long job is running, then push with `scripts/probe.py` going against the real address until the workflow ends. Afterwards read back the live commit, the volumes, one setting from the env file, the pending migrations and the scheduled jobs from the new container.

Write into the project's docs: how a deploy works now, `./deploy.sh` to restart, `./deploy.sh previous` to go back one version (`./deploy.sh <full commit>` for an older one, once that code is checked against today's database), that `docker compose up -d` causes an outage, and that a migration must work with the code already running. Then search the repo for the old restart command, in alert emails and runbooks too: one left behind takes the site down the next time someone follows it.

When a version fails on the server, the old one is still serving and `:latest` points at it again, but any migration that ran stays: read the lines the script printed, then fix forward.

Tell the user the seconds down before, the failed requests now, and what still causes a gap.
