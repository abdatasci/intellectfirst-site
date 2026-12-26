#!/bin/bash
# simulator.sh <App.app> <pictures folder> iphone|ipad
# Installs the app on one simulator, opens every tab and all six games by link, and saves a picture of each. Every step has a time limit.
set -u; APP="$1"; OUT="$2"; NAME="$3"; ID=com.intellectfirst.games; mkdir -p "$OUT"
case "$NAME" in iphone) DEV='iPhone 17 (';; ipad) DEV='iPad Pro 13-inch';; *) echo "iphone or ipad?"; exit 1;; esac
log() { echo "$(date +%T) $NAME: $*"; }
lim() { local s="$1"; shift; perl -e 'alarm shift; exec @ARGV or exit 127' "$s" "$@"; local r=$?; [ $r = 0 ] || log "ended with $r after a limit of ${s}s: $*"; return $r; }
u=$(xcrun simctl list devices available | grep -F "$DEV" | tail -1 | grep -oE '[0-9A-F-]{36}'); [ -n "$u" ] || { log "no simulator"; xcrun simctl list devices available; exit 1; }
log "start $u"; lim 60 xcrun simctl boot "$u"; lim 420 xcrun simctl bootstatus "$u" || exit 1
log booted; lim 30 xcrun simctl status_bar "$u" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3
lim 120 xcrun simctl install "$u" "$APP" || exit 1; log installed; lim 90 xcrun simctl launch "$u" $ID || exit 1; sleep 12
pic() { lim 60 xcrun simctl io "$u" screenshot "$OUT/$NAME-$1.png" >/dev/null 2>&1; log "picture $1"; }
pic 0-play
for t in progress settings; do lim 60 xcrun simctl openurl "$u" "ifgames://tab/$t"; sleep 4; pic "1-$t"; done
for g in bay castle chess street road cases; do
  lim 30 xcrun simctl terminate "$u" $ID; lim 60 xcrun simctl launch "$u" $ID >/dev/null; sleep 5; lim 60 xcrun simctl openurl "$u" "ifgames://play/$g"; sleep 20; pic "2-$g"
done
lim 60 xcrun simctl spawn "$u" launchctl list | grep -q "$ID" && log "still running at the end" || { log "the app stopped"; exit 1; }
