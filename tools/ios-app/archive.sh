#!/bin/bash
# archive.sh <out folder>: packs everything needed to build the app without this repository or the npm website, and writes its SHA-256.
# Takes the last commit, never unsaved work. Afterwards it unpacks the zip into an empty folder and builds the pages there with the network off.
set -euo pipefail; cd "$(dirname "$0")/../.."; OUT="$(mkdir -p "$1" && cd "$1" && pwd)"; N=if-games-ios-source; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/$N" "$T/npm"
[ -z "$(git status --porcelain tools/ios-app)" ] || { echo "commit your changes first"; exit 1; }
git archive HEAD tools/ios-app .github/workflows/ios-app.yml a/block-quest/bay a/grammar-arena/storm-castle a/if-english/gameroom/chess-club a/if-english/gameroom/chess-engine.js a/if-english/gameroom/chess-ai.js a/city-tycoon/street a/money-map/road a/mind-lab/cases tools/if-build tools/if-castle tools/if-chess tools/if-street tools/if-road tools/if-cases tools/if-world | tar x -C "$T/$N"
# the open-source packages, for Mac (Apple chip and Intel) and Linux, at the exact versions of package-lock.json
cp tools/ios-app/package*.json "$T/npm/"; for p in 'darwin arm64' 'darwin x64' 'linux x64'; do set -- $p; (cd "$T/npm" && rm -rf node_modules && npm ci --ignore-scripts --no-audit --no-fund --cache "$T/$N/npm-packages" --os=$1 --cpu=$2 >/dev/null); done; rm -rf "$T/$N/npm-packages/_logs" "$T/$N/npm-packages/_update-notifier-last-checked"
cat > "$T/$N/START-HERE.txt" <<TXT
IF Games for iPhone and iPad, source of $(git log -1 --format='%cd, commit %H' --date=format:'%d %B %Y')
You need a Mac with Xcode 27 and Node 24. Nothing is downloaded.

  cd tools/ios-app
  npm ci --offline --cache ../../npm-packages
  npm test
  npm run sync                 (makes the store release: no account, no adverts, no purchases)
  open ios/App/App.xcodeproj

Read tools/ios-app/README.md next. Not signed, not submitted, not published.
The finished games are in a/..., their own source is in tools/if-... .
TXT
(cd "$T" && zip -qrX "$OUT/$N.zip.new" "$N"); mv "$OUT/$N.zip.new" "$OUT/$N.zip"
mkdir "$T/try"; (cd "$T/try" && unzip -q "$OUT/$N.zip" && cd "$N/tools/ios-app" && ${NONET:-} bash -c 'npm ci --offline --no-audit --no-fund --cache ../../npm-packages >/dev/null && npm test 2>&1 | grep -aoE "(pass|fail) [0-9]+$" && node build.mjs' && (cd www && find . -type f | sort | xargs sha256sum | sha256sum) | sed 's/^/pages built from the zip: /')
node tools/ios-app/build.mjs >/dev/null; (cd tools/ios-app/www && find . -type f | sort | xargs sha256sum | sha256sum) | sed 's/^/pages built from the repository: /'
(cd "$OUT" && sha256sum "$N.zip" | tee "$N.zip.sha256"; du -h "$N.zip")
