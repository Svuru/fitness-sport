"use strict";
/* أطلس النشط — مكتبة ميرو الكاملة مدمجة: ١٢٧ فيديو حقيقي + ٨٧٣ تمرين بحركة */
const EX_VIDEO = {
  "bench-press":"media/m20008.mp4","incline-db":"media/pair/10352.mp4","chest-fly":"media/pair/10276.mp4",
  "push-up":"media/m20096.mp4","machine-press":"media/m20092.mp4","dips":"media/m20032.mp4",
  "deadlift":"media/m20041.mp4","lat-pulldown":"media/m20077.mp4","barbell-row":"media/m20019.mp4",
  "seated-row":"media/m20105.mp4","pull-up":"media/m20127.mp4","db-row":"media/m20017.mp4",
  "squat":"media/m20007.mp4","leg-press":"media/m20080.mp4","romanian":"media/pair/10617.mp4",
  "lunge":"media/pair/10234.mp4","leg-curl":"media/m20078.mp4","calf-raise":"media/m20116.mp4",
  "ohp":"media/m20088.mp4","db-shoulder":"media/pair/10248.mp4","lateral-raise":"media/m20048.mp4",
  "rear-delt":"media/m20016.mp4","face-pull":"media/m20026.mp4","barbell-curl":"media/m20114.mp4",
  "db-curl":"media/m20073.mp4","hammer-curl":"media/m20115.mp4","triceps-pushdown":"media/m20031.mp4",
  "overhead-ext":"media/pair/10130.mp4","close-grip":"media/m20035.mp4","shrug":"media/m20050.mp4",
  "upright-row":"media/m20012.mp4","farmer-carry":"media/m20058.mp4","crunch":"media/m20125.mp4",
  "leg-raise":"media/pair/10324.mp4","cable-crunch":"media/m20023.mp4","plank":"media/pair/10552.mp4"
};

