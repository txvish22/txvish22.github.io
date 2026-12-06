/* Continuous atmospheric flow and a spring-driven tapered ribbon. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const fine=matchMedia("(pointer: fine)");
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const {sin,cos,exp,hypot,PI}=Math;
const layer=document.createElement("div");
layer.className="atmosphere";layer.setAttribute("aria-hidden","true");
const field=document.createElement("canvas"),trail=document.createElement("canvas");
field.className="atmosphere-field";trail.className="atmosphere-trail";
const stars=document.createElement("div");stars.className="atmosphere-stars";stars.setAttribute("aria-hidden","true");
 for(const [x,y,period,delay] of [[76,7,13,-2.1],[38,-6,17,-7.7],[105,29,21,-10.2],[17,17,19,-14.5],[93,-8,27,-20.7]]){const star=document.createElement("i");star.className="atmosphere-meteor";star.style.setProperty("--mx",x+"%");star.style.setProperty("--my",y+"%");star.style.setProperty("--period",period+"s");star.style.setProperty("--delay",delay+"s");stars.append(star)}
 layer.append(field,stars,trail);document.body.prepend(layer);
const ctx=field.getContext("2d",{alpha:false}),tc=trail.getContext("2d");
if(!ctx||!tc)return;
const toggle=document.querySelector(".motion-toggle");
const COUNT=36;
const home=document.body.classList.contains("portfolio");
let w=1,h=1,fw=1,fh=1,dpr=1,pixels;
let userPaused=false,frame=0,previous=0,lastField=-1,clock=0,painted=false;
let target=null,nodes=[],energy=0,lastMove=-Infinity,vx=0,vy=0;
const paused=()=>userPaused||reduced.matches;
function resetTrail(){target=null;nodes=[];energy=0;vx=vy=0;lastMove=-Infinity;tc.clearRect(0,0,w,h);painted=false}
function resize(){
  w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);
  const step=Math.max(6,Math.sqrt(w*h/26000));
  fw=Math.max(1,Math.ceil(w/step));fh=Math.max(1,Math.ceil(h/step));
  field.width=fw;field.height=fh;pixels=ctx.createImageData(fw,fh);
  dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(2000000/(w*h)));
  trail.width=Math.max(1,Math.round(w*dpr));trail.height=Math.max(1,Math.round(h*dpr));
  tc.setTransform(dpr,0,0,dpr,0,0);
  resetTrail();paintField(clock);lastField=clock;
}
// Fixed-size low-resolution color field. CSS supplies the fine stationary dot lattice.
// Traveling ridges continually change phase, position, width and color.
function paintField(seconds){
  const t=seconds*.44,arr=pixels.data;
  for(let x=0;x<fw;x++){
    const u=x/Math.max(1,fw-1);
    const crest=.43+.21*sin(u*5.9-t)+.075*sin(u*10.7+t*.67);
    const lower=.70+.17*sin(u*7.4+t*.62)+.06*cos(u*13-t*.82);
    const upper=.22+.16*cos(u*5.4+t*.57);
    const warmCenter=.54+.24*sin(t*.48);
    const amp=.46+.54*exp(-((u-warmCenter)**2)/.115);
    const blueAmp=.55+.45*sin(u*2.9+t*.45)**2;
    const twist=.024*sin(u*14-t*1.3);
    for(let y=0;y<fh;y++){
      const v=y/Math.max(1,fh-1);
      const a=v-crest,b=v-lower,c=v-upper;
      const broad=exp(-a*a/.029)*amp;
      const ribbon=exp(-((a+twist)**2)/.0016)*amp;
      const blue=exp(-c*c/.053)*blueAmp;
      const ember=exp(-b*b/.012)*(.38+.62*cos(u*2.6-t*.5)**2);
      const shade=.68+.32*exp(-((u-.51)**2+(v-.44)**2)/.32);
      const i=(y*fw+x)*4;
      arr[i]=(7+107*broad+111*ribbon+27*blue+50*ember)*shade;
      arr[i+1]=(8+42*broad+47*ribbon+55*blue+19*ember)*shade;
      arr[i+2]=(13+28*broad+23*ribbon+123*blue+32*ember)*shade;
      arr[i+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
}
// Exact critically damped spring: no overshoot, frame-rate-independent settling.
function spring(position,velocity,goal,dt,omega){
  const delta=position-goal,k=velocity+omega*delta,d=exp(-omega*dt);
  return [goal+(delta+k*dt)*d,(velocity-omega*k*dt)*d];
}
function updateTrail(dt,now){
  if(!target||!fine.matches)return;
  const lead=nodes[0];
  [lead.x,vx]=spring(lead.x,vx,target.x,dt,19);
  [lead.y,vy]=spring(lead.y,vy,target.y,dt,19);
  // Prevent an extremely fast input jump from generating a long teleporting streak.
  const follow=1-exp(-dt*48);
  for(let i=1;i<COUNT;i++){
    const a=nodes[i-1],b=nodes[i],dx=a.x-b.x,dy=a.y-b.y;
    const length=hypot(dx,dy),maxGap=20;
    if(length>maxGap){b.x=a.x-dx/length*maxGap;b.y=a.y-dy/length*maxGap}
    b.x+=(a.x-b.x)*follow;b.y+=(a.y-b.y)*follow;
  }
  const speed=hypot(vx,vy);
  const wanted=now-lastMove<110?clamp(speed/240):0;
  energy+=(wanted-energy)*(1-exp(-dt*(wanted>energy?13:4.8)));
}
function sample(){
  // Catmull-Rom curve through the follower chain; three samples per segment.
  const out=[];
  for(let i=0;i<nodes.length-1;i++){
    const a=nodes[Math.max(0,i-1)],b=nodes[i],c=nodes[i+1],d=nodes[Math.min(nodes.length-1,i+2)];
    for(let j=0;j<3;j++){
      const t=j/3,t2=t*t,t3=t2*t;
      const interp=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);
      const p={x:interp("x"),y:interp("y"),u:(i+t)/(COUNT-1)};
      if(!out.length||hypot(p.x-out[out.length-1].x,p.y-out[out.length-1].y)>.22)out.push(p);
    }
  }
  out.push({...nodes[nodes.length-1],u:1});
  return out;
}
function ribbon(curve,width,color,alpha){
  const left=[],right=[];
  for(let i=0;i<curve.length;i++){
    const p=curve[i],a=curve[Math.max(0,i-2)],b=curve[Math.min(curve.length-1,i+2)];
    const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)||1;
    // Rounded, pointed head and a long feathered tail, with no per-segment caps.
    const taper=Math.pow(Math.max(0,1-p.u),1.35)*Math.min(1,Math.sqrt(p.u/.075));
    const r=width*taper*.5;
    left.push([p.x-dy/len*r,p.y+dx/len*r]);
    right.push([p.x+dy/len*r,p.y-dx/len*r]);
  }
  if(left.length<3)return;
  const outline=left.concat(right.reverse());
  tc.beginPath();
  const first=outline[0],end=outline[outline.length-1];
  tc.moveTo((first[0]+end[0])*.5,(first[1]+end[1])*.5);
  for(let i=0;i<outline.length;i++){
    const p=outline[i],q=outline[(i+1)%outline.length];
    tc.quadraticCurveTo(p[0],p[1],(p[0]+q[0])*.5,(p[1]+q[1])*.5);
  }
  tc.closePath();
  tc.globalAlpha=alpha;
  tc.fillStyle=color;
  tc.fill();
}
function paintTrail(){
  if(painted){tc.clearRect(0,0,w,h);painted=false}
  if(!target||!fine.matches||energy<.008||nodes.length!==COUNT)return;
  const curve=sample();
  if(curve.length<4)return;
  const tail=nodes[COUNT-1],lead=nodes[0];
  let length=0;
  for(let i=1;i<curve.length;i++)length+=hypot(curve[i].x-curve[i-1].x,curve[i].y-curve[i-1].y);
  if(length<5)return;
  const glow=clamp(length/70)*Math.pow(energy,.75),width=12+20*energy;
  tc.globalCompositeOperation="source-over";
  // Each pass is ONE filled spline, not a chain of overlapping luminous circles.
  // A single soft shadow creates diffusion without hundreds of blur operations.
  tc.shadowColor="rgba(255,82,15,.44)";tc.shadowBlur=22*dpr;
  ribbon(curve,width*2.3,"#e44a10",glow*.16);
  tc.shadowBlur=0;
  ribbon(curve,width*1.45,"#ff722b",glow*.23);
  ribbon(curve,width*.78,"#ff984d",glow*.48);
  const gradient=tc.createLinearGradient(tail.x,tail.y,lead.x+0.01,lead.y+0.01);
  gradient.addColorStop(0,"rgba(255,119,36,0.08)");
  gradient.addColorStop(.5,"rgba(255,162,76,0.8)");
  gradient.addColorStop(1,"rgba(255,214,155,0.94)");
  ribbon(curve,width*.32,gradient,glow*.72);
  tc.globalAlpha=1;painted=true;
}
function tick(now){
  frame=0;if(paused()||document.hidden)return;
  const dt=previous?Math.min(.05,Math.max(.001,(now-previous)/1000)):1/60;
  previous=now;clock+=dt;
  // 25 Hz atmospheric color field, interpolated motion; pointer at display refresh.
  if(clock-lastField>=.039){paintField(clock);lastField=clock}
  updateTrail(dt,now);paintTrail();
  frame=requestAnimationFrame(tick);
}
function sync(){
  if(frame)cancelAnimationFrame(frame);frame=0;previous=0;
  if(paused()||document.hidden){resetTrail()}else if(!home)frame=requestAnimationFrame(tick);
  layer.classList.toggle("motion-paused",paused()||document.hidden);
  toggle?.setAttribute("aria-pressed",String(paused()));
  if(toggle)toggle.title=reduced.matches?"Reduced motion is enabled":paused()?"Resume background motion":"Pause background motion";
}
toggle?.addEventListener("click",()=>{userPaused=!userPaused;sync()});
reduced.addEventListener?.("change",sync);
fine.addEventListener?.("change",resetTrail);
addEventListener("pointermove",e=>{
  if(home||paused()||!fine.matches||e.pointerType==="touch")return;
  const p={x:e.clientX,y:e.clientY};
  if(!target){nodes=Array.from({length:COUNT},()=>({...p}));vx=vy=0}
  target=p;lastMove=performance.now();
},{passive:true});
addEventListener("pointerout",e=>{if(!e.relatedTarget)lastMove=-Infinity},{passive:true});
addEventListener("blur",()=>{lastMove=-Infinity});
addEventListener("resize",resize,{passive:true});
document.addEventListener("visibilitychange",sync);
addEventListener("pagehide",()=>{if(frame)cancelAnimationFrame(frame);frame=0;resetTrail()});
addEventListener("pageshow",sync);
resize();sync();
if(home){trail.style.display="none";stars.style.display="none";}
if(!reduced.matches&&"IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.remove("before-reveal");observer.unobserve(e.target)}},{threshold:.08});document.querySelectorAll("body.portfolio .section,body.portfolio .profile-strip,body.profile .section").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight+60){el.dataset.reveal="";el.classList.add("before-reveal");observer.observe(el)}});addEventListener("pageshow",e=>{if(e.persisted)document.querySelectorAll(".before-reveal").forEach(el=>el.classList.remove("before-reveal"))})}
})();
