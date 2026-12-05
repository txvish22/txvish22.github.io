
(()=>{"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer: fine)");let paused=reduced.matches,frame=0,last=0,lastField=0,points=[],mouse=null,fieldData=null,fw=0,fh=0,w=0,h=0,dpr=1;
const layer=document.createElement("div");layer.className="atmosphere";layer.setAttribute("aria-hidden","true");
const field=document.createElement("canvas"),trail=document.createElement("canvas");field.className="atmosphere-field";trail.className="atmosphere-trail";layer.append(field,trail);document.body.prepend(layer);
const ctx=field.getContext("2d",{alpha:false}),tc=trail.getContext("2d");if(!ctx||!tc)return;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));const exp=Math.exp;const sin=Math.sin;const cos=Math.cos;
function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);const step=Math.max(5,Math.ceil(Math.sqrt(w*h/42000)));fw=Math.max(1,Math.ceil(w/step));fh=Math.max(1,Math.ceil(h/step));field.width=fw;field.height=fh;fieldData=ctx.createImageData(fw,fh);trail.width=Math.round(w*dpr);trail.height=Math.round(h*dpr);tc.setTransform(dpr,0,0,dpr,0,0);points=[];mouse=null;paintField(performance.now());lastField=0}
function paintField(now){const t=now*.00015,arr=fieldData.data,aspect=w/Math.max(h,1);let i=0;
for(let x=0;x<fw;x++){const u=x/fw;
const fold=.43+.15*sin(u*5.7+t*1.15)+.055*sin(u*11.5-t*.67);
const fold2=.66+.19*cos(u*5.1+t*.8)+.047*sin(u*16+t);
const sweep=.29+.11*cos(u*4.2-t*.75),amp=exp(-((u-.49-.11*sin(t*.7))**2)/.11);
for(let y=0;y<fh;y++){const v=y/fh;const ridge=fold-v,ridge2=fold2-v;
const blue=exp(-((v-sweep)**2)/.048)*(.45+.35*sin(u*3.4+t*.8)**2);
const broad=exp(-(ridge*ridge)/.035)*amp;
const filament=exp(-((ridge+.021*sin(u*13+t))**2)/.0019)*amp;
const ember=exp(-(ridge2*ridge2)/.006)*exp(-((u-.66)**2)/.055);
const grain=.9+.10*sin(x*1.71+y*2.29);
const vignette=clamp(1-((u-.5)**2*.8+(v-.39)**2*.5),.2,1);
i=(y*fw+x)*4;
arr[i]=Math.min(255,(15+36*blue+123*broad+110*filament+56*ember)*grain*vignette);
arr[i+1]=Math.min(255,(17+66*blue+53*broad+65*filament+24*ember)*grain*vignette);
arr[i+2]=Math.min(255,(23+139*blue+37*broad+34*filament+34*ember)*grain*vignette);arr[i+3]=255;
}}
ctx.putImageData(fieldData,0,0)}
function paintTrail(now){tc.clearRect(0,0,w,h);if(!fine.matches||paused||!mouse)return;points=points.filter(p=>now-p.at<1050);if(points.length<2)return;
tc.lineCap="round";tc.lineJoin="round";tc.globalCompositeOperation="lighter";
for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],life=clamp(1-(now-b.at)/1050),velocity=Math.min(1,Math.hypot(b.x-a.x,b.y-a.y)/22),width=(13+30*velocity)*life;const dx=b.x-a.x,dy=b.y-a.y,dist=Math.max(1,Math.hypot(dx,dy));const flutter=sin(k*.45+now*.003)*12*(1-life);const bx=b.x-dy/dist*flutter,by=b.y+dx/dist*flutter;
if(dist>140)continue;
for(const [mult,color,opacity] of [[4.1,"255,69,12",.055],[2.15,"255,105,27",.10],[.85,"255,145,58",.24],[.20,"255,208,137",.28]]){tc.strokeStyle="rgba("+color+","+(opacity*life*life)+")";tc.lineWidth=Math.max(.6,width*mult);tc.beginPath();tc.moveTo(a.x,a.y);tc.quadraticCurveTo((a.x+bx)/2,(a.y+by)/2,bx,by);tc.stroke()}
}
tc.globalCompositeOperation="source-over";
}
function tick(now){frame=0;if(paused||document.hidden)return;if(now-lastField>40){paintField(now);lastField=now}if(now-last>16){paintTrail(now);last=now}frame=requestAnimationFrame(tick)}
function sync(){if(frame){cancelAnimationFrame(frame);frame=0}if(paused||document.hidden){points=[];mouse=null;tc.clearRect(0,0,w,h);paintField(0)}else{frame=requestAnimationFrame(tick)}toggle?.setAttribute("aria-pressed",String(paused));if(toggle)toggle.title=paused?"Resume background motion":"Pause background motion"}
const toggle=document.querySelector(".motion-toggle");
toggle?.addEventListener("click",()=>{paused=!paused;sync()});reduced.addEventListener?.("change",e=>{paused=e.matches;sync()});
addEventListener("pointermove",e=>{if(paused||!fine.matches||e.pointerType==="touch")return;const now=performance.now();if(mouse&&Math.hypot(e.clientX-mouse.x,e.clientY-mouse.y)>150)points=[];if(mouse&&Math.hypot(e.clientX-mouse.x,e.clientY-mouse.y)<2)return;mouse={x:e.clientX,y:e.clientY,at:now};points.push(mouse);if(points.length>65)points.shift()},{passive:true});
addEventListener("resize",resize,{passive:true});document.addEventListener("visibilitychange",sync);addEventListener("pagehide",()=>{if(frame)cancelAnimationFrame(frame);frame=0});addEventListener("pageshow",()=>{points=[];mouse=null;sync()});
resize();sync();
if(!reduced.matches&&"IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.remove("before-reveal");observer.unobserve(e.target)}},{threshold:.08});document.querySelectorAll("body.portfolio .section,body.portfolio .profile-strip,body.profile .section").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight+60){el.dataset.reveal="";el.classList.add("before-reveal");observer.observe(el)}});addEventListener("pageshow",e=>{if(e.persisted)document.querySelectorAll(".before-reveal").forEach(el=>el.classList.remove("before-reveal"))})}
})();
