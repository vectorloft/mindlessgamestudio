# Clock Out! — iPhone release candidate 1.0 (3)

This is a native UIKit / WebKit host for the existing original 20-fighter game. It bundles the same offline HTML/CSS/JS gameplay and all illustrations, fonts and audio. Native AVAudioPlayer, Core Haptics with UIKit fallback, app-private UserDefaults, scene-based lifecycle, icon, and privacy manifest are included. No npm, CocoaPods, external WebView server, or paid SDK dependencies. The same gameplay source is used for both builds.

## Open on a Mac
1. Use **Xcode 26 or newer**, with the iOS 26 SDK or newer (check Apple's current upload requirements).
2. Open `games/clockout/ios/ClockOut.xcodeproj` from the repo or complete source zip. Keep the parent game files and assets in place; the build phase bundles them automatically.
3. Click the ClockOut target → Signing & Capabilities → choose your Apple Developer team, leave automatic signing enabled, and confirm/register the proposed bundle ID `com.mindlessgamestudio.clockout`. Change it if needed. Version 1.0 build 3.
4. Select a physical iPhone or simulator and Run. Automated engine and bridge tests pass; this environment cannot perform native compilation, physical-device profiling or signing. No signed IPA or archive exists yet.

## Unsigned compile smoke test (Mac)
From this ios directory:
```sh
xcodebuild -project ClockOut.xcodeproj -scheme ClockOut \
  -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=NO build
```

## TestFlight / App Store
Follow the [build 3 TestFlight handoff](AppStore/TESTFLIGHT.md) for upload, internal testers, feedback notes and launch gates.
- Create the matching App Store Connect record (see AppStore/STORE-LISTING.md).
- Complete the physical-device checklist below. Capture actual app screenshots on simulator/device.
- Publish the included parent privacy.html at the studio site and verify both support/privacy URLs publicly.
- Choose pricing and distribution territories, confirm legal content rights, answer export compliance, privacy and age-rating questionnaires. The app does not use its own encryption or network stack; the Info.plist sets ITSAppUsesNonExemptEncryption to false; verify final archive's actual behavior.
- In Xcode select Any iOS Device (arm64). Product → Archive. Organizer → Validate App; then Distribute App → App Store Connect → Upload. Select build in App Store Connect; use internal TestFlight before requesting review. Do not submit to production until signed build, metadata, privacy, device testing, and screenshots are verified.
- Increase CURRENT_PROJECT_VERSION for each subsequent upload.

## Device acceptance checklist
- [ ] Launch on iOS 17 and current iOS on physical iPhone, including compact and large screens; confirm safe areas, logo, menu spacing and tap target sizes.
- [ ] With airplane mode enabled, fight all 20 opponents, test both difficulty endpoints, progress and perks, daily objective and survival unlock/retry.
- [ ] Test tap, all four swipes, drag left/right/down and release-to-center, early cues, held taps/repeated punches, alignment, perfect wins, health phases, all seven gear styles, all four player fighters, rival health stages, pause and restart.
- [ ] Confirm Menu → Settings → Test Haptics produces two strong taps on physical hardware, then confirm haptic toggle, SFX toggle, music toggle, audio in silent mode and after Bluetooth interruptions/screen lock.
- [ ] Background a fight, resume manually; verify no clock or health drains while backgrounded. Verify call/audio interruptions pause. Background during the KO tableau and check it still awaits Continue; do not resume automatically.
- [ ] Force-quit and relaunch; verify progress, unlocked perks, records, gear, daily completions, and sound/haptic preferences. A fresh native installation does not import the browser prototype's previous saves.
- [ ] Check typography, art, scroll, long menus, achievement text and no browser controls on iPhone.
- [ ] Test upgrade from a previously signed test build, confirm native saves survive; validate no remote requests and verify privacy manifest in the archive.
- [ ] Confirm App Store icon renders correctly and screenshots represent the final native app.
- [ ] Xcode archive validates; install the TestFlight build and re-run basic smoke tests.
- [ ] Review App Store metadata including title availability, age rating (anticipated 13+ but subject to questionnaire), pricing, support/privacy pages and rights.

## Cross-platform preflight (Linux or Mac)
From this directory run `node scripts/validate-release.cjs` (Node only needed for the preflight; Xcode build uses Bash/Perl). Existing web tests remain in the parent tests folder. This exercises bundled asset references and transformed engine logic, not native compilation.

## Implementation notes
- Source-of-truth is the parent web game. The build script stages game assets; it fails if essential bridge hooks disappear. The native bridge uses a separate local save snapshot, whitelists storage keys and sprite requests, disallows navigation away from the packaged entry point, and never transmits across the network.
- Native builds use touch controls and the existing 9:16 scene geometry to preserve punch alignment. iPhone display/safe-area polish must be verified in Xcode.
- The app supports iPhone on iOS 17+ only, portrait orientation. iPad-specific layouts, Game Center, cloud sync and online leaderboards are not part of this version.


## Build 3 release-candidate smoke test (on your iPhone)
1. Pull `clock-out-dev`, open the existing Xcode project, select the iPhone and Run. Test the update over the previous build first; do not delete the app if you want to preserve saves.
2. Enable airplane mode. Cold launch, enter Practice, complete the final counter and power-up lessons (if unlocked). Start a fight and try tapping, swiping, and dragging to dodge.
3. During an incoming attack, background for 30 seconds, return and confirm **ON BREAK**. Resume manually; health, time, and attack window should be preserved. Repeat with an interruption and on the KO Continue screen.
4. Equip several earned colors in Locker Room, rapidly switch colors, then fight. Confirm the selected shade appears across guard, both hands, body/head strikes, uppercut and damage states. Leave the app and return. Check for stutters or a WebKit reload.
5. Win and inspect grade, new perks, awards, and gear. Replay a Daily Fight, confirm one completion per date and best-time retention; exercise Overtime five-win reward when available.
6. Force-quit, relaunch, and confirm progression, tutorial learning, records, colors, selected fighter, and audio/haptic preferences persist. Test SFX/music/haptics independently.
7. Once the device checks pass, build an archive with your signing team and validate it in Organizer before uploading to internal TestFlight. Repeat a compact iPhone and larger iPhone smoke test in the actual TestFlight build.

Automated preflight covers 20 rivals, release bundle integrity, native bridge key/path mappings, timed interruption behavior, and bounded gear generation. It is not a substitute for the physical device and signed archive checks above.
