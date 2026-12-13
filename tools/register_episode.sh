#!/bin/sh
# register_episode.sh NN — the lead's integration step: add episode NN to catalogue.js (in
# number order) and to courseBuiltIds, so it appears on the map and in every test.
set -e
NN="$1"; [ -n "$NN" ] || { echo "usage: sh tools/register_episode.sh NN"; exit 2; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 - "$NN" "$ROOT" <<'PY'
import re, sys
nn, root = sys.argv[1], sys.argv[2]
cat = root + "/src/content/course/catalogue.js"
s = open(cat).read()
if "ep%sEpisode" % nn not in s:
    imports = sorted(set(re.findall(r"ep(\d\d)Episode", s)) | {nn})
    s = re.sub(r'import \{ ep\d\dEpisode \} from "\.\./ep\d\d/episode\.js";\n', "", s)
    block = "".join('import { ep%sEpisode } from "../ep%s/episode.js";\n' % (n, n) for n in imports)
    s = s.replace('import { practiceEpisodes }', block + 'import { practiceEpisodes }', 1)
    s = re.sub(r"export const coursePlayableEpisodes = \[.*?\];",
               "export const coursePlayableEpisodes = [%s];" % ", ".join("ep%sEpisode" % n for n in imports), s)
    open(cat, "w").write(s)
eps = root + "/src/content/course/episodes.js"
t = open(eps).read()
ids = sorted(set(re.findall(r'"(ep\d\d)"', re.search(r"courseBuiltIds = \[(.*?)\]", t).group(1))) | {"ep" + nn})
t = re.sub(r"export const courseBuiltIds = \[.*?\];", "export const courseBuiltIds = [%s];" % ", ".join('"%s"' % i for i in ids), t)
open(eps, "w").write(t)
print("registered ep" + nn)
PY
