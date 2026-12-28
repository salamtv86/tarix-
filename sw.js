/* Tarix: saytın internetsiz açılması. Əvvəl həmişə yeni versiya yoxlanılır; internet yoxdursa və ya çox zəifdirsə, saxlanılmış nüsxə açılır. */
var C = "tarix-1", CORE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf("tarix-") === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  var page = r.mode === "navigate", key = page ? "./" : u.pathname.split("/").pop();
  if (!page && CORE.indexOf(key) < 0 && key !== "data.js" && key !== "atlas.js" && key !== "xeriteler.js") return;
  var net = fetch(r).then(function (x) {
    if (x.ok) { var y = x.clone(); e.waitUntil(caches.open(C).then(function (c) { return c.put(key, y); })); }
    return x;
  });
  e.respondWith(new Promise(function (done, fail) {
    var end = false;
    function old() { return caches.open(C).then(function (c) { return c.match(key); }); }
    var t = setTimeout(function () { old().then(function (x) { if (x && !end) { end = true; done(x); } }); }, 5000);
    net.then(function (x) { clearTimeout(t); if (!end) { end = true; done(x); } }, function (er) { clearTimeout(t); old().then(function (x) { if (end) return; end = true; if (x) done(x); else fail(er); }); });
  }));
  e.waitUntil(net.catch(function () {}));
});
