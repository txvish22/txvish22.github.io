(()=>{
"use strict";
const body=document.body,hero=document.querySelector(".studio-hero"),device=document.querySelector(".hero-machine-link"),screen=document.querySelector(".machine-live"),sc=screen?.getContext("2d"),motion=document.querySelector(".motion-toggle"),filter=document.querySelector("#studio-warp feDisplacementMap");
if(!hero||!device||!sc)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer:fine)"),canvas=document.createElement("canvas");canvas.className="studio-ink";canvas.setAttribute("aria-hidden","true");body.append(canvas);const c=canvas.getContext("2d");if(!c)return;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),{sin,cos,hypot,PI}=Math;
let W=1,H=1,raf=0,last=0,t=0,frame=-1,visible=true,hover=false,target=null,points=[],lastMove=-Infinity,energy=0,warp=0,painted=false,lastPaint=0;
const N=24,parts=document.querySelector(".board-components");
if(parts)for(let i=0;i<64;i++){const el=document.createElement("i");el.style.cssText="left:"+((i*47.13+13)%94)+"%;top:"+((i*71.19+4)%90)+"%;width:"+(3+i%7)+"%;height:"+(3+i*5%9)+"%;--r:"+(i%4*90)+"deg";parts.append(el)}
const cards=[...document.querySelectorAll(".projects .project,.lab-card")],palettes=["#460093","#006a00","#3620f4","#006a00","#460093","#3620f4"];
function paused(){return reduce.matches||document.hidden||motion?.getAttribute("aria-pressed")==="true"}
function fit(){W=Math.max(1,innerWidth);H=Math.max(1,innerHeight);const d=Math.min(devicePixelRatio||1,1,Math.sqrt(650000/(W*H)));canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0);points=[];target=null;energy=0;painted=false;const el=document.querySelector(".instrument-devsill .instrument-display");if(el)el.style.setProperty("--bench-scale",String(el.clientWidth/465))}
function ribbon(){
 if(points.length!==N||energy<.008)return;
 const l=[],r=[],base=Math.min(180,W*.12)*(0.5+energy*.5);
 for(let i=0;i<N;i++){const p=points[i],a=points[Math.max(0,i-2)],b=points[Math.min(N-1,i+2)],vx=b.x-a.x,vy=b.y-a.y,len=hypot(vx,vy)||1,u=i/(N-1);
 const radius=base*energy*Math.pow(1-u,1.35)*Math.min(1,Math.sqrt((u+.008)/.12))*(.84+.16*sin(u*13+t*1.8));l.push([p.x-vy/len*radius,p.y+vx/len*radius]);r.push([p.x+vy/len*radius,p.y-vx/len*radius])}
 const a=l.concat(r.reverse());c.beginPath();c.moveTo((a[0][0]+a.at(-1)[0])/2,(a[0][1]+a.at(-1)[1])/2);for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}c.closePath();c.fillStyle="#ffd500";c.fill();
  c.save();c.clip();cards.forEach((el,i)=>{const b=el.getBoundingClientRect();if(b.bottom<0||b.top>H)return;c.fillStyle=palettes[i%palettes.length];c.fillRect(b.left,b.top,b.width,b.height)});c.restore();
}
function paintScreen(){
 const w=screen.width,h=screen.height,phase=Math.floor(t/6)%3;
 sc.clearRect(0,0,w,h);sc.fillStyle="#080b0d";sc.fillRect(0,0,w,h);sc.save();sc.translate(w/2,h/2);
 if(phase===0){for(let k=0;k<14;k++){sc.beginPath();for(let j=0;j<=40;j++){const a=j/40*PI*2,b=k/14*PI*2,r=83+28*cos(b),x=r*cos(a),y=28*sin(b),z=r*sin(a),ang=t*.45,xx=x*cos(ang)+z*sin(ang),zz=-x*sin(ang)+z*cos(ang),yy=y*cos(.6)-zz*sin(.6),depth=y*sin(.6)+zz*cos(.6),p=210/(210-depth*.6);j?sc.lineTo(xx*p,yy*p):sc.moveTo(xx*p,yy*p)}sc.strokeStyle="rgba(188,255,222,"+(.19+.30*sin(k*.4)**2)+")";sc.lineWidth=1;sc.stroke()}}
 else if(phase===1){for(let k=0;k<13;k++){sc.save();sc.rotate(t*.42+k*.24);sc.strokeStyle="rgba(198,175,255,"+(1-k/15)*.8+")";sc.lineWidth=1.5;const s=20+k*8;sc.strokeRect(-s,-s,s*2,s*2);sc.restore()}}
 else{for(let k=0;k<11;k++){sc.beginPath();for(let i=0;i<=90;i++){const x=-190+i*4.2,y=-80+k*16+sin(i*.14-t*2+k*.3)*18+cos(i*.25+t)*8;i?sc.lineTo(x,y):sc.moveTo(x,y)}sc.strokeStyle="rgba(255,202,114,.52)";sc.stroke()}}
 sc.restore();const g=sc.createLinearGradient(0,0,w,h);g.addColorStop(0,"#ffffff25");g.addColorStop(.38,"#ffffff03");g.addColorStop(.67,"#ffffff00");g.addColorStop(1,"#a6eeff20");sc.fillStyle=g;sc.fillRect(0,0,w,h);sc.fillStyle="#d8e1d3";sc.font="10px monospace";sc.fillText(["DEVSILL / LOCAL WORKBENCH","PIXEL / GENERATIVE CONCEPT","INVISISCAN / SIGNAL STUDY"][phase],12,h-12);
}
function wake(){if(!raf&&!paused()&&(target&&fine.matches))raf=requestAnimationFrame(tick)}
function tick(now){raf=0;if(paused())return;const dt=last?Math.min(.1,(now-last)/1000):1/60;last=now;t+=dt;
 if(target&&fine.matches){const p=points[0],speed=hypot(target.x-p.x,target.y-p.y);p.x+=(target.x-p.x)*(1-Math.exp(-dt*18));p.y+=(target.y-p.y)*(1-Math.exp(-dt*18));for(let i=1;i<N;i++){const a=points[i-1],b=points[i],x=a.x-b.x,y=a.y-b.y,L=hypot(x,y);if(L>24){b.x=a.x-x/L*24;b.y=a.y-y/L*24}b.x+=(a.x-b.x)*(1-Math.exp(-dt*40));b.y+=(a.y-b.y)*(1-Math.exp(-dt*40))}const want=now-lastMove<180?clamp(speed/70):0;energy+=(want-energy)*(1-Math.exp(-dt*(want>energy?8:3.5)))}
 if(painted){c.clearRect(0,0,W,H);painted=false}if(energy>=.008){ribbon();painted=true}else if(now-lastMove>350){target=null;points=[];energy=0}/* Render the hero screen once; no idle canvas animation. */
 const wanted=hover&&fine.matches?24+12*sin(t*3):0;warp+=(wanted-warp)*(1-Math.exp(-dt*7));device.classList.toggle("is-warping",hover);wake()
}
function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(paused()||!fine.matches){target=null;points=[];energy=0;painted=false;c.clearRect(0,0,W,H);device.classList.remove("is-warping");filter?.setAttribute("scale","0");return}wake()}
addEventListener("pointermove",e=>{if(paused()||!fine.matches||e.pointerType==="touch")return;const p={x:e.clientX,y:e.clientY};if(!target){last=0;points=Array.from({length:N},()=>({...p}));}target=p;lastMove=performance.now();wake()},{passive:true});
device.addEventListener("pointerenter",()=>{hover=true;device.classList.add("is-warping")});device.addEventListener("pointerleave",()=>{hover=false;device.classList.remove("is-warping")});addEventListener("blur",()=>{hover=false;lastMove=-Infinity});
if("IntersectionObserver"in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake()}).observe(hero);
if(motion&&"MutationObserver"in window)new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
fine.addEventListener?.("change",sync);reduce.addEventListener?.("change",sync);document.addEventListener("visibilitychange",sync);addEventListener("resize",fit,{passive:true});addEventListener("pagehide",()=>{if(raf)cancelAnimationFrame(raf);raf=0});addEventListener("pageshow",()=>{fit();sync()});fit();paintScreen();sync();
})();