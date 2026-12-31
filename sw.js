/* Service worker: the app opens and works with no internet at all. */
var CACHE = 'pr-v43-2026-12-31';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './logo-org.png', './apple-touch-icon.png', './guide.pdf'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(SHELL);
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;                 /* never intercept the API writes */
  var u = new URL(req.url);
  if (u.origin !== location.origin) return;         /* never touch script.google.com */
  e.respondWith(
    fetch(req).then(function(r){
      var copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
      return r;
    }).catch(function(){
      return caches.match(req).then(function(m){
        return m || caches.match('./index.html');
      });
    })
  );
});
