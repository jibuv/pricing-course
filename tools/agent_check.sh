#!/bin/sh
# agent_check.sh NN [scene ids...]
# A private build and check for one episode, so agents working side by side never touch the
# shared registration files. It copies the project to /tmp/agent-epNN, registers episode NN
# there (catalogue.js, courseBuiltIds), then: regenerates figures, builds, runs every test,
# runs the term-order check on the episode's files, and screenshots every page of the given
# scenes (default: all of the episode's scenes) into /tmp/agent-epNN/shots.
# Usage: sh tools/agent_check.sh 04            (all scenes)
#        sh tools/agent_check.sh 04 ep04-s1    (one scene)
set -e
NN="$1"; shift || true
[ -n "$NN" ] || { echo "usage: sh tools/agent_check.sh NN [scene ids]"; exit 2; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="/tmp/agent-ep$NN"
rm -rf "$WORK"; mkdir -p "$WORK"
cp -r "$ROOT/src" "$ROOT/tests" "$ROOT/tools" "$ROOT/build" "$ROOT/design" "$ROOT/package.json" "$WORK/"
CAT="$WORK/src/content/course/catalogue.js"
if ! grep -q "ep${NN}Episode" "$CAT"; then
  sed -i "s#^import { practiceEpisodes }#import { ep${NN}Episode } from \"../ep${NN}/episode.js\";\nimport { practiceEpisodes }#" "$CAT"
  sed -i "s#export const coursePlayableEpisodes = \[\(.*\)\];#export const coursePlayableEpisodes = [\1, ep${NN}Episode];#" "$CAT"
  sed -i "s#\[, ep#[ep#" "$CAT"
  sed -i "s#export const courseBuiltIds = \[\(.*\)\];#export const courseBuiltIds = [\1, \"ep${NN}\"];#" "$WORK/src/content/course/episodes.js"
  sed -i "s#courseBuiltIds = \[, #courseBuiltIds = [#" "$WORK/src/content/course/episodes.js"
fi
cd "$WORK"
python3 tools/bible/make_figures.py > /dev/null
python3 build/build.py --out "$WORK/index.html" | tail -1
node --test 2>&1 | grep -E "^# (pass|fail)|^not ok" || true
python3 tools/checks/term_order.py src/content/ep$NN/*.js $(ls design/modules/$NN-*.md 2>/dev/null) || true
if [ "$#" -eq 0 ]; then
  set -- $(node -e "import('$WORK/src/content/ep$NN/episode.js').then(m => console.log(m.ep${NN}Episode.scenes.map(s => s.id).join(' ')))")
fi
node tools/probes/page_shots.cjs "$WORK/index.html" "$WORK/shots" "$@" 2>&1 | tail -1
awk -F'\t' 'NF>3 && $4!=""{print "PAGE PROBLEM:", $0}' "$WORK/shots/pages.tsv" || true
echo "screenshots in $WORK/shots (look at every page)"
