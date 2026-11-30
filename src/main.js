import {freshState,load,powered,advance,tick,restore,objectives} from './game.js';
const $=s=>document.querySelector(s);const key='space-rebels.save.v1';
let storageOK=true;let saved=null;try{saved=restore(localStorage.getItem(key));}catch{storageOK=false;}
let state=saved||freshState(),sound=false,audio;
const faders=[['heat','CABIN HEAT',60],['thrust','THRUSTERS',60],['drone','DRONE',60],['jump','JUMP DRIVE',80]];
function range(id,label,min,max,value,kind='knob-control'){return `<label class="${kind}" for="${id}"><span>${label}</span><output id="${id}-value">${value}</output><input id="${id}" data-control="${id}" aria-label="${label}" type="range" min="${min}" max="${max}" value="${value}"></label>`;}
$('#faders').innerHTML=faders.map(([id,label,max])=>range(id,label,0,max,state[id],'fader')).join('');
$('#radio-controls').innerHTML=range('frequency','FREQUENCY / MHz',100,180,state.frequency)+range('gain','SIGNAL GAIN',0,100,state.gain);
function beep(freq=450){if(!sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.11);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.12);}catch{sound=false;$('#sound').textContent='SOUND UNAVAILABLE';}}
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}$('#save-status').textContent=storageOK?'PROGRESS SAVED LOCALLY':'SAVE UNAVAILABLE / KEEP TAB OPEN';}
function text(tag,value,parent){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;}
const actionHTML=(action,label)=>`<button data-action="${action}">${label}</button>`;
let lastMode='';
function render(){
 $('#load').innerHTML=`${load(state)}<span>/100</span>`;$('#load').classList.toggle('danger',load(state)>100);
 $('#power-led').classList.toggle('cyan',powered(state));$('#aux').checked=state.aux;$('#camera').checked=state.camera;
 for(const id of ['heat','thrust','drone','jump','frequency','gain']){ $(`#${id}`).value=state[id];$(`#${id}-value`).textContent=state[id];}
 $('#frequency-number').textContent=state.frequency;$('#drift').textContent=`${state.drift>0?'+':''}${state.drift} m/s`;
 $('#clock').textContent=`MISSION ${String(Math.floor(state.elapsed/60)).padStart(2,'0')}:${String(Math.floor(state.elapsed%60)).padStart(2,'0')}`;
 $('#oxygen').textContent=`${state.oxygen.toFixed(1)}%`;$('#oxygen-meter').value=state.oxygen;
 $('#status').textContent=state.won?'WELCOME HOME':state.lost?'LIFE SUPPORT LOST':state.paused?'SIMULATION PAUSED':load(state)>100?'BUS OVERLOAD':powered(state)?'AUXILIARY ONLINE':'EMERGENCY POWER';
 $('#objective-title').textContent=state.won?'You made it home.':state.lost?'The signal goes quiet.':objectives[state.stage][0];
 $('#objective-copy').textContent=state.won?'Haven station opens its docking arms. Beyond the glass, for the first time, you see the sun of home. Mission complete.':state.lost?'Oxygen depleted. Start a new mission to try again.':objectives[state.stage][1];
 $('#progress').textContent=`${String(Math.min(state.stage+1,6)).padStart(2,'0')} / 06`;
 $('#steps').innerHTML=objectives.map((_,i)=>`<span class="${i<state.stage?'done':i===state.stage?'current':''}"></span>`).join('');
 $('#latest').textContent=state.log[0];$('#pause').textContent=state.paused?'RESUME':'PAUSE';$('#pause').setAttribute('aria-pressed',String(state.paused));document.body.classList.toggle('paused',state.paused);
 document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===state.mode);b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));});
 document.querySelectorAll('input').forEach(el=>el.disabled=state.paused||state.won||state.lost);
 const content=$('#screen-content'),actions=$('#screen-actions');content.replaceChildren();
 const live=powered(state)&&state.camera;$('#screen-title').textContent={CAM:'EXT. CAM / 01',NAV:'NAVIGATION / LOCAL',SYS:'SYSTEM DIAGNOSTICS',COMMS:'DEEP SPACE RECEIVER',LOG:'BLACK BOX / RECORDS'}[state.mode];
 $('#screen-state').textContent=state.paused?'PAUSED':!powered(state)?'LOW POWER':state.mode==='CAM'?(live?'LIVE FEED':'NO SIGNAL'):'ONLINE';
 if(state.mode!==lastMode){actions.innerHTML='';lastMode=state.mode;
 if(state.mode==='CAM')actions.innerHTML=actionHTML('acquire','ACQUIRE CAMERA FEED')+'<p class="hint">OPTICAL ARRAY / Debris field ahead.<br>Enable auxiliary bus and camera power.</p>';
 if(state.mode==='SYS')actions.innerHTML=actionHTML('repair','DEPLOY REPAIR DRONE')+'<p class="hint">MAINTENANCE / Allocate 30 units to drone power.<br>Repair unlocks after beacon decoding.</p>';
 if(state.mode==='COMMS')actions.innerHTML=actionHTML('decode','DECODE BEACON')+'<p class="hint">RECEIVER / Friendly beacon: 142 MHz.<br>Gain ≥60 required for a clean decode.</p>';
 if(state.mode==='LOG')actions.innerHTML='<p class="hint">CREW MEMORY / Entries are recovered as systems come online. Your next directive appears on the mission panel.</p>';
 if(state.mode==='NAV')actions.innerHTML='<label for="route">DESTINATION</label><select id="route"><option value="haven">HAVEN / SAFE CORRIDOR</option><option value="rift">THE RIFT / UNSTABLE</option></select>'+range('heading','HEADING / DEGREES',0,359,state.heading)+actionHTML('plot','PLOT HOME CORRIDOR')+actionHTML('engage','ENGAGE JUMP DRIVE');
 }
 if(state.mode==='NAV'){$('#heading').value=state.heading;$('#heading-value').textContent=state.heading;$('#route').value=state.route;$('#route').disabled=state.paused||state.won||state.lost;$('#heading').disabled=state.paused||state.won||state.lost;}
 if(state.won){text('h3','HAVEN STATION',content);text('p','DOCKING CLEARANCE GRANTED',content);text('p','You stayed behind so they could escape. This time, someone stayed for you.',content);}
 else if(state.mode==='CAM'){if(!live){const el=text('div','OPTICAL ARRAY OFFLINE',content);el.className='center';text('p','Awaiting auxiliary power',el);}else{const el=text('div',state.stage<2?'DEBRIS PROXIMITY ALERT':'FLIGHT PATH CLEAR',content);el.style.marginTop='68%';text('p',`Lateral drift ${state.drift} m/s / Range 840 m`,el);}}
 else if(state.mode==='SYS'){text('h3','R.S.V. REBEL',content);for(const [label,value] of [['AUXILIARY BUS',powered(state)?'ONLINE':'OFFLINE'],['LIFE SUPPORT',`${state.oxygen.toFixed(1)}%`],['JUMP RELAY',state.stage>=4?'REPAIRED':'FAULT'],['MAINTENANCE DRONE',`${state.drone} PWR`],['REACTOR LOAD',`${load(state)} / 100`]]){const row=text('div','',content);row.className='terminal-row';text('span',label,row);text('span',value,row);}}
 else if(state.mode==='COMMS'){text('h3',`${state.frequency}.00 MHz`,content);text('p',Math.abs(state.frequency-142)<=2&&state.gain>=60?'CARRIER LOCK / READY TO DECODE':'SEARCHING / ADJUST FREQUENCY & GAIN',content);if(state.stage>=3)text('p','HAVEN CONTROL: “Rebel, we read you. Relay repair required. Our safe approach vector is 073. We are waiting.”',content);}
 else if(state.mode==='NAV'){text('h3','THE LONG WAY HOME',content);text('p',state.route==='haven'?'HAVEN / Refuge station':'THE RIFT / No stable exit',content);text('p',`HEADING ${String(state.heading).padStart(3,'0')}° / TARGET 073°`,content);text('p',state.stage>=5?'CORRIDOR PLOTTED / JUMP READY':'AWAITING REPAIRED RELAY & ROUTE SOLUTION',content);}
 else for(const line of state.log)text('article',line,content);
 document.querySelectorAll('[data-action]').forEach(b=>b.disabled=state.paused||state.won||state.lost);
}
document.addEventListener('input',e=>{const id=e.target.dataset.control;if(!id||state.paused||state.won||state.lost)return;state[id]=Number(e.target.value);render();save();});
document.addEventListener('change',e=>{if(state.paused||state.won||state.lost)return;if(['aux','camera'].includes(e.target.id)){state[e.target.id]=e.target.checked;beep();}if(e.target.id==='route')state.route=e.target.value;render();save();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mode){state.mode=b.dataset.mode;render();save();beep(600);}if(b.dataset.action){const old=state.stage;state=advance(state,b.dataset.action);beep(old!==state.stage?850:300);render();save();}});
$('#pause').onclick=()=>{state.paused=!state.paused;render();save();};$('#sound').onclick=()=>{sound=!sound;$('#sound').textContent=sound?'SOUND ON':'SOUND OFF';$('#sound').setAttribute('aria-pressed',String(sound));beep();};
$('#help').onclick=()=>{$('#manual').showModal();};$('#close-manual').onclick=()=>$('#manual').close();
$('#restart').onclick=()=>{if(confirm('Start a new mission? This replaces your saved progress.')){state=freshState();lastMode='';render();save();}};
document.addEventListener('keydown',e=>{if($('#manual').open||e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='p')$('#pause').click();if('12345'.includes(e.key)&&e.key.length===1){state.mode=['CAM','NAV','SYS','COMMS','LOG'][Number(e.key)-1];render();save();}});
setInterval(()=>{if(document.hidden||$('#manual').open)return;state=tick(state);render();save();},1000);
const canvas=$('#display'),ctx=canvas.getContext('2d');const stars=Array.from({length:100},(_,i)=>({x:(i*137.508)%600,y:(i*89.13)%600,r:i%7===0?1.8:.7}));let animationId=null;let frame=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(){frame++;ctx.fillStyle='#061820';ctx.fillRect(0,0,600,600);if(state.mode==='CAM'&&powered(state)&&state.camera){for(const star of stars){ctx.fillStyle='#95c1c8';ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);ctx.fill();}const glow=ctx.createRadialGradient(425,260,10,425,260,180);glow.addColorStop(0,'#527f8e');glow.addColorStop(.6,'#204654');glow.addColorStop(1,'#061820');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(425,260,180,0,7);ctx.fill();ctx.strokeStyle='#5a9ba9';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(425,260,220,46,-.4,0,7);ctx.stroke();ctx.fillStyle='#0d2935';ctx.beginPath();ctx.arc(450,240,120,0,7);ctx.fill();if(state.stage<2){ctx.save();ctx.translate(200,340);ctx.rotate(reduced?-.3:frame*.001);ctx.fillStyle='#49636c';ctx.fillRect(-65,-15,130,30);ctx.fillStyle='#1d3c47';ctx.fillRect(-25,-55,50,110);ctx.strokeStyle='#82bbc5';ctx.strokeRect(-25,-55,50,110);ctx.restore();}ctx.strokeStyle='#52d7e655';ctx.beginPath();ctx.moveTo(280,300);ctx.lineTo(320,300);ctx.moveTo(300,280);ctx.lineTo(300,320);ctx.stroke();}else if(state.mode==='CAM'){ctx.fillStyle='#5bc6d819';for(let y=0;y<600;y+=5){const x=reduced?0:(frame*13+y*41)%600;ctx.fillRect(x,y,50,1);}}else{ctx.strokeStyle='#42d5e00b';ctx.lineWidth=1;for(let i=0;i<600;i+=30){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,600);ctx.moveTo(0,i);ctx.lineTo(600,i);ctx.stroke();}if(state.mode==='NAV'){ctx.strokeStyle='#55d4e62b';for(const r of [100,190,270]){ctx.beginPath();ctx.arc(300,330,r,0,7);ctx.stroke();}}}if(!reduced&&!document.hidden)animationId=requestAnimationFrame(draw);}
render();save();draw();if(reduced) setInterval(draw,1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(animationId);}else if(!reduced){cancelAnimationFrame(animationId);draw();}});
if(!saved)$('#manual').showModal();
