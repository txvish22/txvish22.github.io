(()=>{
"use strict";
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},phase=(t,a,b)=>ease((t-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
const config={
"file-integrity":{bg:"#102332",accent:"#87d6f5",title:"File Integrity Monitor",tag:"INTEGRITY / SHA-256"},
"network-anomaly":{bg:"#1b291c",accent:"#c9f58a",title:"Network Anomaly Detector",tag:"TELEMETRY / BASELINE"},
"windows-security":{bg:"#19253d",accent:"#9ec4ff",title:"Windows Security Dashboard",tag:"SYSTEM / READ ONLY"},
"pc-forensics":{bg:"#30261d",accent:"#f2c68b",title:"Windows PC Forensics",tag:"FORENSICS / TIMELINE"},
"local-honeypot":{bg:"#352715",accent:"#f5bd68",title:"Local Honeypot",tag:"LOCALHOST / HTTP"},
"lan-defender":{bg:"#25213b",accent:"#b9a7ff",title:"LAN Simulator + Defender",tag:"EDUCATIONAL / SIMULATED EVENTS"},
"lan-party":{bg:"#38232e",accent:"#ffadc9",title:"LAN Party",tag:"LOCAL CHAT / GAME"},
"notes":{bg:"#f3f1e9",accent:"#426145",title:"Engineering notes",tag:"NOTEBOOK / ENGINEERING"}
};
function draw(c,w,h,t,id,title,excerpt){
const d=config[id],a=d.accent; c.fillStyle=d.bg;c.fillRect(0,0,w,h);
const scale=Math.min(w/960,h/600); c.save();c.translate((w-960*scale)/2,(h-600*scale)/2);c.scale(scale,scale);
const ink=id==="notes"?"#20271e":"#f3f5f5",mono="ui-monospace, monospace";
function text(s,x,y,size=18,color=ink,align="left",font=mono){c.font="600 "+size+"px "+font;c.fillStyle=color;c.textAlign=align;c.textBaseline="middle";c.fillText(s,x,y)}
function line(x,y,X,Y,color=a,sw=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=sw;c.stroke()}
function rect(x,y,W,H,color,stroke=null,r=10){c.beginPath();c.roundRect?c.roundRect(x,y,W,H,r):c.rect(x,y,W,H);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function circle(x,y,r,color,stroke=null,sw=2){c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}}
function path(points,color,sw=2){if(!points.length)return;c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=sw;c.stroke()}
function pill(s,x,y,W,color=a){rect(x,y,W,34,color,null,5);text(s,x+W/2,y+17,14,d.bg,"center")}
function documentIcon(x,y,W,H,mark){rect(x,y,W,H,"#111b25",a,5);for(let i=0;i<4;i++)line(x+18,y+27+i*17,x+W-18-(i%2)*14,y+27+i*17,"#7796a6",2);text(mark,x+W/2,y+H-19,15,a,"center")}
function wrap(str,max){const out=[];let row="";for(const word of str.split(" ")){if(row&&row.length+word.length+1>max){out.push(row);row=word}else row+=(row?" ":"")+word}if(row)out.push(row);return out}
function shield(x,y,r){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.84,y-r*.65);c.lineTo(x+r*.75,y+r*.18);c.quadraticCurveTo(x+r*.6,y+r*.75,x,y+r);c.quadraticCurveTo(x-r*.6,y+r*.75,x-r*.75,y+r*.18);c.lineTo(x-r*.84,y-r*.65);c.closePath();c.fillStyle="#393151";c.fill();c.strokeStyle=a;c.lineWidth=4;c.stroke()}
if(id!=="notes"){for(let x=0;x<=960;x+=48)line(x,0,x,600,"#ffffff08",1);for(let y=0;y<=600;y+=48)line(0,y,960,y,"#ffffff08",1);text(d.tag,48,45,13,a);text("PROJECT / CONCEPT SEQUENCE",912,45,12,"#d1d6d8","right");line(48,70,912,70,"#ffffff25",1)}
switch(id){
case "file-integrity":{
const split=phase(t,.06,.29),scan=phase(t,.25,.60),result=phase(t,.63,.82);
const x1=mix(400,175,split),x2=mix(400,625,split);
documentIcon(x1,125,160,150,"BASELINE");if(split>.05)documentIcon(x2,125,160,150,"CURRENT");
line(x1+80,275,x1+80,315,a);line(x2+80,275,x2+80,315,a);
for(const [x,hash] of [[x1,"a73f9c02"],[x2,"e29b4a71"]]){rect(x-27,316,214,54,"#0b1822",a,6);const n=Math.floor(scan*hash.length);text(hash.slice(0,n)+Array.from({length:hash.length-n},(_,i)=>"0123456789abcdef"[(Math.floor(t*110)+i*7)%16]).join(""),x+80,343,22,a,"center");}
if(result>0){line(370,343,590,343,a,2);circle(480,343,36*result,"#112334",a,2);text("≠",480,343,35,a,"center");pill("HASH CHANGED",371,409,218)}
break}
case "network-anomaly":{
rect(73,105,814,340,"#0d1910","#62864e",12);const X=110,Y=379,W=740;for(let i=0;i<5;i++)line(X,145+i*52,X+W,145+i*52,"#ffffff15",1);line(X,282,X+W,282,"#729653",2);text("BASELINE",X+10,269,13,a);
const sweep=phase(t,.07,.78);const points=[];const n=100;
for(let i=0;i<=Math.floor(n*sweep);i++){const u=i/n;const spike=145*Math.exp(-Math.pow((u-.71)*38,2));const y=330+Math.sin(i*.73)*9+Math.cos(i*.24)*8-spike;points.push([X+u*W,y]);}
path(points,a,4);if(points.length){const p=points[points.length-1];circle(p[0],p[1],5,a);line(p[0],145,p[0],409,"#c9f58a40",1)}
if(sweep>.71){const pulse=1+8*(1-phase(t,.51,.82));circle(X+.71*W,183,15+pulse,null,a,2);pill("UNUSUAL ACTIVITY",590,122,238)}
break}
case "windows-security":{
const boot=phase(t,.04,.28),meter=phase(t,.23,.72);const boxes=[["CPU",.62],["RAM",.43],["DISK",.77]];
for(let i=0;i<3;i++){const x=70+i*280,y=mix(i%2?580:-180,135,boot);rect(x,y,260,260,"#101a2d","#7695c3",10);text(boxes[i][0],x+130,y+32,17,a,"center");circle(x+130,y+137,77,null,"#3a4b65",12);c.beginPath();c.arc(x+130,y+137,77,-Math.PI/2,-Math.PI/2+Math.PI*2*boxes[i][1]*meter);c.strokeStyle=a;c.lineWidth=12;c.lineCap="round";c.stroke();c.lineCap="butt";text(Math.round(boxes[i][1]*meter*100)+"%",x+130,y+137,35,ink,"center");text("SAMPLE METRIC",x+130,y+225,12,a,"center")}
if(meter>.9)pill("READ-ONLY TELEMETRY",338,421,284);
break}
case "pc-forensics":{
const extend=phase(t,.06,.7);line(115,128,115,128+302*extend,a,3);
const rows=[["01","SYSTEM SNAPSHOT","Baseline recorded"],["02","PROCESS CHANGE","New state observed"],["03","TIMELINE REVIEW","Compare snapshots"]];
for(let i=0;i<3;i++){const p=phase(t,.09+i*.17,.35+i*.17);if(p<=0)continue;const y=133+i*110;circle(115,y+32,10*p,a);line(125,y+32,205,y+32,a,2);const x=mix(970,205,p);rect(x,y,650,74,"#211a14","#927048",6);text(rows[i][0],x+21,y+35,21,a);text(rows[i][1],x+82,y+25,19);text(rows[i][2],x+82,y+52,15,"#d9c3a9")}
break}
case "local-honeypot":{
const travel=phase(t,.07,.38),log=phase(t,.43,.78);rect(83,130,206,190,"#211a12","#9c7540",12);text("TEST REQUEST",186,154,15,a,"center");rect(121,193,130,62,"#49371e",a,6);path([[121,193],[186,230],[251,193]],a,2);
rect(390,130,170,190,"#211a12",a,10);text("LOCALHOST",475,161,16,a,"center");for(let i=0;i<3;i++){rect(416,184+i*36,118,27,"#4b3920",null,3);circle(431,197+i*36,3,a)}line(290,225,390,225,"#bc924e",2);line(560,225,664,225,"#bc924e",2);
const dot=mix(290,475,travel);if(travel<1)circle(dot,225,10,a);if(travel>.98)text("404",475,348,23,a,"center");
rect(664,130,214,190,"#211a12","#9c7540",10);text("EVENT LOG",771,153,15,a,"center");const lines=["GET /example","status: 404","metadata saved"];for(let i=0;i<lines.length;i++){let p=clamp(log*3-i);if(p>0)text(lines[i].slice(0,Math.ceil(lines[i].length*p)),678,193+i*38,15)}if(log>.9)pill("LOCAL EVENT RECORDED",338,410,284);
break}
case "lan-defender":{
const travel=phase(t,.06,.39),detect=phase(t,.34,.65),review=phase(t,.62,.86);
line(120,268,840,268,"#8c7fbb",2);rect(90,190,190,156,"#1a162d","#786ca5",10);text("SIMULATED",185,228,17,a,"center");text("EVENT",185,251,17,a,"center");rect(141,277,88,30,"#473b6e",null,4);text("LAB DATA",185,292,13,a,"center");
shield(480,260,82+detect*10);if(detect>0)path([[446,258],[472,283],[518,234]],a,5);if(travel<1)circle(mix(280,480,travel),268,9,a);
const x=mix(980,685,review);rect(x,187,190,164,"#1a162d",a,10);text("REVIEW",x+95,214,17,a,"center");for(let i=0;i<3;i++)line(x+25,250+i*22,x+163-i*14,250+i*22,"#b9a7ff",2);
if(review>.85)pill("DEFENSIVE ALERT",365,406,230);
break}
case "lan-party":{
rect(95,100,770,340,"#211722","#97687e",12);line(95,150,865,150,"#97687e",1);text("#lobby  /  local chat",120,125,17,a);
const messages=[["alex","ready for a game?"],["sam","let's play tic-tac-toe"],["alex","your turn!"]];
for(let i=0;i<3;i++){const p=phase(t,.04+i*.15,.24+i*.15);if(!p)continue;const x=mix(i%2?865:0,i%2?412:125,p);const y=176+i*70;rect(x,y,315,57,i%2?"#684258":"#443041",null,8);text(messages[i][0],x+14,y+15,12,a);text(messages[i][1],x+14,y+37,18)}
const game=phase(t,.55,.83);if(game>0){const x=mix(960,704,game),y=218;rect(x-12,y-12,143,143,"#211722",a,7);for(let i=1;i<3;i++){line(x+i*40,y,x+i*40,y+120,a);line(x,y+i*40,x+120,y+i*40,a)}text("X",x+20,y+20,26,a,"center");if(game>.65)text("O",x+60,y+60,26,ink,"center");if(game>.85)text("X",x+100,y+20,26,a,"center")}
break}
case "notes":{
const paper=phase(t,.02,.20);const top=mix(640,42,paper);rect(105,top,750,515,"#fcfaf1","#c5c4b7",4);for(let y=top+95;y<top+500;y+=35)line(146,y,812,y,"#dcdcd0",1);line(180,top+12,180,top+503,"#d7a5a0",1);
text("ENGINEERING NOTES / txvish22",208,top+38,14,a);
const lines=wrap(title,43),writing=clamp((t-.17)/.46),total=lines.join("").length;let remain=Math.ceil(total*writing),penX=210,penY=top+95;
lines.forEach((row,i)=>{const n=Math.min(row.length,Math.max(0,remain));const str=row.slice(0,n);text(str,208,top+96+i*40,25,ink,"left","Georgia, serif");if(n>0){c.font="600 25px Georgia, serif";penX=208+c.measureText(str).width;penY=top+96+i*40}remain-=row.length});
const detail=wrap(excerpt,59),sub=phase(t,.60,.81);detail.forEach((row,i)=>{const n=clamp(sub*detail.length-i);text(row.slice(0,Math.ceil(row.length*n)),208,top+220+i*35,17,"#596458","left","Georgia, serif")});
if(writing<1){c.save();c.translate(penX+4,penY+12);c.rotate(-.75);rect(0,-5,85,10,"#344c38",null,3);path([[0,-5],[-13,0],[0,5]],"#344c38",2);c.restore()}
if(sub>.8)line(208,top+310,208+330*sub,top+310,a,3);
break}
}
if(id!=="notes"){const name=d.title;const size=name.length>27?34:44;text(name,480,505,size,ink,"center","system-ui, sans-serif");text("ILLUSTRATIVE SEQUENCE",480,549,13,a,"center")}
c.restore();
// A physical shutter closes, rather than fading the frame.
const close=phase(t,.84,1);
if(close>0){c.fillStyle=d.bg;if(id==="notes"){c.fillRect(0,0,w,h*close)}else if(id==="file-integrity"){c.fillRect(0,0,w*.5*close,h);c.fillRect(w-w*.5*close,0,w*.5*close,h)}else if(id==="network-anomaly"){c.fillRect(0,0,w*close,h)}else if(id==="windows-security"){for(let i=0;i<4;i++)c.fillRect(0,i*h/4,w*clamp(close*1.35-i*.10),h/4+1)}else if(id==="pc-forensics"){c.fillRect(0,0,w,h*close)}else if(id==="local-honeypot"){c.beginPath();c.arc(w/2,h/2,Math.hypot(w,h)*.55*close,0,Math.PI*2);c.fill()}else if(id==="lan-defender"){c.fillRect(0,0,w,h*.5*close);c.fillRect(0,h-h*.5*close,w,h*.5*close)}else if(id==="lan-party"){c.fillRect(0,h*(1-close),w,h*close)}}
}
window.ProjectCinema={config,draw,play(curtain,link,id,done){
const d=config[id];if(!d){done();return}
const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");if(!ctx){done();return}
curtain.className="curtain cinema-curtain";curtain.style.background=d.bg;canvas.style.cssText="width:100%;height:100%;display:block";curtain.append(canvas);curtain.hidden=false;
const title=id==="notes"?link.querySelector("h3").textContent:d.title,excerpt=id==="notes"?link.querySelector("p").textContent:"";
const ratio=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.scale(ratio,ratio);
const r=link.getBoundingClientRect(),ox=clamp(r.left+r.width/2,0,w),oy=clamp(r.top+r.height/2,0,h),radius=Math.hypot(w,h);curtain.animate([{clipPath:"circle(0px at "+ox+"px "+oy+"px)"},{clipPath:"circle("+radius+"px at "+ox+"px "+oy+"px)"}],{duration:320,easing:"cubic-bezier(.22,.8,.25,1)",fill:"forwards"});
let started=null,finished=false,frame;const duration=id==="notes"?2250:1900;
function finish(){if(finished)return;finished=true;cancelAnimationFrame(frame);done()}
function step(now){if(finished)return;if(started===null)started=now;const t=clamp((now-started)/duration);try{draw(ctx,w,h,t,id,title,excerpt)}catch{finish();return}if(t>=1)finish();else frame=requestAnimationFrame(step)}
draw(ctx,w,h,0,id,title,excerpt);frame=requestAnimationFrame(step);setTimeout(finish,duration+500)
}};
})();