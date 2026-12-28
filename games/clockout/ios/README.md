# Clock Out! — iPhone release candidate 1.0 (1)

This is a native UIKit / WebKit host for the existing original 20-fighter game. It bundles the same offline HTML/CSS/JS gameplay and all illustrations, fonts and audio. Native AVAudioPlayer, UIKit haptics, app-private UserDefaults, scene-based lifecycle, icon, and privacy manifest are included. No npm, CocoaPods, external WebView server, or paid SDK dependencies. The web playtest is unchanged.

## Open on a Mac
1. Use **Xcode 26 or newer**, with the iOS 26 SDK or newer (check Apple's current upload requirements).
2. Open `games/clockout/ios/ClockOut.xcodeproj` from the repo or complete source zip. Keep the parent game files and assets in place; the build phase bundles them automatically.
3. Click the ClockOut target → Signing & Capabilities → choose your Apple Developer team, leave automatic signing enabled, and confirm/register the proposed bundle ID `com.mindlessgamestudio.clockout`. Change it if needed. Version 1.0 build 1.
4. Select a physical iPhone or simulator and Run. Native launch/gesture/audio/save validation has **not** been performed in a macOS/Xcode environment. No signed IPA or archive exists yet.

## Unsigned compile smoke test (Mac)
From this ios directory:
```sh
xcodebuild -project ClockOut.xcodeproj -scheme ClockOut \
  -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=NO build
```

## TestFlight / App Store
- Create the matching App Store Connect record (see AppStore/STORE-LISTING.md).
- Complete the physical-device checklist below. Capture actual app screenshots on simulator/device.
- Publish the included parent privacy.html at the studio site and verify both support/privacy URLs publicly.
- Choose pricing and distribution territories, confirm legal content rights, answer export compliance, privacy and age-rating questionnaires. The app does not use its own encryption or network stack; the Info.plist sets ITSAppUsesNonExemptEncryption to false; verify final archive's actual behavior.
- In Xcode select Any iOS Device (arm64). Product → Archive. Organizer → Validate App; then Distribute App → App Store Connect → Upload. Select build in App Store Connect; use internal TestFlight before requesting review. Do not submit to production until signed build, metadata, privacy, device testing, and screenshots are verified.
- Increase CURRENT_PROJECT_VERSION for each subsequent upload.

## Device acceptance checklist
- [ ] Launch on iOS 17 and current iOS on physical iPhone, including compact and large screens; confirm safe areas, logo, menu spacing and tap target sizes.
- [ ] With airplane mode enabled, fight all 20 opponents, test both difficulty endpoints, progress and perks, daily objective and survival unlock/retry.
- [ ] Test tap, all four swipes, early cues, held taps/repeated punches, alignment, perfect wins, health phases, all five gear styles, pause and restart.
- [ ] Confirm haptic toggle, SFX toggle, music toggle, audio in silent mode and after Bluetooth interruptions/screen lock.
- [ ] Background a fight, resume manually; verify no clock or health drains while backgrounded. Verify call/audio interruptions pause.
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
