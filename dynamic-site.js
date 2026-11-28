(() => {
"use strict";

const API="https://bkfiiiqqpvjxfwenuvvb.supabase.co/rest/v1/nevoria_content?id=eq.1&select=content";
const KEY="sb_publishable_uzoqwxSKfyyFP0wjbEt9Jg_kqM_AsKW";

fetch(API,{
 headers:{apikey:KEY,Authorization:"Bearer "+KEY},
 cache:"no-store"
})
.then(r=>{
 if(!r.ok)throw Error("Supabase "+r.status);
 return r.json();
})
.then(rows=>{
 const content=rows?.[0]?.content||{};
 const html=content.pageHtml;
  if(!html) throw Error("Supabase لم يرجع أحدث محتوى الصفحة");

 if(html){
  const d=new DOMParser().parseFromString(
   "<!doctype html><body>"+html+"</body>",
   "text/html"
  );

  const oldMusic=document.querySelector("#music");
  const musicScriptNodes=[...document.body.querySelectorAll("script")];
  const newNodes=[...d.body.childNodes];
  const importedMusic=d.querySelector("#music");

  if(importedMusic&&oldMusic)importedMusic.replaceWith(oldMusic);
  else if(oldMusic)newNodes.push(oldMusic);

  document.body.replaceChildren(...newNodes,...musicScriptNodes);
 }

 // تحديث نصوص الموسيقى دون استبدال عنصر الصوت أو تغيير ملفه
 const musicTexts=content.musicTexts||{};
 const music=document.querySelector("#music");

 if(music){
  const title=music.querySelector("h2");
  const track=music.querySelector(".sub");
  const description=music.querySelector(".music-box > p");

  if(title && typeof musicTexts.title==="string")title.textContent=musicTexts.title;
  if(track && typeof musicTexts.track==="string")track.textContent=musicTexts.track;
  if(description && typeof musicTexts.description==="string")description.textContent=musicTexts.description;

  if(typeof content.musicAudioDataUrl==="string" && content.musicAudioDataUrl.startsWith("data:audio/")){
   const audio=music.querySelector("audio");
   if(audio){
    audio.src=content.musicAudioDataUrl;
    audio.load();
   }
  }

 }
 document.getElementById("nv-loader")?.remove();
})
.catch(e=>console.warn("NEVORIA page builder fallback:",e));

})();
