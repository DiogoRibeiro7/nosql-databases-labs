#!/usr/bin/env bash
# Runs every lab script (mongosh and Node.js) against a live MongoDB and
# reports the ones that fail. Used by CI; instructors can run it locally with
#   MONGODB_URI=mongodb://localhost:27017 bash scripts/check_lab_scripts.sh [lab01 lab02 ...]
#
# Each check runs from the repository root unless a directory is given, so the
# commands match the ones documented in the lab READMEs. A script fails when it
# exits non-zero (mongosh does so on any uncaught error).

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
URI="${MONGODB_URI:-mongodb://127.0.0.1:27017}"
TIMEOUT="${CHECK_TIMEOUT:-600}"
SELECTED=("$@")

failures=()
passes=0

selected() {
  [ ${#SELECTED[@]} -eq 0 ] && return 0
  local lab
  for lab in "${SELECTED[@]}"; do [ "$lab" = "$1" ] && return 0; done
  return 1
}

# check <lab> <label> <dir relative to root> <command...>
check() {
  local lab="$1" label="$2" dir="$3"
  shift 3
  selected "$lab" || return 0
  echo "::group::[$lab] $label"
  echo "\$ (cd $dir && $*)"
  if (cd "$ROOT/$dir" && timeout "$TIMEOUT" "$@" </dev/null); then
    echo "PASS [$lab] $label"
    passes=$((passes + 1))
  else
    echo "FAIL [$lab] $label (exit $?)"
    failures+=("[$lab] $label")
  fi
  echo "::endgroup::"
}

# mongosh with the connection string; `timeout` needs a real command, not a function.
MSH=(mongosh "$URI" --quiet --file)

# ---------------------------------------------------------------- Lab 01
L=labs/lab01_intro
check lab01 "mongosh import" . "${MSH[@]}" $L/import_data_mongosh.js
check lab01 "mongosh setup check" . "${MSH[@]}" $L/test_setup.js
check lab01 "mongosh query tests" . "${MSH[@]}" $L/test_queries.js
check lab01 "mongosh enhanced tests" . "${MSH[@]}" $L/test_enhanced.js
check lab01 "mongosh enhanced tests (from lab dir)" $L "${MSH[@]}" test_enhanced.js
check lab01 "mongosh solutions (from root)" . "${MSH[@]}" $L/solutions.js
check lab01 "mongosh reset" . "${MSH[@]}" $L/reset_database_mongosh.js
check lab01 "mongosh queries.js (from lab dir)" $L "${MSH[@]}" queries.js
check lab01 "node import" . node $L/import_data.js
check lab01 "node test suite" . node $L/test_lab01.js
check lab01 "node advanced exercises" . node $L/advanced_exercises.js
check lab01 "node reset" . node $L/reset_database.js

# ---------------------------------------------------------------- Lab 02
L=labs/lab02_modeling
check lab02 "mongosh import" . "${MSH[@]}" $L/import_data_mongosh.js
check lab02 "mongosh query tests" . "${MSH[@]}" $L/test_queries_mongosh.js
check lab02 "mongosh integration tests" . "${MSH[@]}" $L/integration_tests_mongosh.js
check lab02 "mongosh queries" . "${MSH[@]}" $L/queries_mongosh.js
check lab02 "mongosh advanced exercises" . "${MSH[@]}" $L/advanced_exercices_mongosh.js
check lab02 "mongosh benchmarks" . "${MSH[@]}" $L/performance_benchmark_mongosh.js
check lab02 "mongosh solutions (from root)" . "${MSH[@]}" $L/solutions.js
check lab02 "mongosh solutions (from lab dir)" $L "${MSH[@]}" solutions.js
check lab02 "mongosh reset" . "${MSH[@]}" $L/reset_database_mongosh.js
check lab02 "node import" . node $L/import_data.js
check lab02 "node test runner" . node $L/run_all_tests.js
check lab02 "node re-import" . node $L/import_data.js
check lab02 "node queries" . node $L/queries.js
check lab02 "node advanced exercises" . node $L/advanced_exercises.js
check lab02 "node validation schemas" . node $L/validation_schemas.js --test
check lab02 "node reset" . node $L/reset_database.js

# ---------------------------------------------------------------- Lab 03
L=labs/lab03_queries
check lab03 "mongosh import" . "${MSH[@]}" $L/import_data_mongosh.js
check lab03 "mongosh data tests" . "${MSH[@]}" $L/test_lab03_mongosh.js
check lab03 "mongosh queries" . "${MSH[@]}" $L/queries_mongosh.js
check lab03 "mongosh indexes" . "${MSH[@]}" $L/indexes_mongosh.js
check lab03 "mongosh aggregations" . "${MSH[@]}" $L/aggregations_fixed_mongosh.js
check lab03 "mongosh solutions (from root)" . "${MSH[@]}" $L/solutions.js
check lab03 "mongosh solutions (from lab dir)" $L "${MSH[@]}" solutions.js
# The Node integrity suite expects a small slice of the data (see scripts/run_lab_tests.js).
check lab03 "node import (test slice)" . env LAB03_LIMIT_MOVIES=60 LAB03_LIMIT_THEATERS=15 \
  LAB03_LIMIT_USERS=20 LAB03_LIMIT_COMMENTS=100 LAB03_LIMIT_SESSIONS=60 node $L/import_data.js
check lab03 "node data integrity tests" . node $L/test_data_integrity.js
check lab03 "node queries" . node $L/queries.js
check lab03 "node indexes" . node $L/indexes.js
check lab03 "node aggregations" . node $L/aggregations_fixed.js
check lab03 "node performance tests" . node $L/test_lab03_performance.js

# ---------------------------------------------------------------- Lab 04
L=labs/lab04_aggregation
check lab04 "mongosh import" . "${MSH[@]}" $L/import_data_mongosh.js
check lab04 "mongosh basics" . "${MSH[@]}" $L/aggregation_basics_mongosh.js
check lab04 "mongosh advanced" . "${MSH[@]}" $L/aggregation_advanced_mongosh.js
check lab04 "mongosh analytics" . "${MSH[@]}" $L/aggregation_analytics_mongosh.js
check lab04 "mongosh sales_analytics.js" . "${MSH[@]}" $L/sales_analytics.js
check lab04 "mongosh solutions (from root)" . "${MSH[@]}" $L/solutions.js
check lab04 "mongosh solutions (from lab dir)" $L "${MSH[@]}" solutions.js
check lab04 "node import" . node $L/import_data.js
check lab04 "node test suite" . node $L/test_lab04.js
check lab04 "node basics" . node $L/aggregation_basics.js
check lab04 "node advanced" . node $L/aggregation_advanced.js
check lab04 "node analytics" . node $L/aggregation_analytics.js
check lab04 "node performance" . node $L/aggregation_performance.js

# ------------------------------------------------------- Crash course
L=labs/mongoDb_crash_course
for f in "$ROOT"/$L/*.mongodb.js; do
  check crash "$(basename "$f")" . "${MSH[@]}" "$L/$(basename "$f")"
done

echo
echo "Passed: $passes  Failed: ${#failures[@]}"
if [ ${#failures[@]} -gt 0 ]; then
  printf '  %s\n' "${failures[@]}"
  exit 1
fi
