/* Ziyaretçi yorumları: onaylı yorumları listeler, yeni yorumu onaya gönderir (yorumlar.js) */
(() => {
  const form = document.getElementById('yr-form');
  const list = document.getElementById('yr-list');
  if (!form || !list) return;

  const en = (document.documentElement.lang || 'tr').slice(0, 2) === 'en';
  const T = en ? {
    loading: 'Loading comments…',
    none: 'No comments yet. Be the first to write one.',
    loadErr: 'Comments could not be loaded right now.',
    sending: 'Sending…',
    ok: 'Thank you! Your comment was received and will appear here once approved.',
    name: 'Please enter your name (2–60 characters).',
    text: 'Your comment must be 5–600 characters.',
    rating: 'Please rate with stars (1–5).',
    reviews: n => (n === 1 ? '1 review' : n + ' reviews'),
    stars: n => n + ' out of 5',
    link: 'Comments containing links are not accepted.',
    rate: 'You have sent too many comments. Please try again later.',
    other: 'The comment could not be sent. Please try again later.',
    locale: 'en-GB'
  } : {
    loading: 'Yorumlar yükleniyor…',
    none: 'Henüz yayınlanmış yorum yok. İlk yorumu siz yazın.',
    loadErr: 'Yorumlar şu an yüklenemedi.',
    sending: 'Gönderiliyor…',
    ok: 'Teşekkürler! Yorumunuz alındı; onaylandıktan sonra burada görünecek.',
    name: 'Lütfen adınızı yazın (2-60 karakter).',
    text: 'Yorumunuz 5-600 karakter arasında olmalı.',
    rating: 'Lütfen yıldız vererek puanlayın (1-5).',
    reviews: n => n + ' değerlendirme',
    stars: n => '5 üzerinden ' + n,
    link: 'Bağlantı içeren yorumlar kabul edilmiyor.',
    rate: 'Çok sık yorum gönderdiniz. Lütfen biraz sonra tekrar deneyin.',
    other: 'Yorum şu an gönderilemedi. Lütfen daha sonra tekrar deneyin.',
    locale: 'tr-TR'
  };

  const msg = document.getElementById('yr-msg');
  const btn = document.getElementById('yr-send');
  const sum = document.getElementById('yr-sum');
  const stars = n => {
    const s = document.createElement('span');
    const on = document.createElement('span');
    const off = document.createElement('span');
    s.className = 'yrating';
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', T.stars(n));
    on.className = 'yon'; on.textContent = '★'.repeat(n);
    off.className = 'yoff'; off.textContent = '★'.repeat(5 - n);
    s.append(on, off);
    return s;
  };
  const say = (text, state) => {
    msg.textContent = text;
    if (state) msg.dataset.s = state; else delete msg.dataset.s;
  };
  const note = text => {
    const li = document.createElement('li');
    li.className = 'yempty';
    li.textContent = text;
    list.replaceChildren(li);
  };

  const load = () =>
    fetch('/api/comments', { headers: { accept: 'application/json' } })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => {
        if (d.summary && d.summary.count) {
          const a = document.createElement('b');
          a.textContent = String(d.summary.avg).replace('.', en ? '.' : ',');
          sum.replaceChildren(stars(Math.round(d.summary.avg)), a, document.createTextNode(' / 5 · ' + T.reviews(d.summary.count)));
          sum.hidden = false;
        }
        if (!d.comments.length) return note(T.none);
        list.replaceChildren(...d.comments.map(c => {
          const li = document.createElement('li');
          const head = document.createElement('div');
          const b = document.createElement('b');
          const t = document.createElement('time');
          const p = document.createElement('p');
          head.className = 'yhead';
          b.textContent = c.name;
          t.dateTime = c.created_at;
          t.textContent = new Date(c.created_at).toLocaleDateString(T.locale, { year: 'numeric', month: 'long', day: 'numeric' });
          p.textContent = c.text;
          head.append(b, t);
          if (c.rating) head.append(stars(c.rating));
          li.append(head, p);
          return li;
        }));
      })
      .catch(() => note(T.loadErr));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ad = form.elements.ad.value.trim();
    const yorum = form.elements.yorum.value.trim();
    const puan = Number((form.querySelector('input[name=puan]:checked') || {}).value || 0);
    if ([...ad].length < 2 || [...ad].length > 60) return say(T.name, 'err');
    if ([...yorum].length < 5 || [...yorum].length > 600) return say(T.text, 'err');
    if (!puan) return say(T.rating, 'err');

    btn.disabled = true;
    say(T.sending);
    fetch('/api/comments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ad, yorum, puan, web: form.elements.web.value, lang: en ? 'en' : 'tr' })
    })
      .then(r => r.json().catch(() => ({})).then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) { form.reset(); return say(T.ok, 'ok'); }
        say(T[d.error] && ['name', 'text', 'rating', 'link', 'rate'].includes(d.error) ? T[d.error] : T.other, 'err');
      })
      .catch(() => say(T.other, 'err'))
      .finally(() => { btn.disabled = false; });
  });

  note(T.loading);
  load();
})();
