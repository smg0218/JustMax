#!/bin/sh
# 화면 크기별 풀이 테스트와 회귀 테스트를 동시에 돌린다
cd "$(dirname "$0")/.." || exit 1
d=$(mktemp -d); r=0; pids=""
# 100개 스테이지라 몇 분 걸린다. 나눠 돌리려면 solve.mjs에 번호를, layout.mjs에 ONLY를 준다.
for z in 1100x800 390x700 360x600; do CONC=6 SIZE=$z node tests/solve.mjs > "$d/$z" 2>&1 & pids="$pids $!"; done
for p in $pids; do wait "$p" || r=1; done
TOUCH=1 SIZE=412x785 node tests/solve.mjs > "$d/touch-412x785" 2>&1 & t=$!
CONC=4 SIZE=2560x1305 node tests/solve.mjs > "$d/2560x1305" 2>&1 || r=1
wait $t || r=1
node tests/regress.mjs > "$d/regress" 2>&1 || r=1
node tests/layout.mjs > "$d/layout" 2>&1 || r=1
node tests/english.mjs > "$d/english" 2>&1 || r=1
GLANG=en SIZE=390x700 node tests/solve.mjs > "$d/en-solve" 2>&1 || r=1
GLANG=en node tests/layout.mjs > "$d/en-layout" 2>&1 || r=1
for f in "$d"/*; do echo "== ${f##*/}"; grep -v '^✓' "$f"; done
exit $r
