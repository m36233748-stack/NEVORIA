(() => {
"use strict";
const API="https://bkfiiiqqpvjxfwenuvvb.supabase.co/rest/v1/nevoria_content?id=eq.1";
const KEY="sb_publishable_uzoqwxSKfyyFP0wjbEt9Jg_kqM_AsKW";
const headers={apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"};
const $=id=>document.getElementById(id);
let data={},selected=null,frameDoc=null,musicAudioDataUrl=null,activeRankGroup=null;
let dragEnabled=false,rankAudioDataUrl=null,rankAudioTargetId=null,rankDetails={},isSaving=false,activeRankCard=null;

document.body.innerHTML=`
<style>
*{box-sizing:border-box}body{margin:0;background:#07111e;color:#d9efff;font-family:Arial}
.top{padding:15px;background:#0c1b2b;border-bottom:1px solid #25445d;position:sticky;top:0;z-index:5}
h2{margin:0 0 10px;color:#a9e5ff}.tools{display:flex;gap:7px;flex-wrap:wrap}
button{background:#17334b;color:#dff5ff;border:1px solid #41627c;border-radius:7px;padding:10px;cursor:pointer}
button.primary{background:#17618a}.layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px;padding:12px}
.preview{height:78vh;background:white;border:2px solid #25445d;border-radius:9px;overflow:hidden}
iframe{width:100%;height:100%;border:0;background:white}
.panel{background:#0c1b2b;border:1px solid #25445d;border-radius:9px;padding:13px;height:78vh;overflow:auto}
label{display:block;margin:12px 0 5px;color:#a9e5ff}
input,textarea,select{width:100%;padding:10px;background:#07111e;color:white;border:1px solid #365873;border-radius:6px}
textarea{min-height:75px;resize:vertical}.status{margin-top:9px;color:#a9e5ff;font-size:13px}
.hint{font-size:12px;color:#9bb3c5;line-height:1.6}.field-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.section-title{color:#b9eaff;margin:18px 0 8px}.drag-on{background:#8a5a13!important;border-color:#ffd27a!important}.nv-drag-active,.nv-drag-active *{touch-action:none!important;user-select:none!important;-webkit-user-select:none!important;cursor:grabbing!important}.preview.drag-mode{border-color:#ffd27a}
@media(max-width:750px){.layout{grid-template-columns:1fr}.preview{height:58vh}.panel{height:auto;min-height:360px}}
</style>
<div class="top">
<h2>❄ NEVORIA — محرر الموقع الكامل</h2>
<div class="tools">
<button class="primary" id="save">حفظ الموقع</button>
<button id="reload">إعادة تحميل المعاينة</button>
<button id="addText">＋ نص</button>
<button id="addTitle">＋ عنوان</button>
<button id="addImage">＋ صورة</button>
<button id="addButton">＋ زر</button>
<button id="addBox">＋ حاوية</button>
<button id="addRankGroup">＋ قسم رتب جديد</button>
<button id="addRank">＋ رتبة جديدة</button>
</div>
<div class="status" id="status">جاري تجهيز المحرر...</div>
</div>
<div class="layout">
<div class="preview"><iframe id="preview" src="index.html?editorPreview=1"></iframe></div>
<div class="panel">
<h3>العنصر المحدد</h3>
<div class="hint" id="chosen">اضغط على أي عنصر داخل معاينة الموقع لتحديده وتعديله. قسم الموسيقى مستثنى للحفاظ عليه.</div>
<label>النص / المحتوى</label>
<textarea id="txt" placeholder="محتوى العنصر"></textarea>
<label>لون النص</label><input id="color" type="color" value="#ffffff">
<label>لون الخلفية</label><input id="bg" type="color" value="#07111e">
<label>حجم الخط</label><input id="size" type="number" min="8" max="120" placeholder="مثلاً 24">
<label>المحاذاة</label>
<select id="align"><option value="">افتراضي</option><option>right</option><option>center</option><option>left</option></select>
<label>الهامش الداخلي</label><input id="padding" placeholder="مثلاً 15px">
<label>المسافة الخارجية</label><input id="margin" placeholder="مثلاً 12px">
<label>رابط العنصر</label><input id="href" placeholder="https://...">
<label>رابط الصورة</label><input id="src" placeholder="رابط الصورة"><label>أو اختر صورة من ملفات جهازك</label><input id="imageFile" type="file" accept="image/*">
<img id="imagePreview" alt="معاينة الصورة" style="display:none;width:100%;max-height:180px;object-fit:contain;margin-top:10px;border:1px solid #365873;border-radius:7px">
<hr style="border-color:#25445d;margin:20px 0">
<h3>❄ تعديل نصوص الموسيقى</h3>
<label>عنوان قسم الموسيقى</label><input id="musicTitle" placeholder="موسيقى نيفوريا">
<label>اسم المقطع الموسيقي</label><input id="musicTrack" placeholder="اسم المقطع">
<label>وصف الموسيقى</label><input id="musicDescription" placeholder="وصف المقطع"><label>اختيار ملف الصوت من جهازك</label><input id="audioFile" type="file" accept="audio/*"><p class="hint">يفضل ألا يتجاوز حجم الصوت 4MB.</p>
<hr style="border-color:#25445d;margin:20px 0">
<h3 class="section-title">⚜ إعدادات صفحة الرتبة</h3>
<p class="hint">حدد بطاقة رتبة من المعاينة لتعديل صفحتها الخاصة. الرتب الجديدة تحصل على صفحة تلقائيًا.</p>
<button id="openRankPreview" type="button" class="primary" style="width:100%;margin:8px 0">فتح صفحة الرتبة في المعاينة للتحرير</button>
<label style="display:flex;align-items:center;gap:8px"><input id="rankDetailEnabled" type="checkbox" style="width:auto"> تفعيل صفحة التفاصيل لهذه الرتبة</label>
<label>نواب الرتبة</label><textarea id="rankDeputies" placeholder="اسم كل نائب في سطر"></textarea>
<label>إنجازات الرتبة</label><textarea id="rankAchievements" placeholder="إنجازات الرتبة، كل إنجاز في سطر"></textarea>
<label>أدميرالات الرتبة</label><textarea id="rankAdmirals" placeholder="اسم كل أدميرال في سطر"></textarea>
<label>نقابة الرتبة</label><textarea id="rankGuild" placeholder="اسم النقابة أو تفاصيلها"></textarea>
<div class="section-title">✦ محتوى الرتبة المخصص</div>
<p class="hint">أضف بطاقات وصور وأزرار تظهر داخل صفحة الرتبة.</p>
<label>نوع العنصر</label>
<select id="customRankType">
<option value="card">بطاقة شخصية</option>
<option value="image">صورة</option>
<option value="button">زر</option>
</select>
<label>اسم العنصر</label><input id="customRankTitle" placeholder="اسم الشخصية أو العنوان">
<label>الوصف</label><textarea id="customRankDescription" placeholder="وصف مختصر"></textarea>
<label>رابط الصورة</label><input id="customRankImage" placeholder="https://...">
<label>أو ارفع صورة من جهازك</label><input id="customRankImageFile" type="file" accept="image/*">
<label>نص الزر</label><input id="customRankButtonText" placeholder="عرض التفاصيل">
<label>رابط الزر</label><input id="customRankButtonUrl" placeholder="https://... أو /page.html">
<button id="addCustomRankItem" type="button" class="primary" style="width:100%;margin-top:12px">＋ إضافة العنصر للرتبة</button>
<div id="customRankItems" style="margin-top:12px"></div>

<label>صوت صفحة الرتبة</label><input id="rankAudioFile" type="file" accept="audio/*">
<p class="hint">اختر ملفًا صوتيًا من جهازك (حتى 4MB). سيعمل عند فتح صفحة الرتبة، وقد يتطلب المتصفح تفاعلًا للسماح بالصوت.</p>
<label>تأثير الخلفية داخل صفحة الرتبة</label>
<select id="rankEffect"><option value="snow">ثلج ❄</option><option value="rain">مطر 💧</option><option value="sakura">بتلات 🌸</option><option value="stars">نجوم ✨</option><option value="none">بدون تأثير</option></select>
<label>خلفية الموقع العامة</label>
<select id="siteEffect"><option value="snow">ثلج ❄</option><option value="rain">مطر 💧</option><option value="sakura">بتلات 🌸</option><option value="stars">نجوم ✨</option><option value="none">بدون تأثير</option></select>
<div class="tools"><button id="dragToggle" type="button">✋ تحريك العنصر باللمس: متوقف</button></div>
<p class="hint">فعّل التحريك ثم اسحب العنصر مباشرة داخل المعاينة لتحريكه بمسافات صغيرة. أزرار ↑ و↓ القديمة ما زالت تعمل.</p>
<div class="tools" style="margin-top:15px">
<button id="duplicate">تكرار</button><button id="up">↑ للأعلى</button><button id="down">↓ للأسفل</button><button id="delete">حذف العنصر</button>
</div>
<p class="hint">التغييرات تظهر مباشرة في المعاينة. الحفظ يرسل تصميم الصفحة إلى قاعدة البيانات. الموسيقى لا تدخل ضمن التعديلات.</p>
</div>
</div>`;

const status=$("status"),frame=$("preview");
function say(s){status.textContent=s}
function getDoc(){return frame.contentDocument}
function editable(el){
 return el && el.nodeType===1 && !el.closest("#music,#nv-particles") &&
 !["SCRIPT","STYLE","LINK","META"].includes(el.tagName);
}
function select(el){
 if(!editable(el))return;
 if(selected)selected.style.outline="";
 selected=el;activeRankGroup=el.closest(".nv-rank-group");if(el.closest?.(".card"))activeRankCard=el.closest(".card");selected.style.outline="2px dashed #16a8e8";
 $("chosen").textContent="<"+el.tagName.toLowerCase()+">"+(el.id?" #"+el.id:"")+(el.className&&typeof el.className==="string"?" ."+el.className.split(" ")[0]:"");
 $("txt").value=el.innerText||"";
 $("color").value=toHex(getComputedStyle(el).color);
 $("bg").value=toHex(getComputedStyle(el).backgroundColor);
 $("size").value=parseInt(getComputedStyle(el).fontSize)||"";
 $("align").value=el.style.textAlign||"";
 $("padding").value=el.style.padding||"";
 $("margin").value=el.style.margin||"";
 $("href").value=el.tagName==="A"?el.getAttribute("href")||"":"";
 $("src").value=el.tagName==="IMG"?el.getAttribute("src")||"":"";
 const card=el.closest?.(".card");
 if(card)activeRankCard=card;
 const rankCard=el.closest?.("#nv-rank-page")?activeRankCard:card;
 const rankId=rankCard?.dataset.nvRankId;
 const details=(rankId&&rankDetails[rankId])||{};
 const defaultEnabled=!!rankCard && !/ملك|نائب الملك|وزير الملك/.test(rankCard.querySelector(".card-content p")?.textContent||"");
 $("rankDetailEnabled").checked=!!rankCard && (details.enabled===undefined?defaultEnabled:!!details.enabled);
 $("rankDeputies").value=(details.deputies||[]).join("\\n");
 $("rankAchievements").value=(details.achievements||[]).join("\\n");
 $("rankAdmirals").value=(details.admirals||[]).join("\\n");
 $("rankGuild").value=details.guild||"";
 $("rankEffect").value=details.effect||"snow";
 $("rankAudioFile").value="";
 renderRankItems();
 $("siteEffect").value=data.siteEffect||"snow";
}
function toHex(c){
 if(!c||c==="transparent")return "#000000";
 let m=c.match(/\d+/g);if(!m||m.length<3)return "#000000";
 return "#"+m.slice(0,3).map(x=>Number(x).toString(16).padStart(2,"0")).join("");
}
function loadMusicFields(){
 const d=getDoc();if(!d)return;
 $("musicTitle").value=d.querySelector("#music h2")?.textContent||"";
 $("musicTrack").value=d.querySelector("#music .sub")?.textContent||"";
 $("musicDescription").value=d.querySelector("#music .music-box > p")?.textContent||"";
}
function setMusicText(selector,value){
 const d=getDoc();const el=d?.querySelector(selector);
 if(el)el.textContent=value;
}
async function bind(){
 frameDoc=getDoc();if(!frameDoc)return;
 if(!frameDoc.getElementById("nv-editor-drag-style")){
  const dragStyle=frameDoc.createElement("style");
  dragStyle.id="nv-editor-drag-style";
  dragStyle.textContent="html.nv-drag-mode,html.nv-drag-mode *{touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}";
  frameDoc.head.appendChild(dragStyle);
 }
 try{
  const rr=await fetch(API,{headers,cache:"no-store"});
  if(rr.ok){const rows=await rr.json();data=rows?.[0]?.content||{};rankDetails=data.rankDetails||{};$("siteEffect").value=data.siteEffect||"snow";}
 }catch{}
 loadMusicFields();
 frameDoc.addEventListener("click",e=>{
  if(e.target.closest("#music"))return;
  if(e.target.closest("#nv-rank-page .nv-back"))return;

  const rankCard=e.target.closest("#ranks .card");
  if(rankCard){
   e.preventDefault();
   e.stopPropagation();
   select(rankCard);
   const bridge=frameDoc.defaultView?.NVRankEditor;
   if(typeof bridge?.open==="function"){
    bridge.open(rankCard);
    say("تم فتح صفحة الرتبة. اضغط على عناصرها لتعديلها.");
   }else{
    say("تعذر الاتصال بمحرر صفحة الرتبة.");
   }
   return;
  }

  e.preventDefault();e.stopPropagation();
  select(e.target.closest("a,button,img,h1,h2,h3,h4,p,div,section,article,footer,header")||e.target);
 },true);
 say("المعاينة جاهزة. اضغط على أي عنصر لتعديله.");
 frameDoc.addEventListener("pointerdown",e=>{
  if(!dragEnabled||e.button!==0||!e.isPrimary)return;
  const hit=e.target.closest("a,button,img,h1,h2,h3,h4,p,span,div,section,article,footer,header")||e.target;
  if(!editable(hit)||hit.closest("#music"))return;
  if(selected)selected.style.outline="";
  select(hit);
  const el=hit,startX=e.clientX,startY=e.clientY;
  const oldX=Number(el.dataset.nvX||0),oldY=Number(el.dataset.nvY||0);
  let moved=false,finished=false;
  const root=frameDoc.documentElement;
  try{e.target.setPointerCapture(e.pointerId);}catch{}
  const cleanup=()=>{
   if(finished)return;finished=true;
   frameDoc.removeEventListener("pointermove",move,true);
   frameDoc.removeEventListener("pointerup",up,true);
   frameDoc.removeEventListener("pointercancel",up,true);
   if(moved)say("تم تحريك العنصر. اضغط «حفظ الموقع» لتثبيت الموضع.");
  };
  const move=ev=>{
   if(ev.pointerId!==e.pointerId)return;
   const dx=ev.clientX-startX,dy=ev.clientY-startY;
   if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
   if(!moved)return;
   const x=oldX+dx,y=oldY+dy;
   el.dataset.nvX=String(Math.round(x*10)/10);
   el.dataset.nvY=String(Math.round(y*10)/10);
   el.style.translate=`${x}px ${y}px`;
   ev.preventDefault();
  };
  const up=ev=>{if(ev.pointerId===e.pointerId)cleanup();};
  frameDoc.addEventListener("pointermove",move,true);
  frameDoc.addEventListener("pointerup",up,true);
  frameDoc.addEventListener("pointercancel",up,true);
  e.preventDefault();
 },true);
}
frame.addEventListener("load",bind);
function change(fn){if(!selected)return;fn(selected);}
$("txt").oninput=e=>change(el=>el.innerText=e.target.value);
$("color").oninput=e=>change(el=>el.style.color=e.target.value);
$("bg").oninput=e=>change(el=>el.style.backgroundColor=e.target.value);
$("size").oninput=e=>change(el=>el.style.fontSize=e.target.value?e.target.value+"px":"");
$("align").onchange=e=>change(el=>el.style.textAlign=e.target.value);
$("padding").oninput=e=>change(el=>el.style.padding=e.target.value);
$("margin").oninput=e=>change(el=>el.style.margin=e.target.value);
$("href").onchange=e=>change(el=>{if(el.tagName==="A")el.href=e.target.value;else if(e.target.value){el.style.cursor="pointer";el.dataset.nvHref=e.target.value;}});
function findPortrait(el){
 if(!el)return null;
 if(el.classList?.contains("portrait"))return el;
 return el.closest?.(".portrait") || el.querySelector?.(".portrait") || null;
}

function setPortraitImage(el, value){
 const portrait=findPortrait(el);
 if(portrait){
  let img=portrait.querySelector("img");
  if(!img){
   img=portrait.ownerDocument.createElement("img");
   portrait.textContent="";
   portrait.appendChild(img);
  }
  img.style.cssText="width:100%;height:100%;object-fit:cover;display:block;";
  img.src=value;
  return true;
 }
 if(el?.tagName==="IMG"){
  el.src=value;
  return true;
 }
 return false;
}

$("src").oninput=e=>{
 const value=e.target.value.trim();
 const preview=$("imagePreview");
 if(value){
  preview.src=value;
  preview.style.display="block";
  setPortraitImage(selected,value);
 }else{
  preview.removeAttribute("src");
  preview.style.display="none";
 }
};
$("src").onchange=e=>{
 const value=e.target.value.trim();
 if(value)setPortraitImage(selected,value);
};

function readAsDataURL(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(new Error("تعذرت قراءة الملف"));
  reader.readAsDataURL(file);
 });
}

async function uploadToStorage(file,folder){
 const ext=(file.name.split(".").pop()||"bin")
  .toLowerCase().replace(/[^a-z0-9]/g,"")||"bin";
 const token=globalThis.crypto?.randomUUID?.()||
  (Date.now()+"-"+Math.random().toString(36).slice(2));
 const path=folder+"/"+token+"."+ext;
 const encodedPath=path.split("/").map(encodeURIComponent).join("/");
 const endpoint="https://bkfiiiqqpvjxfwenuvvb.supabase.co/storage/v1/object/nevoria-media/"+encodedPath;

 const response=await fetch(endpoint,{
  method:"POST",
  headers:{
   apikey:KEY,
   Authorization:"Bearer "+KEY,
   "Content-Type":file.type||"application/octet-stream",
   "x-upsert":"false"
  },
  body:file
 });

 if(!response.ok){
  const error=await response.text();
  throw new Error("فشل رفع الملف إلى Storage: "+error);
 }

 return "https://bkfiiiqqpvjxfwenuvvb.supabase.co/storage/v1/object/public/nevoria-media/"+encodedPath;
}

$("imageFile").onchange=async e=>{
 const file=e.target.files?.[0];
 if(!file)return;
 if(!file.type.startsWith("image/"))return say("اختر صورة صالحة");
 if(file.size>5*1024*1024)return say("حجم الصورة يجب ألا يتجاوز 5MB");
 try{
  say("جاري تجهيز الصورة...");
  const url=await uploadToStorage(file,"images");
  const d=getDoc();
  const portrait=findPortrait(selected);
  let img=selected?.tagName==="IMG" ? selected : null;

  if(portrait){
   img=portrait.querySelector("img")||d.createElement("img");
   img.alt=file.name;
   img.style.cssText="width:100%;height:100%;object-fit:cover;display:block;";
   portrait.textContent="";
   if(!img.parentElement)portrait.appendChild(img);
  }else if(!img){
   img=d.createElement("img");
   img.alt=file.name;
   img.style.cssText="display:block;max-width:100%;height:auto;margin:12px;";
   if(selected?.parentElement)selected.after(img);
   else (d.querySelector("main")||d.body).appendChild(img);
  }
  img.src=url;
  select(portrait||img);
  $("src").value="";
  $("imagePreview").src=url;
  $("imagePreview").style.display="block";
  say("تم وضع الصورة. اضغط حفظ الموقع.");
 }catch(err){
  say("فشل اختيار الصورة: "+err.message);
 }
};

$("audioFile").onchange=async e=>{
 const file=e.target.files?.[0];
 if(!file)return;
 if(!file.type.startsWith("audio/"))return say("اختر ملف صوت صالح");
 if(file.size>4*1024*1024)return say("حجم الصوت يجب ألا يتجاوز 4MB");

 try{
  say("جاري تجهيز الصوت...");
  musicAudioDataUrl=await uploadToStorage(file,"audio/music");

  const audio=getDoc()?.querySelector("#music audio");
  if(audio){
   audio.src=musicAudioDataUrl;
   audio.load();
  }
  say("تم اختيار الصوت. اضغط حفظ الموقع لحفظه.");
 }catch(err){
  say("فشل اختيار الصوت: "+err.message);
 }
};

$("rankAudioFile").onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(!file.type.startsWith("audio/"))return say("اختر ملف صوت صالح");
 if(file.size>4*1024*1024)return say("حجم صوت الرتبة يجب ألا يتجاوز 4MB");
 try{
  const card=selected?.closest?.(".card");
  if(!card)return say("حدد بطاقة رتبة أولاً.");
  if(!card.dataset.nvRankId)card.dataset.nvRankId="rank-"+Math.random().toString(36).slice(2,11);
  rankAudioTargetId=card.dataset.nvRankId;
  rankAudioDataUrl=await uploadToStorage(file,"audio/ranks");
  say("تم اختيار صوت الرتبة. احفظ الموقع بعد الانتهاء.");
 }
 catch(err){say("تعذر قراءة الصوت: "+err.message);}
};
$("dragToggle").onclick=()=>{
 dragEnabled=!dragEnabled;
 $("dragToggle").textContent=dragEnabled?"✋ وضع السحب: يعمل — المس واسحب أي عنصر":"✋ تحريك العنصر باللمس: متوقف";
 $("dragToggle").classList.toggle("drag-on",dragEnabled);
 $("preview").parentElement.classList.toggle("drag-mode",dragEnabled);
 frameDoc?.documentElement.classList.toggle("nv-drag-mode",dragEnabled);
 say(dragEnabled?"المس العنصر واسحبه مباشرة؛ لا تحتاج لتحديده أولاً.":"تم إيقاف التحريك.");
};
function lines(id){return $(id).value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}

