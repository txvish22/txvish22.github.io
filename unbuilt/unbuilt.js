(()=>{
"use strict";
const $=id=>document.getElementById(id),hero=$("hero"),back=$("back"),front=$("front"),motion=$("motion"),reduce=matchMedia("(prefers-reduced-motion: reduce)"),TAU=Math.PI*2;
const {sin,cos,hypot,PI}=Math;const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));let w=1,h=1,dpr=1,raf=0,last=0,time=0,visible=true,paused=false,px=0,py=0,tx=0,ty=0;
try{const t=Number(sessionStorage.getItem("unbuilt-entry"));if(t&&Date.now()-t<15000){document.body.classList.add("arriving");sessionStorage.removeItem("unbuilt-entry")}}catch{}
const contexts=[back.getContext("2d"),front.getContext("2d")];
// Each object has a distinct material; meshes are generated and rotated in three dimensions.
const objects=[
 {type:"glass",phase:.16,size:.112,tilt:.05},{type:"mesh",phase:1.06,size:.14,tilt:.15},
 {type:"chrome",phase:1.94,size:.09,tilt:-.16},{type:"dots",phase:2.76,size:.125,tilt:.07},
 {type:"code",phase:3.67,size:.106,tilt:-.06},{type:"spikes",phase:4.48,size:.113,tilt:.14},
 {type:"signal",phase:5.38,size:.09,tilt:-.12}];
