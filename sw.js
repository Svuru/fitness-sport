const CACHE = "fitness-v21";
const ASSETS = [
  "./", "./index.html", "./styles.css", "./app.js", "./config.js",
  "./manifest.webmanifest", "./bg.svg", "./images/bg-sinai.webp.b64", "./icons/icon.svg", "./atlas.js", /* atlas-data.js (684KB) لا يُخزَّن مسبقاً: يتحمل عند أول فتح للمكتبة ثم يُخزَّن */
  "./privacy.html", "./version.json"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // version.json دايماً من الشبكة عشان نعرف التحديثات
  if (url.pathname.endsWith("version.json")) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // stale-while-revalidate: اعرض الكاش فوراً وحدّثه في الخلفية، فالتحديثات توصل أسرع
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const network = fetch(e.request).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit || caches.match("./index.html"));
      return hit || network;
    })
  );
});
