// Trang này chỉ là lớp vỏ để cài như app, không chứa dữ liệu. Chỉ tài khoản chủ mở được nội dung bên trong.
var APP = 'https://script.google.com/macros/s/AKfycbwSidROBp0iejVwgn50RBUUzjgncKE_zyivCUG-5fLhEM9CT4eEcefJqCCYj4QG1nnd/exec';
var $ = function (i) { return document.getElementById(i); }, f = $('app'), xong = false, lan = 0, hen = 0;
$('dn').href = 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(APP);

// Web app mở được thì bên trong luôn có 1 khung con; trang đăng nhập hoặc trang báo lỗi bị chặn thì không có.
function duoc() { try { return f.contentWindow.length > 0; } catch (e) { return false; } }
function mo() {
  var l = ++lan; xong = false; clearTimeout(hen);
  $('loi').hidden = true; $('cho').hidden = false;
  if (!navigator.onLine) return bao();
  f.onload = function () { if (l === lan) kiem(l, 0); };
  f.src = APP + '?t=' + Date.now();
  hen = setTimeout(function () { if (l === lan && !xong) { if (duoc()) hien(); else bao(); } }, 30000);
}
function kiem(l, n) {
  if (l !== lan || xong) return;
  if (duoc()) return hien();
  if (n < 6) setTimeout(function () { kiem(l, n + 1); }, 250); else bao();
}
function hien() { xong = true; clearTimeout(hen); $('cho').hidden = true; $('loi').hidden = true; }
function bao() {
  var mang = navigator.onLine; clearTimeout(hen);
  $('ld').textContent = mang ? 'Chưa mở được app' : 'Không có mạng';
  $('nd').textContent = mang ? 'Thường do Chrome chưa đăng nhập, hoặc đang để tài khoản Google khác làm tài khoản chính. Đăng nhập xong, quay lại đây.' : 'Kiểm tra wifi hoặc 4G rồi thử lại.';
  $('dn').hidden = !mang; $('cho').hidden = true; $('loi').hidden = false;
}
$('tl').onclick = mo;
// Vừa đăng nhập xong quay lại, hoặc vừa có mạng lại: tự mở. App đang mở sẵn thì không tải lại, để không mất phần đang nhập.
document.addEventListener('visibilitychange', function () { if (!document.hidden && !$('loi').hidden) mo(); });
addEventListener('online', function () { if (!xong) mo(); });
// Vuốt mép màn hình để trở lại: mỗi bước mở trong app là 1 mốc của trình duyệt, vuốt thì app lùi 1 bước. Hết bước thì máy mới ẩn app.
var TANG = (history.state && history.state.thpT) || 0, muon = 0, dangLui = false, khach = null;
function chinh(n) {
  muon = n; if (dangLui || n === TANG) return;
  if (n > TANG) { while (TANG < n) history.pushState({ thpT: ++TANG }, ''); return; }
  dangLui = true; history.go(n - TANG);
  setTimeout(function () { if (dangLui) { dangLui = false; TANG = (history.state && history.state.thpT) || 0; } }, 1500);
}
addEventListener('popstate', function (e) {
  var t = (e.state && e.state.thpT) || 0, tien = t > TANG; TANG = t;
  if (dangLui || tien) { dangLui = false; chinh(muon); return; }
  muon = t; if (khach) khach.w.postMessage({ thp: 1, viec: 'lui', n: t }, khach.o);
});
function trongKhung(w) { for (var i = 0; i < 8 && w; i++) { if (w === f.contentWindow) return true; if (w === w.parent) return false; w = w.parent; } return false; }
addEventListener('message', function (e) {
  var d = e.data; if (!d || d.thp !== 1 || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !trongKhung(e.source)) return;
  if (d.viec === 'tang') { khach = { w: e.source, o: e.origin }; chinh(Math.max(0, Math.min(30, d.n | 0))); return; }
  if (!/^tb(Hoi|Bat|Tat)$/.test(d.viec)) return;
  app = { w: e.source, o: e.origin };
  if (d.viec === 'tbHoi') { tbTra(false); if (MO) { gui({ viec: 'mo', k: MO }); MO = ''; } }
  else if (d.viec === 'tbBat') { tbKhoa = String(d.khoa || ''); tbHoi(); }
  else tbTat();
});

// Thông báo khi không mở app. Trang này chỉ xin quyền và lấy địa chỉ nhận của máy; app bên trong gửi địa chỉ đó về máy chủ.
var app = null, MO = '', tbKhoa = '', hop = $('tbHoi');
function gui(o) { if (app) { o.thp = 1; app.w.postMessage(o, app.o); } }
function muc(s) { return /^(s-can|s-may|s-loi|s-bao|nay)$/.test(s || '') ? s : ''; }
try { MO = muc((location.hash.match(/^#mo=([a-z-]+)$/) || [])[1]); if (location.hash) history.replaceState(history.state, '', location.pathname); } catch (e) {}
function tbTt() {
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return ios && !navigator.standalone ? 'cai' : 'khong';
  return Notification.permission === 'denied' ? 'chan' : Notification.permission === 'granted' ? 'ok' : 'chua';
}
function tbTra(moi) {
  var tt = tbTt(); if (tt !== 'ok') { gui({ viec: 'tb', tt: tt, moi: moi }); return; }
  navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
    gui({ viec: 'tb', tt: s ? 'ok' : 'chua', sub: s ? s.toJSON() : null, moi: moi });
  }).catch(function () { gui({ viec: 'tb', tt: 'chua', moi: moi }); });
}
function tbHoi() { var tt = tbTt(); if (tt === 'ok') tbBat(); else if (tt === 'chua') { hop.hidden = false; $('tbCo').focus(); } else gui({ viec: 'tb', tt: tt, moi: true }); }
function khoaB(s) { s = atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')); var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
function giong(a, b) { if (!a) return true; a = new Uint8Array(a); if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
function tbBat() {
  if (!/^[\w-]{87}$/.test(tbKhoa)) return; var k = khoaB(tbKhoa);
  Promise.resolve(Notification.requestPermission()).then(function (q) {
    if (q !== 'granted') { tbTra(true); return; }
    return navigator.serviceWorker.ready.then(function (r) {
      return r.pushManager.getSubscription().then(function (s) { return s && !giong(s.options && s.options.applicationServerKey, k) ? s.unsubscribe().then(function () { return null; }) : s; })
        .then(function (s) { return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); });
    }).then(function () { tbTra(true); });
  }).catch(function () { gui({ viec: 'tb', tt: 'chua', moi: true }); alert('Chưa bật được thông báo. Kiểm tra mạng rồi thử lại.'); });
}
function tbTat() { if (tbTt() !== 'ok') return; navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); }).catch(function () {}); }
$('tbCo').onclick = function () { hop.hidden = true; tbBat(); };
$('tbKo').onclick = function () { hop.hidden = true; };
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', function (e) { var k = muc(e.data && e.data.thpMo); if (!k) return; if (app) gui({ viec: 'mo', k: k }); else MO = k; });
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
mo();
