#!/bin/sh
# 제목 글꼴에서 게임이 쓰는 글자만 뽑는다. 문구를 바꿔 회귀 테스트가 글꼴에서 실패하면 다시 돌린다.
# 사용법: sh tests/font.sh BlackHanSans-Regular.ttf   (pip install fonttools brotli)
src=$(realpath "$1"); cd "$(dirname "$0")/.." || exit 1
cat index.html js/*.js js/stages/*.js > /tmp/justmax-chars.txt
pyftsubset "$src" --text-file=/tmp/justmax-chars.txt --unicodes=U+20-7E --flavor=woff2 --layout-features='*' --output-file=/tmp/justmax-title.woff2 || exit 1
# 브라우저가 저장해 둔 예전 글꼴을 쓰지 않게 내용이 바뀌면 파일 이름도 바꾼다
name=title-$(sha256sum /tmp/justmax-title.woff2 | cut -c1-8).woff2
rm -f fonts/title*.woff2; mv /tmp/justmax-title.woff2 "fonts/$name"
sed -i "s#fonts/title[-0-9a-f]*\.woff2#fonts/$name#g" index.html
