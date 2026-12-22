const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const startBtn = document.getElementById('startBtn');
const levelLabel = document.getElementById('levelLabel');
const deathsLabel = document.getElementById('deathsLabel');
const toast = document.getElementById('toast');

const W = canvas.width, H = canvas.height;
const keys = {};
const savedGame = JSON.parse(
  localStorage.getItem("trapDashSave") || "null"
);




let level = savedGame?.level ?? 0;
let deaths = savedGame?.deaths ?? 0;
let state = 'menu', frame = 0, toastTimer = 0;


function saveProgress() {
  localStorage.setItem("trapDashSave", JSON.stringify({
    level: level,
    deaths: deaths
  }));
}
let player, platforms, spikes, saws, goal, traps, cameraShake = 0;





const levelData = [


  { name:'FIRST STEPS', floor:455, goalX:850, spikes:[{x:330,w:95,hidden:true,trigger:260},{x:610,w:90}], saws:[{x:545,y:395,r:23,axis:'x',range:65,speed:1.7}], platforms:[] },



  { name:'NOT SO SAFE', floor:455, goalX:860, spikes:[{x:250,w:105},{x:480,w:100,hidden:true,trigger:430},{x:700,w:90}], saws:[{x:390,y:390,r:23,axis:'y',range:70,speed:2.6},{x:640,y:410,r:22,axis:'x',range:70,speed:2.8}], platforms:[] },



  { name:'THE GAP', floor:455, goalX:860, spikes:[{x:300,w:115},{x:570,w:100}], saws:[{x:450,y:365,r:26,axis:'x',range:125,speed:3}], platforms:[{x:400,y:365,w:105,h:18}] },



  { name:'SNEAKY FLOOR', floor:455, goalX:860, spikes:[{x:200,w:90,hidden:true,trigger:150},{x:410,w:120,hidden:true,trigger:350},{x:680,w:90}], saws:[{x:540,y:390,r:24,axis:'y',range:90,speed:3.2}], platforms:[] },



  { name:'FINAL SURPRISE', floor:455, goalX:860, spikes:[{x:250,w:100},{x:480,w:110},{x:710,w:90,hidden:true,trigger:650}], saws:[{x:390,y:390,r:24,axis:'x',range:90,speed:3.4},{x:630,y:390,r:24,axis:'y',range:85,speed:3.5}], platforms:[{x:550,y:330,w:120,h:17}] },



  {
    name: "SPIKE ROAD", floor:455, goalX:860,
    spikes:[{x:180,w:80},{x:350,w:90},{x:540,w:100},{x:720,w:80}],
    saws:[],
    platforms:[]
  },
  {
    name: "DOUBLE SAW", floor:455, goalX:860,
    spikes:[{x:420,w:100}],
    saws:[{x:260,y:390,r:25,axis:"x",range:80,speed:3},{x:650,y:390,r:25,axis:"x",range:90,speed:3.5}],
    platforms:[]
  },
  {
    name: "HIDDEN DANGER", floor:455, goalX:860,
    spikes:[{x:250,w:100,hidden:true,trigger:180},{x:500,w:110,hidden:true,trigger:430},{x:730,w:80,hidden:true,trigger:680}],
    saws:[],
    platforms:[]
  },
  {
    name: "JUMP MASTER", floor:455, goalX:860,
    spikes:[{x:270,w:120},{x:570,w:130}],
    saws:[{x:430,y:350,r:23,axis:"y",range:65,speed:3}],
    platforms:[{x:380,y:360,w:100,h:18},{x:620,y:340,w:100,h:18}]
  },
  {
    name: "SAW ATTACK", floor:455, goalX:860,
    spikes:[{x:600,w:100}],
    saws:[{x:250,y:380,r:25,axis:"y",range:90,speed:4},{x:450,y:380,r:25,axis:"x",range:100,speed:4},{x:740,y:380,r:25,axis:"y",range:80,speed:4}],
    platforms:[]
  },
  {
    name: "TRICKY START", floor:455, goalX:860,
    spikes:[{x:150,w:90,hidden:true,trigger:100},{x:380,w:110},{x:650,w:100,hidden:true,trigger:600}],
    saws:[{x:500,y:390,r:24,axis:"x",range:90,speed:3.5}],
    platforms:[]
  },
  {
    name: "NARROW ESCAPE", floor:455, goalX:860,
    spikes:[{x:220,w:140},{x:500,w:140},{x:740,w:70}],
    saws:[{x:390,y:350,r:22,axis:"y",range:70,speed:3}],
    platforms:[{x:390,y:370,w:80,h:18},{x:650,y:360,w:70,h:18}]
  },
  {
    name: "SURPRISE FLOOR", floor:455, goalX:860,
    spikes:[{x:200,w:100,hidden:true,trigger:160},{x:400,w:100,hidden:true,trigger:360},{x:600,w:100,hidden:true,trigger:560},{x:780,w:60}],
    saws:[],
    platforms:[]
  },
  {
    name: "TRIPLE TROUBLE", floor:455, goalX:860,
    spikes:[{x:350,w:100},{x:650,w:100}],
    saws:[{x:220,y:390,r:22,axis:"x",range:60,speed:4},{x:500,y:390,r:24,axis:"y",range:70,speed:4},{x:780,y:390,r:22,axis:"x",range:60,speed:4}],
    platforms:[]
  },
  {
    name: "CRAZY JUMPS", floor:455, goalX:860,
    spikes:[{x:180,w:120},{x:400,w:120},{x:650,w:130}],
    saws:[{x:530,y:340,r:23,axis:"x",range:100,speed:4}],
    platforms:[{x:300,y:360,w:90,h:18},{x:550,y:350,w:90,h:18}]
  },
  {
    name: "DEATH CORRIDOR", floor:455, goalX:860,
    spikes:[{x:220,w:100},{x:450,w:100},{x:680,w:100}],
    saws:[{x:340,y:390,r:23,axis:"y",range:90,speed:4},{x:580,y:390,r:23,axis:"y",range:90,speed:4}],
    platforms:[]
  },
  {
    name: "THE LAST TRAP", floor:455, goalX:860,
    spikes:[{x:180,w:90,hidden:true,trigger:130},{x:370,w:110},{x:600,w:110,hidden:true,trigger:550}],
    saws:[{x:470,y:350,r:25,axis:"x",range:110,speed:4.5},{x:750,y:390,r:23,axis:"y",range:75,speed:4}],
    platforms:[{x:400,y:350,w:100,h:18}]
  },
  {
    name: "IMPOSSIBLE ROAD", floor:455, goalX:860,
    spikes:[{x:160,w:100},{x:350,w:100},{x:550,w:100},{x:740,w:80}],
    saws:[{x:260,y:350,r:23,axis:"y",range:80,speed:4},{x:650,y:350,r:23,axis:"y",range:80,speed:4}],
    platforms:[]
  },
  {
    name: "MASTER LEVEL", floor:455, goalX:860,
    spikes:[{x:220,w:100,hidden:true,trigger:170},{x:450,w:110},{x:700,w:100}],
    saws:[{x:350,y:380,r:25,axis:"x",range:100,speed:5},{x:600,y:380,r:25,axis:"y",range:100,speed:4.5}],
    platforms:[{x:390,y:350,w:100,h:18},{x:650,y:330,w:90,h:18}]
  },
  {
    name: "ULTIMATE DEVIL", floor:455, goalX:860,
    spikes:[{x:160,w:100,hidden:true,trigger:120},{x:350,w:110},{x:550,w:110,hidden:true,trigger:500},{x:740,w:90}],
    saws:[{x:260,y:370,r:25,axis:"x",range:100,speed:5},{x:480,y:350,r:25,axis:"y",range:90,speed:5},{x:680,y:370,r:25,axis:"x",range:100,speed:5}],
    platforms:[{x:390,y:340,w:100,h:18},{x:620,y:320,w:100,h:18}]
  }
];






