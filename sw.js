// Chỉ lưu lớp vỏ để mở được khi mất mạng. Không lưu dữ liệu của app.
const KHO = 'vo-4', TEP = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192-v2.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KHO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const b = r.clone(); caches.open(KHO).then(c => c.put(e.request, b)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});

// Thông báo: tin gửi tới chỉ có số lượng của từng mục, chữ ghép tại đây. m = việc mới, c = tất cả việc đang chờ.
const MUC = [['căn cần duyệt', 's-can'], ['thiết bị chờ', 's-may'], ['dữ liệu lỗi', 's-loi'], ['căn đầu chủ báo', 's-bao']];
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() || {}; } catch (x) {}
  const so = a => MUC.map((x, i) => Math.max(0, Math.min(999, (Array.isArray(a) && a[i]) | 0))), m = so(d.m), c = so(d.c), co = m.map((n, i) => n ? i : -1).filter(i => i >= 0), tong = c.reduce((s, n) => s + n, 0), moi = m.reduce((s, n) => s + n, 0);
  let ten = 'Quản lý nguồn', chu = 'Có việc mới. Mở app để xem', k = 'nay';
  if (d.t === 'thu') { ten = 'Thông báo đã hoạt động'; chu = 'Có việc mới, máy sẽ báo như thế này'; }
  else if (co.length) {
    ten = co.length === 1 ? moi + ' ' + MUC[co[0]][0] + ' mới' : moi + ' việc mới cần xử lý';
    chu = [co.length > 1 ? co.map(i => m[i] + ' ' + MUC[i][0]).join(', ') : '', tong > moi ? 'Đang chờ tất cả ' + tong + ' việc' : ''].filter(Boolean).join('. ') || 'Bấm để mở app';
    if (co.length === 1) k = MUC[co[0]][1];
  }
  e.waitUntil(self.registration.showNotification(ten, { body: chu, icon: 'icon-192-v2.png', lang: 'vi', tag: d.t === 'thu' ? 'thu' : 'viec', renotify: true, data: { k: k } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const k = (e.notification.data || {}).k || 'nay';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ds => {
    const w = ds.find(x => x.url.indexOf(self.registration.scope) === 0);
    if (!w) return self.clients.openWindow('./#mo=' + k);
    w.postMessage({ thpMo: k }); return w.focus();
  }));
});
