(()=>{
"use strict";
const EDITION="glass-20261205";
async function restore(e){
 if(location.pathname!=="/")return;
 const nav=performance.getEntriesByType("navigation")[0];
 if(!e.persisted&&nav?.type!=="back_forward")return;
 // Check the deployed edition without using a potentially stale HTTP cache.
 try{const response=await fetch("/portfolio-edition.json",{cache:"no-store"});if(!response.ok)return;const current=await response.json();if(current.edition!==EDITION){location.reload();return}}catch{}
 document.body.removeAttribute("aria-busy");
 const curtain=document.getElementById("curtain");if(curtain){curtain.hidden=true;curtain.replaceChildren()}
}
addEventListener("pageshow",restore);
})();