function makeLevel() {
  const d = levelData[level % levelData.length];
  player = {x:70,y:d.floor-46,w:30,h:42,vx:0,vy:0,onGround:true,alive:true};
  platforms = [{x:0,y:d.floor,w:W,h:85}, ...d.platforms];
  spikes = d.spikes.map(s=>({...s,active:!s.hidden,wasTriggered:false}));
  saws = d.saws.map(s=>({...s,baseX:s.x,baseY:s.y,angle:0}));
  goal = {x:d.goalX,y:d.floor-65,w:38,h:65};
  traps = [];
  levelLabel.textContent = `LEVEL ${String(level+1).padStart(2,'0')}`;
  deathsLabel.textContent = `DEATHS: ${deaths}`;
}




function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show'); toastTimer = 100;
}





function restartLevel() { makeLevel(); state='playing'; overlay.classList.add('hidden'); }
function die() {
  if (!player.alive) return;
  player.alive=false; deaths++; saveProgress(); deathsLabel.textContent=`DEATHS: ${deaths}`;
  cameraShake=12; showToast('OOPS! TRY AGAIN');
  setTimeout(()=>{ if(state==='playing') makeLevel(); },650);
}




function nextLevel() {
  level++; saveProgress();
  if(level >= levelData.length) {
    state='won'; overlayTitle.innerHTML='YOU <em>DID IT!</em>';
    overlayText.textContent=`You cleared all ${levelData.length} demo levels with ${deaths} deaths. Want another run?`;
    startBtn.textContent='PLAY AGAIN  ↻'; overlay.classList.remove('hidden'); return;
  }
  makeLevel(); showToast('LEVEL CLEAR! NEXT LEVEL');
}