/* v20: خطوات عربية لتمارين البرنامج الأساسية داخل صفحات أطلس */
const ATLAS_PAIR_CORE = {10352:"incline-db",10276:"chest-fly",10617:"romanian",10234:"lunge",10248:"db-shoulder",10130:"overhead-ext",10324:"leg-raise",10552:"plank"};
function atlasStepsArHTML(coreId){
  const steps = (typeof EX_STEPS_AR!=="undefined" && coreId) ? EX_STEPS_AR[coreId] : null;
  if(!steps) return "";
  return '<h3>خطوات الأداء بالعربي</h3><ol>'+steps.map(st=>'<li>'+esc(st)+'</li>').join("")+'</ol>';
}
function filmCoreId(id){
  for(const k in EX_VIDEO){ if(EX_VIDEO[k]==="media/m"+id+".mp4") return k; }
  return null;
}
function atlasVideoHTML(src, poster) {
  return '<video class="atlas-video" data-b64="' + src + '.b64"' + (poster ? ' data-poster="' + poster + '"' : "") +
    ' controls loop muted playsinline preload="metadata"></video>' +
    '<div class="figure-controls">' +
    [0.5,1,1.5].map(s=>'<button class="btn btn-ghost" aria-label="سرعة الفيديو '+s+'" data-action="vid-speed" data-speed="'+s+'">'+s+'×</button>').join("") +
    '<button class="btn btn-ghost" data-action="vid-step" data-step="-0.05" aria-label="رجوع خمسة في المية">−٥٪</button>' +
    '<button class="btn btn-ghost" data-action="vid-step" data-step="0.05" aria-label="تقديم خمسة في المية">+٥٪</button></div>';
}
let atlasTab = "films", atlasQ = "", atlasMuscle = "", atlasLimit = 24;
/* v17 أداء: بيانات أطلس (684KB) بتتحمل عند أول فتح للمكتبة، مش مع بداية البرنامج */
let _atlasLoading = false;
function ensureAtlasData() {
  if (window.ATLAS_FILMS || _atlasLoading) return;
  _atlasLoading = true;
  const sc = document.createElement("script");
  sc.src = "atlas-data.js";
  sc.onload = () => { const v = document.querySelector("#app")?.dataset.view;
    if (v === "atlas" || v === "library" || v === "atlas-ex") render(); };
  document.head.appendChild(sc);
}
if ("requestIdleCallback" in window) requestIdleCallback(() => ensureAtlasData(), { timeout: 4000 });
function atlasLoadingPage() {
  ensureAtlasData();
  return page("مكتبة التمارين", '<section class="glass card"><div class="empty-state"><strong>بنجهز مكتبة أطلس…</strong>ثانية واحدة.</div></section>', { nav: "atlas" });
}
function atlasFiltered() {
  const q = atlasQ.trim().toLowerCase();
  const src = atlasTab === "films" ? window.ATLAS_FILMS : window.ATLAS_LIB;
  return src.filter(x => {
    if (atlasMuscle && !(x.g||[]).includes(atlasMuscle)) return false;
    if (!q) return true;
    if (!x._q) x._q = (x.t+" "+(x.en||"")+" "+(x.g||[]).join(" ")).toLowerCase();
    return x._q.includes(q);
  });
}
function atlasRow(x) {
  const isFilm = atlasTab === "films";
  const thumb = isFilm ? '<img loading="lazy" data-b64="media/m'+x.id+'.jpg.b64" alt="'+esc(x.t)+'">' : "";
  return '<button class="row-item atlas-row" data-action="open-atlas" data-id="'+x.id+'" data-kind="'+atlasTab+'">' +
    thumb + '<span class="grow"><strong>'+esc(x.t)+'</strong><br><span class="small muted">' +
    esc((x.g||[]).join(" · ")) + (x.tools ? " · "+esc(x.tools.join(" + ")) : x.eq ? " · "+esc(x.eq) : "") +
    (x.l ? " · "+esc(x.l) : "") + '</span>' +
    (x.en ? '<br><span class="small muted" dir="ltr">'+esc(x.en)+'</span>' : "") +
    '</span><span>▶</span></button>';
}
function viewAtlas() {
  if (!window.ATLAS_FILMS) return atlasLoadingPage();
  if (!window._atlasMuscles) window._atlasMuscles = {};
  const muscles = window._atlasMuscles[atlasTab] || (window._atlasMuscles[atlasTab] =
    [...new Set((atlasTab==="films"?window.ATLAS_FILMS:window.ATLAS_LIB).flatMap(x=>x.g||[]))].sort());
  const list = atlasFiltered();
  return page("مكتبة التمارين",
    '<section class="glass card"><h2>أطلس النشط — مكتبتك الكاملة</h2>' +
    '<p class="muted">١٢٧ فيديو تمرين حقيقي + ٨٧٣ تمرين بحركة، بالعربي، وبيشتغلوا من غير إنترنت بعد أول تحميل.</p>' +
    '<div class="chips">' +
    chip(atlasTab==="films","▶ الفيديوهات (١٢٧)",'data-action="atlas-tab" data-tab="films"') +
    chip(atlasTab==="lib","المكتبة الكاملة (٨٧٣)",'data-action="atlas-tab" data-tab="lib"') + '</div>' +
    '<label class="field"><span>ابحث بالعربي أو الإنجليزي</span>' +
    '<input type="search" id="atlas-search" placeholder="مثال: سكوات أو squat أو صدر" value="'+esc(atlasQ)+'" autocomplete="off"></label>' +
    (atlasQ || atlasMuscle ? '<div class="btn-row"><button type="button" class="btn btn-ghost" data-action="atlas-clear">✕ شيل البحث والفلتر</button></div>' : '') +
    '<div class="chips chips-scroll">' + chip(!atlasMuscle,"كل العضلات",'data-action="atlas-muscle" data-muscle=""') +
    muscles.map(m=>chip(atlasMuscle===m,m,'data-action="atlas-muscle" data-muscle="'+esc(m)+'"')).join("") + '</div>' +
    '</section><section class="glass card atlas-results"><p class="results-count">'+list.length+' نتيجة</p><div id="atlas-list">' +
    (list.length ? list.slice(0,atlasLimit).map(atlasRow).join("") : '<div class="empty-state"><strong>مفيش نتائج</strong>جرّب عضلة أو كلمة بحث تانية.</div>') + '</div>' +
    (list.length>atlasLimit ? '<div class="btn-row"><button class="btn btn-primary" data-action="atlas-more">عرض المزيد</button></div>' : "") +
    '<p class="small muted">فيديوهات: Workout Free Videos · namnq · CC0</p></section>',
    { nav:"atlas" });
}
function viewAtlasExercise(kind, id) {
  if (!window.ATLAS_FILMS) return atlasLoadingPage();
  id = Number(id);
  if (kind === "films") {
    const x = window.ATLAS_FILMS.find(f=>f.id===id); if(!x) return viewAtlas();
    const same = window.ATLAS_FILMS.filter(f=>f.g[0]===x.g[0] && f.id!==id).slice(0,4);
    return page(x.t, '<section class="glass card"><h2>'+esc(x.t)+'</h2>' +
      '<p class="muted" dir="ltr" style="text-align:right">'+esc(x.en)+'</p>' +
      '<p><span class="pill">'+esc(x.g.join(" · "))+'</span> <span class="pill">'+esc(x.tools.join(" + "))+'</span></p>' +
      atlasVideoHTML("media/m"+id+".mp4","media/m"+id+".jpg") + atlasStepsArHTML(filmCoreId(id)) + '</section>' +
      '<section class="glass card"><h3>نفس العضلة</h3>' + same.map(f=>{const t=atlasTab;atlasTab="films";const r=atlasRow(f);atlasTab=t;return r;}).join("") + '</section>',
      { nav:"atlas" });
  }
  const x = window.ATLAS_LIB.find(f=>f.id===id); if(!x) return viewAtlas();
  const same = window.ATLAS_LIB.filter(f=>f.g[0]===x.g[0] && f.id!==id).slice(0,4);
  return page(x.t, '<section class="glass card"><h2 dir="ltr" style="text-align:right">'+esc(x.t)+'</h2>' +
    '<p><span class="pill">'+esc(x.g.join(" · "))+'</span> <span class="pill">'+esc(x.eq||"")+'</span> <span class="pill">'+esc(x.l||"")+'</span></p>' +
    atlasVideoHTML("media/pair/"+id+".mp4") +
    (ATLAS_PAIR_CORE[id] ? atlasStepsArHTML(ATLAS_PAIR_CORE[id]) :
    '<h3>خطوات الأداء</h3><p class="small muted">الخطوات دي من أطلس بالإنجليزية زي ما هي، والفيديو بيوريك الحركة عملياً. التمارين الأساسية في برنامجك خطواتها بالعربي.</p><ol>' + (x.s||[]).map(s=>'<li dir="ltr" style="text-align:left">'+esc(s)+'</li>').join("") + '</ol>') + '</section>' +
    '<section class="glass card"><h3>نفس العضلة</h3>' + same.map(f=>{const t=atlasTab;atlasTab="lib";const r=atlasRow(f);atlasTab=t;return r;}).join("") + '</section>',
    { nav:"atlas" });
}
let _atlasSearchTimer = null;
document.addEventListener("input", (e) => {
  if (e.target.id === "atlas-search") {
    const val = e.target.value;
    clearTimeout(_atlasSearchTimer);
    _atlasSearchTimer = setTimeout(() => {
    atlasQ = val; atlasLimit = 24;
    const list = atlasFiltered();
    const box = document.getElementById("atlas-list");
    if (box) box.innerHTML = list.length ? list.slice(0,atlasLimit).map(atlasRow).join("")
      : '<div class="empty-state"><strong>مفيش تمرين مطابق لبحثك</strong>جرّب كلمة تانية بالعربي أو الإنجليزي، أو شيل فلتر العضلة.</div>';
    const cnt = document.querySelector(".results-count");
    if (cnt) cnt.textContent = list.length + " نتيجة";
    const moreBtn = document.querySelector('[data-action="atlas-more"]');
    if (moreBtn) moreBtn.closest(".btn-row").style.display = list.length>atlasLimit ? "" : "none";
    }, 120);
  }
});
/* الوسائط محفوظة base64 عشان تتنشر على GitHub Pages وتشتغل أوفلاين في الـAPK */
const _b64cache = {};
async function loadB64(url, type) {
  if (_b64cache[url]) return _b64cache[url];
  const t = await (await fetch(url)).text();
  const bin = atob(t.trim()); const bytes = Uint8Array.from(bin, c=>c.charCodeAt(0));
  return _b64cache[url] = URL.createObjectURL(new Blob([bytes],{type}));
}
async function loadMediaEl(el) {
  if (el.dataset.done) return;
  el.dataset.done = "1";
  try {
    el.src = await loadB64(el.dataset.b64, el.tagName==="VIDEO" ? "video/mp4" : "image/jpeg");
    if (el.tagName==="VIDEO" && el.dataset.visible==="1") el.play().catch(()=>{});
  } catch(e) { delete el.dataset.done; }
}
const _mediaObserver = ("IntersectionObserver" in window) ? new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const el = entry.target;
    el.dataset.visible = entry.isIntersecting ? "1" : "0";
    if (entry.isIntersecting) loadMediaEl(el);
    else if (el.tagName==="VIDEO" && !el.paused) el.pause();
  }
}, { rootMargin: "200px 0px" }) : null;
function hydrateMedia(root) {
  (root||document).querySelectorAll("video[data-b64]:not([data-done]),img[data-b64]:not([data-done])").forEach(el => {
    if (el.dataset.observed) return;
    el.dataset.observed = "1";
    if (_mediaObserver) _mediaObserver.observe(el);
    else { el.dataset.visible = "1"; loadMediaEl(el); }
  });
}
new MutationObserver((muts) => {
  for (const m of muts) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    if (n.matches && n.matches("video[data-b64],img[data-b64]")) hydrateMedia(n.parentNode || document);
    else if (n.querySelector && n.querySelector("video[data-b64],img[data-b64]")) hydrateMedia(n);
  }
}).observe(document.documentElement,{childList:true,subtree:true});
