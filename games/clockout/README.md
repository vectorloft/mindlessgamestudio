# Clock Out!
An original work-themed mobile boxing game by Mindless Game Studio.

## Development
Run `python3 -m http.server 8000` from this directory, then open http://localhost:8000/. No dependencies or build step.

- Tap to punch, swipe left/right to dodge, down to duck, up to use an equipped perk when Rage is full. Keyboard: A/D (or arrows), S/down, Space, W/up.
- **Corporate Ladder:** ten floors, beginning with The Intern, The Office Manager, HR, The Product Manager, Sprint Lord, The Scrum Master, The Director, The VP, The CFO and The Boss (CEO). All ten floors are playable. Win to unlock the next playable floor.
- **Side Hustles:** ten playable rivals: Chef Sear, Special Delivery, Dr. Drill, Pipe Wrench, Torque, Coach Pain, The Auditor, Double Shot, Night Shift and Last Call. All twenty fighters have original mechanics, reward perks and two unique taunts.
- Win to unlock Employee Perks, equip one before a fight. Overtime is available from the start. Perks can be used in either mode.
- Player artwork changes at 60% and 25% health, including all punch, dodge and duck poses. Healing reverses the art phase.
- Existing completion and equipment are preserved using localStorage.

Development build; not registered in the studio homepage/game catalog.


## Tests
Run `node tests/progression.test.cjs` to simulate wins, promotions, new defensive mechanics and perks. Real-device timing and visuals require manual playtesting.

