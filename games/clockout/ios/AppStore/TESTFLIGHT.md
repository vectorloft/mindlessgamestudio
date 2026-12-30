# Clock Out! 1.0 (3) — TestFlight candidate

## Status
The shared web engine, native bundle staging and native bridge regression tests run on Linux/Mac. They do **not** compile or sign UIKit/Swift, test a real Taptic Engine, or establish App Store acceptance. Keep the development branch separate from the public site.

The candidate uses the existing Xcode team and bundle ID settings. Build number 3 is the next candidate after 2; if App Store Connect already contains build 3, increase CURRENT_PROJECT_VERSION in both configurations to the next unused number before archiving.

## Get an internal beta onto iPhone
1. Pull the latest `clock-out-dev` branch without discarding uncommitted Xcode settings. Open `games/clockout/ios/ClockOut.xcodeproj` in Xcode 26 or newer using the iOS 26 SDK or newer. The current deployment target remains iOS 17.
2. Select the ClockOut scheme, confirm your signing team, and run on a physical device over the previous installation. Do not delete the existing app: this is the save migration check.
3. Run the focused tests below; optionally run the unsigned simulator build in the iOS README. Fix any compilation/device failures before continuing.
4. In App Store Connect, create or select the existing Clock Out! app record with the matching bundle ID. Confirm the version, SKU, language and rights-holder details in STORE-LISTING.md.
5. In Xcode, choose a generic physical iOS device destination, Product → Archive, then Organizer → Validate App. Select Distribute App → App Store Connect and upload. Use the ordinary App Store Connect distribution option if you intend to move the same build to external testing or App Review later (not the Internal Only distribution option).
6. Once processing completes and any export compliance questions are answered, open the app's TestFlight tab. Create an internal testing group, add eligible App Store Connect users and assign build 3. Install using TestFlight. The beta build is not a public App Store release.
7. Invite external testers only after the internal smoke test; follow Apple's Beta App Review flow for external distribution. Do not release to customers until the production checklist passes.

## Beta app description
Clock Out! is an original arcade boxing game set in the workplace. Fight 20 distinct rivals, choose from four fighters, earn employee perks and cosmetic gear, and try Daily Fight and Overtime. Play offline.

## What to test (paste into TestFlight)
- Complete Practice on a fresh save, including alternating left/right counters and swipe-up ability activation after the first unlock.
- Try all four fighters' spinning uppercut. Check that rapid taps and swipes do not cut off its contact animation.
- Fight the Intern, a middle-career rival and the Boss. Try drag dodges, perfect counters, different punch targets and varied perks.
- Pause or open Control Center during an attack or uppercut. Return and resume manually; health, elapsed time and effects should not jump. Test lock screen, interruption and audio/haptic toggles.
- Win, inspect the KO tableau and continue. Confirm ability selection, records, cosmetics, Daily Fight and Overtime persist after quitting and reopening.
- Try offline and with Silent Mode enabled. Check compact and large iPhones, scrollable menus, safe areas and any clipped controls.
- Report device model, iOS version, build number, fighter, opponent, ability, action just before the issue, and whether it reproduces. Attach an actual screen recording if possible.

## Production submission gates
- [ ] Signed archive validates; installed TestFlight build passes physical-device checklist.
- [ ] App Store record is registered and available; confirm pricing and regions.
- [ ] Public privacy and support URLs are deployed and verified. The policy is included in `games/clockout/privacy.html` but is not on the studio's main branch as of this candidate. Publish that policy without promoting development game files.
- [ ] Complete App Privacy and age-rating questionnaires truthfully using the actual archive and reviewed fight illustrations.
- [ ] Capture actual app screenshots; see STORE-LISTING.md for recommended sequence. On iPhone 16 Pro Max, a 1320 × 2868 portrait screenshot is one accepted large-display size. Do not upload browser mockups as device screenshots.
- [ ] Fill in review notes, support contact, legal rights, export compliance and distribution details.
- [ ] Verify release readiness and choose manual release if you want to control the launch date.

## Official Apple references (verified December 29, 2026)
- Upload requirements: https://developer.apple.com/support/upcoming-requirements/
- Internal testers: https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/
- Screenshot specifications: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
- App Store Connect: https://appstoreconnect.apple.com/
