// يخلي الأداة تنثبت مثل التطبيق. يجيب آخر نسخة من النت دايمًا، ولو النت مقطوع يفتح آخر نسخة محفوظة.
const C = 'factive-points-v7';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png?v=2'])).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    // الصفحة نفسها نتأكد منها كل مرة، عشان أي تحديث يوصل الشباب على طول
    (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r)).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./')))
  );
});

// التنبيهات
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'مبيعات فاكتيف', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'مبيعات فاكتيف', {
    body: d.body || '', icon: 'icon-192.png?v=2', badge: 'badge-96.png?v=2', tag: d.tag || undefined, renotify: !!d.tag && !d.quiet,
    data: { url: d.url || './' }, lang: 'ar', dir: 'rtl',
    // التنبيهات المهمة (إيميل سامر): تظل ظاهرة لين تنضغط، واهتزاز أطول
    // التنبيهات الهادية (quiet): تبدّل التنبيه القديم بنفس الـ tag بدون صوت ولا اهتزاز
    requireInteraction: !!d.important && !d.quiet, silent: !!d.quiet, vibrate: d.quiet ? undefined : d.important ? [500, 150, 500, 150, 500] : [120, 60, 120]
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return clients.openWindow(url);
  }));
});
