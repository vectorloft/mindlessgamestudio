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
// Head coordinates follow the existing stunned artwork. Each icon trio is
// deliberately different, so the victory gag belongs to the defeated rival.
const knockoutThemes={
 1:[63,20,'🌶️','🍳','🔥'],       // Chef Sear
 2:[57,15,'✉️','📦','📮'],       // Special Delivery
 3:[58,15,'🦷','🪥','✨'],       // Dr. Drill
 4:[53,12,'🔧','🔩','💧'],       // Pipe Wrench
 5:[58,13,'⚙️','🛠️','🔋'],       // Torque
 6:[55,13,'🏋️','⏱️','💪'],       // Coach Pain
 7:[52,15,'🧮','🧾','❌'],       // Auditor
 8:[54,13,'💻','🐛','⚠️'],       // Sprint Lord
 9:[54,15,'📋','📎','❗'],       // HR
 10:[50,13,'👑','💰','🏆'],      // CEO
 11:[56,16,'☕','✏️','📓'],      // Intern
 12:[53,14,'📁','📌','🗝️'],      // Office Manager
 13:[57,14,'💡','🗺️','📊'],      // Product Manager
 14:[55,13,'⏱️','📝','🏃'],      // Scrum Master
 15:[54,14,'🎯','📣','🗂️'],      // Director
 16:[53,13,'💼','📈','⚡'],      // VP
 17:[53,14,'🪙','💵','📉'],      // CFO
 18:[53,12,'☕','🫘','💨'],      // Double Shot
 19:[54,13,'🩹','🩺','💊'],      // Night Shift
 20:[51,13,'🔑','🚧','🚫']       // Last Call
};
window.ClockKnockoutThemes=Object.freeze(knockoutThemes);
window.ClockCinema=Object.freeze(beats);
})();
