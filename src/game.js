export const objectives = [
  ['Restore the eyes', 'Set heating to 20 or below. Enable the auxiliary bus and camera array, then acquire the camera feed.'],
  ['Steady the ship', 'Set thruster power to at least 25. Use port or starboard pulses until drift is within ±2 m/s, then lock attitude.'],
  ['Find a friendly voice', 'Tune the receiver to 142 MHz (±2), raise gain to 60 or above, and decode the beacon.'],
  ['Repair the jump relay', 'Open SYS. Route at least 30 power to the drone, then deploy it to repair the damaged relay.'],
  ['Plot a way home', 'Open NAV. Select the blue Haven route, set heading to 73° (±2), and plot the jump.'],
  ['Make the leap', 'Disable cameras, set heating to 10 or below and thrusters to 10 or below. Set jump power to at least 65, then engage.']
];
export function freshState() {return {version:1, stage:0, heat:45, thrust:15, drone:0, jump:0, frequency:110, gain:25, heading:0, aux:false, camera:false, drift:14, oxygen:100, elapsed:0, mode:'CAM', route:'haven', paused:false, won:false, lost:false, log:['BLACK BOX / 03:17 — You are the only life sign aboard the R.S.V. Rebel. Restore the camera feed.']};}
export const load = s => 15 + s.heat + s.thrust + s.drone + s.jump + (s.camera?15:0);
export const powered = s => s.aux && load(s)<=100;
function note(s,text) {s.log = [text, ...s.log].slice(0,30);}
export function advance(s,action) {
 const n=structuredClone(s);
 if(n.paused||n.won||n.lost)return n;
 const ok=powered(n);
 let success=false;
 switch(action) {
 case 'acquire': success=n.stage===0&&ok&&n.camera&&n.heat<=20;break;
 case 'port': case 'starboard':
   if(ok&&n.thrust>=25) {n.drift=Math.max(-30,Math.min(30,n.drift+(action==='port'?-4:4)));note(n,`THRUST / Drift now ${n.drift} m/s.`);}else note(n,'THRUST / Requires auxiliary power, load ≤100, and thrust ≥25.');return n;
 case 'stabilize': success=n.stage===1&&ok&&n.thrust>=25&&Math.abs(n.drift)<=2;break;
 case 'decode': success=n.stage===2&&ok&&Math.abs(n.frequency-142)<=2&&n.gain>=60;break;
 case 'repair':success=n.stage===3&&n.mode==='SYS'&&ok&&n.drone>=30;break;
 case 'plot':success=n.stage===4&&n.mode==='NAV'&&ok&&n.route==='haven'&&Math.abs(n.heading-73)<=2;break;
 case 'engage':success=n.stage===5&&ok&&!n.camera&&n.heat<=10&&n.thrust<=10&&n.jump>=65;break;
 default:return n;
 }
 if(!success){note(n,'INTERLOCK / Conditions unmet. Consult the mission card and check total power.');return n;}
 const messages=['OPTICS / Feed acquired. Debris approaching; arrest lateral drift.','ATTITUDE / Locked. A repeating distress beacon is transmitting at 142 MHz.','BEACON / Haven station responds: “Come home, Rebel.” Jump relay damaged; maintenance drone required.','RELAY / Repaired. Crew record recovered: you stayed behind to guide the evacuation. Haven awaits at heading 073.','NAVIGATION / Haven corridor plotted. Shed nonessential power and charge the jump drive.','HAVEN / Docking clearance granted. You brought the Rebel home.'];
 note(n,messages[n.stage]);n.stage++;n.won=n.stage===6;return n;
}
export function tick(s,seconds=1) {const n=structuredClone(s);if(n.paused||n.won||n.lost)return n;n.elapsed+=seconds;n.oxygen=Math.max(0,n.oxygen-seconds*(load(n)>100?0.06:0.015));if(n.oxygen===0){n.lost=true;note(n,'LIFE SUPPORT / Oxygen depleted. Restart the mission to try again.');}return n;}
export function restore(raw) {
 try {const value=JSON.parse(raw), base=freshState();if(value.version!==1)return null;
 for(const key of ['stage','heat','thrust','drone','jump','frequency','gain','heading','drift','oxygen','elapsed'])if(!Number.isFinite(value[key]))return null;
 for(const key of ['aux','camera','paused','won','lost'])if(typeof value[key]!=='boolean')return null;
 if(value.stage<0||value.stage>6||!Number.isInteger(value.stage)||value.oxygen<0||value.oxygen>100||value.elapsed<0||!['CAM','NAV','SYS','COMMS','LOG'].includes(value.mode)||!['haven','rift'].includes(value.route)||!Array.isArray(value.log)||value.log.some(x=>typeof x!=='string'))return null;
 for(const [key,min,max] of [['heat',0,60],['thrust',0,60],['drone',0,60],['jump',0,80],['frequency',100,180],['gain',0,100],['heading',0,359],['drift',-30,30]])if(value[key]<min||value[key]>max)return null;
 if(value.won!==(value.stage===6)||value.lost!==(value.oxygen===0))return null;
 return {...base,...value,log:value.log.slice(0,30)};
 }catch{return null;}
}
