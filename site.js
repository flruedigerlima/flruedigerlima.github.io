/* site.js — comportamento compartilhado por index.html e cases.html */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* Navbar ganha fundo/borda ao sair do topo */
  const nav = $('#siteNav');
  const updateNav = () => nav && nav.classList.toggle('scrolled', scrollY > 24);
  updateNav(); addEventListener('scroll', updateNav, { passive: true });

  /* Barra de progresso de rolagem */
  let sp = $('#sp');
  if (!sp) { sp = document.createElement('div'); sp.id = 'sp'; document.body.prepend(sp); }
  const progress = () => sp.style.setProperty('--sp', scrollY / Math.max(1, root.scrollHeight - innerHeight));
  addEventListener('scroll', progress, { passive: true }); progress();

  /* Revela elementos conforme entram na tela */
  const ro = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => ro.observe(el));

  /* Menu mobile fecha depois de navegar */
  $$('#mainNav .nav-link').forEach(l => l.addEventListener('click', () => {
    const m = $('#mainNav');
    if (m && m.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(m).hide();
  }));

  /* Link ativo: a página atual (ex.: CASES em cases.html) e a seção visível */
  const links = $$('#mainNav .nav-link');
  const url = l => new URL(l.getAttribute('href'), location.href);
  const samePage = links.filter(l => url(l).pathname === location.pathname);
  const pageLink = samePage.find(l => !url(l).hash) || null;
  const byId = new Map(samePage.filter(l => url(l).hash).map(l => [decodeURIComponent(url(l).hash.slice(1)), l]));
  const mark = a => links.forEach(l => { const on = l === a; l.classList.toggle('active', on); on ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
  mark(pageLink);
  if (byId.size) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(byId.get(e.target.id) || pageLink); }), { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach(s => io.observe(s));
  }

  /* Brilho que segue o cursor nos cards */
  $$('.about-card,.stack-panel,.project-card,.book-card,.contact-box,.case,.cs-mini,.fl,.pc').forEach(el => {
    el.classList.add('fx');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* Tema claro/escuro (mesma preferência nas duas páginas) */
  const tt = $('#themeToggle'), ti = $('#themeIcon');
  const applyTheme = t => {
    root.setAttribute('data-theme', t);
    if (ti) ti.className = t === 'light' ? 'bi bi-moon-stars-fill' : 'bi bi-sun-fill';
    if (tt) { const label = t === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'; tt.setAttribute('aria-label', label); tt.setAttribute('title', label); }
  };
  let saved = null; try { saved = localStorage.getItem('portfolio-theme'); } catch (e) { }
  applyTheme(saved === 'light' ? 'light' : 'dark');
  if (tt) tt.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', next); } catch (e) { }
    applyTheme(next);
  });

  /* Ano no rodapé */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
