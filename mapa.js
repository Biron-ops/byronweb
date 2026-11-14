/* BYRONWEB · Planisferio de puntos con efecto morph (sección #mundo) */
(() => {
  const caja = document.getElementById('mundoMapa');
  if (!caja) return;
  const cv = caja.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const tip = caja.querySelector('.mundo-tip');
  const tipNombre = tip.querySelector('span');
  const tipCodigo = tip.querySelector('small');
  const selNombre = caja.querySelector('.mundo-sel b');
  const aviso = caja.querySelector('.mundo-aviso');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tactil = matchMedia('(hover: none)').matches;
  const pista = document.querySelector('[data-pista]');
  const T = (k, alt) => (window.BW ? BW.t(k) : alt);
  const lang = () => (window.BW ? BW.idioma() : 'es');
  const ponerPista = () => { if (tactil && pista) pista.textContent = T('map.toca', 'Toca un país para seleccionarlo'); };
  ponerPista();

  const LIBS = [
    'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/topojson/3.0.2/topojson.min.js'
  ];
  const DATOS = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json';

  /* ---------- Nombres en español ---------- */
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  let en2code = null, esDN = null, enDN = null;
  function prepararNombres() {
    enDN = new Intl.DisplayNames(['en'], { type: 'region' });
    esDN = new Intl.DisplayNames(['es'], { type: 'region' });
    en2code = {};
    const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (const a of L) for (const b of L) {
      const c = a + b;
      try { const n = enDN.of(c); if (n && n !== c) en2code[norm(n)] = c; } catch (e) {}
    }
  }
  const alias = {
    'United States of America':'US','Dem. Rep. Congo':'CD','Congo':'CG','Central African Rep.':'CF',
    'Bosnia and Herz.':'BA','S. Sudan':'SS','Dominican Rep.':'DO','Eq. Guinea':'GQ','W. Sahara':'EH',
    'Fr. S. Antarctic Lands':'TF','Solomon Is.':'SB','Falkland Is.':'FK','Macedonia':'MK','North Macedonia':'MK',
    'Myanmar':'MM','Turkey':'TR','Palestine':'PS','Trinidad and Tobago':'TT','Czechia':'CZ','Kosovo':'XK',
    'Timor-Leste':'TL','Côte d\'Ivoire':'CI','eSwatini':'SZ','Bahamas':'BS','Gambia':'GM'
  };
  const sinCodigo = { 'N. Cyprus':['Chipre del Norte','Northern Cyprus'], 'Somaliland':['Somalilandia','Somaliland'] };
  function nombrar(en) {
    if (sinCodigo[en]) return { es: sinCodigo[en][0], en: sinCodigo[en][1], code: '' };
    const code = alias[en] || en2code[norm(en)];
    if (!code) return { es: en, en, code: '' };
    let es = en, ing = en;
    try { es = esDN.of(code) || en; ing = enDN.of(code) || en; } catch (e) {}
    return { es, en: ing, code };
  }
  const nombre = k => paises[k][lang()] || paises[k].es;

  /* ---------- Paleta BYRONWEB ---------- */
  // Oscuro: turquesa → Deep Teal → Tech Grey; al activar, Turquoise pleno con brillo.
  // Claro: Deep Teal → turquesa medio → grafito, sobre Paper.
  const PALETAS = {
    dark:  { stops: [[0,196,184],[0,122,115],[104,116,127]], activo: [40,255,240], nucleo: '#F3F5F6', glow: '0,214,201', alfa: 0.9 },
    light: { stops: [[0,150,140],[0,122,115],[78,90,101]], activo: [0,196,184], nucleo: '#FFFFFF', glow: '0,170,160', alfa: 0.85 }
  };
  let PAL = PALETAS.dark, STOPS = PAL.stops, ACTIVO = PAL.activo, NUCLEO = PAL.nucleo;
  const NB = 28;
  function grad(u) {
    u = Math.min(1, Math.max(0, u));
    const s = u < .5 ? 0 : 1, f = u < .5 ? u / .5 : (u - .5) / .5;
    const a = STOPS[s], b = STOPS[s + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  let colBalde = [], uPais = [];
  function aplicarPaleta() {
    PAL = PALETAS[window.BW && BW.tema() === 'light' ? 'light' : 'dark'];
    STOPS = PAL.stops; ACTIVO = PAL.activo; NUCLEO = PAL.nucleo;
    colBalde = Array.from({ length: NB }, (_, i) => {
      const c = grad(i / (NB - 1)); return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    });
    colPais = uPais.map(u => grad(u));
  }

  /* ---------- Estado ---------- */
  let feats = [], paises = [];
  let W = 0, H = 0, DPR = 1, sp = 6, cx = 0, cy = 0, maxd = 1;
  let pick = null, N = 0, hx, hy, sx, sy, px, py, ph, sz, dl, ci;
  let baldes = [], porPais = [], centro = [], colPais = [];
  let amt, esc, hover = -1, sel = -1;
  let tInicio = 0, introHecha = false, visible = false, corriendo = false, listo = false;

  function construir() {
    W = caja.clientWidth; H = caja.clientHeight;
    DPR = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);

    const movil = W < 700;
    const pad = movil ? 10 : 32;
    const abajo = H - (movil ? 34 : 40);
    const fc = { type: 'FeatureCollection', features: feats };
    const proj = d3.geoNaturalEarth1().fitExtent([[pad, pad], [W - pad, abajo]], fc);

    // Canvas oculto: cada país con un color único para saber qué país hay en cada píxel
    const pc = document.createElement('canvas');
    pc.width = W; pc.height = H;
    const pctx = pc.getContext('2d', { willReadFrequently: true });
    const ruta = d3.geoPath(proj, pctx);
    feats.forEach((f, i) => {
      const id = i + 1;
      pctx.fillStyle = `rgb(${id},${(id * 97) % 256},0)`;
      pctx.beginPath(); ruta(f); pctx.fill();
    });
    pick = pctx.getImageData(0, 0, W, H).data;

    const ruta2 = d3.geoPath(proj);
    centro = feats.map(f => {
      if (f.geometry.type === 'MultiPolygon') {
        let mejor = null, area = -1;
        for (const coords of f.geometry.coordinates) {
          const g = { type: 'Polygon', coordinates: coords };
          const a = ruta2.area(g);
          if (a > area) { area = a; mejor = g; }
        }
        return ruta2.centroid(mejor);
      }
      return ruta2.centroid(f);
    });

    sp = Math.max(2.9, Math.min(7, W / 235));
    const X = [], Y = [], C = [];
    let fila = 0;
    for (let y = pad; y < abajo; y += sp, fila++) {
      for (let x = pad + (fila % 2 ? sp / 2 : 0); x < W - pad; x += sp) {
        const k = idxEn(x, y);
        if (k >= 0) { X.push(x); Y.push(y); C.push(k); }
      }
    }
    const cuenta = new Int32Array(feats.length);
    C.forEach(k => cuenta[k]++);
    feats.forEach((f, k) => {
      const c = centro[k];
      if (!cuenta[k] && c && isFinite(c[0])) { X.push(c[0]); Y.push(c[1]); C.push(k); }
    });

    N = X.length;
    hx = Float32Array.from(X); hy = Float32Array.from(Y); ci = Int32Array.from(C);
    px = new Float32Array(N); py = new Float32Array(N);
    sx = new Float32Array(N); sy = new Float32Array(N);
    ph = new Float32Array(N); sz = new Float32Array(N); dl = new Float32Array(N);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < N; i++) { minX = Math.min(minX, hx[i]); maxX = Math.max(maxX, hx[i]); minY = Math.min(minY, hy[i]); maxY = Math.max(maxY, hy[i]); }
    cx = (minX + maxX) / 2; cy = (minY + maxY) / 2;
    maxd = Math.hypot(maxX - cx, maxY - cy) || 1;

    const cajas = Array.from({ length: NB }, () => []);
    porPais = Array.from({ length: feats.length }, () => []);
    const suma = feats.map(() => [0, 0]);
    for (let i = 0; i < N; i++) {
      const ang = Math.random() * Math.PI * 2, r = (0.35 + Math.random() * 0.9) * maxd;
      sx[i] = cx + Math.cos(ang) * r; sy[i] = cy + Math.sin(ang) * r * 0.7;
      ph[i] = Math.random() * 0.9;
      sz[i] = 0.82 + Math.random() * 0.36;
      dl[i] = Math.random() * 0.9 + (Math.hypot(hx[i] - cx, hy[i] - cy) / maxd) * 0.5;
      const u = ((hx[i] - minX) / (maxX - minX || 1)) * 0.78 + ((hy[i] - minY) / (maxY - minY || 1)) * 0.22;
      cajas[Math.min(NB - 1, Math.floor(u * NB))].push(i);
      porPais[ci[i]].push(i);
      const s = suma[ci[i]];
      s[0] += u; s[1]++;
    }
    baldes = cajas.map(a => Int32Array.from(a));
    uPais = suma.map(s => (s[1] ? s[0] / s[1] : 0.5));
    aplicarPaleta();
  }

  function idxEn(x, y) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return -1;
    const o = (y * W + x) * 4, r = pick[o], g = pick[o + 1], bl = pick[o + 2], a = pick[o + 3];
    if (a < 255 || !r || bl || g !== (r * 97) % 256) return -1;
    return r - 1;
  }

  function paisEn(x, y) {
    if (sel >= 0 && centro[sel]) {
      const c = centro[sel], k = esc[sel];
      if (idxEn(c[0] + (x - c[0]) / k, c[1] + (y - c[1]) / k) === sel) return sel;
    }
    let k = idxEn(x, y);
    if (k >= 0) return k;
    const R = tactil ? sp * 2.4 : sp * 1.3;
    for (let r = 2; r <= R; r += 2) {
      for (let a = 0; a < 8; a++) {
        k = idxEn(x + Math.cos(a * Math.PI / 4) * r, y + Math.sin(a * Math.PI / 4) * r);
        if (k >= 0) return k;
      }
    }
    return -1;
  }

  /* ---------- Animación ---------- */
  const ease = t => 1 - Math.pow(1 - t, 3);
  const TAU = Math.PI * 2;

  function cuadro(now) {
    if (!visible) { corriendo = false; return; }
    const t = (now - tInicio) / 1000;

    const ciclo = t * TAU / 12;
    const pulso = Math.pow(0.5 - 0.5 * Math.cos(ciclo), 3);
    let A = sp * 0.07 + sp * 0.95 * pulso;
    let giro = 0.045 * pulso * (Math.sin(ciclo * 0.5) >= 0 ? 1 : -1);
    if (reducir) { A *= 0.25; giro *= 0.2; }

    for (let k = 0; k < amt.length; k++) {
      const meta = (k === hover || k === sel) ? 1 : 0;
      amt[k] += (meta - amt[k]) * 0.14;
      if (amt[k] < 0.001) amt[k] = 0;
      const metaE = k === sel ? 1.17 : 1;
      esc[k] += (metaE - esc[k]) * 0.11;
      if (Math.abs(esc[k] - 1) < 0.0005) esc[k] = 1;
    }

    const intro = !introHecha;
    let todos = true;
    for (let i = 0; i < N; i++) {
      const k = ci[i];
      let x = hx[i], y = hy[i];
      const e = esc[k];
      if (e !== 1) { const c = centro[k]; x = c[0] + (x - c[0]) * e; y = c[1] + (y - c[1]) * e; }

      const dx = x - cx, dy = y - cy;
      const th = giro * (1 - 0.55 * Math.hypot(dx, dy) / maxd);
      if (th) { const cs = Math.cos(th), sn = Math.sin(th); x = cx + dx * cs - dy * sn; y = cy + dx * sn + dy * cs; }

      const quieto = 1 - 0.7 * amt[k];
      const p = ph[i];
      x += (Math.sin(hy[i] * 0.012 + t * 0.55 + p) + Math.sin(hx[i] * 0.006 - t * 0.33)) * A * 0.5 * quieto;
      y += (Math.cos(hx[i] * 0.010 + t * 0.48 + p * 1.3) + Math.cos(hy[i] * 0.007 + t * 0.29)) * A * 0.5 * quieto;

      if (intro) {
        const q = Math.min(1, Math.max(0, (t - dl[i]) / 1.9));
        if (q < 1) {
          todos = false;
          const f = ease(q), ang = (1 - f) * 1.6;
          const ox = sx[i] - cx, oy = sy[i] - cy;
          const rx = cx + ox * Math.cos(ang) - oy * Math.sin(ang);
          const ry = cy + ox * Math.sin(ang) + oy * Math.cos(ang);
          x = rx + (x - rx) * f; y = ry + (y - ry) * f;
        }
      }
      px[i] = x; py[i] = y;
    }
    if (intro && todos) introHecha = true;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const r0 = sp * 0.29;
    const alfaIntro = intro ? Math.min(1, t / 0.8) : 1;

    ctx.globalAlpha = PAL.alfa * alfaIntro;
    for (let b = 0; b < NB; b++) {
      const lista = baldes[b];
      if (!lista.length) continue;
      ctx.beginPath();
      for (let j = 0; j < lista.length; j++) {
        const i = lista[j];
        if (amt[ci[i]] > 0.02) continue;
        const r = r0 * sz[i];
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, TAU);
      }
      ctx.fillStyle = colBalde[b];
      ctx.fill();
    }

    for (let k = 0; k < amt.length; k++) {
      const a = amt[k];
      if (a <= 0.02) continue;
      const lista = porPais[k];
      const base = colPais[k];
      const c = base.map((v, n) => (v + (ACTIVO[n] - v) * a) | 0);
      ctx.globalAlpha = alfaIntro;
      ctx.shadowColor = `rgba(${PAL.glow},${0.75 * a})`;
      ctx.shadowBlur = 18 * a;
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.beginPath();
      for (const i of lista) {
        const r = r0 * sz[i] * (1 + 0.38 * a);
        ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, TAU);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.8 * a;
      ctx.fillStyle = NUCLEO;
      ctx.beginPath();
      for (const i of lista) {
        const r = r0 * sz[i] * 0.42;
        ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(cuadro);
  }

  function arrancarLoop() {
    if (!listo || !visible || corriendo) return;
    if (!tInicio) tInicio = performance.now();
    corriendo = true;
    requestAnimationFrame(cuadro);
  }

  /* ---------- Interacción ---------- */
  function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function mostrarTip(k, x, y) {
    if (k < 0) { tip.classList.remove('on'); return; }
    tipNombre.textContent = nombre(k);
    tipCodigo.textContent = paises[k].code;
    const m = 90;
    tip.style.left = Math.min(W - m, Math.max(m, x)) + 'px';
    tip.style.top = Math.max(56, y) + 'px';
    tip.classList.add('on');
  }
  function actualizarSel() {
    selNombre.textContent = sel >= 0 ? nombre(sel) : '—';
    selNombre.classList.toggle('on', sel >= 0);
  }

  cv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !listo) return;
    const [x, y] = local(e);
    const k = paisEn(x, y);
    hover = k;
    cv.classList.toggle('mano', k >= 0);
    mostrarTip(k, x, y);
  });
  cv.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    hover = -1; mostrarTip(-1); cv.classList.remove('mano');
  });
  cv.addEventListener('pointerdown', e => {
    if (!listo) return;
    const [x, y] = local(e);
    const k = paisEn(x, y);
    sel = (k === sel) ? -1 : k;
    actualizarSel();
    if (e.pointerType !== 'mouse') { hover = sel; mostrarTip(sel, x, y); }
  });

  let tRes;
  addEventListener('resize', () => {
    clearTimeout(tRes);
    tRes = setTimeout(() => {
      if (!listo || (caja.clientWidth === W && caja.clientHeight === H)) return;
      construir(); hover = -1; mostrarTip(-1);
    }, 150);
  });

  /* ---------- Carga diferida: solo cuando la sección se acerca ---------- */
  const cargarScript = src => new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = mal;
    document.head.appendChild(s);
  });

  let cargando = false;
  function cargar() {
    if (cargando) return;
    cargando = true;
    Promise.all([
      LIBS.reduce((p, src) => p.then(() => cargarScript(src)), Promise.resolve()),
      fetch(DATOS).then(r => r.json())
    ]).then(([, topo]) => {
      prepararNombres();
      const fc = topojson.feature(topo, topo.objects.countries);
      feats = fc.features.filter(f => f.properties.name !== 'Antarctica');
      paises = feats.map(f => nombrar(f.properties.name));
      amt = new Float32Array(feats.length);
      esc = new Float32Array(feats.length).fill(1);
      construir();
      listo = true;
      aviso.remove();
      arrancarLoop();
    }).catch(() => { aviso.textContent = T('map.error', 'No se pudo cargar el mapa.'); });
  }

  addEventListener('bw:tema', () => { aplicarPaleta(); });
  addEventListener('bw:idioma', () => {
    ponerPista();
    if (!listo) return;
    actualizarSel();
    if (tip.classList.contains('on') && hover >= 0) tipNombre.textContent = nombre(hover);
  });

  new IntersectionObserver(es => { if (es[0].isIntersecting) cargar(); }, { rootMargin: '800px 0px' }).observe(caja);
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    arrancarLoop();
  }, { threshold: 0.15 }).observe(caja);
})();
