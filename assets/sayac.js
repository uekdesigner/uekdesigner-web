/* Ziyaret sayacı: çerez ve tarayıcı depolaması kullanmaz, sayfa yolunu /api/hit'e bildirir (sayac.js) */
(() => {
  try {
    if (navigator.webdriver) return;
    fetch('/api/hit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ p: location.pathname }),
      keepalive: true
    }).catch(() => {});
  } catch (e) {}
})();
