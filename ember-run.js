(()=>{
"use strict";
const $=s=>document.getElementById(s),dialog=$("orbit-arcade"),canvas=$("orbit-field"),ctx=canvas?.getContext("2d");if(!dialog||!ctx)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),W=640,H=300,goal=8,maxMiss=5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const keys=new Set(),sequence=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];let secret=0,secretAt=0,previousFocus=null,raf=0,last=0,running=false,paused=false,player=320,stars=[],spawn=.35,score=0,miss=0,serial=0,clock=0,drag=false;
const status=$("orbit-status"),start=$("orbit-start");
function hud(){$("orbit-score").textContent=score+" / "+goal;$("orbit-misses").textContent=miss+" / "+maxMiss}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle="#0a0e14";ctx.fillRect(0,0,W,H);
 // Fixed starfield and horizon grid; decorative motion is optional.
 for(let i=0;i<85;i++){const x=(i*137.3)%W,y=(i*i*13.7+11)%H;ctx.globalAlpha=.15+.27*(i%5)/4;ctx.fillStyle=i%7===0?"#ffb47b":"#a9c3e4";ctx.fillRect(x,y,i%7===0?2:1,i%7===0?2:1)}ctx.globalAlpha=1;
 ctx.strokeStyle="#263542";ctx.lineWidth=1;for(let y=50;y<H;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 for(const s of stars){const glow=ctx.createLinearGradient(s.x,s.y-38,s.x,s.y);glow.addColorStop(0,"#ff702000");glow.addColorStop(.7,"#ff8c4455");glow.addColorStop(1,"#ffbd85");ctx.strokeStyle=glow;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x,s.y-38);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.fillStyle="#ffcb96";ctx.shadowColor="#ff792c";ctx.shadowBlur=reduced.matches?0:14;ctx.beginPath();ctx.arc(s.x,s.y,5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
 ctx.strokeStyle="#9c674a";ctx.beginPath();ctx.moveTo(0,H-20);ctx.lineTo(W,H-20);ctx.stroke();
 ctx.fillStyle="#ff9a58";ctx.beginPath();ctx.moveTo(player-31,H-23);ctx.lineTo(player-24,H-10);ctx.lineTo(player+24,H-10);ctx.lineTo(player+31,H-23);ctx.closePath();ctx.fill();ctx.fillStyle="#fff0d4";ctx.fillRect(player-24,H-25,48,3);
 if(!running){ctx.fillStyle="#10141bde";ctx.fillRect(0,105,W,76);ctx.textAlign="center";ctx.font="700 21px ui-monospace,monospace";ctx.fillStyle="#ffd3ac";ctx.fillText(score>=goal?"SYSTEM UNLOCKED":miss>=maxMiss?"RUN COMPLETE":"EMBER RUN",W/2,139);ctx.font="12px ui-monospace,monospace";ctx.fillStyle="#a9b0b9";ctx.fillText(score>=goal?"8 / 8 stars collected":miss>=maxMiss?"Try another run if you like.":"Press Start run to play",W/2,161)}
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;keys.clear();drag=false}
function finish(won){running=false;paused=false;stop();start.textContent="Play again";status.textContent=won?"Secret completed. All eight embers collected.":"Run complete. You collected "+score+" of eight embers.";hud();draw()}
function addStar(){const x=42+((serial*151+73)%556);serial++;stars.push({x,y:-15,speed:82+(serial%4)*11})}
function tick(now){raf=0;if(!running||paused||!dialog.open||document.hidden)return;
 const dt=last?Math.min(.05,(now-last)/1000):0;last=now;clock+=dt;
 const direction=(keys.has("right")?1:0)-(keys.has("left")?1:0);player=clamp(player+direction*320*dt,32,W-32);
 spawn-=dt;if(spawn<=0){addStar();spawn+=1.25}
 for(let i=stars.length-1;i>=0;i--){const s=stars[i],before=s.y;s.y+=s.speed*dt;if(before<=H-24&&s.y>=H-24&&Math.abs(s.x-player)<=36){stars.splice(i,1);score++;hud();if(score>=goal){finish(true);return}}
 else if(s.y>H+6){stars.splice(i,1);miss++;hud();if(miss>=maxMiss){finish(false);return}}}
 draw();raf=requestAnimationFrame(tick)
}
function begin(){stop();running=true;paused=false;player=W/2;stars=[];spawn=.25;score=0;miss=0;serial=0;clock=0;hud();start.textContent="Pause";status.textContent="Run started. Catch the orange stars.";draw();raf=requestAnimationFrame(tick)}
function pause(){if(!running)return;paused=true;stop();start.textContent="Resume";status.textContent="Run paused."}
function resume(){if(!running||!dialog.open||document.hidden)return;paused=false;last=0;start.textContent="Pause";status.textContent="Run resumed.";if(!raf)raf=requestAnimationFrame(tick)}
start.addEventListener("click",()=>!running?begin():paused?resume():pause());
function open(){if(dialog.open||document.body.getAttribute("aria-busy")==="true")return;previousFocus=document.activeElement;running=false;paused=false;score=miss=0;stars=[];player=W/2;stop();hud();start.textContent="Start run";status.textContent="Secret unlocked. Welcome to Ember Run.";dialog.showModal();draw();start.focus()}
$("orbit-trigger").addEventListener("click",open);$("orbit-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{stop();running=false;paused=false;previousFocus?.focus({preventScroll:true})});
function dir(k){return k==="ArrowLeft"||k.toLowerCase()==="a"?"left":k==="ArrowRight"||k.toLowerCase()==="d"?"right":null}
document.addEventListener("keydown",e=>{
 if(dialog.open){const d=dir(e.key);if(d&&running&&!paused){e.preventDefault();keys.add(d)}return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target?.matches?.("input,textarea,select,[contenteditable]"))return;
 if(performance.now()-secretAt>2200)secret=0;secretAt=performance.now();const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k===sequence[secret])secret++;else secret=k===sequence[0]?1:0;
 if(secret===sequence.length){secret=0;e.preventDefault();open()}
});
document.addEventListener("keyup",e=>{const d=dir(e.key);if(d)keys.delete(d)});
for(const [id,d] of [["orbit-left","left"],["orbit-right","right"]]){const b=$(id);b.addEventListener("pointerdown",e=>{if(!running||paused)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);keys.add(d)});for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,()=>keys.delete(d));b.addEventListener("click",e=>{if(e.detail===0&&running&&!paused){player=clamp(player+(d==="left"?-1:1)*55,32,W-32);draw()}})}
function move(e){const rect=canvas.getBoundingClientRect();if(rect.width)player=clamp((e.clientX-rect.left)/rect.width*W,32,W-32)}
canvas.addEventListener("pointerdown",e=>{if(!running||paused)return;drag=true;canvas.setPointerCapture?.(e.pointerId);move(e)});
canvas.addEventListener("pointermove",e=>{if(drag&&running&&!paused)move(e)});
for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>{drag=false});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});addEventListener("blur",()=>{if(running&&!paused)pause()});addEventListener("pagehide",()=>{if(dialog.open)dialog.close();stop()});draw();
})();