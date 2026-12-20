'use strict';
const prefix = 'soundvision-sub-calc-';
const cacheName = prefix + 'v7-20261221-1';
const base = new URL('./', self.location.href);
const root = new URL('./', base).href;
const shell = root;
const index = new URL('./index.html', base).href;
const urls = ['./', './manifest.webmanifest', './pwa-v7.js', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'].map(file => new URL(file, base).href);
const assets = new Set(urls.filter(url => url !== shell));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await Promise.all(urls.map(async url => {
        const response = await fetch(url, {cache:'reload', credentials:'same-origin'});
        // Do not cache authentication redirects or error pages as the calculator.
        if (!response.ok || response.redirected || new URL(response.url).origin !== base.origin) throw new Error('Unusable app resource');
        if (url === shell && !(await response.clone().text()).includes('<title>Soundvision Sub Calc · 7</title>')) throw new Error('App shell missing');
        await cache.put(url, response);
      }));
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin) return;
  if (request.mode === 'navigate' && (url.pathname === new URL(root).pathname || url.pathname === new URL(index).pathname)) {
    // When connected, retrieve the current publication. Offline, use the installed shell.
    // Authentication and any other online responses remain under the host's control.
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch (error) {
        const cached = await (await caches.open(cacheName)).match(shell);
        if (cached) return cached;
        throw error;
      }
    })());
  } else if (assets.has(url.href)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(cacheName)).match(url.href);
      return cached || fetch(request);
    })());
  }
});
