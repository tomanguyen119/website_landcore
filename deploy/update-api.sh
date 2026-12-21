#!/usr/bin/env bash
# Updates the Lead API to the latest commit of main: backs up the database, publishes, restarts,
# checks /api/health and rolls back to the previous build if the check fails.
# Run as root:  sudo /srv/landcore/repo/deploy/update-api.sh
set -euo pipefail
ROOT=${LANDCORE_ROOT:-/srv/landcore}
BRANCH=${LANDCORE_BRANCH:-main}
as_landcore() { runuser -u landcore -- "$@"; }

as_landcore git -C "$ROOT/repo" fetch --quiet origin "$BRANCH"
as_landcore git -C "$ROOT/repo" reset --quiet --hard "origin/$BRANCH"
if systemctl is-active --quiet landcore-api; then
  echo "backing up the database first"; systemctl start landcore-backup
fi
rm -rf "$ROOT/api/new"
as_landcore env DOTNET_CLI_TELEMETRY_OPTOUT=1 HOME=/var/lib/landcore \
  dotnet publish "$ROOT/repo/api/src/LandcoreWeb.Api" -c Release -o "$ROOT/api/new" --nologo -v quiet

systemctl stop landcore-api || true
rm -rf "$ROOT/api/previous"
[ -d "$ROOT/api/current" ] && mv "$ROOT/api/current" "$ROOT/api/previous"
mv "$ROOT/api/new" "$ROOT/api/current"
systemctl start landcore-api           # new migrations (if any) run here; they only add, never drop data

for i in $(seq 1 30); do curl -fsS http://127.0.0.1:5091/api/health > /dev/null && { echo "API is healthy"; exit 0; }; sleep 2; done
echo "API did not become healthy – rolling back" >&2
journalctl -u landcore-api -n 40 --no-pager >&2 || true
if [ -d "$ROOT/api/previous" ]; then
  systemctl stop landcore-api; rm -rf "$ROOT/api/failed"; mv "$ROOT/api/current" "$ROOT/api/failed"; mv "$ROOT/api/previous" "$ROOT/api/current"; systemctl start landcore-api
fi
exit 1
