/* Lansman kampanyası sayacı: değerler assets/kampanya.json dosyasından okunur. */
(() => {
  const lang = (document.documentElement.lang || 'tr').slice(0, 2) === 'en' ? 'en' : 'tr';
  const S = {
    tr: {
      pre: n => `İlk ${n} kişiye 6 ay Pro`,
      live: n => `6 ay Pro: kalan ${n} kod`,
      tier2: n => `3 ay Pro: kalan ${n} kod`,
      left: n => `Kalan ${n}`,
      given: (a, b) => `${a} / ${b} kod verildi`,
      status: {
        live: 'Kampanya başladı. Şimdi bize “Mühür” yazın.',
        tier2: '6 aylık kodlar bitti. 3 aylık kodlar için hâlâ yazabilirsiniz.',
        done: 'Kampanya tamamlandı. Katılan herkese teşekkürler.'
      }
    },
    en: {
      pre: n => `First ${n} people get 6 months Pro`,
      live: n => `6 months Pro: ${n} codes left`,
      tier2: n => `3 months Pro: ${n} codes left`,
      left: n => `${n} left`,
      given: (a, b) => `${a} / ${b} codes given`,
      status: {
        live: 'The offer has started. Message us “Mühür” now.',
        tier2: 'The 6-month codes are gone. 3-month codes are still available.',
        done: 'The offer is over. Thank you to everyone who joined.'
      }
    }
  }[lang];

  const sc = document.querySelector('script[src$="kampanya.js"]');
  if (!sc) return;
  const url = new URL('kampanya.json', sc.src);
  const $ = k => document.querySelectorAll(`[data-k="${k}"]`);
  const set = (k, text) => $(k).forEach(el => { el.textContent = text; });

  fetch(url, { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(d => {
      const t6 = Number(d.ilk), t3 = Number(d.sonraki), v = Math.max(0, Number(d.verilen) || 0);
      if (!Number.isFinite(t6) || !Number.isFinite(t3) || t6 < 0 || t3 < 0) return;
      const total = t6 + t3;
      const state = !d.basladi ? 'pre' : v >= total ? 'done' : v >= t6 ? 'tier2' : 'live';
      const r6 = Math.max(0, t6 - v);
      const r3 = v < t6 ? t3 : Math.max(0, total - v);

      document.querySelectorAll('.kamp').forEach(el => {
        el.dataset.state = state;
        el.style.setProperty('--p', (total ? Math.min(100, v / total * 100) : 0) + '%');
        el.style.setProperty('--tick', (total ? t6 / total * 100 : 0) + '%');
      });
      if (state !== 'pre') {
        set('r6', S.left(r6));
        set('r3', S.left(r3));
        set('given', S.given(Math.min(v, total), total));
        set('status', S.status[state]);
      }
      $('chip').forEach(el => {
        if (state === 'done') { el.hidden = true; return; }
        el.hidden = false;
        el.textContent = state === 'pre' ? S.pre(t6) : state === 'live' ? S.live(r6) : S.tier2(r3);
      });
    })
    .catch(() => {});
})();