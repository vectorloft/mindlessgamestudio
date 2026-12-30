import UIKit
import WebKit
import AVFoundation
import CoreHaptics

final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    private var webView: WKWebView!
    private let audio = GameAudio()
    private var hapticEngine: CHHapticEngine?
    private var hapticRunning = false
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
        "clock-out-haptics-v1", "clock-out-targeting-v2", "clock-out-hands-v1", "clock-out-player-v1"
    ]
    private let spriteNames: Set<String> = [
        "chef-sear-sprites.webp", "player-worn-sprites.webp", "player-critical-sprites.webp",
        "player-left-punches.webp", "player-motion-fresh.webp", "player-motion-worn.webp",
        "player-motion-critical.webp", "player-target-punches.webp", "player-power-uppercut.webp",
        "fighter-female-a.webp", "fighter-female-b.webp", "fighter-male-b.webp",
        "uppercut-classic.webp", "uppercut-female-a.webp", "uppercut-female-b.webp", "uppercut-male-b.webp"
    ]
    private var retryButton: UIButton?
    private var bootGeneration = 0
    private var bootReady = false
    private var lastRecovery: TimeInterval?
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
        guard let root = bundleRoot, FileManager.default.fileExists(atPath: root.appendingPathComponent("index.html").path) else { showRetry(); return }
        retryButton?.removeFromSuperview()
        retryButton = nil
        // Rebuild the injected snapshot on each reload, including process recovery.
        webView.configuration.userContentController.removeAllUserScripts()
        webView.configuration.userContentController.addUserScript(makeBridge())
        bootGeneration += 1
        bootReady = false
        let generation = bootGeneration
        webView.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
        // A loaded navigation is not the same as an interactive title in WebKit.
        DispatchQueue.main.asyncAfter(deadline: .now() + 10) { [weak self] in
            guard let self = self, self.bootGeneration == generation, !self.bootReady else { return }
            self.showRetry()
        }
    }

    func suspendGame() {
        audio.suspend()
        hapticEngine?.stop(completionHandler: nil)
        hapticRunning = false
        webView?.evaluateJavaScript("window.ClockNative?.suspend();", completionHandler: nil)
    }

    // Returning to the foreground only enables the explicit Resume button.
    // WebKit's visibility state alone may remain visible under system overlays.
    func foregroundGame() {
        webView?.evaluateJavaScript("window.ClockNative?.setActive(true);", completionHandler: nil)
    }

    @objc private func audioInterrupted(_ notification: Notification) {
        guard let value = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: value) else { return }
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            // The scene delegate handles real backgrounding. An audio-only
            // interruption must not open the game pause overlay.
            if type == .began { self.audio.beginInterruption() }
            else { self.audio.endInterruption(resumeIfActive: self.isGameActive) }
        }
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

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if isGameActive { foregroundGame() } else { suspendGame() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        audio.suspend()
        hapticEngine?.stop(completionHandler: nil)
        hapticRunning = false
        let now = ProcessInfo.processInfo.systemUptime
        // A repeated memory/process failure should show a reliable retry
        // control rather than silently looping through the loader.
        if let last = lastRecovery, now - last < 15 { showRetry(); return }
        lastRecovery = now
        loadGame()
    }
    private func navigationFailed(_ error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        showRetry()
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { navigationFailed(error) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { navigationFailed(error) }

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
    @objc private func retry() { lastRecovery = nil; loadGame() }

    private var isGameActive: Bool { view.window?.windowScene?.activationState == .foregroundActive }

    // Use actual Taptic Engine transients for game contact rather than relying
    // solely on the comparatively subtle UIKit selection/impact generators.
    private func prepareHaptics() {
        guard isGameActive, CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        if hapticEngine == nil {
            do {
                let engine = try CHHapticEngine()
                engine.playsHapticsOnly = true
                engine.isAutoShutdownEnabled = true
                engine.stoppedHandler = { [weak self] _ in
                    DispatchQueue.main.async { self?.hapticRunning = false }
                }
                engine.resetHandler = { [weak self] in
                    DispatchQueue.main.async { self?.hapticRunning = false }
                }
                hapticEngine = engine
            } catch { return }
        }
        guard !hapticRunning, let engine = hapticEngine else { return }
        do { try engine.start(); hapticRunning = true } catch { hapticRunning = false }
    }

    private func playCoreHaptic(_ kind: String) -> Bool {
        // Strong, short taps; KO/test have a distinct two-hit signature.
        let patterns: [String: [(Float, Float, TimeInterval)]] = [
            "hit": [(0.85, 0.63, 0)], "cross": [(0.92, 0.73, 0)],
            "body": [(0.91, 0.35, 0)], "block": [(0.70, 0.92, 0)],
            "dodge": [(0.48, 0.58, 0)], "perfect": [(0.72, 0.89, 0), (0.58, 0.72, 0.075)],
            "heavy": [(1.0, 0.78, 0)], "finisher": [(1.0, 0.89, 0), (0.54, 0.55, 0.04)],
            "perfect-counter": [(1.0, 1.0, 0), (0.74, 0.65, 0.045)],
            "uppercut": [(1.0, 0.94, 0), (0.88, 0.48, 0.055)],
            "hurt": [(1.0, 0.42, 0)], "special": [(0.94, 0.8, 0), (0.62, 0.5, 0.08)],
            "ready": [(0.57, 0.80, 0)], "bell": [(0.65, 0.70, 0)],
            "ko": [(1.0, 0.78, 0), (0.88, 0.42, 0.10)],
            "test": [(1.0, 0.85, 0), (1.0, 0.45, 0.105)]
        ]
        guard let pulses = patterns[kind] else { return false }
        prepareHaptics()
        guard hapticRunning, let engine = hapticEngine else { return false }
        do {
            let events = pulses.map { pulse in
                CHHapticEvent(eventType: .hapticTransient, parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: pulse.0),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: pulse.1)
                ], relativeTime: pulse.2)
            }
            let pattern = try CHHapticPattern(events: events, parameters: [])
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            // Recover from a media-services/engine reset on the next touch.
            hapticRunning = false
            hapticEngine = nil
            return false
        }
    }

    @discardableResult
    private func haptic(_ kind: String) -> Bool {
        guard isGameActive else { return false }
        let saved = UserDefaults.standard.dictionary(forKey: saveKey)
        guard (saved?["clock-out-haptics-v1"] as? String) != "off" else { return false }
        if playCoreHaptic(kind) { return true }

        // UIKit fallback retains feedback on a device where Core Haptics
        // cannot start, including a temporary engine or audio interruption.
        switch kind {
        case "hit", "cross", "body": mediumImpact.impactOccurred(intensity: 1); mediumImpact.prepare()
        case "block": rigidImpact.impactOccurred(intensity: 0.85); rigidImpact.prepare()
        case "dodge": lightImpact.impactOccurred(intensity: 0.65); lightImpact.prepare()
        case "perfect": notificationImpact.notificationOccurred(.success); notificationImpact.prepare()
        case "heavy", "finisher", "perfect-counter", "uppercut", "hurt", "special": heavyImpact.impactOccurred(intensity: 1); heavyImpact.prepare()
        case "ready", "bell": mediumImpact.impactOccurred(intensity: 0.70); mediumImpact.prepare()
        case "ko", "test":
            heavyImpact.impactOccurred(intensity: 1)
            heavyImpact.prepare()
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.10) { [weak self] in
                guard let self = self, self.isGameActive,
                    (UserDefaults.standard.dictionary(forKey: self.saveKey)?["clock-out-haptics-v1"] as? String) != "off" else { return }
                self.heavyImpact.impactOccurred(intensity: 1)
            }
        default: return false
        }
        return true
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
        case "bootReady":
            bootReady = true
            retryButton?.removeFromSuperview()
            retryButton = nil
            replyHandler(true, nil)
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
            prepareHaptics()
            lightImpact.prepare(); mediumImpact.prepare(); heavyImpact.prepare()
            rigidImpact.prepare(); softImpact.prepare(); notificationImpact.prepare(); selectionImpact.prepare()
            replyHandler(true, nil)
        case "sound":
            if isGameActive, let name = body["name"] as? String { audio.play(name) }
            replyHandler(true, nil)
        case "music":
            audio.setMusic(isGameActive && (body["playing"] as? Bool == true), reset: body["reset"] as? Bool == true, track: body["track"] as? String ?? "shift")
            replyHandler(true, nil)
        case "haptic":
            replyHandler(haptic(body["kind"] as? String ?? ""), nil)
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
    private var fadingMusic: AVAudioPlayer?
    private var musicName = ""
    private let musicVolume: Float = 0.29
    private let musicTracks: Set<String> = ["shift", "rush", "pressure", "final-bell"]
    private var effects: [String: [AVAudioPlayer]] = [:]
    private let volumes: [String: Float] = [
        "hit": 0.80, "cross": 0.84, "body": 0.76, "heavy": 0.92,
        "uppercut": 0.98, "block": 0.72, "dodge": 0.52, "perfect": 0.65,
        "hurt": 0.80, "ready": 0.55, "bell": 0.69, "special": 0.70, "ko": 0.83
    ]
    private var sessionActive = false
    private var interrupted = false
    private var wantsMusic = false
    private var requestedTrack = "shift"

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
        guard !interrupted, let volume = volumes[name] else { return }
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

    // Keep at most two music players alive during a transition. AVAudioPlayer
    // performs smooth fades without a JavaScript timer or per-frame IPC.
    func setMusic(_ playing: Bool, reset: Bool, track: String) {
        let name = musicTracks.contains(track) ? track : "shift"
        wantsMusic = playing
        requestedTrack = name
        if reset {
            fadingMusic?.stop(); fadingMusic = nil
            music?.stop(); music = nil; musicName = ""
        }
        guard playing, !interrupted else {
            fadingMusic?.stop(); fadingMusic = nil
            music?.pause()
            return
        }
        activate()
        if musicName == name, let current = music {
            if !current.isPlaying {
                current.volume = musicVolume
                current.play()
            }
            return
        }
        guard let next = player(name, ext: "mp3") else {
            // Keep the existing score audible if an optional new track fails.
            music?.volume = musicVolume
            music?.play()
            return
        }
        fadingMusic?.stop(); fadingMusic = nil
        let previous = music
        music = next; musicName = name
        next.numberOfLoops = -1
        if let old = previous, old.isPlaying {
            fadingMusic = old
            next.volume = 0
            next.play()
            next.setVolume(musicVolume, fadeDuration: 0.65)
            old.setVolume(0, fadeDuration: 0.65)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { [weak self, weak old] in
                guard let self = self, let old = old, self.fadingMusic === old else { return }
                old.stop(); self.fadingMusic = nil
            }
        } else {
            previous?.stop()
            next.volume = musicVolume
            next.play()
        }
    }

    func beginInterruption() {
        interrupted = true
        sessionActive = false
        fadingMusic?.stop(); fadingMusic = nil
        music?.pause()
        effects.values.flatMap { $0 }.forEach { $0.stop(); $0.currentTime = 0 }
    }

    func endInterruption(resumeIfActive: Bool) {
        interrupted = false
        if resumeIfActive && wantsMusic {
            setMusic(true, reset: false, track: requestedTrack)
        }
    }

    func suspend() {
        wantsMusic = false
        fadingMusic?.stop(); fadingMusic = nil
        music?.pause()
        effects.values.flatMap { $0 }.forEach { $0.stop(); $0.currentTime = 0 }
        if sessionActive {
            try? AVAudioSession.sharedInstance().setActive(false, options: [.notifyOthersOnDeactivation])
        }
        sessionActive = false
    }
}
