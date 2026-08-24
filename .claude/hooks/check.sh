#!/usr/bin/env bash
# Stop hook: run `npm run check` (Biome + TypeScript) before Claude finishes a task.
# Exit 2 feeds the failure back to Claude so it fixes the code instead of stopping.
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 0

if ! output=$(npm run --silent check 2>&1); then
  {
    echo "npm run check failed — fix these before finishing:"
    echo "$output"
  } >&2
  exit 2
fi
