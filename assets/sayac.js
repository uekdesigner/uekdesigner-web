/* Ziyaret sayacı: çerez kullanmaz; yalnızca site sahibinin "beni sayma" tercihi tarayıcıda saklanır, sayfa yolunu /api/hit'e bildirir (sayac.js) */
(() => {
  try {
    if (navigator.webdriver) return;
    // Site sahibi: ?sayma=1 bu tarayıcıyı sayaç dışı bırakır, ?sayma=0 geri alır
    const q = new URLSearchParams(location.search).get('sayma');
    if (q === '1') localStorage.setItem('uek-sahip', '1');
    if (q === '0') localStorage.removeItem('uek-sahip');
    if (localStorage.getItem('uek-sahip')) return;
    fetch('/api/hit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ p: location.pathname }),
      keepalive: true
    }).catch(() => {});
  } catch (e) {}
})();