const mesh=[];for(let lat=0;lat<=18;lat++){const a=PI*lat/18;for(let lon=0;lon<36;lon++){const b=TAU*lon/36;mesh.push([sin(a)*cos(b),cos(a),sin(a)*sin(b)])}}
function project(v,t,r){let [x,y,z]=v;const a=t*.37,b=.35+sin(t*.3)*.25;const xx=x*cos(a)+z*sin(a),zz=-x*sin(a)+z*cos(a);const yy=y*cos(b)-zz*sin(b),z2=y*sin(b)+zz*cos(b);return [xx*r,yy*r,z2]}
function trace(c,points){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU)}
function shell(c,r,t,type){
 const g=c.createRadialGradient(-r*.36,-r*.42,r*.05,r*.07,r*.07,r*1.04);g.addColorStop(0,type==="signal"?"#f4f4f4":"#686868");g.addColorStop(.26,type==="signal"?"#bcbcbc":"#222");g.addColorStop(.68,type==="signal"?"#797979":"#030303");g.addColorStop(.90,"#181818");g.addColorStop(.975,"#bdbdbd");g.addColorStop(1,"#0c0c0c");circle(c,0,0,r);c.fillStyle=g;c.fill();c.strokeStyle="#888";c.lineWidth=.6;c.stroke();
 c.save();circle(c,0,0,r*.975);c.clip();
 if(type==="code"){c.rotate(-.25+sin(t*.35)*.18);c.font=Math.max(7,r*.115)+"px monospace";c.fillStyle="#dedede";const lines=["const idea = {","  problem: null,","  build: true,","  local: true","};","return future;"];for(let i=0;i<lines.length;i++){c.globalAlpha=.26+.52*sin(PI*(i+1)/(lines.length+1));c.fillText(lines[i],-r*.78,(i-2.4)*r*.24)}c.globalAlpha=1}
 if(type==="signal"){c.strokeStyle="#ffffff85";c.lineWidth=.6;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(-r,k*r*.23);c.lineTo(r,k*r*.23);c.stroke()}const points=[];for(let i=0;i<=90;i++){const x=-r+i*r*2/90;points.push([x,r*(sin(i*.17+t*.6)*.25+cos(i*.29)*.12)])}c.strokeStyle="#101010";c.lineWidth=1.8;trace(c,points);c.stroke()}
 if(type==="glass"){c.rotate(t*.27);for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,0,r*.52,r*.17,PI*k/3,0,TAU);c.strokeStyle=k===0?"#eee":"#888";c.lineWidth=1.1;c.stroke()}circle(c,0,0,r*.12);c.fillStyle="#e3e3e3";c.fill();c.font=r*.15+"px monospace";c.textAlign="center";c.fillStyle="#aaa";c.fillText("IDEA / 002",0,r*.72)}
 c.restore();c.beginPath();c.ellipse(-r*.06,-r*.04,r*.91,r*.93,-.28,3.7,5.25);c.strokeStyle="#ffffff82";c.lineWidth=Math.max(.8,r*.017);c.stroke()
}
function drawObject(c,o,x,y,r,t,z){
 c.save();c.translate(x,y);c.globalAlpha=clamp(.82+z*.13,.62,1);
 if(o.type==="mesh"||o.type==="dots"){
  const pts=mesh.map(v=>{const scale=o.type==="dots"?1+.12*sin(v[0]*5+t*.65)*cos(v[1]*5-t*.5):1;return project(v.map(a=>a*scale),t,r)});
  if(o.type==="mesh"){for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[Math.floor(i/36)*36+(i+1)%36],d=pts[i+36];c.strokeStyle="rgba(255,255,255,"+(a[2]>0?.28:.09)+")";c.lineWidth=.65;trace(c,d?[b,a,d]:[a,b]);c.stroke()}}
  for(const p of pts){c.fillStyle="rgba(255,255,255,"+(p[2]>.0?.30+.60*p[2]:.10)+")";const s=o.type==="dots"?.65+Math.max(0,p[2])*.65:1;circle(c,p[0],p[1],s);c.fill()}
 }else if(o.type==="spikes"){
  for(let i=0;i<160;i++){const zz=1-2*(i+.5)/160,a=i*2.399963;const rr=Math.sqrt(1-zz*zz),v=[cos(a)*rr,sin(a)*rr,zz];const a1=project(v,t,r*.19),b=project(v,t,r*(.73+.33*sin(i*3.1+t*.7)**2));c.strokeStyle="rgba(255,255,255,"+(.19+.66*(b[2]+1)/2)+")";c.lineWidth=.65;trace(c,[a1,b]);c.stroke()}
 }else if(o.type==="chrome"){
  const outline=[];for(let i=0;i<=110;i++){const a=i*TAU/110,rr=r*(.78+.19*cos(a*3+t*.65)+.07*sin(a*5-t));outline.push([cos(a)*rr,sin(a)*rr])}
  trace(c,outline);c.closePath();const g=c.createLinearGradient(-r,-r,r,r);for(const [a,col] of [[0,"#fff"],[.13,"#555"],[.29,"#0a0a0a"],[.43,"#bcbcbc"],[.50,"#fff"],[.59,"#1c1c1c"],[.78,"#747474"],[1,"#eee"]])g.addColorStop(a,col);c.fillStyle=g;c.fill();c.strokeStyle="#c7c7c7";c.lineWidth=.8;c.stroke();c.save();c.clip();for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-r*.1,r*(.3+i*.13),r*.14,-.45+sin(t*.3)*.3,0,TAU);c.strokeStyle="rgba(255,255,255,.19)";c.stroke()}c.restore()
 }else shell(c,r,t,o.type);
 c.restore()
}
function render(){
 if(contexts.some(c=>!c))return;
 for(const c of contexts)c.clearRect(0,0,w,h);
 const compact=w<700,unit=Math.min(w,h*1.65),ry=Math.min(h*.27,unit*.24),rx=w*(compact?.42:.36),cx=w*.5,cy=h*.44;
 const scene=objects.map((o,i)=>{const a=o.phase+time*.12,z=sin(a),scale=1+z*.28;return {o,z,x:cx+cos(a)*rx+px*(8+z*13),y:cy+sin(a)*ry+sin(a*2+o.tilt)*h*.038+py*(6+z*12),r:Math.max(24,unit*o.size*scale*(compact?.83:1)),t:time+i*1.7}}).sort((a,b)=>a.z-b.z);
 for(const v of scene)drawObject(contexts[v.z>.13?1:0],v.o,v.x,v.y,v.r,v.t,v.z)
}
function fit(){w=Math.max(1,hero.clientWidth);h=Math.max(1,hero.clientHeight);dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1900000/(w*h)));[back,front].forEach((el,i)=>{el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);contexts[i]?.setTransform(dpr,0,0,dpr,0,0)});render()}
function active(){return !paused&&!reduce.matches&&visible&&!document.hidden}
function tick(now){raf=0;if(!active())return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;time+=dt;px+=(tx-px)*Math.min(1,dt*4);py+=(ty-py)*Math.min(1,dt*4);render();raf=requestAnimationFrame(tick)}
function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;motion.setAttribute("aria-pressed",String(paused||reduce.matches));motion.textContent=reduce.matches?"Reduced motion":paused?"Resume motion":"Pause motion";if(active())raf=requestAnimationFrame(tick)}
motion.addEventListener("click",()=>{paused=!paused;sync()});reduce.addEventListener?.("change",sync);document.addEventListener("visibilitychange",sync);addEventListener("resize",fit,{passive:true});addEventListener("pagehide",()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0});addEventListener("pageshow",sync);
hero.addEventListener("pointermove",e=>{tx=(e.clientX/w-.5)*2;ty=(e.clientY/h-.5)*2},{passive:true});hero.addEventListener("pointerleave",()=>{tx=ty=0});
if("IntersectionObserver"in window){new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(hero);if(!reduce.matches){const blocks=document.querySelectorAll(".statement,.idea,.outro");const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");observer.unobserve(e.target)}}),{threshold:.08});blocks.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add("reveal");observer.observe(el)}});document.body.classList.add("reveal-ready")}}
fit();sync();
let brief="";
const form=$("brief"),preview=$("preview"),status=$("status");
function reset(){brief="";$("paper-state").textContent="EDITING";preview.textContent="Generate the brief to preview your updated idea.";for(const id of ["copy","download","share"])$(id).disabled=true}
form.addEventListener("input",reset);
form.addEventListener("submit",e=>{e.preventDefault();const problem=$("problem").value.trim(),solution=$("solution").value.trim(),first=$("first").value.trim();if(!problem||!solution){status.textContent="Describe both the problem and your idea.";return}
 brief=["# Project idea — "+$("kind").value,"","## Problem",problem,"","## Proposed solution",solution,"","## Smallest useful version",first||"Define a single workflow that solves the problem before adding extra features.","","## First validation step","Try a small prototype with a representative example. Check whether it makes the original task easier.","","Created with UNBUILT · txvish22"].join("\n");preview.textContent=brief;$("paper-state").textContent="READY";for(const id of ["copy","download","share"])$(id).disabled=false;status.textContent="Draft ready. Review before sharing.";preview.focus({preventScroll:true})
});
$("copy").addEventListener("click",async()=>{if(!brief)return;try{await navigator.clipboard.writeText(brief);status.textContent="Brief copied."}catch{const range=document.createRange();range.selectNodeContents(preview);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent="Brief selected. Press Ctrl+C or Cmd+C to copy."}});
$("download").addEventListener("click",()=>{if(!brief)return;const url=URL.createObjectURL(new Blob([brief],{type:"text/markdown;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="unbuilt-idea.md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Brief exported."});
$("share").addEventListener("click",()=>{if(!brief)return;const url=new URL("https://github.com/txvish22/txvish22.github.io/issues/new");url.searchParams.set("title","Project idea: "+$("kind").value);url.searchParams.set("body",brief);window.open(url.href,"_blank","noopener,noreferrer");status.textContent="GitHub draft opened. Review it before submitting."});
})();