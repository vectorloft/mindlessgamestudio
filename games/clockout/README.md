# Clock Out!
An original work-themed mobile boxing game by Mindless Game Studio.

## Development
Run `python3 -m http.server 8000` from this directory, then open http://localhost:8000/. No dependencies or build step.

- Tap to punch, swipe or drag left/right to dodge, swipe or drag down to duck, swipe up to use an equipped perk when Rage is full. Keyboard: A/D (or arrows), S/down, Space, W/up.
- **Corporate Ladder:** ten floors, beginning with The Intern, The Office Manager, HR, The Product Manager, Sprint Lord, The Scrum Master, The Director, The VP, The CFO and The Boss (CEO). All ten floors are playable. Win to unlock the next playable floor.
- **Side Hustles:** ten playable rivals: Chef Sear, Special Delivery, Dr. Drill, Pipe Wrench, Torque, Coach Pain, The Auditor, Double Shot, Night Shift and Last Call. All twenty fighters have original mechanics, reward perks and two unique taunts.
- Win to unlock Employee Perks, equip one before a fight. Overtime unlocks after the first three career promotions. Perks can be used in career, Side Hustles, and Overtime. Daily Fight and Locker Room are also available.
- Choose one of four fighters from the home menu or Locker Room. All share the same gameplay stats and support gear colors. The selected fighter is saved.
- Player and opponent appearance changes at 60% and 25% health. The original player has dedicated injury art; alternate players use damage shading. Rivals show bruising, sweat and fatigue during guard, with damage shading during motion. Healing reverses the condition.
- Existing completion and equipment are preserved using localStorage on web and app-private saves on iOS.

Development build; not registered in the studio homepage/game catalog.


## Tests
Run `node tests/progression.test.cjs` to simulate wins, promotions, new defensive mechanics and perks. Real-device timing and visuals require manual playtesting.


## iPhone release candidate
Open [ios/ClockOut.xcodeproj](ios/ClockOut.xcodeproj) in Xcode. See [iOS setup, preflight, and device acceptance checklist](ios/README.md) and [App Store metadata draft](ios/AppStore/STORE-LISTING.md). Publish and verify `privacy.html` before submitting. The native archive is not yet signed or device-tested.
