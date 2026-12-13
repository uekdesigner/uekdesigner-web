/* Mühür rozetinde yayına kalan gün sayısı (geri-sayim.js).
   Bitiş tarihi HTML'deki data-cd="YYYY-AA-GG" değerinden gelir; tarih geçince yazı kendiliğinden gizlenir. */
(() => {
  const en = (document.documentElement.lang || 'tr').slice(0, 2) === 'en';
  // Bugünün tarihi Türkiye saatine göre alınır; cihaz saati ayarı etkilemesin
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const day = s => Date.UTC(...s.split('-').map((n, i) => (i === 1 ? n - 1 : +n)));

  document.querySelectorAll('[data-cd]').forEach(el => {
    const left = Math.round((day(el.dataset.cd) - day(today)) / 864e5);
    if (!(left > 0)) { el.hidden = true; return; }
    el.textContent = en
      ? 'Launching in ' + left + (left === 1 ? ' day' : ' days')
      : 'Yayına son ' + left + ' gün';
    el.hidden = false;
  });
})();
