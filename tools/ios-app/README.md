# IF Games for iPhone and iPad (prototype)

One app that holds six finished IF Games. It is not connected to the live site, has no student data and is not signed or published.
`tools/` is never copied to the website, so nothing here can reach intellectfirst.com.

Two editions from the same source (the director chose the offline games as the first release, 26 December 2026):
- **store release** (default, `www/`): six offline games, Progress, Settings. No account, challenges, alerts or data collection
- **demo** (`EDITION=demo`, `www-demo/`): the same plus the Challenge tab with invented people, for the later online release. Never submit it

- `src/hub.js`, `hub.css`, `text.js` the app's own screens in English and Russian; `text-online.js` the words only the demo has
- `src/games.js` which finished games go in, and where they come from in this repository
- `src/bridge.js` added to each game page: the way back, vibration, play record, safe copy of saved games
- `src/demo-server.js` a pretend server inside the app with invented people: invitations, race, block, mute, report, leaderboard, deletion
- `src/links.js` which links may open which screen
- `build.mjs` makes `www/`; it stops if a game page would load anything from the internet, call the site or use a device voice
- `ios/` the Xcode project (Capacitor 9, Swift, iOS 16 and later)
- `docs/api.md` what the real server must offer before the demo can be replaced

## Build
Needs Node 24. For the last step, a Mac with Xcode 27.

    npm ci
    npm test                 # rules of the demo server, links, texts
    npm run sync             # store release: www/ and the Xcode project
    npm run sync:demo        # demo edition; run `npm run sync` again afterwards
    npm run test:browser     # iPhone and iPad sizes, internet cut off (needs PLAYWRIGHT and CHROME); EDITION=demo for the demo
    open ios/App/App.xcodeproj

A push to `feature/ios-app` also builds it on a cloud Mac and takes simulator pictures (`.github/workflows/ios-app.yml`).
Before merging to main, leave the workflow out or add `.github` to SKIP in `scripts/build.mjs`, or it is copied to the website.

## Before a store build
1. Use `npm run sync`, not `sync:demo`. The build stops if demo code or words reach the release.
2. Choose the team in Xcode. For universal links set `CODE_SIGN_ENTITLEMENTS` to `App/AppWithLinks.entitlements` and publish `docs/apple-app-site-association.example.json` with the real Team ID.
3. Raise `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION`; check `PrivacyInfo.xcprivacy` against what the app then collects.
