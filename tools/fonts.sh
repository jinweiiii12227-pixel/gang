#!/bin/sh
# 改了文字要跑一次。需要 LXGWWenKai-Medium.ttf 和 LXGWWenKai-Regular.ttf（OFL）放在这个文件夹。
cd "$(dirname "$0")/.."
cat index.html js/main.js js/book.js js/label.js js/story.js js/species.js js/tank.js js/life.js | python3 -c "import sys;print(''.join(sorted(set(sys.stdin.read())|set(map(chr,range(32,127))))))" > /tmp/chars.txt
pyftsubset tools/LXGWWenKai-Medium.ttf --text-file=/tmp/chars.txt --flavor=woff2 --output-file=assets/title.woff2
pyftsubset tools/LXGWWenKai-Regular.ttf --text-file=/tmp/chars.txt --flavor=woff2 --output-file=assets/text.woff2
