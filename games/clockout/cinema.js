/* Character-specific entrance and defeat direction. Original roster sprites stay intact. */
(()=>{
'use strict';
// [intro motion, intro accent, stance, knockout motion, finish line]
const beats={
 1:['sear','ember','wind','stagger','KITCHEN CLOSED'],
 2:['delivery','sky','jabwind','slide','RETURN TO SENDER'],
 3:['drill','ice','watch','spin','APPOINTMENT CANCELLED'],
 4:['pressure','teal','wind','fold','PRESSURE RELEASED'],
 5:['torque','orange','jabwind','spin','ENGINE CUT'],
 6:['reps','lime','wind','fold','OUT OF REPS'],
 7:['audit','gold','watch','stagger','AUDIT FAILED'],
 8:['glitch','teal','jabwind','glitch','SYSTEM OFFLINE'],
 9:['review','rose','watch','slide','REVIEW COMPLETE'],
 10:['executive','gold','wind','executive','BOARDROOM CLOSED'],
 11:['rookie','sky','jabwind','tumble','PROBATION FAILED'],
 12:['authority','rose','watch','fold','REQUEST DENIED'],
 13:['pivot','violet','jabwind','spin','ROADMAP CANCELLED'],
 14:['sprint','lime','wind','tumble','SPRINT OVER'],
 15:['director','violet','watch','slide','FINAL REVISION'],
 16:['power','orange','wind','stagger','POWER CUT'],
 17:['balance','gold','watch','fold','BUDGET CUT'],
 18:['caffeine','ember','jabwind','tumble','DECAF'],
 19:['night','ice','watch','blackout','SHIFT OVER'],
 20:['bouncer','violet','wind','executive','LAST CALL']
};
window.ClockCinema=Object.freeze(beats);
})();
