"use strict";
const CACHE = "wrbycker-universe-v13";
const asset = (name) => new URL(name, self.registration.scope).href;
const HOME = asset("index.html");
const FILES = new Set([
  "index.html", "manifest.webmanifest", "assets/styles.css", "assets/app.js",
  "assets/wrbycker.jpg", "assets/wb-icon.svg", "assets/wb-icon-192-v2.png", "assets/wb-icon-512-v2.png",
  "assets/cover-universe.png", "assets/wrbycker-signature-card.png",
  "assets/cover-os-v2.2.png", "assets/cover-pixelboard-studio.png"
].map(asset));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...FILES].map(url => new Request(url, {cache: "reload"})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => /^wrbycker-universe-v\d+$/.test(name) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const navigation = request.mode === "navigate";
  const route = url.origin + url.pathname;
  if (navigation ? route !== asset("./") && route !== HOME : !FILES.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (!navigation) return (await cache.match(request)) || fetch(request);
    try {
      const fresh = await fetch(request);
      if (fresh.ok && fresh.type === "basic" && !fresh.redirected) {
        await cache.put(HOME, fresh.clone()).catch(() => {});
        return fresh;
      }
      return (await cache.match(HOME)) || fresh;
    } catch (error) {
      const offline = await cache.match(HOME);
      if (offline) return offline;
      throw error;
    }
  })());
});
