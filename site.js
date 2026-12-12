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

  /* ================= Animações nativas extras ================= */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isEn = () => !!(window.i18n && window.i18n.lang === 'en');

  /* Ícones da stack entram em cascata (o atraso vem de --i) */
  $$('.stack-grid').forEach(g => [...g.children].forEach((t, i) => t.style.setProperty('--i', i)));

  /* Foto do hero inclina e ganha brilho seguindo o cursor */
  const hp = $('#heroPhoto');
  if (hp && fine && !reduce) {
    const fr = $('.hero-photo-frame', hp);
    hp.addEventListener('pointermove', e => {
      const r = fr.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, yy = (e.clientY - r.top) / r.height;
      hp.classList.add('tilting');
      fr.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg');
      fr.style.setProperty('--rx', ((.5 - yy) * 10).toFixed(2) + 'deg');
      fr.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      fr.style.setProperty('--gy', (yy * 100).toFixed(1) + '%');
    });
    hp.addEventListener('pointerleave', () => {
      hp.classList.remove('tilting');
      fr.style.setProperty('--rx', '0deg'); fr.style.setProperty('--ry', '0deg');
    });
  }

  /* Card do avatar: vira entre o avatar Notion Faces e a foto */
  const af = $('#avatarFlip'), ac = $('#avatarCard');
  if (af && ac) {
    af.addEventListener('click', () => {
      ac.classList.remove('peek');
      void ac.offsetWidth; // aplica a saída da "espiadinha" antes de virar, para a transição acontecer
      af.setAttribute('aria-pressed', af.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    // uma "espiadinha" quando o card aparece, para mostrar que ele vira
    if (!reduce) new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect(); ac.classList.add('peek');
      setTimeout(() => ac.classList.remove('peek'), 2300);
    }, { threshold: .7 }).observe(ac);
  }

  /* Cartão de código: digita um resumo em C# quando aparece na tela */
  const codeOut = $('#codeOut');
  if (codeOut) {
    const SNIP = {
      pt: 'var felipe = new Desenvolvedor\n{\n    Cargo   = "Estagiário de desenvolvimento",\n    Empresa = "Concilig",\n    Estudo  = "Técnico em Informática · IFSP",\n    Stack   = ["C#", ".NET", "SQL", "Fluig"],\n    Foco    = "rotinas manuais → ferramentas"\n};',
      en: 'var felipe = new Developer\n{\n    Role    = "Software development intern",\n    Company = "Concilig",\n    Study   = "Computer Technician · IFSP",\n    Stack   = ["C#", ".NET", "SQL", "Fluig"],\n    Focus   = "manual routines → tools"\n};'
    };
    const tokens = src => {
      const out = []; let prev = '';
      src.split(/("[^"]*"|[A-Za-z_]\w*|[{}\[\]=,;])/).forEach(t => {
        if (!t) return;
        let c = '';
        if (t[0] === '"') c = 't-st';
        else if (t === 'var' || t === 'new') c = 't-kw';
        else if (/^[{}\[\]=,;]$/.test(t)) c = 't-pu';
        else if (/^[A-Za-z_]/.test(t)) c = prev === 'new' ? 't-ty' : (/^[A-Z]/.test(t) ? 't-pr' : 't-id');
        out.push([c, t]);
        if (t.trim()) prev = t;
      });
      return out;
    };
    const paint = toks => {
      codeOut.textContent = '';
      toks.forEach(([c, t]) => {
        if (!c) { codeOut.append(t); return; }
        const s = document.createElement('span'); s.className = c; s.textContent = t; codeOut.append(s);
      });
    };
    let run = 0, started = false;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    async function type(instant) {
      const k = ++run, toks = tokens(SNIP[isEn() ? 'en' : 'pt']);
      started = true;
      if (instant || reduce) { paint(toks); return; }
      codeOut.textContent = '';
      for (const [c, t] of toks) {
        let node = document.createTextNode('');
        if (c) { const s = document.createElement('span'); s.className = c; s.append(node); codeOut.append(s); }
        else codeOut.append(node);
        for (const ch of t) {
          if (k !== run) return;
          node.data += ch;
          await sleep(ch === '\n' ? 110 : 14 + Math.random() * 30);
        }
      }
    }
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); type(); } }, { threshold: .45 }).observe($('#codeCard'));
    const rp = $('#codeReplay'); if (rp) rp.addEventListener('click', () => type());
    addEventListener('langchange', () => { if (started) type(true); });
  }

  /* Trajetória: a linha se preenche e as bolinhas acendem conforme a rolagem */
  const tl = $('#timeline');
  if (tl) {
    const items = $$('.timeline-item', tl);
    tl.classList.add('tl-on');
    const upd = () => {
      // primeiro todas as leituras, depois as escritas: assim o navegador não recalcula o layout no meio do quadro
      const r = tl.getBoundingClientRect(), tops = items.map(it => it.offsetTop);
      const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height));
      const at = p * r.height;
      tl.style.setProperty('--tl', p.toFixed(4));
      items.forEach((it, i) => it.classList.toggle('lit', tops[i] + 12 <= at + 1));
    };
    let q = false;
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; upd(); }); } }, { passive: true });
    addEventListener('resize', upd); upd();
  }

  /* Botões "magnéticos": seguem levemente o cursor */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${(dx * .18).toFixed(1)}px, ${(dy * .3 - 3).toFixed(1)}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* Copiar e-mail com confirmação */
  const cp = $('#copyEmail');
  if (cp) cp.addEventListener('click', async () => {
    const lab = $('span', cp), ic = $('i', cp);
    try { await navigator.clipboard.writeText(cp.dataset.copy); }
    catch (e) { location.href = 'mailto:' + cp.dataset.copy; return; }
    cp.classList.add('done'); ic.className = 'bi bi-check2'; lab.textContent = 'E-mail copiado';
    clearTimeout(cp._t);
    cp._t = setTimeout(() => { cp.classList.remove('done'); ic.className = 'bi bi-copy'; lab.textContent = 'Copiar e-mail'; }, 2200);
  });
})();
