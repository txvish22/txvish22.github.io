(()=>{
"use strict";
const EDITION="liquid-20261207";
async function restore(e){
 if(location.pathname!=="/")return;
 const nav=performance.getEntriesByType("navigation")[0];
 if(!e.persisted&&nav?.type!=="back_forward")return;
 document.body.removeAttribute("aria-busy");
 const curtain=document.getElementById("curtain");if(curtain){curtain.hidden=true;curtain.replaceChildren()}
 try{
  const response=await fetch("/portfolio-edition.json",{cache:"no-store"});
  if(!response.ok)return;
  const {edition}=await response.json();
  if(typeof edition!=="string"||edition===EDITION)return;
  const target=new URL(location.href);
  if(target.searchParams.get("edition")===edition)return;
  target.searchParams.set("edition",edition);
  // Refresh the existing history entry and preserve its section anchor.
  location.replace(target);
 }catch{}
}
addEventListener("pageshow",restore);
})();