function rects(a,b) { return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y; }
function movePlayer() {
  if(!player.alive) return;

  // Read keyboard controls consistently across browsers.
  const left = keys.ArrowLeft || keys.a || keys.A;
  const right = keys.ArrowRight || keys.d || keys.D;
  const jump = keys[' '] || keys.ArrowUp || keys.w || keys.W;

  if(left && !right) player.vx = -4.5;
  else if(right && !left) player.vx = 4.5;
  else player.vx *= 0.72;

  // Jump only when standing on a platform.
  if(jump && player.onGround) {
    player.vy = -12.5;
    player.onGround = false;
  }

  const previousBottom = player.y + player.h;
  player.vy += 0.58;
  if(player.vy > 13) player.vy = 13;

  player.x += player.vx;
  player.x = Math.max(0, Math.min(W-player.w, player.x));

  player.y += player.vy;
  player.onGround = false;

  // Reliable one-way platform landing: compare previous and new feet positions.
  if(player.vy >= 0) {
    for(const p of platforms) {
      const currentBottom = player.y + player.h;
      const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
      if(overlapsX && previousBottom <= p.y + 3 && currentBottom >= p.y) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        break;
      }
    }
  }

  if(player.y > H + 40) die();
}





function update() {
  frame++;
  if(state!=='playing') return;
  movePlayer();
  const d=levelData[level%levelData.length];
  spikes.forEach((s,i)=>{
    if(s.hidden && !s.wasTriggered && player.x+player.w>s.trigger) {
      s.wasTriggered=true; s.active=true; showToast('WATCH OUT!');
    }
  });
  for(const s of spikes) if(s.active) {
    const hit={x:s.x+5,y:d.floor-24,w:s.w-10,h:24};
    if(rects(player,hit)) die();
  }
  for(const saw of saws) {
    saw.angle += .12;
    const offset=Math.sin(frame*saw.speed*.018)*saw.range;
    saw.x=saw.axis==='x'?saw.baseX+offset:saw.baseX;
    saw.y=saw.axis==='y'?saw.baseY+offset:saw.baseY;
    if(Math.hypot(player.x+player.w/2-saw.x,player.y+player.h/2-saw.y)<saw.r+14) die();
  }
  if(rects(player,goal)) nextLevel();
  if(toastTimer>0 && --toastTimer===0) toast.classList.remove('show');
  if(cameraShake>0) cameraShake*=.75;
}





function drawBackground() {
  ctx.fillStyle='#a9d9cd'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#9bcfc4';
  for(let y=35;y<H;y+=54) for(let x=25;x<W;x+=70) {
    ctx.fillRect(x,y,3,3);
  }
  ctx.fillStyle='#87bdb5';
  ctx.fillRect(0,0,W,12);
  ctx.fillStyle='#c6e9dd';
  ctx.fillRect(0,12,W,5);
}





