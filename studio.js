(()=>{
"use strict";
const body=document.body,hero=document.querySelector(".studio-hero"),canvas=document.getElementById("studio-liquid"),ctx=canvas?.getContext("2d"),motion=document.querySelector(".motion-toggle"),reduce=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer:fine)");
if(!hero||!ctx)return;
let w=1,h=1,d=1,raf=0,last=0,t=0,visible=true,x=.5,y=.5,tx=.5,ty=.5;
const tilts=[...document.querySelectorAll("[data-tilt]")];
let pending=0;
const reset=el=>{el.style.removeProperty("--rx");el.style.removeProperty("--ry");el.style.removeProperty("--rz");el.style.removeProperty("--lift")};
function paused(){return reduce.matches||document.hidden||motion?.getAttribute("aria-pressed")==="true"}
function draw(){
 ctx.clearRect(0,0,w,h);
 // Two low-contrast liquid shapes, generated entirely in code.
 const u=Math.min(w,h),cx=w*.75+(x-.5)*u*.16,cy=h*.40+(y-.5)*u*.13;
 for(let k=0;k<2;k++){
  const a=k?cx-w*.52:cx,b=k?cy+h*.31:cy,r=u*(k?.17:.27);
  ctx.beginPath();
  for(let i=0;i<=96;i++){
   const p=i/96*Math.PI*2,rr=r*(1+.13*Math.sin(p*3+t*.55+k)+.075*Math.cos(p*5-t*.43));
   const xx=a+Math.cos(p)*rr*1.35,yy=b+Math.sin(p)*rr*.80;
   i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
  }
  ctx.closePath();const g=ctx.createLinearGradient(a-r,b-r,a+r,b+r);g.addColorStop(0,"rgba(255,244,175,.44)");g.addColorStop(1,"rgba(183,113,5,.09)");ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(86,51,0,.08)";ctx.lineWidth=1;ctx.stroke()
 }
}
function fit(){w=Math.max(1,hero.clientWidth);h=Math.max(1,hero.clientHeight);d=Math.min(devicePixelRatio||1,0.8,Math.sqrt(450000/(w*h)));canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function tick(now){raf=0;if(paused()||!visible||!fine.matches)return;if(last&&now-last<65){raf=requestAnimationFrame(tick);return}const dt=last?Math.min(.1,(now-last)/1000):0;last=now;t+=dt;x+=(tx-x)*Math.min(1,dt*3);y+=(ty-y)*Math.min(1,dt*3);draw();raf=requestAnimationFrame(tick)}
function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;body.classList.toggle("studio-paused",paused());if(paused())tilts.forEach(reset);/* Static liquid background: no idle redraw loop. */}
hero.addEventListener("pointermove",e=>{if(!fine.matches||paused())return;const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/Math.max(1,r.width);ty=(e.clientY-r.top)/Math.max(1,r.height)},{passive:true});
hero.addEventListener("pointerleave",()=>{tx=ty=.5});
for(const el of tilts){
 const target=el.closest("a")||el;target.addEventListener("pointermove",e=>{if(paused()||!fine.matches||e.pointerType==="touch")return;if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(paused())return;const r=target.getBoundingClientRect(),u=(e.clientX-r.left)/Math.max(1,r.width)-.5,v=(e.clientY-r.top)/Math.max(1,r.height)-.5;el.style.setProperty("--rx",(-v*20+5)+"deg");el.style.setProperty("--ry",(u*25-5)+"deg");el.style.setProperty("--rz",(u*5-3)+"deg");el.style.setProperty("--lift","-7px")})},{passive:true});target.addEventListener("pointerleave",()=>reset(el));target.addEventListener("blur",()=>reset(el))
}
function liftTrail(){const trail=document.querySelector(".atmosphere-trail");if(trail&&!trail.classList.contains("studio-trail")){trail.classList.add("studio-trail");body.append(trail)}}
liftTrail();
if("IntersectionObserver"in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(hero);
if(motion&&"MutationObserver"in window)new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
fine.addEventListener?.("change",sync);reduce.addEventListener?.("change",sync);document.addEventListener("visibilitychange",sync);addEventListener("resize",fit,{passive:true});addEventListener("pagehide",()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0});addEventListener("pageshow",sync);
fit();sync()
})();