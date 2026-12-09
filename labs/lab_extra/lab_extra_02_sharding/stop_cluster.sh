#!/usr/bin/env bash
# Stops the cluster started by ./start_cluster.sh: the router first, then the shards and the
# config servers. Add --clean to delete ./cluster (its data and logs) as well.
set -uo pipefail
cd "$(dirname "$0")"

ROOT="${CLUSTER_DIR:-$PWD/cluster}"
MONGOS_PORT="${MONGOS_PORT:-27017}"

for port in "$MONGOS_PORT" 27020 27021 27019; do
  # shutdown closes the connection, so mongosh reports an error even when it worked
  mongosh --quiet --port "$port" --eval 'db.adminCommand({ shutdown: 1, force: true })' \
    >/dev/null 2>&1 || true
done
echo "Cluster stopped"

if [ "${1:-}" = "--clean" ]; then
  rm -rf "$ROOT"
  echo "Removed $ROOT"
fi
