(function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.warn('Service workers are not supported in this browser.');
    return;
  }

  if (!window.isSecureContext) {
    console.warn('Service workers require a secure context (HTTPS or localhost).');
    return;
  }

  const swUrl = new URL('../service-worker.js', import.meta.url).href;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(swUrl)
      .then(() => {
        console.log('ReMinecraftPE service worker registered.');
      })
      .catch((error) => {
        console.warn('Failed to register service worker:', error);
      });
  });
})();
