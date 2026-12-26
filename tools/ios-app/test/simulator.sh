#!/bin/bash
# Installs the app on an iPhone and an iPad simulator, opens screens and all six games by link, and saves a picture of each.
set -u; APP="$1"; OUT="$2"; ID=com.intellectfirst.games; mkdir -p "$OUT"
one() {
  local name="$1" dev="$2" u; u=$(xcrun simctl list devices available | grep -F "$dev (" | tail -1 | grep -oE '[0-9A-F-]{36}'); [ -n "$u" ] || { echo "no simulator: $dev"; return 1; }
  xcrun simctl boot "$u"; xcrun simctl bootstatus "$u" -b >/dev/null; xcrun simctl status_bar "$u" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 || true
  xcrun simctl install "$u" "$APP" || return 1; xcrun simctl launch "$u" $ID || return 1; sleep 12; xcrun simctl io "$u" screenshot "$OUT/$name-0-play.png"
  for t in challenge progress settings; do xcrun simctl openurl "$u" "ifgames://tab/$t"; sleep 4; xcrun simctl io "$u" screenshot "$OUT/$name-1-$t.png"; done
  for g in bay castle chess street road cases; do xcrun simctl terminate "$u" $ID; sleep 1; xcrun simctl launch "$u" $ID; sleep 6; xcrun simctl openurl "$u" "ifgames://play/$g"; sleep 25; xcrun simctl io "$u" screenshot "$OUT/$name-2-$g.png"; done
  xcrun simctl spawn "$u" launchctl list | grep -q "$ID" && echo "$name: still running at the end" || { echo "$name: the app stopped"; return 1; }
  xcrun simctl shutdown "$u"
}
one iphone "iPhone 17" & a=$!; one ipad "iPad Pro 13-inch (M5)" & b=$!; r=0; wait $a || r=1; wait $b || r=1; ls -la "$OUT"; exit $r
