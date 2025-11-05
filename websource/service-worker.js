/*
 * Minimal service worker that enables cross-origin isolation for the WebAssembly build.
 * Browsers require the COOP/COEP headers to be set when SharedArrayBuffer is used. Serving
 * the files through this worker mirrors the behaviour of the upstream coi-serviceworker
 * helper while keeping the implementation in-repo.
 */

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Required for Firefox when navigating with the address bar
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        const headers = new Headers(response.headers);
        headers.set('Cross-Origin-Opener-Policy', 'same-origin');
        headers.set('Cross-Origin-Embedder-Policy', 'require-corp');

        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      })
      .catch((error) => {
        return new Response(`Service worker fetch failed: ${error}`, {
          status: 502,
          statusText: 'Bad Gateway',
        });
      })
  );
});
