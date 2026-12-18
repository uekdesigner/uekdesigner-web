/* UEK Designer: her sayfada WhatsApp düğmesi ve sayfa başına dön düğmesi (yuzen.js) */
(() => {
  if (document.querySelector('.fx-wa')) return;
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = en
    ? { wa: 'Chat on WhatsApp', top: 'Back to top', msg: 'Hello, I am writing from your website.' }
    : { wa: 'WhatsApp\'tan yaz', top: 'Başa dön', msg: 'Merhaba, web sitenizden yazıyorum.' };

  const wa = document.createElement('a');
  wa.className = 'fx fx-wa';
  wa.href = 'https://wa.me/905438723926?text=' + encodeURIComponent(t.msg);
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  wa.setAttribute('aria-label', t.wa);
  wa.innerHTML = '<span class="ic"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.38 4 15c0 2.3.65 4.45 1.78 6.28L4 29l7.9-1.74A12.03 12.03 0 0 0 16.04 27C22.66 27 28 21.62 28 15S22.66 3 16.04 3Zm0 21.9c-1.4 0-2.77-.37-3.98-1.06l-.3-.17-4.68 1.03 1-4.55-.2-.32A9.9 9.9 0 0 1 6.1 15c0-5.46 4.46-9.9 9.94-9.9S26 9.54 26 15s-4.5 9.9-9.96 9.9Zm5.45-7.43c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.1 4.5.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/></svg></span><span class="tx">' + t.wa + '</span><span class="dot" aria-hidden="true"></span>';

  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'fx fx-top';
  top.setAttribute('aria-label', t.top);
  top.innerHTML = '<span class="ring"><svg class="pr" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="fxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e6aa"/><stop offset=".5" stop-color="#e2b65c"/><stop offset="1" stop-color="#a3762a"/></linearGradient></defs><circle class="bg" cx="24" cy="24" r="22"/><circle class="fg" cx="24" cy="24" r="22"/></svg><svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg></span><span class="tx">' + t.top + '</span>';

  document.body.append(top, wa);
  const fg = top.querySelector('.fg');
  const C = 138.2;
  let tick = false;
  const upd = () => {
    tick = false;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const y = window.scrollY;
    top.classList.toggle('on', y > 360);
    fg.style.strokeDashoffset = String(C * (1 - (max > 0 ? Math.min(1, y / max) : 0)));
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('hashchange', req);
  addEventListener('popstate', req);
  top.addEventListener('click', () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });
  upd();
})();