function draw() {
  ctx.save();
  if(cameraShake>1) ctx.translate((Math.random()-.5)*cameraShake,(Math.random()-.5)*cameraShake);
  drawBackground();



  // platforms
  platforms.forEach((p,i)=>{
    ctx.fillStyle=i===0?'#126477':'#26798a'; ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle='#174c5b'; ctx.fillRect(p.x,p.y,p.w,8);
    ctx.fillStyle='#5e9d9b'; for(let x=p.x+12;x<p.x+p.w-8;x+=34) ctx.fillRect(x,p.y+20,12,4);
  });




  // spikes
  spikes.forEach(s=>{
    if(!s.active) return;
    const y=levelData[level%levelData.length].floor;
    ctx.fillStyle='#153e4b';
    const count=Math.max(2,Math.floor(s.w/23));
    for(let i=0;i<count;i++) {
      const x=s.x+i*s.w/count, w=s.w/count;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+w/2,y-25); ctx.lineTo(x+w,y); ctx.closePath(); ctx.fill();
    }
  });





  // saws
  saws.forEach(s=>{
    ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.angle);
    ctx.fillStyle='#17677a'; ctx.strokeStyle='#0c4c60'; ctx.lineWidth=3;
    ctx.beginPath();
    for(let i=0;i<32;i++) { const a=i*Math.PI/16, r=i%2===0?s.r+7:s.r; const x=Math.cos(a)*r,y=Math.sin(a)*r; if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#b8e7d9'; ctx.beginPath(); ctx.arc(0,0,5,0,Math.PI*2); ctx.fill();
    ctx.restore();
  });





  // goal door
  ctx.fillStyle='#164b54'; ctx.fillRect(goal.x-4,goal.y-4,goal.w+8,goal.h+4);
  ctx.fillStyle='#55c98e'; ctx.fillRect(goal.x,goal.y,goal.w,goal.h);
  ctx.fillStyle='#d5f8a9'; ctx.fillRect(goal.x+7,goal.y+8,goal.w-14,goal.h-8);
  ctx.fillStyle='#164b54'; ctx.beginPath(); ctx.arc(goal.x+goal.w-9,goal.y+36,3,0,Math.PI*2); ctx.fill();
 
  
  
  // player

  if(player.alive) {
    // Bright, clearly visible pixel character.
    ctx.fillStyle='#092a35';
    ctx.fillRect(player.x+6,player.y,18,10);
    ctx.fillRect(player.x+3,player.y+9,24,23);
    ctx.fillRect(player.x,player.y+28,30,9);
    ctx.fillRect(player.x+3,player.y+36,9,6);
    ctx.fillRect(player.x+19,player.y+36,9,6);
    ctx.fillStyle='#f4fff8';
    ctx.fillRect(player.x+18,player.y+14,5,5);
    ctx.fillStyle='#ff9b54';
    ctx.fillRect(player.x+2,player.y+24,26,4);
  }




  // level label in world
  ctx.fillStyle='#155264'; ctx.font='bold 15px monospace'; ctx.fillText(levelData[level%levelData.length].name,24,42);
  ctx.restore();
}
function loop() { update(); draw(); requestAnimationFrame(loop); }
startBtn.addEventListener('click',()=>{
  if(state==='won') { level=0; deaths=0; }
  restartLevel();
});
document.getElementById('restartBtn').addEventListener('click',()=>{ if(state!=='menu') restartLevel(); });
window.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key)) e.preventDefault();
  keys[e.key]=true;
  if((e.key==='r'||e.key==='R') && state==='playing') restartLevel();
  if(state==='menu' && (e.key==='Enter'||e.key===' ')) startBtn.click();
});
window.addEventListener('keyup',e=>keys[e.key]=false);
function bindHold(id,key) {
  const el=document.getElementById(id);
  const on=e=>{e.preventDefault();keys[key]=true;};
  const off=e=>{e.preventDefault();keys[key]=false;};
  el.addEventListener('pointerdown',on); el.addEventListener('pointerup',off);
  el.addEventListener('pointerleave',off); el.addEventListener('pointercancel',off);
}





