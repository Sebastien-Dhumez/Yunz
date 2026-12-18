#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
for m in src/*.js; do node --check "$m"; done
node tests/loot.cjs
node tests/profile.cjs
node tests/drops.cjs
node tests/compare.cjs
node tests/gear.cjs
node tests/armory.cjs
node tests/reforge.cjs
node tests/forgeui.cjs
node tests/arcana.cjs
node tests/runeui.cjs
node tests/bestiary.cjs
node tests/medals.cjs
node tests/elements.cjs
node tests/shards.cjs
node tests/forge.cjs
node tests/observatory.cjs
node tests/towerbattle.cjs
node tests/tower.cjs
node tests/lyra.cjs
node tests/camera.cjs
node tests/village.cjs
node tests/belfry.cjs
node tests/watch.cjs
node tests/talents.cjs
node tests/talentbattle.cjs
node tests/talentui.cjs
node tests/contracts.cjs
node tests/transitions.cjs
node tests/guide.cjs
node tests/voyage.cjs
node tests/campaign.cjs
node tools/build.mjs
