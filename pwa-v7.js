'use strict';
(() => {
  // Registration is intentionally silent in the interface. Errors remain in the console.
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'})
    .catch(error => console.warn('Sub Calc: offline cache registration failed.', error));
})();
