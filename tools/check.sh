#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
for m in src/*.js; do node --check "$m"; done
node tests/profile.cjs
node tests/shards.cjs
node tests/forge.cjs
node tests/transitions.cjs
node tests/guide.cjs
node tests/voyage.cjs
node tests/campaign.cjs
node tools/build.mjs
