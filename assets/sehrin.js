/* Şehrin Efsanesi: yayın gününden sonra "yakında" yazıları ve Google Play düğmesi kendiliğinden güncellenir (sehrin.js).
   Tarih HTML'deki data-live="YYYY-AA-GG" değerinden gelir; Türkiye saatine göre karşılaştırılır. */
(() => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  document.querySelectorAll('[data-live]').forEach(el => {
    if (today < el.dataset.live) return;
    if (el.dataset.on) el.textContent = el.dataset.on;
    if (el.dataset.href) {
      el.href = el.dataset.href;
      el.target = '_blank';
      el.rel = 'noopener';
      el.classList.remove('off');
      el.removeAttribute('aria-disabled');
    }
  });
})();
