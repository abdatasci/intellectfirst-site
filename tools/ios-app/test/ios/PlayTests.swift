// Real touches on the iPhone and iPad simulators, made by Apple's own test tool (XCUITest). Not part of the app.
// Finish*  : plays a game to its end. It runs on a copy of the built app whose web pages have one extra test script (test/qa/brain.js) that
//            only says where the next sensible touch is. The app's program file is the same; run.sh compares the two.
// Release* : runs on the app exactly as built: touch from the first screen, saved progress after the app is stopped, rotation, accessibility.
// OFFLINE=1 means run.sh has cut the simulator's network; the test itself then checks that nothing on the internet can be reached.
import XCTest

final class PlayTests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.intellectfirst.games"), env = ProcessInfo.processInfo.environment
    var device: String { env["DEVICE"] ?? "device" }
    override func setUp() { continueAfterFailure = true; XCUIDevice.shared.orientation = .portrait }
    func log(_ s: String) { print("PLAY \(device) \(s)"); fflush(stdout) }
    func picture(_ name: String) { let f = URL(fileURLWithPath: env["OUT"] ?? "/tmp/pictures").appendingPathComponent("\(device)-\(name).png"); do { try XCUIScreen.main.screenshot().pngRepresentation.write(to: f) } catch { log("no picture \(name): \(error)") } }
    func open(_ link: String? = nil) { app.launchArguments = link.map { ["-CapacitorStorage.start", "ifgames://\($0)"] } ?? []; app.launch() }
    func button(_ start: String) -> XCUIElement { app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH[c] %@", start)).firstMatch }
    @discardableResult func touch(_ start: String, _ wait: Double = 40) -> Bool { let b = button(start); guard b.waitForExistence(timeout: wait) else { XCTFail("no button \(start)"); log("NO BUTTON \(start)"); picture("missing-\(start.prefix(12))"); return false }; b.tap(); return true }
    func internet() -> String {
        var out: [String] = []; for u in ["https://www.apple.com/", "https://intellectfirst.com/"] { let done = expectation(description: u); var r = URLRequest(url: URL(string: u)!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 8); r.httpMethod = "HEAD"; URLSession(configuration: .ephemeral).dataTask(with: r) { _, p, e in out.append("\(u) " + (e.map { "failed (\(($0 as NSError).code))" } ?? "answered \((p as? HTTPURLResponse)?.statusCode ?? 0)")); done.fulfill() }.resume(); wait(for: [done], timeout: 15) }
        return out.joined(separator: ", ")
    }
    func checkOffline(_ at: String) { var r = internet(); for _ in 0..<4 where env["OFFLINE"] == "1" && r.contains("answered") { sleep(12); r = internet() }  // run.sh opens the network for 25 seconds now and then
        log("internet \(at): \(r)"); if env["OFFLINE"] == "1" { XCTAssertFalse(r.contains("answered"), "the network was not cut: \(r)") } }

    /// the way back must be below the clock and the camera of an iPhone, where a finger can reach it
    func clear(_ g: String, _ at: String) { let f = button("All games").frame; log("\(g) \(at): the All games button starts \(Int(f.minY)) points from the top"); if device == "iphone" && app.windows.firstMatch.frame.width < 500 { XCTAssertGreaterThan(f.minY, 50, "\(g) \(at): the All games button is under the clock") } }

    // ---------- whole games ----------
    func testFinish() {
        checkOffline("before"); for g in (env["GAMES"] ?? "castle").split(separator: ",").map(String.init) { finish(g) }; checkOffline("after")
    }
    func finish(_ g: String) {
        let t0 = Date(), limit = Double(env["LIMIT"] ?? "") ?? 900; open("play/\(g)"); let mark = app.webViews.images.matching(NSPredicate(format: "label BEGINSWITH 'QA '")).firstMatch
        guard mark.waitForExistence(timeout: 90) else { XCTFail("\(g): did not open"); picture("\(g)-not-open"); return }
        var last = -1, at = Date(), touches = 0, note = "", shot = Date(), n = 0
        while true {
            guard Date().timeIntervalSince(t0) < limit else { XCTFail("\(g): time limit"); log("NOT FINISHED \(g) \(touches) touches, \(Int(limit))s limit: \(mark.label)"); picture("\(g)-limit"); return }
            let s = mark.exists ? mark.label : "", w = s.split(separator: "|", omittingEmptySubsequences: false).map(String.init), v = (w.first ?? "").split(separator: " ").map(String.init); guard v.count > 2, let id = Int(v[1]) else { usleep(200_000); continue }
            if w.count > 1, w[1] != note { note = w[1]; if touches % 10 == 0 { log("\(g) \(Int(Date().timeIntervalSince(t0)))s \(touches) touches \(note)") } }
            if v[2] == "done" { log("FINISHED \(g) \(touches) touches, \(Int(Date().timeIntervalSince(t0)))s:\(w.count > 1 ? w[1] : "")"); break }
            if v[2] == "stuck" || v[2] == "error" { XCTFail("\(g): \(s)"); log("NOT FINISHED \(g) \(touches) touches: \(s)"); picture("\(g)-stuck"); return }
            if v[2] == "wait" || (id == last && Date().timeIntervalSince(at) < 4) { usleep(120_000); continue }
            last = id; at = Date(); touches += 1; let a = v.dropFirst(3).compactMap(Double.init); guard a.count >= 2 else { continue }
            let zero = app.coordinate(withNormalizedOffset: .zero), p = zero.withOffset(CGVector(dx: a[0], dy: a[1]))
            if v[2] == "tap" { p.tap() } else if a.count >= 5 { p.press(forDuration: 0.03, thenDragTo: zero.withOffset(CGVector(dx: a[2], dy: a[3])), withVelocity: 2400, thenHoldForDuration: a[4] / 1000) }
            if touches == 12 || Date().timeIntervalSince(shot) > 75, n < 4 { n += 1; shot = Date(); picture("\(g)-play-\(n)") }
        }
        picture("\(g)-finished"); clear(g, "after the game"); touch("All games"); XCTAssertTrue(button("Settings").waitForExistence(timeout: 40), "\(g): back to the first screen")
        // stop the app completely, open it again and look at the game's own first screen
        app.terminate(); open("play/\(g)"); _ = mark.waitForExistence(timeout: 90); sleep(3); let t = app.webViews.staticTexts.allElementsBoundByIndex.prefix(60).map(\.label).filter { !$0.isEmpty }.joined(separator: " / "); log("REOPENED \(g): \(t.prefix(420))"); picture("\(g)-reopened"); app.terminate()
    }

    // ---------- the app exactly as built ----------
    func testReleaseTouch() {
        checkOffline("before"); open(); XCTAssertTrue(button("Play").waitForExistence(timeout: 60)); picture("release-1-play"); let names = app.webViews.buttons.allElementsBoundByIndex.map(\.label); log("buttons on the first screen: \(names.count) \(names.map { String($0.prefix(18)) })")
        touch("Progress"); picture("release-2-progress"); touch("Settings"); picture("release-3-settings"); touch("Play")
        // Storm Castle from the first screen: write one order word by word, run the storm, get stars
        guard touch("Storm Castle"), touch("Play: First rain", 90), touch("Write your first order"), touch("While"), touch("Rain", 20) || touch("The rain", 20) else { return }
        touch("The pump"); picture("release-4-order"); touch("The pump will"); touch("Put it in the book"); touch("Start the storm"); let speed = button("Speed"); if speed.waitForExistence(timeout: 15) { speed.tap(); speed.tap() }; let next = button("Next storm"); XCTAssertTrue(next.waitForExistence(timeout: 120), "the first storm ends"); picture("release-5-storm-done"); log("release: first storm finished by touch \(next.exists)")
        // stop without warning, start again: the storm must still be done
        app.terminate(); open(); touch("Storm Castle", 60); let go = button("Continue: High tide"); XCTAssertTrue(go.waitForExistence(timeout: 90), "progress kept after a full stop"); sleep(6); picture("release-6-after-stop"); log("release: progress kept after a full stop \(go.exists)")
        touch("All games"); touch("Progress"); picture("release-7-progress-after"); checkOffline("after")
    }
    func ready(_ b: XCUIElement) -> Bool { for _ in 0..<30 { if b.exists && b.isHittable { return true }; sleep(1) }; return false }
    func testReleaseTurn() {
        for g in ["", "bay", "castle", "chess", "street", "road", "cases"] {
            open(g.isEmpty ? nil : "play/\(g)"); let b = g.isEmpty ? button("Settings") : button("All games"); guard b.waitForExistence(timeout: 90) else { XCTFail("\(g) did not open"); continue }; sleep(g.isEmpty ? 1 : 15); let up = app.windows.firstMatch.frame; XCUIDevice.shared.orientation = .landscapeLeft; sleep(4); let side = app.windows.firstMatch.frame, n = g.isEmpty ? "hub" : g
            XCTAssertTrue(side.width > side.height, "\(n) turned"); let ok = ready(b); XCTAssertTrue(ok, "\(n): button can be touched sideways"); sleep(5); picture("turn-\(n)"); let small = app.webViews.buttons.allElementsBoundByIndex.filter { $0.isHittable && ($0.frame.width < 43.5 || $0.frame.height < 43.5) }.map { "\($0.label.prefix(20)) \(Int($0.frame.width))x\(Int($0.frame.height))" }
            XCUIDevice.shared.orientation = .portrait; sleep(3); let again = app.windows.firstMatch.frame; XCTAssertEqual(again.size, up.size, "\(n) turned back"); let back = ready(b); XCTAssertTrue(back, "\(n): button can be touched after turning back"); picture("turn-back-\(n)"); if !g.isEmpty { clear(g, "turned back") }; log("TURN \(n): \(Int(up.width))x\(Int(up.height)) to \(Int(side.width))x\(Int(side.height)) and back, buttons under 44 points sideways: \(small)"); app.terminate()
        }
    }
    func testReleaseAccess() throws {
        var total = 0; for (n, link) in [("play", "tab/play"), ("progress", "tab/progress"), ("settings", "tab/settings")] + ["bay", "castle", "chess", "street", "road", "cases"].map({ ($0, "play/\($0)") }) {
            open(link); _ = button(n.count > 6 || n == "play" ? "Settings" : "All games").waitForExistence(timeout: 90); sleep(3); let nameless = app.webViews.buttons.allElementsBoundByIndex.filter { $0.label.trimmingCharacters(in: .whitespaces).isEmpty }.count; XCTAssertEqual(nameless, 0, "\(n): buttons without a name"); var found: [String] = []
            do { try app.performAccessibilityAudit(for: [.contrast, .elementDetection, .hitRegion, .sufficientElementDescription, .trait]) { i in found.append("\(i.auditType.rawValue):\(i.compactDescription) [\(i.element?.label.prefix(40) ?? "?")]"); return true } } catch { found.append("audit did not run: \(error.localizedDescription)") }
            total += found.count; log("ACCESS \(n): nameless buttons \(nameless), audit remarks \(found.count) \(found.prefix(8))"); app.terminate()
        }; log("ACCESS total remarks \(total)")
    }
}
