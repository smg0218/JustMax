#!/bin/sh
# 제목 글꼴에서 게임이 쓰는 글자만 뽑는다. 문구를 바꿔 회귀 테스트가 글꼴에서 실패하면 다시 돌린다.
# 사용법: sh tests/font.sh BlackHanSans-Regular.ttf   (pip install fonttools brotli)
src=$(realpath "$1"); cd "$(dirname "$0")/.." || exit 1
cat index.html js/*.js js/stages/*.js > /tmp/justmax-chars.txt
pyftsubset "$src" --text-file=/tmp/justmax-chars.txt --unicodes=U+20-7E --flavor=woff2 --layout-features='*' --output-file=fonts/title.woff2
