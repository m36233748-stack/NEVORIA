(() => {
"use strict";
const API="https://bkfiiiqqpvjxfwenuvvb.supabase.co/rest/v1/nevoria_content?id=eq.1&select=content";
const KEY="sb_publishable_uzoqwxSKfyyFP0wjbEt9Jg_kqM_AsKW";
fetch(API,{headers:{apikey:KEY,Authorization:"Bearer "+KEY},cache:"no-store"})
.then(r=>{if(!r.ok)throw Error("Supabase "+r.status);return r.json();})
.then(rows=>{
 const html=rows?.[0]?.content?.pageHtml;
 if(!html)return;
 const d=new DOMParser().parseFromString("<!doctype html><body>"+html+"</body>","text/html");
 const oldMusic=document.querySelector("#music");
 const musicScriptNodes=[...document.body.querySelectorAll("script")];
 const newNodes=[...d.body.childNodes];
 const importedMusic=d.querySelector("#music");
 if(importedMusic&&oldMusic)importedMusic.replaceWith(oldMusic);
 else if(oldMusic)newNodes.push(oldMusic);
 document.body.replaceChildren(...newNodes,...musicScriptNodes);
})
.catch(e=>console.warn("NEVORIA page builder fallback:",e));
})();
