/* Recognize closed circular gestures, not ordinary pointer travel. */
(()=>{
"use strict";
const TAU=Math.PI*2,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
class OrbitDetector{
 constructor(required=30){this.required=required;this.reset()}
 reset(){this.points=[];this.count=0;this.direction=0;this.center=null;this.lastTime=0}
 push(x,y,t){
  if(!Number.isFinite(x+y+t))return false;
  if(this.lastTime&&t-this.lastTime>4500)this.reset();
  const p={x,y,t};let a=this.points,first=a[0],last=a[a.length-1];
  if(last&&dist(last,p)<5)return false;
  if(first&&t-first.t>12000){this.points=[p];this.count=0;this.direction=0;this.center=null;this.lastTime=t;return false}
  this.lastTime=t;a.push(p);if(a.length>1000){this.reset();this.points=[p];return false}
  if(a.length<14)return false;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,length=0;
  for(let i=0;i<a.length;i++){const v=a[i];minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);if(i)length+=dist(v,a[i-1])}
  const w=maxX-minX,h=maxY-minY,r=(w+h)/4,c={x:(minX+maxX)/2,y:(minY+maxY)/2};
  if(Math.min(w,h)<54||Math.max(w,h)/Math.min(w,h)>2.1||dist(a[0],p)>Math.max(9,r*.22))return false;
  let winding=0,area=0,minR=Infinity,maxR=0;
  for(let i=0;i<a.length;i++){const u=a[i],v=a[(i+1)%a.length],ux=u.x-c.x,uy=u.y-c.y,vx=v.x-c.x,vy=v.y-c.y;winding+=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);area+=ux*vy-uy*vx;const rr=Math.hypot(ux,uy);minR=Math.min(minR,rr);maxR=Math.max(maxR,rr)}
  const roundness=4*Math.PI*Math.abs(area/2)/(length+dist(a[0],p))**2;
  if(Math.abs(winding)<TAU*.85||roundness<.48||minR<r*.30||maxR>r*1.8||length>r*10){this.points=[p];this.count=0;this.direction=0;this.center=null;return false}
  const direction=Math.sign(winding);
  if((this.direction&&direction!==this.direction)||(this.center&&dist(this.center,c)>Math.max(70,r*1.1)))this.count=0;
  this.direction=direction;this.center=c;this.count++;this.points=[p];return this.count>=this.required
 }
}
if(typeof window==="undefined")return;
window.PortfolioOrbitDetector=OrbitDetector;
if(!document.querySelector(".portfolio"))return;
const detector=new OrbitDetector(30),reduce=matchMedia("(prefers-reduced-motion: reduce)");let opening=false,keyBuffer="";
function unlock(){
 if(opening||document.body.getAttribute("aria-busy")==="true"||document.querySelector("dialog[open]"))return;
 opening=true;try{sessionStorage.setItem("unbuilt-entry",String(Date.now()))}catch{}
 if(reduce.matches){location.assign("/unbuilt/");return}
 const cover=document.createElement("div");cover.className="unbuilt-portal";cover.setAttribute("aria-hidden","true");cover.innerHTML='<div class="portal-ring"></div><div class="portal-ring portal-ring-two"></div><span>U N B U I L T</span><small>YOU FOUND THE OTHER SIDE.</small>';
 document.body.append(cover);document.body.setAttribute("aria-busy","true");
 let sent=false;const go=()=>{if(sent)return;sent=true;location.assign("/unbuilt/")};
 cover.addEventListener("animationend",e=>{if(e.target===cover&&e.animationName==="portal-enter")go()});setTimeout(go,1750)
}
addEventListener("pointermove",e=>{if(opening||e.pointerType==="touch"||e.buttons||document.querySelector("dialog[open]"))return;
 const points=e.getCoalescedEvents?.()||[];for(const v of points.length?points:[e])if(detector.push(v.clientX,v.clientY,v.timeStamp)){unlock();break}
},{passive:true});
addEventListener("blur",()=>detector.reset());
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target?.matches?.("input,textarea,select,[contenteditable]")||document.querySelector("dialog[open]"))return;if(e.key.length!==1){keyBuffer="";return}keyBuffer=(keyBuffer+e.key.toLowerCase()).slice(-7);if(keyBuffer==="unbuilt")unlock()});
addEventListener("pageshow",e=>{if(e.persisted){opening=false;detector.reset();document.querySelector(".unbuilt-portal")?.remove();document.body.removeAttribute("aria-busy")}})
})();