#!/usr/bin/env bash
# Starts a small sharded cluster on this machine for Lab Extra 02 (Linux, macOS or WSL):
#   configRS  config server replica set   localhost:27019
#   shard1RS  first shard (one member)    localhost:27020
#   shard2RS  second shard (one member)   localhost:27021
#   mongos    router                      localhost:27017 (MONGOS_PORT to change)
# Needs mongod, mongos and mongosh on PATH. Data and logs go to ./cluster, which git ignores.
# Stop it with ./stop_cluster.sh (npm run cluster:stop).
set -euo pipefail
cd "$(dirname "$0")"

ROOT="${CLUSTER_DIR:-$PWD/cluster}"
MONGOS_PORT="${MONGOS_PORT:-27017}"
mkdir -p "$ROOT/logs"

for tool in mongod mongos mongosh; do
  command -v "$tool" >/dev/null || { echo "$tool is not on PATH" >&2; exit 1; }
done

shell() { mongosh --quiet --port "$1" --eval "$2"; }

wait_for() {
  for _ in $(seq 1 60); do
    shell "$1" 'db.adminCommand({ ping: 1 }).ok' >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "Nothing answered on port $1, see $ROOT/logs" >&2
  exit 1
}

# start_replica_set <name> <port> <--configsvr|--shardsvr>
start_replica_set() {
  local name=$1 port=$2 role=$3
  mkdir -p "$ROOT/$name"
  mongod --replSet "$name" "$role" --port "$port" --bind_ip localhost \
    --dbpath "$ROOT/$name" --logpath "$ROOT/logs/$name.log" --fork >/dev/null
  wait_for "$port"
  local extra=""
  [ "$role" = "--configsvr" ] && extra="configsvr: true,"
  shell "$port" "try { rs.status() } catch (e) {
    rs.initiate({ _id: '$name', $extra members: [{ _id: 0, host: 'localhost:$port' }] })
  }" >/dev/null
  for _ in $(seq 1 60); do
    [ "$(shell "$port" 'db.hello().isWritablePrimary')" = "true" ] && return 0
    sleep 1
  done
  echo "$name did not elect a primary" >&2
  exit 1
}

start_replica_set configRS 27019 --configsvr
start_replica_set shard1RS 27020 --shardsvr
start_replica_set shard2RS 27021 --shardsvr

mongos --configdb configRS/localhost:27019 --port "$MONGOS_PORT" --bind_ip localhost \
  --logpath "$ROOT/logs/mongos.log" --fork >/dev/null
wait_for "$MONGOS_PORT"

shell "$MONGOS_PORT" '
  for (const shard of ["shard1RS/localhost:27020", "shard2RS/localhost:27021"]) {
    sh.addShard(shard);
  }
  printjson(db.adminCommand({ listShards: 1 }).shards.map((s) => s._id));
'
echo "Sharded cluster ready: mongodb://localhost:$MONGOS_PORT"
