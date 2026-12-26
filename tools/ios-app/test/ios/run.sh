#!/bin/bash
# run.sh <App.app> <folder with the built tests> iphone|ipad <test, e.g. testFinish> [games] [offline]
# Runs one group of touch tests on one simulator. With "offline" the Mac's network is cut while the test runs: a simulator has no airplane
# switch and uses the Mac's network. Only GitHub's own job addresses stay open, so that the job can report. Undone at the end and by a timer.
set -u; APP="$1"; T="$2"; NAME="$3"; TEST="$4"; GAMES="${5:-}"; OFF="${6:-}"; OUT=/tmp/pictures; mkdir -p $OUT; chmod 777 $OUT
case "$NAME" in iphone) DEV='iPhone 17 (';; ipad) DEV='iPad Pro 13-inch';; *) exit 1;; esac; log() { echo "$(date +%T) $NAME: $*"; }
u=$(xcrun simctl list devices available | grep -F "$DEV" | tail -1 | grep -oE '[0-9A-F-]{36}'); [ -n "$u" ] || { log "no simulator"; exit 1; }
log "start $(xcrun simctl list devices available | grep "$u" | head -1), $(xcrun simctl list runtimes | grep iOS | tail -1)"; xcrun simctl boot "$u"; perl -e 'alarm 480; exec @ARGV' xcrun simctl bootstatus "$u" || exit 1
xcrun simctl status_bar "$u" override --time 9:41 --batteryState charged --batteryLevel 100; xcrun simctl install "$u" "$APP" || exit 1; log installed; TIMER=; KEEP=
if [ "$OFF" = offline ]; then
  # the runner must keep reporting to GitHub or the job is lost: only name lookups and GitHub's own job addresses stay open, looked up again every minute
  hosts() { { echo github.com api.github.com broker.actions.githubusercontent.com run.actions.githubusercontent.com pipelines.actions.githubusercontent.com results-receiver.actions.githubusercontent.com | tr ' ' '\n'; cat "$HOME"/*/_diag/*.log "$HOME"/*/*/_diag/*.log 2>/dev/null | grep -aohE 'https://[a-z0-9.-]+' | sed 's#https://##' | grep -E '(github\.com|githubusercontent\.com|visualstudio\.com|windows\.net)$'; } | sort -u; }
  addresses() { { hosts | while read -r h; do dig +short +time=3 +tries=1 "$h"; done; sudo lsof -nP -iTCP -sTCP:ESTABLISHED 2>/dev/null | grep -i '^runner' | sed -E 's/.*->([^ ]+):[0-9]+ .*/\1/' | tr -d '[]'; } | grep -E '^[0-9a-f.:]+$' | sort -u; }
  addresses > /tmp/gh.txt; log "open for GitHub's runner only: $(hosts | wc -l | tr -d ' ') names, $(wc -l < /tmp/gh.txt | tr -d ' ') addresses"
  printf '%s\n' 'set skip on lo0' 'table <gh> persist file "/tmp/gh.txt"' 'pass quick proto { tcp udp } to any port 53' 'pass out quick to <gh>' 'pass in quick from <gh>' 'block drop quick all' > /tmp/cut.pf
  (while sleep 60; do addresses > /tmp/gh2.txt; sudo pfctl -t gh -T add -f /tmp/gh2.txt; done) >/dev/null 2>&1 & KEEP=$!
  (sleep 3400; sudo pfctl -d) >/dev/null 2>&1 & TIMER=$!; trap 'sudo pfctl -d >/dev/null 2>&1' EXIT; sudo pfctl -f /tmp/cut.pf -e 2>&1 | grep -vi 'altq\|flush\|present\|^$'; curl -sS -m 6 -o /dev/null https://www.apple.com 2>&1 | head -1 | sed 's/^/the Mac without network: /'
fi
ONLY=(); for t in $TEST; do ONLY+=(-only-testing:"PlayTests/PlayTests/$t"); done; R=$(ls "$T"/Build/Products/*.xctestrun | head -1); set -o pipefail
TEST_RUNNER_DEVICE=$NAME TEST_RUNNER_OUT=$OUT TEST_RUNNER_GAMES="$GAMES" TEST_RUNNER_LIMIT="${LIMIT:-900}" TEST_RUNNER_OFFLINE=$([ "$OFF" = offline ] && echo 1 || echo 0) xcodebuild test-without-building -xctestrun "$R" -destination "id=$u" "${ONLY[@]}" ${AGAIN:+-retry-tests-on-failure -test-iterations $AGAIN} -resultBundlePath "/tmp/result-$RANDOM" > /tmp/test.log 2>&1 & X=$!; tail -n +1 -F /tmp/test.log 2>/dev/null | grep --line-buffered -E 'PLAY (iphone|ipad)|error:|Test Case.*(passed|failed)' 2>/dev/null | perl -ne 'BEGIN{$|=1} chomp; print substr($_,0,900),"\n"' & Y=$!   # shown at once, so that a stopped job still tells what it did
# what the app itself opens on the network while the test runs (0 is expected)
while kill -0 $X 2>/dev/null; do sleep 20; n=$(lsof -nP -i -a -c App -c 'com.apple.WebKit' 2>/dev/null | grep -cE '^(App|com\.apple\.WebKit)' ); [ "$n" = 0 ] || { log "open sockets of the app and its web view: $n"; lsof -nP -i -a -c App -c 'com.apple.WebKit' | head -5; }; done; wait $X; r=$?
if [ "$OFF" = offline ]; then sudo pfctl -d 2>&1 | grep -i disabled; kill $TIMER $KEEP 2>/dev/null; sleep 5; fi
sleep 4; kill $Y 2>/dev/null; pkill -f 'tail -n +1 -F /tmp/test.log'; [ $r = 0 ] || { log "test ended with $r"; tail -25 /tmp/test.log | cut -c1-300; }; exit $r
