import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// The web view sometimes reports a safe area of 0 on an iPhone, and the game's top buttons then sit under the clock where no finger can
// reach them. The window always knows the real size, so every page is told it here as --sa-top, --sa-right, --sa-bottom and --sa-left.
// build.mjs makes the pages use the larger of the two values.
final class GameViewController: CAPBridgeViewController {
    private var loading: NSKeyValueObservation?

    override func capacitorDidLoad() {
        loading = webView?.observe(\.estimatedProgress) { [weak self] _, _ in
            DispatchQueue.main.async { self?.tellPage() }
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        tellPage()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        tellPage()
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        tellPage()
    }

    private func tellPage() {
        guard let window = view.window else { return }
        let s = window.safeAreaInsets
        let sides = [("top", s.top), ("right", s.right), ("bottom", s.bottom), ("left", s.left)]
        let script = sides.map { "r.setProperty('--sa-\($0.0)','\(Int($0.1.rounded()))px')" }.joined(separator: ";")
        webView?.evaluateJavaScript("(()=>{const r=document.documentElement&&document.documentElement.style;if(r){\(script)}})()")
    }
}
