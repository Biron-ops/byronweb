/* BYRONWEB · idioma (ES/EN) y tema (oscuro/claro) */
(() => {
  const d = document.documentElement;

  // Textos en inglés. El español se toma del propio HTML.
  const EN = {
    'x.cta': 'Get a proposal', 'x.cta2': 'Get a proposal →', 'x.eyebrow': 'International digital agency',
    'x.h1': 'Digital experiences. <span>Built for growth.</span>', 'x.ver': 'View our work',
    'x.n2': '02 — Services', 'x.n3': '03 — Selected work', 'x.n4': '04 — Why BYRONWEB', 'x.n5': '05 — Process', 'x.n6': '06 — Contact',
    'x.scroll': 'Scroll', 'x.pie': 'Digital experiences. Built for growth.',
    'x.pest': 'Studio', 'x.ptra': 'Work', 'x.ppro': 'Process', 'x.pcon': 'Contact', 'x.pofi': 'Offices',
    'nav.home': 'BYRONWEB, home', 'nav.estudio': 'Studio', 'nav.servicios': 'Services', 'nav.trabajo': 'Work', 'nav.proceso': 'Process',
    'nav.tema': 'Light or dark background',
    'h.lead': 'Strategy, design and web development for companies and entrepreneurs who want to grow in any market.',
    'map.aria': 'Interactive world map made of dots',
    'map.pista': 'Hover over a country · click to select it',
    'map.sel': 'Selection', 'map.cargando': 'Loading map…',
    'i1.k': '// 01 — One team',
    'i1.t': 'Strategy, design and engineering. <span>At the same table.</span>',
    'i1.p': 'You work directly with the people who design and build your website, from the first meeting to launch.',
    'i2.t': 'International <span>and bilingual projects.</span>',
    'i2.p': 'We adapt to your preferred language.',
    'i3.k': '// 03 — Identity',
    'i3.t': 'Your website, <span>tailored to your own identity.</span>',
    'i3.p': 'We design every site around your brand, your style and the way you communicate.',
    'e.num': '01 — Studio',
    'e.t': 'We don’t make pages. <span>We build growth.</span>',
    'e.lead': 'BYRONWEB brings together strategy, design and engineering to turn ideas and businesses into high-impact digital experiences: the precision of an architecture studio with the speed of a tech company.',
    'f1.k': 'What we do', 'f1.p': 'Web development, digital design and online technology solutions.',
    'f2.k': 'Who for', 'f2.p': 'Companies, brands, independent professionals and entrepreneurs.',
    'f3.k': 'Where', 'f3.p': 'From Europe to the world.',
    'f4.k': 'How', 'f4.p': 'Premium, results-driven design you can measure.',
    's.t': 'Six services. <span>One accountable team.</span>',
    's1.t': 'Web development', 's1.p': 'Custom code, fast and scalable, with CMS and integrations.',
    's2.t': 'UX/UI design', 's2.p': 'Research, prototypes and design systems that grow with your product.',
    's3.p': 'Campaign pages built to convert, with analytics from day one.',
    's4.t': 'Corporate websites', 's4.p': 'Multilingual institutional presence, with international SEO and accessibility.',
    's5.t': 'Online stores', 's5.p': 'Multi-currency e-commerce with secure payments and global logistics.',
    's6.t': 'Optimization', 's6.p': 'Performance, security, SEO and monthly maintenance.',
    'w.t': 'We adapt to your industry. <span>Websites with their own identity.</span>',
    'w.ver': 'View site →',
    'w1.k': 'Food &amp; dining', 'w1.p': 'Signature restaurant with online bookings and a tasting menu.',
    'w2.p': 'Seafront villas with property search and viewing scheduler.',
    'w3.k': 'Health &amp; aesthetics', 'w3.p': 'Dermatology clinic with appointment booking.',
    'w4.p': 'E-bike store with product pages and test rides.',
    'w5.p': 'Law firm with private online consultations.',
    'd.t': 'What sets us apart.',
    'd1.t': 'Senior team', 'd1.p': 'No middlemen. You work with the people who design and code.',
    'd2.t': 'Fixed price', 'd2.p': 'Budget and timeline locked in before we start.',
    'd3.t': 'Performance', 'd3.p': 'Light, fast websites, measured with Lighthouse on every delivery.',
    'd4.t': 'Growth partner', 'd4.p': 'We measure, iterate and optimize after launch.',
    'p.t': 'Your brand, your identity and your website <span>in 5 days.</span>',
    'p1.k': 'Day 1', 'p1.p': 'Brief, goals, audience and competition.',
    'p2.k': 'Day 2', 'p2.t': 'Brand', 'p2.p': 'Concept, name and logo.',
    'p3.k': 'Day 3', 'p3.p': 'Colors, typography, tone and brand guidelines.',
    'p4.k': 'Day 4', 'p4.t': 'Website', 'p4.p': 'Design and development of your site with your new identity.',
    'p5.k': 'Day 5', 'p5.p': 'Final tweaks and your website live.',
    'g.k': 'Global reach',
    'g.t': 'Where is your <em>next client?</em>',
    'c.t': 'Ready to grow online?',
    'c.lead': 'Tell us what you want to achieve. We’ll send you a proposal with scope, price and timeline.',
    'c.of': 'We serve',
    'fm.t': 'Request a quote', 'fm.nombre': 'Name', 'fm.empresa': 'Company',
    'fm.nombre.ph': 'Your name', 'fm.empresa.ph': 'Optional', 'fm.email.ph': 'you@company.com',
    'fm.necesitas': 'What do you need?', 'fm.corp': 'Corporate website', 'fm.mant': 'Maintenance',
    'fm.mensaje': 'Message', 'fm.mensaje.ph': 'Tell us about your project, goals and timeline…',
    'fm.enviar': 'Send request →',
    'wa.aria': 'Message us on WhatsApp'
  };

  // Textos que solo usa JavaScript (en los dos idiomas)
  const JS = {
    es: {
      'form.revisa': 'Revisa los campos marcados.', 'form.enviando': 'Enviando…',
      'form.ok': 'Gracias. Te respondemos con una propuesta muy pronto.',
      'form.error': 'No pudimos enviarlo ahora. Escríbenos por email.',
      'map.toca': 'Toca un país para seleccionarlo', 'map.error': 'No se pudo cargar el mapa.',
      'meta.desc': 'BYRONWEB es una agencia digital que une estrategia, diseño e ingeniería para transformar ideas y negocios en experiencias digitales de alto impacto.'
    },
    en: {
      'form.revisa': 'Please check the highlighted fields.', 'form.enviando': 'Sending…',
      'form.ok': 'Thank you. We’ll get back to you with a proposal very soon.',
      'form.error': 'We couldn’t send it right now. Please email us.',
      'map.toca': 'Tap a country to select it', 'map.error': 'The map could not be loaded.',
      'meta.desc': 'BYRONWEB is a digital agency that brings together strategy, design and engineering to turn ideas and businesses into high-impact digital experiences.'
    }
  };

  // Guardamos el español original de cada elemento
  const ES = {};
  const nodos = {
    html: [...document.querySelectorAll('[data-i18n]')],
    ph: [...document.querySelectorAll('[data-i18n-ph]')],
    aria: [...document.querySelectorAll('[data-i18n-aria]')]
  };
  nodos.html.forEach(el => { const k = el.dataset.i18n; if (!(k in ES)) ES[k] = el.innerHTML; });
  nodos.ph.forEach(el => { ES[el.dataset.i18nPh] = el.getAttribute('placeholder'); });
  nodos.aria.forEach(el => { ES[el.dataset.i18nAria] = el.getAttribute('aria-label'); });

  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const metaDesc = document.querySelector('meta[name="description"]');

  function t(k) {
    const l = d.lang === 'en' ? 'en' : 'es';
    if (JS[l][k] != null) return JS[l][k];
    return l === 'en' ? (EN[k] != null ? EN[k] : ES[k]) : ES[k];
  }

  function aplicarIdioma(l, avisar) {
    d.lang = l;
    nodos.html.forEach(el => { const v = t(el.dataset.i18n); if (v != null) el.innerHTML = v; });
    nodos.ph.forEach(el => { const v = t(el.dataset.i18nPh); if (v != null) el.setAttribute('placeholder', v); });
    nodos.aria.forEach(el => { const v = t(el.dataset.i18nAria); if (v != null) el.setAttribute('aria-label', v); });
    if (metaDesc) metaDesc.setAttribute('content', t('meta.desc'));
    document.querySelectorAll('[data-lang-tog] [data-l]').forEach(s => s.classList.toggle('on', s.dataset.l === l));
    if (avisar) dispatchEvent(new CustomEvent('bw:idioma', { detail: l }));
  }

  function aplicarTema(tema, avisar) {
    d.setAttribute('data-theme', tema);
    const mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', tema === 'light' ? '#F3F5F6' : '#080B0F');
    if (avisar) dispatchEvent(new CustomEvent('bw:tema', { detail: tema }));
  }

  window.BW = {
    t,
    idioma: () => (d.lang === 'en' ? 'en' : 'es'),
    tema: () => (d.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
  };

  document.querySelectorAll('[data-lang-tog]').forEach(b => b.addEventListener('click', () => {
    const l = BW.idioma() === 'es' ? 'en' : 'es';
    guardar('bw-idioma', l); aplicarIdioma(l, true);
  }));
  document.querySelectorAll('[data-theme-tog]').forEach(b => b.addEventListener('click', () => {
    const tm = BW.tema() === 'dark' ? 'light' : 'dark';
    guardar('bw-tema', tm); aplicarTema(tm, true);
  }));

  aplicarIdioma(BW.idioma(), false);
  aplicarTema(BW.tema(), false);
})();
