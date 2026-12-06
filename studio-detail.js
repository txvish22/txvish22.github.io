(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const home=document.body.classList.contains("portfolio");
const fine=matchMedia("(hover:hover) and (pointer:fine)");
const section=location.pathname.split("/")[1];
if(!home){
 const destinations={projects:"#lab",writing:"#writing",devsill:"#work",invisiscan:"#work",pixel:"#work"};
 const labels={projects:"Project lab",writing:"Notes"};
 const back=document.createElement("a");
 back.className="studio-back";
 back.href="/"+(destinations[section]||"");
 back.textContent="← Back to "+(labels[section]||"portfolio");
 const header=document.querySelector("header");
 const unbuiltExit=section==="unbuilt"&&header?.querySelector('nav a[href="/"]');
 if(unbuiltExit)unbuiltExit.replaceWith(back);
 else if(header){
  const row=document.createElement("div");
  row.className="studio-back-row";
  row.append(back);
  header.after(row);
 }
}
const key="portfolio-device-handoff";
const names={about:"About",devsill:"Devsill",pixel:"Pixel",invisiscan:"InvisiScan",unbuilt:"Unbuilt"};
const colors={about:"#ffd500",devsill:"#b9ff93",pixel:"#d0baff",invisiscan:"#b9ff93",unbuilt:"#ffd500",projects:"#ff7b26",writing:"#f3ecda"};
const detailHero=document.body.matches(".studio-detail")&&document.querySelector(".hero, main");
const detailHeading=detailHero&&detailHero.querySelector("h1");
if(detailHeading){
 const band=document.createElement("div");
 band.className="studio-detail-type";
 band.setAttribute("aria-hidden","true");
 const label=names[location.pathname.split("/")[1]]||detailHeading.textContent.trim();
 band.textContent=Array(3).fill(label).join(" / ");
 detailHero.prepend(band);
 detailHero.classList.add("studio-detail-stage");
}
let stage,timer;
function clear(){
 clearTimeout(timer);
 stage?.remove();
 stage=undefined;
}
function title(path,link){
 const part=path.split("/")[1];
 return path==="/"?"txvish22":names[part]||link.querySelector("h2,h3,strong")?.textContent.trim()||path.split("/").filter(Boolean).at(-1).replaceAll("-"," ");
}
function overlay(name,color){
 stage=document.createElement("div");
 stage.className="device-handoff";
 stage.setAttribute("aria-hidden","true");
 stage.style.setProperty("--handoff-color",color);
 const fill=document.createElement("div");
 fill.className="device-handoff-fill";
 const type=document.createElement("div");
 type.className="device-handoff-type";
 type.textContent=Array(3).fill(name).join(" / ");
 stage.append(fill,type);
 document.body.append(stage);
 return stage;
}
function device(source,stage){
 if(!source)return;
 const rect=source.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const copy=source.cloneNode(true);
 copy.removeAttribute("id");
 copy.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
 for(const prop of ["--project-bg","--metal","--rim","--case"]){
  const value=getComputedStyle(source).getPropertyValue(prop);
  if(value)copy.style.setProperty(prop,value);
 }
 const mount=document.createElement("div");
 mount.className="device-handoff-object";
 Object.assign(mount.style,{left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px"});
 mount.append(copy);
 stage.append(mount);
 const scale=Math.min(innerWidth*.66/rect.width,innerHeight*.58/rect.height,2.8);
 mount.animate([
  {transform:"translate(0,0) scale(1)"},
  {transform:`translate(${innerWidth/2-rect.left-rect.width/2}px,${innerHeight*.56-rect.top-rect.height/2}px) scale(${scale})`},
 ],{duration:210,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"});
}
addEventListener("pagehide",clear);
addEventListener("pageshow",event=>{if(event.persisted)clear()});
try{
 const arrival=JSON.parse(sessionStorage.getItem(key)||"null");
 if(arrival)sessionStorage.removeItem(key);
 if(!reduced.matches&&arrival?.path===location.pathname&&Date.now()-arrival.at<5000){
  overlay(arrival.name,arrival.color).classList.add("device-handoff-arrival");
  timer=setTimeout(clear,300);
 }
}catch{}
document.addEventListener("click",event=>{
 const link=event.target.closest?.("a[href]");
 if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||
  (link.target&&link.target!=="_self")||link.hasAttribute("download")||reduced.matches||document.querySelector('.motion-toggle[aria-pressed="true"]'))return;
 const url=new URL(link.href);
 if(url.origin!==location.origin||url.pathname===location.pathname||
  !/^\/(?:$|(?:about|devsill|pixel|invisiscan|projects|writing|unbuilt)\/)/.test(url.pathname))return;
 if(!fine.matches||!Element.prototype.animate)return;
 if(stage){clear();location.assign(url.href);event.preventDefault();return}
 event.preventDefault();
 const name=title(url.pathname,link);
 const color=colors[url.pathname.split("/")[1]]||"#ffd500";
 if(home){overlay(name,color)}else{device(link.querySelector(".instrument,.hero-machine")||document.querySelector(".studio-visual-shell"),overlay(name,color));}
 timer=setTimeout(()=>{
  try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,name,color,at:Date.now()}))}catch{}
  location.assign(url.href);
 },home?120:230);
});
if(reduced.matches||!matchMedia("(pointer:fine)").matches)return;
for(const el of document.querySelectorAll(".studio-visual-shell")){
 el.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty("--view-y",(x*15-3)+"deg");el.style.setProperty("--view-x",(-y*13+2)+"deg");el.style.setProperty("--view-z",(x*4)+"deg")},{passive:true});
 el.addEventListener("pointerleave",()=>["--view-x","--view-y","--view-z"].forEach(k=>el.style.removeProperty(k)));
}
})();