$("openRankPreview").onclick=()=>{
 const card=getSelectedRankCard();
 if(!card)return say("حدد بطاقة رتبة من المعاينة الرئيسية أولاً.");
 if(!card.dataset.nvRankId)card.dataset.nvRankId="rank-"+Math.random().toString(36).slice(2,11);
 activeRankCard=card;
 const editor=frame.contentWindow?.NVRankEditor;
 if(!editor?.open)return say("صفحة الرتبة لم تجهز بعد. حدّث المعاينة وحاول مجددًا.");
 editor.open(card);
 say("صفحة الرتبة مفتوحة. اضغط على أي عنصر داخلها لتحديده وتعديله.");
};


function getSelectedRankCard(){
 return selected?.closest?.("#nv-rank-page")?activeRankCard:selected?.closest?.(".card");
}

function currentRankId(){
 const card=getSelectedRankCard();
 if(!card)return null;
 if(!card.dataset.nvRankId)card.dataset.nvRankId="rank-"+Math.random().toString(36).slice(2,11);
 return card.dataset.nvRankId;
}

function safeRankUrl(value){
 const v=String(value||"").trim();
 return /^https?:\/\//i.test(v)||v.startsWith("/")||v.startsWith("#") ? v : "";
}

function renderRankItems(){
 const box=$("customRankItems");
 if(!box)return;
 box.replaceChildren();
 const id=currentRankId();
 const items=id?(rankDetails[id]?.customItems||[]):[];
 if(!id){
  box.textContent="حدد بطاقة رتبة أولاً.";
  return;
 }
 if(!items.length){
  box.textContent="لا توجد عناصر مخصصة لهذه الرتبة بعد.";
  return;
 }
 items.forEach((item,index)=>{
  const row=document.createElement("div");
  row.style.cssText="padding:10px;margin:8px 0;background:#10263a;border:1px solid #365873;border-radius:8px";
  const title=document.createElement("strong");
  title.textContent=(index+1)+". "+(item.title||"عنصر بدون اسم");
  row.appendChild(title);
  if(item.image){
   const img=document.createElement("img");
   img.src=item.image;img.alt=item.title||"";
   img.style.cssText="display:block;width:100%;max-height:100px;object-fit:contain;margin:8px 0";
   row.appendChild(img);
  }
  const actions=document.createElement("div");
  actions.className="tools";
  [["↑",()=>move(-1)],["↓",()=>move(1)],["حذف",()=>remove()]].forEach(([label,fn])=>{
   const b=document.createElement("button");
   b.type="button";b.textContent=label;b.onclick=fn;actions.appendChild(b);
  });
  function move(delta){
   const list=rankDetails[id].customItems;
   const target=index+delta;
   if(target<0||target>=list.length)return;
   [list[index],list[target]]=[list[target],list[index]];
   renderRankItems();
  }
  function remove(){
   rankDetails[id].customItems.splice(index,1);
   renderRankItems();
  }
  row.appendChild(actions);
  box.appendChild(row);
 });
}

