(() => {
  const S = window.SITE || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Globo de nodos (3D en canvas, sin librerías) ─────────────────── */
  const cv = document.getElementById("globo");
  const hero = document.querySelector(".hero");
  const momentos = [...document.querySelectorAll(".momento")];
  const prog = document.querySelector(".hero-prog i");
  const hint = document.querySelector(".scroll-hint");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1, p = 0, pSuave = 0, visivel = true;

  const TILT = 24 * Math.PI / 180;
  const rad = (d) => d * Math.PI / 180;
  const vec = (lat, lon) => [Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))];

  // Puntos de la esfera (Fibonacci)
  const N = 900, pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  // Oficinas y mercados
  const C = {
    mad: vec(40.4, -3.7), mia: vec(25.8, -80.2), bue: vec(-34.6, -58.4),
    lon: vec(51.5, -0.1), nyc: vec(40.7, -74), mex: vec(19.4, -99.1), sao: vec(-23.5, -46.6), ber: vec(52.5, 13.4),
  };
  const oficinas = ["mad", "mia", "bue"];
  const arcos = [["mad", "mia"], ["mia", "bue"], ["bue", "mad"], ["mad", "lon"], ["mia", "nyc"], ["mia", "mex"], ["bue", "sao"], ["mad", "ber"], ["nyc", "lon"]];

  const slerp = (a, b, t) => {
    const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const om = Math.acos(d), so = Math.sin(om) || 1;
    const k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so;
    return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
  };

  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  addEventListener("resize", resize);
  resize();

  // Interpolación por tramos para la "cámara"
  const keys = (v, ks) => {
    for (let i = 1; i < ks.length; i++) if (v <= ks[i][0]) {
      const [a, va] = ks[i - 1], [b, vb] = ks[i], t = (v - a) / (b - a);
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      return va + (vb - va) * e;
    }
    return ks[ks.length - 1][1];
  };

  const t0 = performance.now();
  const claro = () => document.documentElement.getAttribute("data-theme") === "light";
  const unSolo = momentos.length === 1;
  const desenhar = (now) => {
    const L = claro();
    pSuave += (p - pSuave) * (reduce ? 1 : 0.08);
    const q = pSuave, movil = W < 760;
    // la cámara recorre el Atlántico: Américas → oficinas → Madrid/Miami/Buenos Aires
    const idle = reduce ? 0 : Math.sin((now - t0) / 9000) * rad(12);
    const rot = -rad(keys(q, [[0, -80], [.45, -20], [.8, -42], [1, -35]])) + idle;
    const cx = W * (movil ? 0.5 : unSolo ? keys(q, [[0, .7], [.5, .64], [1, .66]]) : keys(q, [[0, .66], [.4, .34], [.75, .66], [1, .5]]));
    const cy = H * (movil ? keys(q, [[0, .27], [1, .3]]) : keys(q, [[0, .46], [1, .5]]));
    const R = Math.min(W, H) * (movil ? .34 : .36) * keys(q, [[0, 1], [.5, 1.12], [1, 1.28]]);
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(TILT), st = Math.sin(TILT);
    const proj = (v, lift = 1) => {
      const x = v[0] * cr + v[2] * sr, z = -v[0] * sr + v[2] * cr;
      const y2 = v[1] * ct - z * st, z2 = v[1] * st + z * ct;
      return [cx + x * R * lift, cy - y2 * R * lift, z2];
    };

    ctx.clearRect(0, 0, W, H);

    // Halo
    const g = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.6);
    g.addColorStop(0, L ? "rgba(0,170,160,0.10)" : "rgba(0,214,201,0.10)"); g.addColorStop(1, "rgba(0,214,201,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Meridianos y paralelos finos
    ctx.lineWidth = 1;
    const linea = (fn) => {
      ctx.beginPath(); let prev = false;
      for (let s = 0; s <= 64; s++) {
        const [x, y, z] = proj(fn(s / 64));
        if (z > -0.05) { prev ? ctx.lineTo(x, y) : ctx.moveTo(x, y); prev = true; } else prev = false;
      }
      ctx.stroke();
    };
    ctx.strokeStyle = L ? "rgba(32,40,49,0.14)" : "rgba(137,148,158,0.16)";
    for (let m = 0; m < 12; m++) linea((t) => vec(-90 + t * 180, m * 30));
    for (const lat of [-60, -30, 0, 30, 60]) linea((t) => vec(lat, t * 360));

    // Puntos
    for (const v of pts) {
      const [x, y, z] = proj(v);
      if (z < -0.2) continue;
      const a = z > 0 ? 0.25 + z * 0.55 : 0.08;
      ctx.fillStyle = L ? `rgba(32,40,49,${(a * 0.8).toFixed(3)})` : `rgba(183,192,199,${a.toFixed(3)})`;
      const s = z > 0 ? 1.1 + z * 0.7 : 0.8;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    // Arcos turquesa: aparecen a medida que avanza el scroll
    const mostrar = 0.25 + q * arcos.length;
    arcos.forEach(([a, b], i) => {
      const parte = Math.min(1, Math.max(0, mostrar - i));
      if (parte <= 0) return;
      const A = C[a], B = C[b], dist = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
      const alto = 0.12 + dist * 0.12;
      ctx.beginPath(); let prev = false;
      const pasos = 48;
      for (let s = 0; s <= pasos * parte; s++) {
        const t = s / pasos, [x, y, z] = proj(slerp(A, B, t), 1 + Math.sin(Math.PI * t) * alto);
        if (z > -0.15) { prev ? ctx.lineTo(x, y) : ctx.moveTo(x, y); prev = true; } else prev = false;
      }
      const principal = oficinas.includes(a) && oficinas.includes(b);
      ctx.strokeStyle = L ? (principal ? "rgba(0,122,115,0.95)" : "rgba(0,150,140,0.5)") : (principal ? "rgba(0,214,201,0.95)" : "rgba(0,214,201,0.45)");
      ctx.lineWidth = principal ? 1.6 : 1;
      ctx.stroke();
      // pulso que viaja por el arco
      if (!reduce && parte >= 1) {
        const t = ((now / 2600) + i * 0.37) % 1;
        const [x, y, z] = proj(slerp(A, B, t), 1 + Math.sin(Math.PI * t) * alto);
        if (z > 0) { ctx.fillStyle = L ? "#007A73" : "#B3F3EF"; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
      }
    });

    // Ciudades
    for (const k in C) {
      const [x, y, z] = proj(C[k]);
      if (z < 0) continue;
      const of = oficinas.includes(k);
      if (of) {
        const pulso = reduce ? 0.5 : (Math.sin(now / 600 + x) + 1) / 2;
        ctx.strokeStyle = L ? `rgba(0,122,115,${(0.5 - pulso * 0.4).toFixed(2)})` : `rgba(0,214,201,${(0.5 - pulso * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 6 + pulso * 8, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = L ? (of ? "#007A73" : "rgba(0,122,115,0.6)") : (of ? "#00D6C9" : "rgba(0,214,201,0.6)");
      ctx.beginPath(); ctx.arc(x, y, of ? 3.4 : 2, 0, 7); ctx.fill();
    }

    if (visivel && !reduce) requestAnimationFrame(desenhar);
  };

  const lerScroll = () => {
    const r = hero.getBoundingClientRect();
    p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    prog.style.transform = `scaleX(${p})`;
    hint.style.opacity = p > 0.04 ? 0 : 1;
    const ativo = unSolo ? 0 : p < 0.24 ? 0 : p >= 0.3 && p < 0.58 ? 1 : p >= 0.64 && p < 0.94 ? 2 : -1;
    momentos.forEach((m, i) => m.classList.toggle("activo", i === ativo));
    if (reduce) requestAnimationFrame(desenhar);
  };
  addEventListener("bw:tema", () => { if (reduce || !visivel) requestAnimationFrame(desenhar); });
  addEventListener("scroll", lerScroll, { passive: true });
  addEventListener("resize", lerScroll);
  lerScroll();

  new IntersectionObserver(([e]) => {
    const antes = visivel; visivel = e.isIntersecting;
    if (visivel && !antes && !reduce) requestAnimationFrame(desenhar);
  }).observe(hero);
  requestAnimationFrame(desenhar);

  /* ── Encabezado, revelado y año ───────────────────────────────────── */
  const topo = document.querySelector(".topo");
  const whats = document.querySelector(".whats");
  const formEl = document.querySelector(".form");
  let formNaTela = false;
  const aoRolar = () => {
    topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.6 && !formNaTela);
  };
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  document.querySelectorAll(".proc li").forEach((li, i) => li.style.setProperty("--n", i));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── Videos de los trabajos: se reproducen solo cuando se ven ─────── */
  const vids = document.querySelectorAll(".obra-video");
  if (!reduce) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.35 });
    vids.forEach((v) => vio.observe(v));
  }

  /* ── WhatsApp (solo si hay número) ────────────────────────────────── */
  const num = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const armarWhats = () => {
    const en = window.BW && BW.idioma() === "en";
    const msg = (en && S.whatsapp.mensagemEn) || S.whatsapp.mensagem || "";
    whats.href = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    const wl = document.querySelector("[data-whats]");
    if (wl) wl.href = whats.href;
  };
  if (whats && num) {
    armarWhats();
    whats.hidden = false;
    addEventListener("bw:idioma", armarWhats);
  }
  const mail = document.querySelector("[data-email]");
  if (mail && S.contato && S.contato.email) { mail.href = `mailto:${S.contato.email}`; mail.textContent = S.contato.email; }

  /* ── Formulario → correo ──────────────────────────────────────────── */
  if (formEl && S.contato) {
    const status = formEl.querySelector(".form-status");
    const botao = formEl.querySelector("button[type=submit]");
    const tx = (k, alt) => (window.BW ? BW.t(k) : alt);
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status ${tipo || ""}`; };

    formEl.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (formEl.elements._honey.value) return;
      let ok = true;
      formEl.querySelectorAll("[required]").forEach((c) => {
        const v = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !v);
        if (!v) ok = false;
      });
      if (!ok) return avisar(tx("form.revisa", "Revisa los campos marcados."), "falha");

      const fd = new FormData(formEl);
      const dados = { nombre: fd.get("nombre"), empresa: fd.get("empresa"), email: fd.get("email"), servicio: fd.getAll("servicio").join(", "), mensaje: fd.get("mensaje") };

      botao.disabled = true; avisar(tx("form.enviando", "Enviando…"));
      try {
        if (S.contato.demo) {
          await new Promise((r) => setTimeout(r, 900));
        } else {
          let url, corpo;
          if (S.contato.web3formsChave) {
            url = "https://api.web3forms.com/submit";
            corpo = { access_key: S.contato.web3formsChave, subject: S.contato.assunto, from_name: S.nome, ...dados };
          } else {
            url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
            corpo = { _subject: S.contato.assunto, _template: "table", _captcha: "false", ...dados };
          }
          const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(corpo) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        }
        formEl.reset();
        avisar(tx("form.ok", "Gracias. Te respondemos con una propuesta muy pronto."), "ok");
      } catch (e) {
        console.warn("Error al enviar:", e);
        avisar(tx("form.error", "No pudimos enviarlo ahora. Escríbenos por email."), "falha");
      } finally { botao.disabled = false; }
    });
  }
})();
