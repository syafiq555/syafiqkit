# Test rig {#test-rig}

A local copy of the server: real Traefik, a throwaway database, the app's real compose file. Names start with `roll-` so the clean-up touches nothing else. Keep the rig's files in a new folder under `/tmp`, and work from a worktree, since the rig writes an env file beside the compose file.

## Set up {#set-up}

```bash
docker network create web                     # the name Traefik uses on the server; stop if it already exists here for something else
docker network create roll-database
docker run -d --name roll-mysql --network roll-database --network-alias mysql -e MYSQL_ROOT_PASSWORD=x -e MYSQL_DATABASE=app mysql:8
docker run -d --name roll-traefik --network web -p 18443:443 -v /var/run/docker.sock:/var/run/docker.sock:ro traefik:v3 \
  --entrypoints.web.address=:80 --entrypoints.websecure.address=:443 \
  --providers.docker.exposedbydefault=false --providers.docker.network=web \
  --certificatesresolvers.letsencrypt.acme.storage=/acme.json \
  --certificatesresolvers.letsencrypt.acme.caserver=https://127.0.0.1:1/dir \
  --certificatesresolvers.letsencrypt.acme.httpchallenge.entrypoint=web
```

The certificate address is deliberately dead: with the real domain in the labels, a live one would ask Let's Encrypt for certificates and use up the domain's limit. Use the resolver, entry point and network names the server uses. An `override.yml` renames the external database network to `roll-database`.

Build the old image from the live commit and the new one from the worktree, then thin test images on top: a page that sleeps 20 seconds (running requests), a file whose text names the version, and one image with a migration that throws. Tag them `IMAGE:v1`, `IMAGE:v2`, `IMAGE:bad`.

Start the old version from **the server's own compose file**, copied down, with only the image and env file swapped. That is what makes the first switch a true test.

## Run {#run}

The script needs Linux tools (`flock`), so on a Mac it runs in a container. A small `docker` wrapper earlier on the PATH that ignores `pull` lets it use local images: `[ "$1" = pull ] && exit 0; exec /usr/local/bin/docker "$@"`.

```bash
python3 scripts/probe.py 130 https://app.example.com --connect 127.0.0.1:18443 /up@0.05 /a-session-page /slow@0.2 &
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v "$WORKTREE:$WORKTREE" -v "$RIG:$RIG" -w "$WORKTREE" \
  -e COMPOSE_PROJECT_NAME=roll -e COMPOSE_FILE=docker-compose.yml:$RIG/override.yml \
  docker:cli sh -c "apk add -q bash && PATH=$RIG/bin:\$PATH bash ./deploy.sh v1"
wait
```

The first switch takes up to two minutes, since the old health check is slow to fail; later ones about 50 seconds. Probe a little longer than the switch.

| Case | Passes when |
|---|---|
| Today's way, `up -d --force-recreate` | It fails: that is the figure for "before", and proof the probe can see an outage |
| Old setup to `v1` | 0 failed |
| `v1` to `v2`, a form opened before and sent after | 0 failed, the form is accepted |
| `v1` to `v2` with a job running longer than the drain | The job finishes and the queue is empty |
| `bad` | The script exits 1, the old version serves, 0 failed |
| A version that turns unhealthy just after it was ready | The script exits 1 and the old one goes on serving |
| `previous` | The version file shows `v1`, 0 failed |
| Second container started by hand, then the script | One container left: this is a retry after a dropped connection |

Test the job with a real queued job that runs an outside program (`sleep`), and check that it was running before the deploy started: a job that never got queued looks like one that was cut.

In zsh write `"${IMAGE}:v1"`, because `$IMAGE:l...` is read as a modifier.

## Clean up {#clean-up}

Remove the `roll-` containers, networks and volumes, the `web` network if this rig made it, the test images, the env file in the worktree and the rig folder.
