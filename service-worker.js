self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil((async function(){try{var k=await caches.keys();await Promise.all(k.map(function(n){return caches.delete(n)}))}catch(x){}try{await self.registration.unregister()}catch(x){}try{var cl=await self.clients.matchAll({type:'window'});cl.forEach(function(c){try{c.navigate(c.url)}catch(x){}})}catch(x){}})())});
self.addEventListener('fetch',function(){});
