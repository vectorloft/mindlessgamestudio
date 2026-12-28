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
// Head coordinates follow the dedicated knockout artwork. Each icon trio is
// deliberately different, so the victory gag belongs to the defeated rival.
const knockoutThemes={
 1:[42,20,'🌶️','🍳','🔥'],       // Chef Sear
 2:[49,21,'✉️','📦','📮'],       // Special Delivery
 3:[44,20,'🦷','🪥','✨'],       // Dr. Drill
 4:[35,24,'🔧','🔩','💧'],       // Pipe Wrench
 5:[46,23,'⚙️','🛠️','🔋'],       // Torque
 6:[41,15,'🏋️','⏱️','💪'],       // Coach Pain
 7:[44,22,'🧮','🧾','❌'],       // Auditor
 8:[43,19,'💻','🐛','⚠️'],       // Sprint Lord
 9:[40,18,'📋','📎','❗'],       // HR
 10:[41,22,'👑','💰','🏆'],      // CEO
 11:[44,20,'☕','✏️','📓'],      // Intern
 12:[44,24,'📁','📌','🗝️'],      // Office Manager
 13:[36,29,'💡','🗺️','📊'],      // Product Manager
 14:[32,20,'⏱️','📝','🏃'],      // Scrum Master
 15:[57,19,'🎯','📣','🗂️'],      // Director
 16:[44,17,'💼','📈','⚡'],      // VP
 17:[44,29,'🪙','💵','📉'],      // CFO
 18:[45,32,'☕','🫘','💨'],      // Double Shot
 19:[44,20,'🩹','🩺','💊'],      // Night Shift
 20:[39,16,'🔑','🚧','🚫']       // Last Call
};
const knockoutArt={
 1:'assets/chef-sear-knockout.webp',
 2:'assets/special-delivery-knockout.webp',
 3:'assets/dr-drill-knockout.webp',
 4:'assets/pipe-wrench-knockout.webp',
 5:'assets/torque-knockout.webp',
 6:'assets/coach-pain-knockout.webp',
 7:'assets/auditor-knockout.webp',
 8:'assets/sprint-lord-knockout.webp',
 9:'assets/hr-knockout.webp',
 10:'assets/boss-knockout.webp',
 11:'assets/intern-knockout.webp',
 12:'assets/office-manager-knockout.webp',
 13:'assets/product-manager-knockout.webp',
 14:'assets/scrum-master-knockout.webp',
 15:'assets/director-knockout.webp',
 16:'assets/vp-knockout.webp',
 17:'assets/cfo-knockout.webp',
 18:'assets/double-shot-knockout.webp',
 19:'assets/night-shift-knockout.webp',
 20:'assets/last-call-knockout.webp',
};
window.ClockKnockoutArt=Object.freeze(knockoutArt);
window.ClockKnockoutThemes=Object.freeze(knockoutThemes);
window.ClockCinema=Object.freeze(beats);
})();
