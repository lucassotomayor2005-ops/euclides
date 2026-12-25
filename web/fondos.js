/* Fondos del chat (inspirado en «theme for Claude Code»): papeles tapiz pintados con caracteres que
   se mueven siempre. Cada celda es un cuadradito con una letra adentro; las figuras (nubes, peces, medusas…) avanzan de
   celda en celda, a 12 cuadros por segundo. Al pasar el mouse, los caracteres cambian como una onda en el agua.
   Para sumar un fondo nuevo : agregar una entrada a FONDOS con nombre, degradado de atrás y sus
   funciones armar (posiciones al azar, fijas) y cuadro (lo que se dibuja en el segundo t). Todo hecho aquí, sin imágenes. */
(function () {
  'use strict';
  const R = window.R6;
  const reducir = () => document.documentElement.dataset.reducir === '1';
  const GL = '$%&#*+=tsSo@x8';
  const FPS = (R && R.fondosFPS) || 12;   // el chat va a 12; Salud pide 24 (se veía a tirones detrás de los recuadros)
  const azar = (sem) => { let a = sem >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const gl = (a, b, k = 0) => GL[Math.abs((a * 7 + b * 13 + k * 5) | 0) % GL.length];
  const md = (v, n) => ((v % n) + n) % n;

  /* ---------- baldosas: cuadradito de color con su letra, guardado para no volver a dibujarlo ---------- */
  const CACHE = new Map();
  function baldosa(c, col, gcol, ch) {
    const k = c + '|' + col + '|' + gcol + '|' + ch;
    let b = CACHE.get(k); if (b) return b;
    if (CACHE.size > 2400) CACHE.clear();
    b = document.createElement('canvas'); b.width = b.height = c;
    const x = b.getContext('2d'), g = Math.max(1, Math.round(c * .08)), r = Math.max(1, c * .2);
    if (col) { x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(g, g, c - 2 * g, c - 2 * g, r); else x.rect(g, g, c - 2 * g, c - 2 * g); x.fill(); }
    if (ch && c >= 7) { x.fillStyle = gcol; x.font = `600 ${Math.round(c * .6)}px "Cascadia Mono", Consolas, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, c / 2, c / 2 + c * .05); }
    CACHE.set(k, b); return b;
  }

  /* ---------- figuras ---------- */
  function nube(r, w, h) {        // celdas de una nube: base ancha y dos o tres lomas arriba
    const cs = [], lomas = [[.3, .55], [.58, .8], [.8, .45]].slice(0, 2 + Math.floor(r() * 2));
    for (let y = -h; y <= 1; y++) for (let x = 0; x < w; x++) {
      const u = x / (w - 1); let dentro = y >= 0 && y <= 1 && u > .04 && u < .96;
      if (y === 1 && (u < .12 || u > .88)) dentro = false;
      lomas.forEach(([c, a]) => { const rx = w * .22, ry = h * a, dx = (x - c * w) / rx, dy = (y + .5) / ry; if (y < 0 && dx * dx + dy * dy <= 1) dentro = true; });
      if (dentro) cs.push([x, y]);
    }
    return cs;
  }

  /* ---------- los fondos ---------- */
  const FONDOS = [
    { id: 'base', nombre: 'MONA', vivo: false },
    { id: 'aurora', nombre: 'Aurora', vivo: true, onda: '#9dd5da',
      fondo: 'radial-gradient(120% 70% at 70% 115%, #10301e 0%, transparent 62%), linear-gradient(180deg, #06080a 0%, #0a110e 100%)',
      armar(W, H, r) { return { est: Array.from({ length: Math.round(W * H / 260) }, () => [Math.floor(r() * W), Math.floor(r() * H * .7), r() * 6]) }; },
      cuadro(s, t, pon, W, H) {
        s.est.forEach(([x, y, f]) => pon(x, y, null, '#cfe9e0', '+', .15 + .35 * Math.max(0, Math.sin(t * .9 + f))));
        const COL = [['#51bd62', '#0d3a1a'], ['#2fd0c4', '#063a36'], ['#6ea6c8', '#0f2c40']];
        for (let b = 0; b < 3; b++) for (let x = 0; x < W; x++) {
          const yc = H * (.3 + .11 * b) + Math.sin(x * .085 + t * .45 + b * 1.7) * H * .07 + Math.sin(x * .03 - t * .22 + b) * H * .05;
          const th = 2 + Math.round(1.5 + Math.sin(x * .05 + t * .6 + b) * 1.5);
          for (let k = 0; k <= th; k++) {
            const y = Math.round(yc) + k, h = (x * 31 + y * 17 + b * 7) % 11;
            if (h < 3) continue;   // huecos: que se vea tramado, no macizo
            pon(x, y, COL[b][0], COL[b][1], gl(x, y, b), (1 - k / (th + 1)) * (.5 + .14 * b));
          }
        }
      } },
    { id: 'nubes', nombre: 'Nubes', vivo: true, claro: true, onda: '#ffffff',   // claro: cielo claro detrás del saludo, que va en letra oscura
      fondo: 'linear-gradient(180deg, #5b98d4 0%, #8cc1ea 55%, #cfe5f6 100%)',
      armar(W, H, r) {
        const n = Math.max(6, Math.round(W * H / 420));   // unas 13 nubes en el PC: el cielo se ve lleno, como la referencia
        return { nubes: Array.from({ length: n }, (_, i) => { const w = 10 + Math.floor(r() * 14), h = 2 + Math.floor(r() * 3); return { cs: nube(r, w, h), w, y: Math.round(H * (.08 + .86 * (i / n)) + r() * 3), x: r() * W, v: .35 + r() * .6 }; }),
          brillo: Array.from({ length: Math.round(W * H / 220) }, () => [Math.floor(r() * W), Math.floor(r() * H), r() * 6]) };
      },
      cuadro(s, t, pon, W) {
        s.brillo.forEach(([x, y, f]) => pon(x, y, null, '#ffffff', '+', .1 + .3 * Math.max(0, Math.sin(t * .8 + f))));
        s.nubes.forEach((n, i) => {
          const x0 = Math.floor(md(n.x + t * n.v, W + n.w + 12) - n.w - 6);
          n.cs.forEach(([x, y]) => pon(x0 + x, n.y + y, y === 1 ? '#dce8f3' : '#f5f9fd', '#9fb3c9', gl(x, y, i), .95));
        });
      } },
    { id: 'koi', nombre: 'Koi', vivo: true, onda: '#a8efe0',
      fondo: 'radial-gradient(90% 70% at 50% 42%, #1c6c62 0%, #0f4744 62%, #093030 100%)',
      armar(W, H, r) {
        return {
          hojas: Array.from({ length: 7 }, () => ({ x: r() * W, y: r() * H, rad: 2 + Math.floor(r() * 3), v: (r() - .5) * .25, m: r() * 6 })),
          peces: Array.from({ length: 6 }, (_, i) => ({ cx: W * (.15 + .7 * r()), cy: H * (.15 + .7 * r()), ax: W * (.12 + .2 * r()), ay: H * (.08 + .14 * r()), w: .12 + r() * .14, f: r() * 6, c: [['#f0a860', '#f3efe6'], ['#f3efe6', '#ff7a4d'], ['#ff7a4d', '#f3efe6']][i % 3] })),
          ondas: Array.from({ length: Math.round(W * H / 200) }, () => [Math.floor(r() * W), Math.floor(r() * H), r() * 6])
        };
      },
      cuadro(s, t, pon, W, H) {
        s.ondas.forEach(([x, y, f]) => pon(x, y, null, '#7fd6c4', '~', .08 + .22 * Math.max(0, Math.sin(t * .7 + f))));
        s.hojas.forEach((h, i) => {
          const cx = Math.round(md(h.x + t * h.v, W + 8) - 4), cy = Math.round(h.y);
          for (let y = -h.rad; y <= h.rad; y++) for (let x = -h.rad; x <= h.rad; x++) {
            if (x * x + y * y > h.rad * h.rad + 1) continue;
            const dif = Math.atan2(y, x) - (h.m - 3.14); if (Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))) < .45 && x * x + y * y > 1) continue;   // la muesca de la hoja
            pon(cx + x, cy + y, (x + y) % 3 ? '#3f9b4f' : '#58b360', '#1c5427', gl(x, y, i), .95);
          }
        });
        s.peces.forEach((p, i) => {
          const a = t * p.w + p.f, x = p.cx + p.ax * Math.sin(a), y = p.cy + p.ay * Math.sin(a * 1.6), d = Math.cos(a) >= 0 ? 1 : -1;
          const cola = Math.sin(t * 7 + i) > 0 ? 1 : 0;
          const cs = [[3, 0], [2, 0], [1, 0], [0, 0], [-1, 0], [-2, 0], [2, -1], [1, -1], [0, -1], [-1, -1], [2, 1], [1, 1], [0, 1], [-1, 1], [-3, cola - 1], [-4, cola - 2], [-3, cola], [-4, cola + 1]];
          cs.forEach(([cx, cy], k) => pon(Math.round(x) + cx * d, Math.round(y) + cy, (k * 7 + i) % 4 === 0 ? p.c[1] : p.c[0], '#5a2a10', gl(cx, cy, i), cx < -2 ? .75 : .97));
        });
      } },
    { id: 'medusas', nombre: 'Medusas', vivo: true, onda: '#b9d1ff',
      fondo: 'linear-gradient(180deg, #07142a 0%, #0d2850 60%, #13386b 100%)',
      armar(W, H, r) {
        return { med: Array.from({ length: 7 }, (_, i) => ({ x: Math.round(W * (.08 + .84 * r())), y0: r() * (H + 24), v: .5 + r() * .8, s: 3 + Math.floor(r() * 3), f: r() * 6, c: [['#ff9fb4', '#6b2034'], ['#f7c493', '#6b3c12'], ['#b9a7ff', '#2d2366']][i % 3] })),
          burb: Array.from({ length: 26 }, () => ({ x: Math.floor(r() * W), y0: r() * H, v: .8 + r() * 1.6 })) };
      },
      cuadro(s, t, pon, W, H) {
        s.burb.forEach((b, i) => pon(b.x + (Math.sin(t + i) > .6 ? 1 : 0), Math.floor(md(b.y0 - t * b.v, H + 4)), null, '#9fc4ff', 'o', .35));
        s.med.forEach((m, i) => {
          const y = Math.floor(md(m.y0 - t * m.v, H + m.s * 4 + 10)) - m.s, pul = Math.sin(t * 2.2 + m.f) > .2 ? 1 : 0;
          for (let dy = 0; dy < m.s; dy++) {
            const hw = Math.round(m.s * Math.sqrt(1 - ((m.s - dy) / (m.s + .6)) ** 2)) + pul * (dy === m.s - 1 ? 1 : 0);
            for (let dx = -hw; dx <= hw; dx++) pon(m.x + dx, y + dy, m.c[0], m.c[1], gl(dx, dy, i), .95);
          }
          for (let k = -1; k <= 1; k++) for (let ty = 0; ty < m.s + 3; ty++) {
            const ox = Math.round(Math.sin(t * 3 + ty * .7 + k * 2 + m.f) * .8);
            pon(m.x + k * 2 + ox, y + m.s + ty, m.c[0], m.c[1], gl(k, ty, i), .7 - ty * .06);
          }
        });
      } },
    { id: 'barcos', nombre: 'Barquitos', vivo: true, claro: true, onda: '#e6fbfc',   // el mar empieza bajo el saludo, para que todo el saludo quede sobre el cielo
      fondo: 'linear-gradient(180deg, #a3d8de 0%, #74c2c8 51%, #2d8d99 52%, #1d6c79 100%)',
      armar(W, H, r) {
        return { mar: Math.round(H * .52), barcos: Array.from({ length: 6 }, (_, i) => ({ x: r() * W, f: r() * 6, v: .25 + r() * .45, fila: Math.round(H * (.59 + .36 * (i / 6))) })) };
      },
      cuadro(s, t, pon, W, H) {
        for (let y = s.mar + 2; y < H; y += 3) { const v = 1 + (y % 4), d = Math.floor(t * v); for (let x = 0; x < W; x++) if (md(x + d + y, 7) < 2) pon(x, y, null, '#c6eef0', '~', .45); }
        s.barcos.forEach((b, i) => {
          const x0 = Math.floor(md(b.x + t * b.v, W + 14) - 7), y0 = b.fila + (Math.sin(t * 1.6 + b.f) > 0 ? 0 : 1);
          const cs = [[0, -3], [-1, -2], [0, -2], [1, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1]];
          for (let x = -4; x <= 4; x++) cs.push([x, 0]);
          for (let x = -3; x <= 3; x++) cs.push([x, 1]);
          cs.forEach(([x, y]) => pon(x0 + x, y0 + y, y < 0 ? '#ffffff' : '#eef4f6', '#8fa9b6', gl(x, y, i), .97));
        });
      } },
    { id: 'luciernagas', nombre: 'Luciérnagas', vivo: true, onda: '#e7f58a',
      fondo: 'linear-gradient(180deg, #040a07 0%, #08170e 60%, #0e2416 100%)',
      armar(W, H, r) {
        return { pasto: Array.from({ length: W }, (_, x) => 3 + Math.round(1.6 * Math.sin(x * .4) + 1.2 * Math.sin(x * 1.7) + r() * 1.5)),
          luz: Array.from({ length: 30 }, () => ({ x: r() * W, y: H * (.15 + .65 * r()), ax: 3 + r() * 8, ay: 2 + r() * 5, w: .15 + r() * .35, f: r() * 6 })) };
      },
      cuadro(s, t, pon, W, H) {
        s.pasto.forEach((h, x) => { const alto = x % 5 === 0 ? h + 3 : h; for (let k = 0; k < alto; k++) { const ox = k === alto - 1 && x % 5 === 0 ? Math.round(Math.sin(t * 1.2 + x) * .6) : 0; pon(x + ox, H - 1 - k, k > h - 2 ? '#1a4a28' : '#123a20', '#0a2414', gl(x, k), .95); } });
        s.luz.forEach((l, i) => {
          const b = Math.max(0, Math.sin(t * 1.7 + l.f * 3)) ** 2; if (b < .05) return;
          const x = Math.round(l.x + l.ax * Math.sin(t * l.w + l.f)), y = Math.round(l.y + l.ay * Math.cos(t * l.w * .8 + l.f));
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => pon(x + dx, y + dy, '#c8e66a', '#41520c', null, b * .22));
          pon(x, y, '#e9f78c', '#55650e', gl(i, 3), b);
        });
      } },
    { id: 'luna', nombre: 'Luna', vivo: true, onda: '#cfd6ff',
      fondo: 'linear-gradient(180deg, #060a22 0%, #0e1946 55%, #1a2d74 100%)',
      armar(W, H, r) {
        return { est: Array.from({ length: Math.round(W * H / 90) }, () => [Math.floor(r() * W), Math.floor(r() * H * .8), r() * 6, r() < .5 ? '+' : '*']),
          nubes: Array.from({ length: 5 }, (_, i) => { const w = 10 + Math.floor(r() * 12); return { cs: nube(r, w, 2), w, y: Math.round(H * (.2 + .6 * (i / 5)) + r() * 3), x: r() * W, v: .25 + r() * .35 }; }) };
      },
      cuadro(s, t, pon, W, H) {
        s.est.forEach(([x, y, f, ch]) => pon(x, y, null, '#dfe4ff', ch, .12 + .5 * Math.max(0, Math.sin(t * 1.1 + f))));
        const R0 = Math.max(4, Math.round(Math.min(W, H) * .1)), cx = Math.round(W * .74), cy = Math.round(H * .2);
        for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) {
          const d1 = x * x + y * y, d2 = (x - R0 * .55) ** 2 + (y + R0 * .25) ** 2;
          if (d1 <= R0 * R0 && d2 > (R0 * .82) ** 2) pon(cx + x, cy + y, '#efe6c8', '#9e8f62', gl(x, y), .97);
        }
        s.nubes.forEach((n, i) => {
          const x0 = Math.floor(W + n.w - md(n.x + t * n.v, W + n.w + 12));
          n.cs.forEach(([x, y]) => pon(x0 + x, n.y + y, y === -2 ? '#6a7ac0' : '#3c4a86', '#26306a', gl(x, y, i), .9));
        });
      } },
    { id: 'liso', nombre: 'Liso', vivo: false }
  ];
  const POR_ID = Object.fromEntries(FONDOS.map(f => [f.id, f]));

  /* degradados de atrás: van como estilo, así la miniatura y el fondo grande usan el mismo */
  (function estilos() {
    const st = document.createElement('style');
    st.textContent = FONDOS.filter(f => f.fondo).map(f => `.marco[data-fondo="${f.id}"]:not([data-vista="otra"]) > .fondo, .fz-${f.id} { background: ${f.fondo} !important; }`).join('\n') +
      '\n.marco[data-fondo="liso"]:not([data-vista="otra"]) > .fondo, .fz-liso { background: var(--fondo) !important; }\n.marco[data-fondo]:not([data-fondo="base"]):not([data-vista="otra"]) > .fondo::after { display: none; }';
    document.head.appendChild(st);
  })();

  /* ---------- motor: un lienzo por marco, dibujado en el bucle común ---------- */
  function iniciar(marco) {
    const capa = marco.querySelector(':scope > .fondo'); if (!capa) return null;
    const cv = document.createElement('canvas'); cv.className = 'fondo-cv'; capa.appendChild(cv);
    const x = cv.getContext('2d');
    let F = null, S = null, W = 0, H = 0, c = 14, cd = 14, ult = -1e9, t0 = performance.now(), quieto = 8;
    const ondas = []; let tOnda = 0, ox = -99, oy = -99;
    let calma = null, nCalma = 0;   // celdas detrás del saludo: ahí las figuras casi no se ven (el texto se lee siempre)
    const tAhora = () => (performance.now() - t0) / 1000;
    function medir() {
      const r = capa.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const esc = r.width / (capa.offsetWidth || 1) || 1;    // el marco puede ir achicado en la página de las dos vistas
      c = marco.classList.contains('movil') ? 11 : 14; cd = Math.max(4, Math.round(c * dpr * esc));
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      W = Math.ceil(w / cd); H = Math.ceil(h / cd);
      if (F && F.vivo) S = F.armar(W, H, azar(F.id.length * 977 + W));
    }
    function zonaCalma() {           // se mide cada medio segundo, no en cada cuadro
      const s = marco.querySelector('.saludo'), r = capa.getBoundingClientRect();
      if (!s || !r.width) return null;
      const b = s.getBoundingClientRect(); if (!b.width || !b.height) return null;
      const kx = W / r.width, ky = H / r.height;
      return { x0: (b.left - r.left) * kx, x1: (b.right - r.left) * kx, y0: (b.top - r.top) * ky, y1: (b.bottom - r.top) * ky };
    }
    function pon(gx, gy, col, gcol, ch, a) {
      if (gx < 0 || gy < 0 || gx >= W || gy >= H || a <= .01) return;
      if (calma) {                     // dentro del saludo casi nada; en 3 celdas alrededor, de a poco
        const dx = Math.max(calma.x0 - gx, 0, gx - calma.x1), dy = Math.max(calma.y0 - gy, 0, gy - calma.y1), d = Math.max(dx, dy);
        if (d < 3) a *= .08 + .92 * (d / 3) * (d / 3);
        if (a <= .01) return;
      }
      for (const o of ondas) {        // la onda del mouse: el anillo cambia las letras y se ilumina
        const d = Math.hypot(gx - o.x, gy - o.y), rr = o.e * 22;
        if (Math.abs(d - rr) < 1.3) { ch = GL[(gx * 3 + gy * 5 + Math.floor(o.e * 9)) % GL.length]; a = Math.min(1, a + .25); break; }
      }
      x.globalAlpha = a; x.drawImage(baldosa(cd, col, gcol, ch), gx * cd, gy * cd);
    }
    function dibujar(t) {
      x.globalAlpha = 1; x.clearRect(0, 0, cv.width, cv.height);
      if (!F || !F.vivo || !S) return;
      const ahora = tAhora();
      if (nCalma-- <= 0) { calma = zonaCalma(); nCalma = 6; }
      for (let i = ondas.length - 1; i >= 0; i--) { ondas[i].e = (ahora - ondas[i].t) / .9; if (ondas[i].e >= 1) ondas.splice(i, 1); }
      F.cuadro(S, t, pon, W, H);
      ondas.forEach(o => {            // donde no hay figura, la onda igual se ve: letras sueltas que se apagan
        const rr = o.e * 22, n = Math.max(8, Math.round(rr * 6.3));
        for (let k = 0; k < n; k++) { const an = k / n * 6.283, gx = Math.round(o.x + Math.cos(an) * rr), gy = Math.round(o.y + Math.sin(an) * rr * .9); pon(gx, gy, null, F.onda, GL[(gx + gy * 3) % GL.length], .45 * (1 - o.e)); }
      });
    }
    const vivo = () => F && F.vivo;
    R.tarea({
      // mientras MONA trabaja ya se mueven el orbe, el borde y el plan: el fondo espera quieto (tope de 3 animaciones)
      activa: () => vivo() && !reducir() && marco.dataset.trabajando !== '1' && cv.offsetParent !== null && cv._vis !== false,
      paso: (now) => { if (now - ult < 1000 / FPS) return; ult = now; dibujar(tAhora()); }
    });
    R.observar(cv);
    if (window.ResizeObserver) new ResizeObserver(() => { medir(); dibujar(reducir() ? quieto : tAhora()); }).observe(capa);
    marco.addEventListener('pointermove', (e) => {
      if (!vivo() || reducir() || marco.classList.contains('movil')) return;
      const r = capa.getBoundingClientRect(), gx = (e.clientX - r.left) / r.width * W, gy = (e.clientY - r.top) / r.height * H, ah = tAhora();
      if (Math.hypot(gx - ox, gy - oy) < 4 && ah - tOnda < .25) return;
      ox = gx; oy = gy; tOnda = ah; ondas.push({ x: gx, y: gy, t: ah, e: 0 }); if (ondas.length > 5) ondas.shift();
    }, { passive: true });
    function poner(id) {
      F = POR_ID[id] || POR_ID.base; marco.dataset.fondo = F.id; marco.dataset.fondoVivo = F.vivo ? '1' : '0'; marco.dataset.fondoClaro = F.claro ? '1' : '0';
      medir(); nCalma = 0; ult = -1e9; dibujar(reducir() ? quieto : tAhora()); R.despertar();
      // quieto («Reducir movimiento» o capturas) se dibuja una sola vez: se repite cuando el saludo ya tomó su lugar
      const otraVez = () => { if (reducir() && vivo()) { nCalma = 0; dibujar(quieto); } };
      setTimeout(otraVez, 350); if (document.fonts) document.fonts.ready.then(otraVez);
    }
    /* miniatura: el mismo fondo en una rejilla chica (celdas de 4 px), quieto, dibujado una vez */
    function mini(lienzo, id) {
      const f = POR_ID[id]; if (!f || !f.vivo || lienzo._hecha) return;
      const mc = 4, mw = 52, mh = 30;   // rejilla chica: las figuras se ven grandes, como un recorte del fondo
      lienzo.width = mw * mc; lienzo.height = mh * mc;
      const mx = lienzo.getContext('2d'), st = f.armar(mw, mh, azar(f.id.length * 977 + mw));
      f.cuadro(st, 6, (gx, gy, col, gcol, ch, a) => { if (gx < 0 || gy < 0 || gx >= mw || gy >= mh || a <= .01) return; mx.globalAlpha = a; mx.drawImage(baldosa(mc, col || gcol, gcol, null), gx * mc, gy * mc); }, mw, mh);
      lienzo._hecha = 1;
    }
    return { poner, mini, actual: () => (F ? F.id : 'base') };
  }

  /* ---------- el panel para elegir: «/fondo» con miniaturas en fila ---------- */
  const ic = R.ic;
  R.fondos = {
    LISTA: FONDOS.map(({ id, nombre, vivo }) => ({ id, nombre, vivo })),
    iniciar,
    panelHTML: () => `<div class="fdp" role="dialog" aria-label="Fondos del chat" data-abierto="0">
      <div class="fdp-cab"><span class="fdp-cmd">/fondo</span><b>Fondos que se mueven</b><span class="fdp-ay"><kbd>↵</kbd> aplicar · <kbd>esc</kbd> cerrar</span></div>
      <div class="fdp-l" role="radiogroup" aria-label="Fondo del chat">${FONDOS.map((f, i) => `<button class="fdp-b" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-r6="fondo" data-v="${f.id}" style="--k:${i}"><span class="fdp-m fz-${f.id}">${f.vivo ? '<canvas class="fdp-cv" aria-hidden="true"></canvas>' : ''}</span><span class="fdp-n">${f.nombre}${ic('check', 'i-s fdp-ok')}</span></button>`).join('')}</div>
    </div>`
  };
})();
