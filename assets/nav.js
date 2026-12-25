{
/* Menü */
const nav = document.getElementById('nav');
const burger = nav.querySelector('.burger');
const closeMenu = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });
nav.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
const stick = () => nav.classList.toggle('stuck', window.scrollY > 40);
stick(); window.addEventListener('scroll', stick, { passive: true });

/* Kart ışığı */
document.querySelectorAll('.tile').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  el.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));
}

/* Uygulamalar açılır menüsü */
{
document.querySelectorAll('.dd').forEach(dd => {
  const btn = dd.querySelector('.dd-btn');
  const set = o => { dd.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', () => set(!dd.classList.contains('open')));
  dd.querySelectorAll('.dd-menu a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
});
}

/* Üyelik çekmecesi */
document.head.append(Object.assign(document.createElement('script'), { src: '/assets/hesap.js' }));
