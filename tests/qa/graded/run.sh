#!/bin/sh
# Runs the page against the mock account API in headless Chrome and prints what each kind of user sees.
# Needs node and google-chrome (or set CHROME). From the repo root, after node scripts/build.mjs: sh tests/qa/graded/run.sh
CHROME=${CHROME:-google-chrome}; cd "$(dirname "$0")/../../.." || exit 1
node tests/qa/graded/mock-server.mjs 8790 & PID=$!; sleep 1
for s in out free member fresh staff; do echo "== $s"; $CHROME --headless --no-sandbox --disable-gpu --virtual-time-budget=5000 --dump-dom "http://localhost:8790/app/graded/?as=$s&t=probe" 2>/dev/null | grep -o 'data-r="[^"]*"' | head -1 | sed 's/&quot;/"/g'; done
echo "== almost (level up)"; $CHROME --headless --no-sandbox --disable-gpu --virtual-time-budget=5000 --dump-dom "http://localhost:8790/app/graded/?as=almost&t=levelup" 2>/dev/null | grep -o 'data-r="[^"]*"' | head -1 | sed 's/&quot;/"/g'
kill $PID
