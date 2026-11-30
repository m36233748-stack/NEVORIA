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


 // صفحات تفاصيل الرتب والتأثيرات البصرية القابلة للتخصيص
 const rankDetails=content.rankDetails||{};
 const effectNames=["snow","rain","sakura","stars","none"];
 const validEffect=v=>effectNames.includes(v)?v:"snow";
 const effectLayer=document.createElement("div");
 effectLayer.id="nv-particles";
 effectLayer.setAttribute("aria-hidden","true");
 document.body.appendChild(effectLayer);
 const effectStyle=document.createElement("style");
 effectStyle.textContent=`
 #nv-particles{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9998}
 .nv-particle{position:absolute;top:-12vh;left:var(--x);font-size:var(--s);opacity:var(--o);animation:nv-fall var(--d) linear var(--delay) infinite}
 @keyframes nv-fall{to{transform:translate3d(var(--drift),115vh,0) rotate(720deg)}}
 #nv-rank-page{position:fixed;inset:0;z-index:10000;background:radial-gradient(ellipse at top,#17334b 0%,#07111e 70%);color:#e8f7ff;overflow:auto;padding:24px;display:none;font-family:inherit}
 #nv-rank-page.open{display:block}
 #nv-rank-page .nv-back{background:#17334b;color:#fff;border:1px solid #8ac9e8;border-radius:9px;padding:10px 16px;font-size:16px}
 #nv-rank-page .nv-rank-wrap{max-width:900px;margin:35px auto;text-align:center}
 #nv-rank-page h1{font-size:clamp(28px,5vw,48px);color:#c6edff}
 #nv-rank-page .nv-detail-section{margin:20px 0;padding:20px;border:1px solid #42627a;border-radius:14px;background:#0d2030cc;text-align:right}
 #nv-rank-page h2{color:#a9e5ff;margin-top:0}
 #nv-rank-page ul{line-height:2}
 #nv-rank-page .nv-custom-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
 #nv-rank-page .nv-custom-card{padding:15px;border:1px solid #42627a;border-radius:13px;background:#102a40;text-align:center;overflow:hidden}
 #nv-rank-page .nv-custom-card img{width:100%;max-height:220px;object-fit:cover;border-radius:9px}
 #nv-rank-page .nv-custom-card h3{color:#c6edff}
 #nv-rank-page .nv-custom-card p{line-height:1.8}
 #nv-rank-page .nv-custom-card a{display:inline-block;margin:8px;padding:10px 16px;background:#17618a;color:white;border-radius:8px;text-decoration:none}

 body.nv-rank-open{overflow:hidden}
 `;
 document.head.appendChild(effectStyle);
 const particleSets={snow:["❄","❅","❆"],rain:["💧","·","│"],sakura:["🌸","✿","❀"],stars:["✦","✧","⋆"]};
 function setEffect(name){
  const type=validEffect(name);effectLayer.replaceChildren();
  if(type==="none")return;
  const symbols=particleSets[type]||particleSets.snow;
  for(let i=0;i<34;i++){
   const el=document.createElement("span");el.className="nv-particle";
   el.textContent=symbols[i%symbols.length];
   el.style.setProperty("--x",Math.random()*100+"%");
   el.style.setProperty("--s",(9+Math.random()*13)+"px");
   el.style.setProperty("--o",(0.25+Math.random()*0.65).toFixed(2));
   el.style.setProperty("--d",(7+Math.random()*13)+"s");
   el.style.setProperty("--delay",(-Math.random()*18)+"s");
   el.style.setProperty("--drift",(Math.random()*100-50)+"px");
   effectLayer.appendChild(el);
  }
 }
 setEffect(content.siteEffect||"snow");
 const rankPage=document.createElement("div");
 rankPage.id="nv-rank-page";
 rankPage.innerHTML='<button class="nv-back" type="button">← العودة إلى الرتب</button><div class="nv-rank-wrap"></div>';
 document.body.appendChild(rankPage);
 let rankAudio=null;
 function addDetailSection(wrap,title,values,type){
  const items=Array.isArray(values)?values.filter(Boolean):[];
  if(!items.length)return;
  const section=document.createElement("section");section.className="nv-detail-section";section.dataset.nvDetailType=type||"";
  const h=document.createElement("h2");h.textContent=title;section.appendChild(h);
  const ul=document.createElement("ul");
  items.forEach(value=>{const li=document.createElement("li");li.textContent=value;ul.appendChild(li);});
  section.appendChild(ul);wrap.appendChild(section);
 }

 function addCustomRankItems(wrap,items){
  if(!Array.isArray(items)||!items.length)return;
  const grid=document.createElement("div");
  grid.className="nv-custom-items";

  items.forEach(item=>{
   if(!item||typeof item!=="object")return;
   const card=document.createElement("article");
   card.className="nv-custom-card";
   card.dataset.nvCustomIndex=String(items.indexOf(item));

   if(typeof item.image==="string"&&
      (/^https?:\/\//i.test(item.image)||item.image.startsWith("data:image/"))){
    const img=document.createElement("img");
    img.src=item.image;img.alt=item.title||"";
    card.appendChild(img);
   }

   if(item.title){
    const title=document.createElement("h3");
    title.textContent=item.title;
    card.appendChild(title);
   }

   if(item.description){
    const desc=document.createElement("p");
    desc.textContent=item.description;
    card.appendChild(desc);
   }

   const url=String(item.buttonUrl||"").trim();
   if(item.buttonText&&
      (/^https?:\/\//i.test(url)||url.startsWith("/")||url.startsWith("#"))){
    const link=document.createElement("a");
    link.href=url;
    link.textContent=item.buttonText;
    card.appendChild(link);
   }

   grid.appendChild(card);
  });

  if(grid.children.length)wrap.appendChild(grid);
 }

 function closeRank(){
  rankPage.classList.remove("open");document.body.classList.remove("nv-rank-open");
  if(rankAudio){rankAudio.pause();rankAudio=null;}
  setEffect(content.siteEffect||"snow");
 }
 rankPage.querySelector(".nv-back").addEventListener("click",closeRank);
 function openRank(card,index,forceEditor=false){
  const id=card.dataset.nvRankId||("rank-existing-"+index);
  const desc=card.querySelector(".card-content p")?.textContent||"";
  const defaultEnabled=!/ملك|نائب الملك|وزير الملك/.test(desc);
  const detail=rankDetails[id]||{enabled:defaultEnabled,effect:"snow"};
  if(!detail.enabled&&!forceEditor)return;
  const wrap=rankPage.querySelector(".nv-rank-wrap");wrap.replaceChildren();
  const name=card.querySelector("h3")?.textContent||"رتبة نيفوريا";
  const role=desc;
  const h=document.createElement("h1");h.textContent=name;wrap.appendChild(h);
  const sub=document.createElement("p");sub.textContent=role;wrap.appendChild(sub);
  addDetailSection(wrap,"نواب الرتبة",detail.deputies,"deputies");
  addDetailSection(wrap,"إنجازات الرتبة",detail.achievements,"achievements");
  addDetailSection(wrap,"أدميرالات الرتبة",detail.admirals,"admirals");
  if(detail.guild){const sec=document.createElement("section");sec.className="nv-detail-section";sec.dataset.nvDetailType="guild";const sh=document.createElement("h2");sh.textContent="نقابة الرتبة";const para=document.createElement("p");para.textContent=detail.guild;sec.append(sh,para);wrap.appendChild(sec);}
  addCustomRankItems(wrap,detail.customItems);
  if(!wrap.children.length){const empty=document.createElement("p");empty.textContent="لا توجد تفاصيل مضافة لهذه الرتبة بعد.";wrap.appendChild(empty);}
  rankPage.classList.add("open");document.body.classList.add("nv-rank-open");
  setEffect(detail.effect||"snow");
  if(typeof detail.audio==="string"&&(detail.audio.startsWith("data:audio/")||/^https?:\/\//i.test(detail.audio))){
   rankAudio=new Audio(detail.audio);rankAudio.loop=true;rankAudio.play().catch(()=>{});
  }
 }
 document.querySelectorAll("#ranks .card").forEach((card,index)=>{
  card.style.cursor="pointer";
  card.addEventListener("click",e=>{
   if(e.target.closest("a,button"))return;
   openRank(card,index);
  });
  if(!card.dataset.nvRankId)card.dataset.nvRankId="rank-existing-"+index;
 });

 // جسر لوحة الإدارة لفتح صفحة الرتبة داخل المعاينة
 window.NVRankEditor={
  activeCard:null,
  open(card){
   if(!card)return;
   this.activeCard=card;
   const cards=[...document.querySelectorAll("#ranks .card")];
   const index=cards.indexOf(card);
   openRank(card,index<0?0:index,true);
  },
  refresh(){
   const card=this.activeCard;
   if(!card)return;
   const cards=[...document.querySelectorAll("#ranks .card")];
   const index=cards.indexOf(card);
   openRank(card,index<0?0:index,true);
  }
 };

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

  if(typeof content.musicAudioDataUrl==="string" && (content.musicAudioDataUrl.startsWith("data:audio/")||/^https?:\/\//i.test(content.musicAudioDataUrl))){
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
