#!/usr/bin/env bash
# Swap the app container with no gap: the new one must be healthy before the old one leaves.
# Run on the server, in the folder holding docker-compose.yml:
#   ./deploy.sh <tag>      pull that image from the registry and switch to it (what CI runs)
#   ./deploy.sh            same version again, picking up an edited env file
#   ./deploy.sh previous   go back to the version before this one (database changes stay)
set -euo pipefail
cd "$(dirname "$0")"

# --- Set for this app -------------------------------------------------------
IMAGE=ghcr.io/OWNER/APP
SERVICE=app
# Name the surviving container gets, for commands that use one; empty keeps compose's numbered name
NAME=
# The program the health check runs, inside the container; taking it away is how the old one says it is leaving
HEALTH_TOOL=/usr/bin/curl
# Above the longest time a request or queue job may still need, and above the service's own stop wait
STOP_SECONDS=60
# Folder in the image whose files keep the same address between versions (/x/logo.css?v=2); empty for none
SAME_ADDRESS_FILES=
# Hashed build output and the shared-volume folder that keeps it for open tabs; both empty for none
BUILD_FILES=
KEPT_FILES=
# ----------------------------------------------------------------------------
TAG="${1:-}"
READY_SECONDS="${READY_SECONDS:-300}"

exec 9> "/tmp/$(basename "$PWD")-deploy.lock"
flock 9

health() { docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{end}}' "$1" 2>/dev/null || true; }
drop_pulled_tag() {
    case "$TAG" in ""|previous|latest) ;; *) docker rmi "$IMAGE:$TAG" > /dev/null 2>&1 || true ;; esac
}
new_ok() { [ "$(health "$new")" = healthy ] && [ "$(docker inspect -f '{{.RestartCount}}' "$new")" = 0 ]; }
# Waits this many seconds, or fails at once if the new version stops being well
watch_new() { for _ in $(seq "$1"); do new_ok || return 1; sleep 1; done; }
image_id() { docker image inspect -f '{{.Id}}' "$1" 2>/dev/null || true; }

docker compose rm -f "$SERVICE" > /dev/null 2>&1 || true
running=$(docker compose ps -q "$SERVICE")
healthy=""
for id in $running; do
    [ "$(health "$id")" = healthy ] && healthy="$healthy $id"
done
if [ -n "$healthy" ]; then
    for id in $running; do
        [[ "$healthy" == *"$id"* ]] || { echo "Removing a leftover from an unfinished deploy: ${id:0:12}"; docker stop -t "$STOP_SECONDS" "$id" > /dev/null; docker rm -f "$id" > /dev/null; }
    done
    running=$healthy
fi

current=""
for id in $running; do current=$(docker inspect -f '{{.Image}}' "$id"); done
before_previous=$(image_id "$IMAGE:previous")

case "$TAG" in
    "") target=${current:-$(image_id "$IMAGE:latest")} ;;
    previous) target=$before_previous ;;
    *)
        docker pull --quiet "$IMAGE:$TAG"
        target=$(image_id "$IMAGE:$TAG")
        ;;
esac
[ -n "$target" ] || { echo "No image to run for '${TAG:-the current version}'"; exit 1; }
docker tag "$target" "$IMAGE:latest"

new=""
ready=""
undo() {
    [ -z "$ready" ] || return 0
    [ -z "$new" ] || docker rm -f "$new" > /dev/null 2>&1 || true
    [ -z "$current" ] || docker tag "$current" "$IMAGE:latest"
    [ -z "$before_previous" ] || docker tag "$before_previous" "$IMAGE:previous"
    drop_pulled_tag
    echo "Not deployed.${running:+ The old version is still serving.}"
}
trap undo EXIT

for id in $running; do
    image=$(docker inspect -f '{{.Image}}' "$id")
    [ "$image" = "$target" ] || current=$image
    [ -z "$KEPT_FILES" ] || docker exec "$id" sh -c "mkdir -p '$KEPT_FILES' && cp -R '$BUILD_FILES/.' '$KEPT_FILES/'" || true
done

count=$(wc -w <<< "$running")
docker compose up -d --no-deps --no-recreate --scale "$SERVICE=$((count + 1))" "$SERVICE"

for id in $(docker compose ps -aq "$SERVICE"); do
    [[ "$running" == *"$id"* ]] || new=$id
done
[ -n "$new" ] || { echo "The new container was not created"; exit 1; }
[ -n "$(health "$new")" ] || { echo "The new container has no health check, so nothing can say when it is ready"; exit 1; }

echo "Waiting for ${new:0:12} to be ready"
deadline=$((SECONDS + READY_SECONDS))
until [ "$(health "$new")" = healthy ]; do
    restarts=$(docker inspect -f '{{.RestartCount}}' "$new")
    if [ "$SECONDS" -ge "$deadline" ] || [ "$restarts" -gt 0 ]; then
        echo "The new version did not start. Its last lines:"
        docker logs --tail 60 "$new" 2>&1 || true
        exit 1
    fi
    sleep 2
done
if [ -n "$current" ] && [ "$current" != "$target" ]; then
    docker tag "$current" "$IMAGE:previous"
fi
echo "Ready"
if ! watch_new 15; then
    echo "The new version failed just after it was ready. Its last lines:"
    docker logs --tail 60 "$new" 2>&1 || true
    exit 1
fi
ready=1

for id in $running; do
    # A page file keeps its address between versions and is cached for 30 days, so the old container must not answer with its own
    [ -z "$SAME_ADDRESS_FILES" ] || docker cp "$new:$SAME_ADDRESS_FILES" - | docker cp - "$id:$(dirname "$SAME_ADDRESS_FILES")" || true
done

for id in $running; do
    if [ -n "$(health "$id")" ]; then
        # Without the tool its health check fails, so Traefik stops sending visitors here while the site still answers
        docker exec -u 0 "$id" mv "$HEALTH_TOOL" "$HEALTH_TOOL.off" || {
            echo "Could not take $HEALTH_TOOL from the old container. Both versions are serving: fix HEALTH_TOOL and run this again."
            exit 1
        }
        for _ in $(seq 150); do
            [ "$(health "$id")" = healthy ] && watch_new 1 || break
        done
        watch_new 15 || true
    else
        echo "The old container has no health check, so visitors may meet an error for a second or two as it stops"
    fi
    if ! new_ok; then
        docker exec -u 0 "$id" mv "$HEALTH_TOOL.off" "$HEALTH_TOOL" 2> /dev/null || true
        for _ in $(seq 60); do
            [ "$(health "$id")" != healthy ] || break
            sleep 1
        done
        # Time for Traefik to take the old one back and drop the failed one
        sleep 5
        echo "The new version failed after it was ready, so the old one stays. Its last lines:"
        docker logs --tail 60 "$new" 2>&1 || true
        ready=""
        exit 1
    fi
    # A queue job already running gets this long to finish
    docker stop -t "$STOP_SECONDS" "$id" > /dev/null
    docker rm "$id" > /dev/null
    echo "Old container ${id:0:12} removed"
done

if [ -n "$current" ] && [ "$current" != "$target" ]; then
    if [ -n "$before_previous" ] && [ "$before_previous" != "$target" ] && [ "$before_previous" != "$current" ]; then
        docker rmi "$before_previous" > /dev/null 2>&1 || true
    fi
fi
drop_pulled_tag

if [ -n "$NAME" ] && [ "$(docker inspect -f '{{.Name}}' "$new")" != "/$NAME" ]; then
    docker rename "$new" "$NAME"
fi
docker compose ps "$SERVICE"
