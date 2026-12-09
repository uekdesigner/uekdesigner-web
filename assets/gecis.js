/* UEK Designer: kaydırınca belirme ve şerit yüksekliği (gecis.js) */
(() => {
  const root = document.documentElement;

  // Bayraklı şerit varsa menü onun altından başlasın
  const fb = document.querySelector('.flagbar');
  if (fb) {
    const set = () => root.style.setProperty('--fbh', fb.offsetHeight + 'px');
    set();
    addEventListener('resize', set);
    if (window.ResizeObserver) new ResizeObserver(set).observe(fb);
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const SEL = '.shead,.tile,.plan,.cmp,.steps>li,.how>li,.faq details,.fshot,.gz-shot,.kamp,.cpanel,.cf';
  const items = [...document.querySelectorAll(SEL)].filter(el => !el.closest('.hero,.mh'));
  const nested = new Set(items.filter(el => el.parentElement.closest(SEL)));
  const targets = items.filter(el => !nested.has(el));
  const vh = innerHeight;
  const perParent = new Map();

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    io.unobserve(el);
    el.classList.add('rv-in');
    // Animasyon bitince sınıfları kaldır: üzerine gelince yükselme akıcı kalsın
    setTimeout(() => el.classList.remove('rv', 'rv-in'), 1300);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach(el => {
    if (el.getBoundingClientRect().top < vh * 0.9) return; // ekranda olan hiç gizlenmez
    const n = perParent.get(el.parentElement) || 0;
    perParent.set(el.parentElement, n + 1);
    el.style.setProperty('--rv-d', Math.min(n * 80, 400) + 'ms');
    el.classList.add('rv');
    io.observe(el);
  });

  // Geri/ileri ile önbellekten dönünce her şey görünür olsun
  addEventListener('pageshow', e => {
    if (e.persisted) document.querySelectorAll('.rv').forEach(el => el.classList.remove('rv', 'rv-in'));
  });
})();