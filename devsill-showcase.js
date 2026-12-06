/* A local, illustrative workbench playback. No network, no editor execution. */
(()=>{
"use strict";
const card=document.querySelector(".devsill-card"),bench=card?.querySelector(".devsill-workbench");if(!bench)return;
const $=s=>bench.querySelector(s),motion=matchMedia("(prefers-reduced-motion: reduce)"),toggle=document.querySelector(".motion-toggle");
const scenarios=[
 {query:"format json",command:"Devsill: Open text and data workbench",operation:"Format JSON",tab:"{ } sample.json",mode:"JSON",input:'{"tool":"Devsill","offline":true}',run:s=>JSON.stringify(JSON.parse(s),null,2),category:"Text & data"},
 {query:"encode base64",command:"Devsill: Open text and data workbench",operation:"Encode Base64",tab:"64 message.txt",mode:"Plain text",input:"hello devsill",run:s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),category:"Text & data"},
 {query:"sort lines",command:"Devsill: Transform selection or document",operation:"Sort lines",tab:"≡ tasks.txt",mode:"Plain text",input:"zebra\nalpha\nmango\nbeta",run:s=>s.split("\n").sort((a,b)=>a.localeCompare(b)).join("\n"),category:"Editor"}
];
const cycle=5400;let elapsed=0,last=null,raf=0,visible=false,prev=-1,previousStage="",lastQuery="";
const query=$(".dw-query"),command=$(".dw-palette p"),operation=$(".dw-operation"),tab=$(".dw-tab"),code=$(".dw-code"),output=$(".dw-output-value"),status=$(".dw-local-status"),mode=$(".dw-mode"),progress=$(".dw-progress"),caption=$(".dw-sequence"),category=$(".dw-active-category");
function lines(s){code.replaceChildren();s.split("\n").forEach((line,i)=>{const row=document.createElement("div");row.className="dw-line";const number=document.createElement("span");number.textContent=String(i+1);const value=document.createElement("code");value.textContent=line;row.append(number,value);code.append(row)})}
function change(s,index){tab.textContent=s.tab;command.textContent=s.command;operation.textContent=s.operation;mode.textContent="UTF-8 / "+s.mode;category.textContent=s.category;caption.textContent=String(index+1).padStart(2,"0")+" / 03";lines(s.input);output.textContent="Waiting for command…"}
function render(t,staticMode=false){
 const index=Math.floor(t/cycle)%scenarios.length,s=scenarios[index],phase=t%cycle;
 if(index!==prev){prev=index;change(s,index);previousStage=""}
 const stage=staticMode?"done":phase<300?"prepare":phase<1550?"typing":phase<2200?"select":phase<2900?"running":"done";
 const count=staticMode?s.query.length:Math.min(s.query.length,Math.floor(Math.max(0,phase-360)/105));
 const value=s.query.slice(0,count);if(value!==lastQuery){query.textContent=value;lastQuery=value}
 progress.style.transform="scaleX("+(staticMode?1:phase/cycle)+")";
 if(previousStage===stage)return;previousStage=stage;bench.dataset.stage=stage;
 if(stage==="prepare"||stage==="typing"||stage==="select"){lines(s.input);output.textContent="Waiting for command…";status.textContent="● Ready"}
 if(stage==="running"){output.textContent="Running "+s.operation+"…";status.textContent="● Processing"}
 if(stage==="done"){const result=s.run(s.input);lines(index===1?s.input:result);output.textContent=index===1?result:"✓ "+(index===0?"JSON formatted locally":"Lines sorted locally");status.textContent="● Completed locally"}
}
let interacting=false;
function allowed(){return interacting&&visible&&!motion.matches&&!document.hidden&&toggle?.getAttribute("aria-pressed")!=="true"}
card.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){interacting=true;sync()}});card.addEventListener("pointerleave",()=>{interacting=false;sync()});card.addEventListener("focusin",()=>{interacting=true;sync()});card.addEventListener("focusout",()=>{interacting=false;sync()});
function tick(now){raf=0;if(!allowed()){last=null;return}if(last!==null&&now-last<80){raf=requestAnimationFrame(tick);return}if(last!==null)elapsed=(elapsed+Math.min(150,now-last))%(cycle*scenarios.length);last=now;render(elapsed);raf=requestAnimationFrame(tick)}
function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;if(motion.matches){render(0,true);return}if(allowed())raf=requestAnimationFrame(tick)}
render(0,true);
if("IntersectionObserver" in window){new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync()},{threshold:.12}).observe(card)}else{visible=true;sync()}
motion.addEventListener?.("change",()=>{prev=-1;previousStage="";sync()});
document.addEventListener("visibilitychange",sync);
if(toggle&&"MutationObserver" in window)new MutationObserver(sync).observe(toggle,{attributes:true,attributeFilter:["aria-pressed"]});
addEventListener("pagehide",()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=null});addEventListener("pageshow",sync);
})();