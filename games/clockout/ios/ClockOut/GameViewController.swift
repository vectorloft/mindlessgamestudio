import UIKit
import WebKit
import AVFoundation

final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    private var webView: WKWebView!
    private let audio = GameAudio()
    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private let heavyImpact = UIImpactFeedbackGenerator(style: .heavy)
    private let rigidImpact = UIImpactFeedbackGenerator(style: .rigid)
    private let softImpact = UIImpactFeedbackGenerator(style: .soft)
    private let notificationImpact = UINotificationFeedbackGenerator()
    private let selectionImpact = UISelectionFeedbackGenerator()

    private let saveKey = "ClockOut.localGameSaves.v1"
    private let keys: Set<String> = [
        "clock-out-cleared-v1", "clock-out-equipped-v1", "clock-out-records-v1",
        "clock-out-overtime-v1", "clock-out-rewards-v1", "clock-out-audio-v1",
        "clock-out-haptics-v1", "clock-out-targeting-v2", "clock-out-hands-v1"
    ]
    private let spriteNames: Set<String> = [
        "chef-sear-sprites.webp", "player-worn-sprites.webp", "player-critical-sprites.webp",
        "player-left-punches.webp", "player-motion-fresh.webp", "player-motion-worn.webp",
        "player-motion-critical.webp", "player-target-punches.webp", "player-power-uppercut.webp"
    ]
    private var retryButton: UIButton?
    private var bundleRoot: URL? { Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true) }

    override var prefersStatusBarHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom] }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 11/255, green: 13/255, blue: 16/255, alpha: 1)
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        configuration.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "clockout")
        configuration.userContentController.addUserScript(makeBridge())
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor
        webView.scrollView.backgroundColor = view.backgroundColor
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = false
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        NotificationCenter.default.addObserver(self, selector: #selector(audioInterrupted(_:)),
            name: AVAudioSession.interruptionNotification, object: nil)
        loadGame()
    }

    private func makeBridge() -> WKUserScript {
        let stored = UserDefaults.standard.dictionary(forKey: saveKey) ?? [:]
        let snapshot = stored.filter { keys.contains($0.key) && $0.value is String }
        let data = (try? JSONSerialization.data(withJSONObject: snapshot)) ?? Data("{}".utf8)
        let json = String(data: data, encoding: .utf8) ?? "{}"
        let url = Bundle.main.url(forResource: "NativeBridge", withExtension: "js")
        let source = url.flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
        return WKUserScript(source: "window.__clockOutSaves = \(json);\n" + source,
                            injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }

    private func loadGame() {
        guard let root = bundleRoot else { showRetry(); return }
        retryButton?.removeFromSuperview()
        retryButton = nil
        // Rebuild the injected snapshot on each reload, including process recovery.
        webView.configuration.userContentController.removeAllUserScripts()
        webView.configuration.userContentController.addUserScript(makeBridge())
        webView.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }

    func suspendGame() {
        audio.suspend()
        webView?.evaluateJavaScript("window.ClockNative?.suspend();", completionHandler: nil)
    }

    @objc private func audioInterrupted(_ notification: Notification) {
        guard let value = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              value == AVAudioSession.InterruptionType.began.rawValue else { return }
        suspendGame()
    }

    // Only the packaged file origin may navigate. The app never opens arbitrary web pages.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let root = bundleRoot,
              url.isFileURL, url.standardizedFileURL.path == root.appendingPathComponent("index.html").standardizedFileURL.path,
              navigationAction.targetFrame?.isMainFrame == true else {
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        audio.suspend()
        loadGame()
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { showRetry() }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { showRetry() }

    private func showRetry() {
        guard retryButton == nil else { return }
        let button = UIButton(type: .system)
        button.setTitle("CLOCK OUT! — RELOAD GAME", for: .normal)
        button.setTitleColor(.white, for: .normal)
        button.titleLabel?.font = .boldSystemFont(ofSize: 18)
        button.backgroundColor = UIColor(red: 0.1, green: 0.5, blue: 0.55, alpha: 1)
        button.layer.cornerRadius = 12
        button.translatesAutoresizingMaskIntoConstraints = false
        button.addTarget(self, action: #selector(retry), for: .touchUpInside)
        view.addSubview(button)
        NSLayoutConstraint.activate([
            button.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            button.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            button.widthAnchor.constraint(equalTo: view.widthAnchor, multiplier: 0.85),
            button.heightAnchor.constraint(equalToConstant: 56)
        ])
        retryButton = button
    }
    @objc private func retry() { loadGame() }

    private var isGameActive: Bool { view.window?.windowScene?.activationState == .foregroundActive }

    private func haptic(_ kind: String) {
        guard isGameActive else { return }
        let saved = UserDefaults.standard.dictionary(forKey: saveKey)
        guard (saved?["clock-out-haptics-v1"] as? String) != "off" else { return }
        switch kind {
        case "hit": lightImpact.impactOccurred(intensity: 0.75); lightImpact.prepare()
        case "cross": mediumImpact.impactOccurred(intensity: 0.72); mediumImpact.prepare()
        case "body": softImpact.impactOccurred(intensity: 0.85); softImpact.prepare()
        case "block": rigidImpact.impactOccurred(intensity: 0.48); rigidImpact.prepare()
        case "dodge": lightImpact.impactOccurred(intensity: 0.28); lightImpact.prepare()
        case "perfect": notificationImpact.notificationOccurred(.success); notificationImpact.prepare()
        case "heavy": heavyImpact.impactOccurred(intensity: 0.78); heavyImpact.prepare()
        case "uppercut": heavyImpact.impactOccurred(intensity: 1.0); heavyImpact.prepare()
        case "hurt": notificationImpact.notificationOccurred(.warning); notificationImpact.prepare()
        case "special": mediumImpact.impactOccurred(intensity: 0.85); mediumImpact.prepare()
        case "ready", "bell": selectionImpact.selectionChanged(); selectionImpact.prepare()
        case "ko": notificationImpact.notificationOccurred(.success); notificationImpact.prepare()
        default: break
        }
    }

    private func showPrivacy() {
        let controller = UIAlertController(title: "Privacy Policy",
            message: "Clock Out! is an offline game. Mindless Game Studio does not collect, transmit, sell, or share personal information through this app. Career progress, records, daily challenges, selected gear and preferences are saved on your device only. The game has no accounts, ads, analytics, purchases or tracking. Your local saves remain until you remove the app or its data. Device backups may be managed by iOS according to your settings. For privacy questions, contact Mindless Game Studio via its support website.",
            preferredStyle: .alert)
        controller.addAction(UIAlertAction(title: "Done", style: .default))
        present(controller, animated: true)
    }

    func userContentController(_ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame,
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else {
            replyHandler(nil, "Invalid request"); return
        }
        switch action {
        case "save":
            guard let key = body["key"] as? String, keys.contains(key),
                  let value = body["value"] as? String, value.utf8.count <= 512_000 else {
                replyHandler(nil, "Invalid save"); return
            }
            var saves = UserDefaults.standard.dictionary(forKey: saveKey) ?? [:]
            saves[key] = value
            UserDefaults.standard.set(saves, forKey: saveKey)
            replyHandler(true, nil)
        case "prepareAudio":
            audio.prepareEffects()
            lightImpact.prepare(); mediumImpact.prepare(); heavyImpact.prepare()
            rigidImpact.prepare(); softImpact.prepare(); notificationImpact.prepare(); selectionImpact.prepare()
            replyHandler(true, nil)
        case "sound":
            if isGameActive, let name = body["name"] as? String { audio.play(name) }
            replyHandler(true, nil)
        case "music":
            audio.setMusic(isGameActive && (body["playing"] as? Bool == true), reset: body["reset"] as? Bool == true)
            replyHandler(true, nil)
        case "haptic":
            if let kind = body["kind"] as? String { haptic(kind) }
            replyHandler(true, nil)
        case "sprite":
            guard let name = body["name"] as? String, spriteNames.contains(name),
                  let url = bundleRoot?.appendingPathComponent("assets").appendingPathComponent(name),
                  let data = try? Data(contentsOf: url) else {
                replyHandler(nil, "Sprite unavailable"); return
            }
            replyHandler("data:image/webp;base64," + data.base64EncodedString(), nil)
        case "privacy":
            showPrivacy()
            replyHandler(true, nil)
        default: replyHandler(nil, "Unknown request")
        }
    }
}

private final class GameAudio {
    private var music: AVAudioPlayer?
    private var effects: [String: [AVAudioPlayer]] = [:]
    private let volumes: [String: Float] = [
        "hit": 0.72, "cross": 0.78, "body": 0.80, "heavy": 0.85,
        "uppercut": 0.93, "block": 0.67, "dodge": 0.52, "perfect": 0.65,
        "hurt": 0.80, "ready": 0.55, "bell": 0.69, "special": 0.70, "ko": 0.83
    ]
    private var sessionActive = false

    init() {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
    }

    private func player(_ name: String, ext: String) -> AVAudioPlayer? {
        guard let root = Bundle.main.resourceURL else { return nil }
        let url = root.appendingPathComponent("Web/assets/audio", isDirectory: true).appendingPathComponent("\(name).\(ext)")
        guard let player = try? AVAudioPlayer(contentsOf: url) else { return nil }
        player.prepareToPlay()
        return player
    }

    // Prepare two voices per short sound on the initial menu interaction,
    // not while the player is landing their first punch.
    func prepareEffects() {
        for name in volumes.keys where effects[name] == nil {
            effects[name] = (0..<2).compactMap { _ in player(name, ext: "wav") }
        }
    }

    private func activate() {
        guard !sessionActive else { return }
        do {
            try AVAudioSession.sharedInstance().setActive(true)
            sessionActive = true
        } catch {}
    }

    func play(_ name: String) {
        guard let volume = volumes[name] else { return }
        activate()
        var pool = effects[name] ?? []
        if pool.isEmpty {
            pool = (0..<2).compactMap { _ in player(name, ext: "wav") }
            effects[name] = pool
        }
        guard let p = pool.first(where: { !$0.isPlaying }) ?? pool.first else { return }
        p.currentTime = 0
        p.volume = volume
        p.play()
    }

    func setMusic(_ playing: Bool, reset: Bool) {
        if playing && music == nil {
            music = player("shift", ext: "mp3")
            music?.numberOfLoops = -1
            music?.volume = 0.29
        }
        if reset { music?.currentTime = 0 }
        if playing {
            activate()
            music?.play()
        } else { music?.pause() }
    }

    func suspend() {
        music?.pause()
        effects.values.flatMap { $0 }.forEach { $0.stop(); $0.currentTime = 0 }
        sessionActive = false
    }
}