// MOBILE TOUCH CONTROLS

function pressKey(key, pressed) {
  const event = new KeyboardEvent(
    pressed ? "keydown" : "keyup",
    {
      key: key,
      code: key === " " ? "Space" :
            key === "ArrowLeft" ? "ArrowLeft" :
            key === "ArrowRight" ? "ArrowRight" : key,
      bubbles: true
    }
  );

  document.dispatchEvent(event);
}

function setupTouchButton(id, key) {
  const btn = document.getElementById(id);

  btn.addEventListener("pointerdown", e => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    pressKey(key, true);
  });

  function release() {
    pressKey(key, false);
  }

  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("lostpointercapture", release);
}

setupTouchButton("leftBtn", "ArrowLeft");
setupTouchButton("rightBtn", "ArrowRight");
setupTouchButton("jumpBtn", " ");


bindHold('leftBtn','ArrowLeft'); bindHold('rightBtn','ArrowRight'); bindHold('jumpBtn',' ');
makeLevel(); loop();



// MOBILE TOUCH CONTROLS

function pressKey(key, pressed) {
  const event = new KeyboardEvent(
    pressed ? "keydown" : "keyup",
    {
      key: key,
      code: key === " " ? "Space" :
            key === "ArrowLeft" ? "ArrowLeft" :
            key === "ArrowRight" ? "ArrowRight" : key,
      bubbles: true
    }
  );

  document.dispatchEvent(event);
}

function setupTouchButton(id, key) {
  const btn = document.getElementById(id);

  btn.addEventListener("pointerdown", e => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    pressKey(key, true);
  });

  function release() {
    pressKey(key, false);
  }

  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("lostpointercapture", release);
}

setupTouchButton("leftBtn", "ArrowLeft");
setupTouchButton("rightBtn", "ArrowRight");
setupTouchButton("jumpBtn", " ");


// FULL SCREEN

async function goFullScreen() {
  try {
    const target = document.documentElement;

    if (!document.fullscreenElement) {
      await target.requestFullscreen();
    }

    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock("landscape").catch(() => {});
    }
  } catch (error) {
    console.log("Fullscreen not supported", error);
  }
}



document.addEventListener("fullscreenchange", () => {
    const controls = document.getElementById("mobileControls");

    if (controls) {
        controls.style.display = "flex";
        controls.style.visibility = "visible";
        controls.style.opacity = "1";
    }
});


/* TRAP DASH MOBILE BUTTON INPUT */

const touchKeys = {
  left: false,
  right: false,
  jump: false
};

function connectButton(id, key) {
  const btn = document.getElementById(id);
  if (!btn) return;

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    touchKeys[key] = true;
  });

  const release = (e) => {
    e.preventDefault();
    touchKeys[key] = false;
  };

  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("lostpointercapture", () => {
    touchKeys[key] = false;
  });
}






/* MOBILE KEYBOARD CONTROL */

function mobileKey(buttonId, key) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  let active = false;

  function start(e) {
    e.preventDefault();
    if (active) return;
    active = true;

    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  function stop(e) {
    e.preventDefault();
    if (!active) return;
    active = false;

    document.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("lostpointercapture", stop);
}


/* MOBILE KEYBOARD CONTROL */

function mobileKey(buttonId, key) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  let active = false;

  function start(e) {
    e.preventDefault();
    if (active) return;
    active = true;

    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  function stop(e) {
    e.preventDefault();
    if (!active) return;
    active = false;

    document.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("lostpointercapture", stop);
}



/* MOBILE KEYBOARD CONTROL */

function mobileKey(buttonId, key) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  let active = false;

  function start(e) {
    e.preventDefault();
    if (active) return;
    active = true;

    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  function stop(e) {
    e.preventDefault();
    if (!active) return;
    active = false;

    document.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: key,
        bubbles: true,
        cancelable: true
      })
    );
  }

  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("lostpointercapture", stop);
}

mobileKey("leftBtn", "ArrowLeft");
mobileKey("rightBtn", "ArrowRight");
mobileKey("jumpBtn", " ");

}






