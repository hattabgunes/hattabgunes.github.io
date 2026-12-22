'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"assets/AssetManifest.bin": "9f2d90e6d6dcf6d5ac7d5c7f708403f8",
"assets/AssetManifest.bin.json": "c196d1f72deca79b0f856f90e1030bb6",
"assets/AssetManifest.json": "9c05c4a01318e9676d9972118797ecfa",
"assets/assets/images/audi1.jpg": "e81646481bad91187c36920d90ad69bb",
"assets/assets/images/audi2.jpg": "1aeef1bb6149c2470a85c0d9ce857115",
"assets/assets/images/audia4jpg.jpg": "e81646481bad91187c36920d90ad69bb",
"assets/assets/images/audi_a4_gercek.htm": "164c021334f4e26fdf4e0969411a00cd",
"assets/assets/images/bmw1.jpg": "0999450c595cae08e194dd2508fbcc3f",
"assets/assets/images/bmw2.jpg": "617407ce0ffdbbd0d38a0b43676c525d",
"assets/assets/images/bmw_m4.jpg": "0999450c595cae08e194dd2508fbcc3f",
"assets/assets/images/golf.jpg": "08f1656a51f0349dcbc92a7aa27274fa",
"assets/assets/images/honda1.jpg": "4bed54abb884e0524bf95ee1718b62f4",
"assets/assets/images/honda2.jpg": "4bed54abb884e0524bf95ee1718b62f4",
"assets/assets/images/honda_civic1.jpg": "0bd1e54edc42aad2714a87cb2f83435e",
"assets/assets/images/honda_civic2.jpg": "4bed54abb884e0524bf95ee1718b62f4",
"assets/assets/images/honda_civic_ger%25C3%25A7ek.jpg": "0bd1e54edc42aad2714a87cb2f83435e",
"assets/assets/images/mercedes.jpg": "f5396912a44d526c3530339d45ec6eb8",
"assets/assets/images/mercedes1.jpg": "f5396912a44d526c3530339d45ec6eb8",
"assets/assets/images/mercedes2.jpg": "a736842f04f5c80add095f2f53882f73",
"assets/assets/images/polo.jpg": "0ef8be67791825600239e44845698aa2",
"assets/assets/images/README.md": "245e6006939ffd6ad6923c32996041ee",
"assets/assets/images/toyota1.jpg": "ec32b6fa4239df32f98444ac589e4815",
"assets/assets/images/toyota2.jpg": "ec32b6fa4239df32f98444ac589e4815",
"assets/assets/images/toyota_corolla1.jpg": "a61ccbfc6547e1f5c35d8e17bd832842",
"assets/assets/images/toyota_corolla2.jpg": "a61ccbfc6547e1f5c35d8e17bd832842",
"assets/assets/images/volkswagen1.jpg": "a61ccbfc6547e1f5c35d8e17bd832842",
"assets/assets/images/volkswagen2.jpg": "a61ccbfc6547e1f5c35d8e17bd832842",
"assets/assets/images/volkswagen_golf1.jpg": "08f1656a51f0349dcbc92a7aa27274fa",
"assets/assets/images/volkswagen_golf2.jpg": "1aeef1bb6149c2470a85c0d9ce857115",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/fonts/MaterialIcons-Regular.otf": "65a28f2320f9ef8eb7f7eaac289fc3ec",
"assets/NOTICES": "8b511ae78c15098bade782c6df7a7e52",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "33b7d9392238c04c131b6ce224e13711",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"canvaskit/canvaskit.js": "140ccb7d34d0a55065fbd422b843add6",
"canvaskit/canvaskit.js.symbols": "58832fbed59e00d2190aa295c4d70360",
"canvaskit/canvaskit.wasm": "07b9f5853202304d3b0749d9306573cc",
"canvaskit/chromium/canvaskit.js": "5e27aae346eee469027c80af0751d53d",
"canvaskit/chromium/canvaskit.js.symbols": "193deaca1a1424049326d4a91ad1d88d",
"canvaskit/chromium/canvaskit.wasm": "24c77e750a7fa6d474198905249ff506",
"canvaskit/skwasm.js": "1ef3ea3a0fec4569e5d531da25f34095",
"canvaskit/skwasm.js.symbols": "0088242d10d7e7d6d2649d1fe1bda7c1",
"canvaskit/skwasm.wasm": "264db41426307cfc7fa44b95a7772109",
"canvaskit/skwasm_heavy.js": "413f5b2b2d9345f37de148e2544f584f",
"canvaskit/skwasm_heavy.js.symbols": "3c01ec03b5de6d62c34e17014d1decd3",
"canvaskit/skwasm_heavy.wasm": "8034ad26ba2485dab2fd49bdd786837b",
"favicon.png": "5dcef449791fa27946b3d35ad8803796",
"flutter.js": "888483df48293866f9f41d3d9274a779",
"flutter_bootstrap.js": "5b4d17716cd7a4728d22760500a1c5e5",
"icons/Icon-192.png": "ac9a721a12bbc803b44f645561ecb1e1",
"icons/Icon-512.png": "96e752610906ba2a93c65f8abe1645f1",
"icons/Icon-maskable-192.png": "c457ef57daa1d16f64b27b786ec2ea3c",
"icons/Icon-maskable-512.png": "301a7604d45b3e739efc881eb04896ea",
"index.html": "49e66f30eb519bb653a2322c258203ee",
"/": "49e66f30eb519bb653a2322c258203ee",
"main.dart.js": "05be7e6a10dde7b9d987893495222b72",
"manifest.json": "18292c025dc3c0495d5e09c77ae68d14",
"version.json": "738371178533d6fbcdd50bc3721e01f3"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
