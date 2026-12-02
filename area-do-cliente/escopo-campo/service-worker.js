// Escopo da Obra · versão de campo. Guarda a página no aparelho para abrir sem
// internet. Suba o número a cada publicação que muda um arquivo abaixo: sem
// isso, quem já abriu continua com a versão antiga.
const CACHE_NAME = 'escopo-campo-v1';
const APP_SHELL = [
  './',
  './index.html',
  './app.js',
  './secoes.js',
  './styles.css',
  './manifest.webmanifest',
  './logo-horizontal-fundo-claro.svg',
  './simbolo-fundo-escuro.svg',
  './icone-app-arredondado.svg',
  './icone-app-quadrado-lojas-180px-iphone.png',
  './icone-app-quadrado-lojas-192px-android.png',
  './icone-app-quadrado-lojas-512px.png',
];

self.addEventListener('install', (event) => {
  const pedidos = APP_SHELL.map((url) => new Request(url, { cache: 'reload' }));
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(pedidos)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('escopo-campo-') && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Primeiro o que está guardado; a rede só para o que ainda não está. Nada de
// outros domínios: a página não busca nada fora daqui.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin)
    return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(async (cached) => {
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch (error) {
        if (event.request.mode === 'navigate') {
          const fallback = await caches.match('./index.html');
          if (fallback) return fallback;
        }
        throw error;
      }
    }),
  );
});
