/* UEK Designer: menü bağlantıları sayfayı kaydırmadan, bulunduğu yerde açar (sayfalar.js) */
(() => {
  const root = document.documentElement;
  const menu = document.getElementById('menu');

  // Bir kimliğin hangi "sayfada" olduğunu bulur (top = ana sayfa)
  const pageOf = id => {
    if (!id || id === 'top') return 'home';
    const el = document.getElementById(id);
    const pg = el && el.closest('.pg');
    return pg ? pg.dataset.pg : null;
  };

  // Menüde açık sayfanın bağlantısını işaretle
  const mark = pg => {
    if (!menu) return;
    menu.querySelectorAll(':scope > a:not(.btn)').forEach(a => {
      const id = a.getAttribute('href').slice(1);
      const own = pageOf(id);
      const on = id === 'top' ? pg === 'home' : own !== 'home' && own === pg; // Yorumlar bağlantısı ana sayfada ayrıca işaretlenmez
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const dd = menu.querySelector('.dd-btn');
    if (dd) dd.classList.toggle('on', pg === 'uygulamalar');
  };

  // Kaydırma animasyonu olmadan anında konumlan
  const jump = fn => {
    root.style.scrollBehavior = 'auto';
    fn();
    root.style.scrollBehavior = '';
  };

  const show = (id, push) => {
    const pg = pageOf(id);
    if (!pg) return false;                       // bu sayfada olmayan bağlantı: tarayıcıya bırak
    const home = !id || id === 'top';
    root.setAttribute('data-pg', pg);
    mark(pg);
    if (push) {
      const want = home ? '' : '#' + id;
      if (location.hash !== want) history.pushState(null, '', home ? location.pathname + location.search : want);
    }
    const el = home ? null : document.getElementById(id);
    jump(() => {
      if (el && (!el.classList.contains('pg') || (pg === 'home' && !home))) el.scrollIntoView({ block: 'start' }); // Mühür / WinDesign / Yorumlar bölümü
      else window.scrollTo(0, 0);
    });
    return true;
  };

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (show(id, true)) e.preventDefault();
  });

  addEventListener('popstate', () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!show(id, false)) show('top', false);
  });

  mark(root.getAttribute('data-pg') || 'home');
})();
