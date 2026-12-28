# Clock Out! — iPhone workflow

Use the same commands as the other Mindless Game Studio games:

```sh
cd source/clockout
npm install
npm run sync
npm run open
```

The iOS project uses its existing UIKit/WebKit native host instead of Capacitor, so there are no npm dependencies or plugin installations. `sync` stages the current offline game in `www/` and validates the bundle and simulation tests. Xcode's own build phase always bundles fresh assets directly from the shared game source, so stale generated assets cannot accidentally ship.

The Xcode project is at [games/clockout/ios/ClockOut.xcodeproj](../../games/clockout/ios/ClockOut.xcodeproj). Choose your Apple Developer team in Signing & Capabilities, select your iPhone, and Run. For TestFlight, archive in Xcode and distribute using the [iOS release checklist](../../games/clockout/ios/README.md).

`npm run open` requires macOS with Xcode installed.
