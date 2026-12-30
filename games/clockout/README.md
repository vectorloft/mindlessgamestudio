# Clock Out!
An original work-themed mobile boxing game by Mindless Game Studio.

## Development
Run `python3 -m http.server 8000` from this directory, then open http://localhost:8000/. No dependencies or build step.

- Tap to punch, swipe or drag left/right to dodge, swipe or drag down to duck, swipe up to use an equipped perk when Rage is full. Keyboard: A/D (or arrows), S/down, Space, W/up.
- **Corporate Ladder:** ten floors, beginning with The Intern, The Office Manager, HR, The Product Manager, Sprint Lord, The Scrum Master, The Director, The VP, The CFO and The Boss (CEO). All ten floors are playable. Win to unlock the next playable floor.
- **Side Hustles:** ten playable rivals: Chef Sear, Special Delivery, Dr. Drill, Pipe Wrench, Torque, Coach Pain, The Auditor, Double Shot, Night Shift and Last Call. All twenty fighters have original mechanics, reward perks and two unique taunts.
- Win to unlock Employee Perks, equip one before a fight. Overtime unlocks after the first three career promotions. Perks can be used in career, Side Hustles, and Overtime. Daily Fight and Locker Room are also available.
- Choose one of four fighters from the home menu or Locker Room. All share the same gameplay stats and support gear colors. The selected fighter is saved.
- Player and opponent appearance changes at 60% and 25% health. The original player has dedicated injury art; alternate players use damage shading. The Intern has dedicated illustrated worn and critical pose sheets; other rivals retain the previous guard bruising and damage shading pending approval of the new art. Healing reverses the condition.
- Existing completion and equipment are preserved using localStorage on web and app-private saves on iOS.

Development build; not registered in the studio homepage/game catalog.


## Tests
Run `node tests/progression.test.cjs` to simulate wins, promotions, new defensive mechanics and perks. Real-device timing and visuals require manual playtesting.


## iPhone release candidate
Open [ios/ClockOut.xcodeproj](ios/ClockOut.xcodeproj) in Xcode. See [iOS setup, preflight, and device acceptance checklist](ios/README.md) and [App Store metadata draft](ios/AppStore/STORE-LISTING.md). Publish and verify `privacy.html` before submitting. The native archive is not yet signed or device-tested.

## Signature power uppercut
All four fighters have a 20-pose spinning uppercut with a shared 780ms interpolated motion curve, individually registered glove centers, synchronized impact at 272ms, and a complete recovery before a knockout cinematic. Choose Fighter → Preview Uppercut to test it. Reduced Motion uses the contact pose.

## Combat impact polish
Regular attacks, blocks, combo finishers, perfect counters and power uppercuts share a single frame-synchronized visual, audio and haptic contact clock. Damage and counter windows still use the original combat state machine. Body impacts compress the torso while head hits recoil upward. Heavier punches get a brief visual recoil hold, stronger damped camera kick and contact ring; reduced motion omits camera/recoil animation. A queued impact survives a pause but is discarded on restart or exit. The uppercut drill previews its real contact effect.

## Difficulty and opponent balance
The first three fights in each circuit retain the introductory timing/damage curve. Mid-career fighters introduce shorter recovery windows, sharper commitment cues for fast directional attacks, distinct visible counter-target sequences, and progressively tighter held-dodge grace (100/80/60ms). Fast opponents use a proportional perfect-dodge window; several demand alternating counter hands in their late phase. Chain specialists retain earned counter opportunities. All four player choices retain identical combat stats. Tutorial and target/hand teaching remain untimed.

For a deeper deterministic timing audit, run `CLOCKOUT_BALANCE_TRIALS=16 node tests/balance.test.cjs`. These are synthetic input policies, not human playtest telemetry. The latest 16-trial comparison found unchanged early average remaining health; mid-career learning-policy average remaining health fell from 64% to 47%, while skilled-policy runs won all 320 baseline fights. With the starter perk, the simulated casual policy won 14/16 CEO fights and 13/16 Last Call fights. Real-device testing remains necessary.

## Employee perk and progression balance
Choose one of 21 abilities; power, technique, defense and recovery roles are labeled in the loadout. The equipped ability is visible on fight select. Active sustained effects recharge Rage at half rate; the starter uppercut remains 12 damage. Power attacks that interrupt a strike no longer erase remaining strikes of a multi-attack sequence; the animation plays through before the next strike. Second Helping rewards a finished combo rather than a single punch, Executive Pressure rewards precise evasion, Power Trip protects against two actual strikes, and Double Shot trades raw damage for partial meter retention. Scope Creep adds counter time as well as hits. New ability rewards explain the effect immediately. Clear all 20 rivals to unlock Office Legend blue gear for any fighter; older saves are compatible and automatically qualify. No paid or stat-boosting gear.

## Release candidate 3
The spinning uppercut now stays committed through contact and follow-through even if the player taps or drags rapidly. Non-interrupting damage perks cannot start an uppercut too late in an incoming strike; after contact, a threatened player may still evade. Normal attack cooldowns and opponent timing are unchanged. Native scene inactivity now gates manual resume independently of WebKit visibility. Backgrounding releases the native audio session; repeated WebKit process failures offer a reload control rather than entering a silent reload loop. The splash can reveal when the core scripts finish even if asset loads are slow. See [the TestFlight candidate handoff](ios/AppStore/TESTFLIGHT.md) for beta notes and remaining device/review gates.

## Release candidate 6 — runtime optimization
The Mindless splash loads the selected fighter and first fight with measured progress and a bounded fallback. Fight-select and ability cards use two menu-only 1920 × 768 portrait atlases cut from the existing art; the decoded portrait surface estimate per roster drops from about 60 MiB to 5.6 MiB (not total app memory). Combat textures remain full resolution. Regenerate the menu atlases after changing fresh guard art with `bash ios/scripts/build-menu-art.sh` (ImageMagick required only for regeneration). Runtime image prewarming is limited to two concurrent jobs, releases completed Image references and abandons queued work on exit/background. The JavaScript simulation clock sleeps on title, menus, pause, idle practice and indefinite KO tableaux; CSS handles decorative animations. It wakes on combat, timed cinematics and the practice uppercut. Run `node tests/performance.test.cjs` for deterministic asset/scheduler checks, and verify memory and frame pacing on an actual iPhone using Xcode.

## Release candidate 7 — adaptive fight soundtrack
The first three opponents in each circuit open with the original Shift score; later rivals use the upbeat Rush loop. At 60% opponent health, Pressure enters; at 25%, Final Bell enters. Each stage is latched until the next fight to avoid track oscillation on healing opponents. Music uses a 650 ms crossfade with at most two active players, and stops on KO, loss, pause, mute and exit. Resume preserves the current stage. Three new original instrumental loops are encoded at 128 kbps; the combined increase is about 1.1 MiB. The iOS build copies these files automatically. No gameplay timing or damage changes.