$("customRankImageFile").onchange=async()=>{
 const file=$("customRankImageFile").files?.[0];
 if(!file)return;
 if(!file.type.startsWith("image/"))return say("اختر ملف صورة صحيح.");
 if(file.size>5*1024*1024)return say("حجم الصورة يجب ألا يتجاوز 5MB.");
 try{
  say("جاري رفع صورة العنصر...");
  const url=await uploadToStorage(file,"images/rank-items");
  $("customRankImage").value=url;
  say("تم رفع الصورة. أضف العنصر أو احفظ الموقع.");
 }catch(e){say("فشل رفع الصورة: "+e.message);}
};

$("addCustomRankItem").onclick=()=>{
 const id=currentRankId();
 if(!id)return say("حدد بطاقة رتبة أولاً.");
 saveSelectedRank();

 const type=$("customRankType").value;
 const title=$("customRankTitle").value.trim();
 const description=$("customRankDescription").value.trim();
 const image=$("customRankImage").value.trim();
 const buttonText=$("customRankButtonText").value.trim();
 const buttonUrl=safeRankUrl($("customRankButtonUrl").value);

 if(!title&&!image&&!buttonText)return say("أضف اسمًا أو صورة أو نص زر.");
 if(image&&!(/^https?:\/\//i.test(image)||image.startsWith("data:image/")))
  return say("رابط الصورة غير صالح.");
 if(buttonText&&!buttonUrl)return say("أدخل رابط زر صحيحًا.");

 if(!Array.isArray(rankDetails[id].customItems))
  rankDetails[id].customItems=[];

 rankDetails[id].customItems.push({
  type,title,description,image,buttonText,buttonUrl
 });

 ["customRankTitle","customRankDescription","customRankImage",
  "customRankButtonText","customRankButtonUrl"].forEach(x=>$(x).value="");
 $("customRankImageFile").value="";
 renderRankItems();
 frame.contentWindow?.NVRankEditor?.refresh?.();
 say("تمت إضافة العنصر للمعاينة. اضغط حفظ الموقع لتثبيته.");
};

function saveSelectedRank(){
 const card=getSelectedRankCard();if(!card)return null;
 if(!card.dataset.nvRankId)card.dataset.nvRankId="rank-"+Math.random().toString(36).slice(2,11);
 const id=card.dataset.nvRankId;
 const old=rankDetails[id]||{};
 rankDetails[id]={
  ...old,
  enabled:$("rankDetailEnabled").checked,
  deputies:lines("rankDeputies"),
  achievements:lines("rankAchievements"),
  admirals:lines("rankAdmirals"),
  guild:$("rankGuild").value.trim(),
  effect:$("rankEffect").value
 };
 const rankOverlay=frameDoc?.querySelector("#nv-rank-page.open");
 if(rankOverlay&&activeRankCard===card){
  const readList=type=>[...rankOverlay.querySelectorAll('[data-nv-detail-type="'+type+'"] li')].map(li=>li.textContent.trim()).filter(Boolean);
  rankDetails[id].deputies=readList("deputies");
  rankDetails[id].achievements=readList("achievements");
  rankDetails[id].admirals=readList("admirals");
  const guild=rankOverlay.querySelector('[data-nv-detail-type="guild"] p');
  rankDetails[id].guild=guild?.textContent.trim()||"";
  const oldItems=Array.isArray(old.customItems)?old.customItems:[];
  rankDetails[id].customItems=[...rankOverlay.querySelectorAll(".nv-custom-card")].map(node=>{
   const index=Number(node.dataset.nvCustomIndex);
   const previous=oldItems[index]||{};
   const button=node.querySelector("a");
   return {
    ...previous,
    title:node.querySelector("h3")?.textContent||"",
    description:node.querySelector("p")?.textContent||"",
    image:node.querySelector("img")?.getAttribute("src")||"",
    buttonText:button?.textContent||"",
    buttonUrl:button?.getAttribute("href")||""
   };
  });
 }
 if(rankAudioDataUrl && rankAudioTargetId===id){
  rankDetails[id].audio=rankAudioDataUrl;rankAudioDataUrl=null;rankAudioTargetId=null;
 }
 return id;
}
["rankDetailEnabled","rankDeputies","rankAchievements","rankAdmirals","rankGuild","rankEffect"].forEach(id=>{
 $(id).addEventListener("change",()=>{if(selected?.closest?.(".card"))saveSelectedRank();});
});
$("siteEffect").onchange=()=>{data.siteEffect=$("siteEffect").value;};
$("musicTitle").oninput=e=>setMusicText("#music h2",e.target.value);
$("musicTrack").oninput=e=>setMusicText("#music .sub",e.target.value);
$("musicDescription").oninput=e=>setMusicText("#music .music-box > p",e.target.value);
function insertAtSelection(el){
 const d=getDoc();
 if(selected && selected.ownerDocument===d && selected.isConnected &&
    !selected.closest("#music")){
   selected.parentNode.insertBefore(el,selected.nextSibling);
 }else{
   (d.querySelector("main")||d.body).appendChild(el);
 }
 select(el);
}

function add(tag,text){
 const d=getDoc();
 const el=d.createElement(tag);
 el.textContent=text;
 el.style.cssText="margin:12px;padding:12px;";
 if(tag==="a"){el.href="#";el.className="button";}
 if(tag==="img"){
   el.alt="صورة جديدة";
   el.src="";
   el.style.maxWidth="100%";
 }
 insertAtSelection(el);
}
$("addText").onclick=()=>add("p","اكتب النص هنا");
$("addTitle").onclick=()=>add("h2","عنوان جديد");
$("addImage").onclick=()=>add("img","");
$("addButton").onclick=()=>{
 const url=prompt("اكتب عنوان الوجهة التي سيفتحها الزر:");
 if(url===null)return;
 const target=url.trim();
 if(!target)return alert("اكتب عنوان الوجهة أولاً.");
 const d=getDoc();
 const el=d.createElement("a");
 el.textContent="زر جديد";
 el.href=target;
 el.className="button";
 el.style.cssText="display:inline-block;margin:12px;padding:12px;";
 insertAtSelection(el);
 say("تمت إضافة الزر بالرابط المحدد.");
};
$("addBox").onclick=()=>{
 const d=getDoc(),el=d.createElement("div");
 el.textContent="حاوية جديدة";
 el.style.cssText="padding:20px;margin:15px;border:1px solid #9bb3c5;";
 insertAtSelection(el);
};
function makeRankCard(d){
 const card=d.createElement("article");
 card.className="card";
 card.setAttribute("role","button");
 card.setAttribute("tabindex","0");

 const portrait=d.createElement("div");
 portrait.className="portrait";
 portrait.textContent="❄";

 const content=d.createElement("div");
 content.className="card-content";

 const rank=d.createElement("div");
 rank.className="rank";
 rank.textContent="NEW RANK";

 const name=d.createElement("h3");
 name.textContent="اسم الشخصية";

 const desc=d.createElement("p");
 desc.textContent="المسمى الوظيفي";

 card.dataset.nvInfo="معلومات الشخصية الجديدة";
 content.append(rank,name,desc);
 card.append(portrait,content);
 return card;
}

$("addRankGroup").onclick=()=>{
 const d=getDoc();
 const root=d.querySelector("#ranks");
 if(!root){say("لم يتم العثور على قسم الرتب.");return;}

 const group=d.createElement("div");
 group.className="nv-rank-group";
 group.style.marginTop="48px";

 const title=d.createElement("h2");
 title.className="heading";
 title.textContent="قسم رتب جديد";

 const subtitle=d.createElement("p");
 subtitle.className="sub";
 subtitle.textContent="وصف القسم الجديد";

 const cards=d.createElement("div");
 cards.className="cards";

 group.append(title,subtitle,cards);
 root.appendChild(group);

 select(title);
 say("تم إنشاء قسم جديد. عدّل عنوانه ثم أضف الرتب داخله.");
};

$("addRank").onclick=()=>{
 const d=getDoc();
 const group=activeRankGroup?.isConnected?activeRankGroup:null;
 const list=group?.querySelector(".cards")||d.querySelector("#ranks > .cards");

 if(!list){say("لم يتم العثور على مكان لإضافة الرتبة.");return;}

 const card=makeRankCard(d);
 card.dataset.nvRankId="rank-"+Math.random().toString(36).slice(2,11);
 rankDetails[card.dataset.nvRankId]={enabled:true,deputies:[],achievements:[],admirals:[],guild:"",effect:"snow"};
 list.appendChild(card);
 select(card);
 say(group
  ?"تمت إضافة الرتبة داخل القسم المحدد."
  :"تمت إضافة الرتبة داخل عرش نيفوريا.");
};
$("duplicate").onclick=()=>change(el=>{const c=el.cloneNode(true);c.style.outline="";el.after(c);select(c);});
$("delete").onclick=()=>{
 if(selected?.closest?.(".nv-custom-card")){
  const id=currentRankId(),item=selected.closest(".nv-custom-card");
  const index=Number(item.dataset.nvCustomIndex);
  if(id&&Number.isInteger(index)&&Array.isArray(rankDetails[id]?.customItems)){
   rankDetails[id].customItems.splice(index,1);
   selected=null;frame.contentWindow?.NVRankEditor?.refresh?.();
   $("chosen").textContent="تم حذف العنصر";
   say("تم حذف العنصر من صفحة الرتبة. احفظ الموقع للتثبيت.");
   return;
  }
 }
 change(el=>{if(["BODY","HTML"].includes(el.tagName)||el.id==="music")return;el.remove();selected=null;$("chosen").textContent="تم حذف العنصر";});
};
$("up").onclick=()=>change(el=>{if(el.previousElementSibling&&!el.previousElementSibling.closest("#music"))el.parentElement.insertBefore(el,el.previousElementSibling);});
$("down").onclick=()=>change(el=>{if(el.nextElementSibling&&!el.nextElementSibling.closest("#music"))el.parentElement.insertBefore(el.nextElementSibling,el);});
$("reload").onclick=()=>{frame.src="index.html?editorPreview="+Date.now();selected=null;activeRankCard=null;say("جاري تحديث المعاينة...");};
$("save").onclick=async()=>{
 if(isSaving)return;
 isSaving=true;
 const saveButton=$("save"),oldLabel=saveButton.textContent;
 saveButton.disabled=true;saveButton.textContent="جاري الحفظ...";
 try{
  say("جاري تجهيز الصفحة...");
  const d=getDoc();if(!d)throw Error("المعاينة لم تكتمل");
  saveSelectedRank();
  const clone=d.body.cloneNode(true);
  clone.querySelectorAll("script, #music, #nv-particles, #nv-rank-page").forEach(x=>x.remove());
  clone.querySelectorAll("[style]").forEach(x=>x.style.removeProperty("outline"));
  clone.querySelectorAll("[data-nv-href]").forEach(x=>{const a=d.createElement("a");a.href=x.dataset.nvHref;a.innerHTML=x.innerHTML;x.replaceWith(a);});
  const pageHtml=clone.innerHTML;
  const musicTexts={
   title:d.querySelector("#music h2")?.textContent||"",
   track:d.querySelector("#music .sub")?.textContent||"",
   description:d.querySelector("#music .music-box > p")?.textContent||""
  };
  // Reuse content loaded when the editor opened: no extra GET before each save.
  const next={...(data||{}),pageHtml,pageBuilderVersion:2,musicTexts,rankDetails,siteEffect:$("siteEffect").value||"snow"};
  if(musicAudioDataUrl)next.musicAudioDataUrl=musicAudioDataUrl;
  say("جاري إرسال التعديلات...");
  const saved=await fetch(API,{method:"PATCH",headers:{...headers,Prefer:"return=minimal"},body:JSON.stringify({content:next,updated_at:new Date().toISOString()})});
  if(!saved.ok)throw Error(await saved.text());
  data=next;musicAudioDataUrl=null;
  say("تم الحفظ بنجاح. التعديلات أصبحت على الموقع.");
 }catch(e){say("فشل الحفظ: "+e.message);}
 finally{isSaving=false;saveButton.disabled=false;saveButton.textContent=oldLabel;}
};
})();
