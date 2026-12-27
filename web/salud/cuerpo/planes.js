'use strict';
/* ============================================================
   COMIDAS (pestaña «Planes de comida»): cabecera con «Mis planes», Campo de puntos, días que se despliegan y editor de plan.
   Es SOLO DISEÑO: los días y el catálogo salen de mockMealsData.js; lo que se edita en un día vive en memoria (PD) y se pierde al recargar.
   Los planes sí se guardan, como antes, en C().planes:
   plan = { id, n, desc, obj, k, p, c, f, img?, trazo, tono, arte, pal, notas, bl: [{ id, n, h, max, it: [{ n, k, p, c, f, x, por? }] }] }   (x = porción: .5, 1, 1.5 o 2 · max = tope de kcal del bloque)
   C().planAct = plan activo en esta pestaña. No cambia la meta de Hoy: para eso está «Aplicar al día de hoy» en el menú ⋯
   ============================================================ */
const com = (n, k, p, c, f, x = 1) => ({ n, k, p, c, f, x });
const planesDemo = () => JSON.parse(JSON.stringify(mockMealsData.planes));
const plan = (id) => C().planes.find((x) => x.id === id);
const sumaIt = (L) => macros({ comidas: L }), sumaPlan = (x) => sumaIt(x.bl.flatMap((b) => b.it));
const planDe = (k = VER) => plan(C().semanaP[(fecha(k).getDay() + 6) % 7]);
Object.assign(ICONOS, { nota: 'M6 4h9l4 4v12H6zM9 11h7M9 15h5', bajar: 'M6 9l6 6 6-6', puntos3: 'M6 12h.01M12 12h.01M18 12h.01' });

const PD = { sem: null, ver: null, f: '', v: 'semana', ab: new Set(), foco: null, cmp: null, dias: {}, mis: false };
const PD_E = 'cubic-bezier(.22,1,.36,1)', PD_V = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['anio', 'Año']], PD_F = [['', 'Todos'], ['si', 'Cumplidos'], ['medio', 'A medias'], ['no', 'Fuera']];
const PD_N = { si: 'Cumplido', medio: 'A medias', no: 'Fuera de meta' }, PD_M = [['p', 'Proteína'], ['c', 'Carbos'], ['f', 'Grasas']];
const pdMay = (t) => t[0].toUpperCase() + t.slice(1), pdDiaN = (k) => DIAS7[(fecha(k).getDay() + 6) % 7];

/* ---------- lectura de los días de ejemplo ---------- */
/* 65 % calorías (del 90 al 103 % de la meta cuenta completo) y 35 % proteína (desde el 80 % cuenta completa) */
function pdPct(T) { const m = mockMealsData.meta, lo = m.k * .9, hi = m.k * 1.03, rk = T.k < lo ? T.k / lo : T.k <= hi ? 1 : Math.max(0, 1 - (T.k - hi) / (m.k * .35)); return Math.round(100 * (.65 * rk + .35 * Math.min(1, T.p / (m.p * .8)))); }
function pdSumar(d) { d.bl.forEach((b) => { b.T = sumaIt(b.it); }); d.T = sumaIt(d.bl.flatMap((b) => b.it)); d.pct = pdPct(d.T); d.est = d.pct >= 95 ? 'si' : d.pct >= 45 ? 'medio' : 'no'; return d; }
function pdDia(k) { if (k > K_HOY) return null; if (k in PD.dias) return PD.dias[k]; const o = mockMealsData.dia(k); return (PD.dias[k] = o ? pdSumar(JSON.parse(JSON.stringify(o))) : null); }
const pdEtq = (d) => (d.est === 'si' ? ({ deficit: 'Déficit completado', mantener: 'Meta completada', volumen: 'Volumen completado' })[mockMealsData.meta.obj] : d.est === 'medio' ? `A medias · ${d.pct} %` : 'Fuera de meta');
/* los días que abarca la vista elegida */
function pdPeriodo(v = PD.v) {
  if (v === 'dia') return [PD.foco]; if (v === 'semana') return semDe(PD.sem); const c = suma(PD.sem, 3), a = c.slice(0, 4), m = +c.slice(5, 7);
  return v === 'mes' ? dias(`${c.slice(0, 7)}-01`, clave(new Date(+a, m, 0, 12))) : dias(`${a}-01-01`, `${a}-12-31`);
}
const pdTitulo = () => { const ks = pdPeriodo(), c = fecha(ks[0]); return PD.v === 'dia' ? `${pdDiaN(ks[0])} ${dm(ks[0])}` : PD.v === 'semana' ? `${c.getDate()} al ${dm(ks[6])}` : PD.v === 'mes' ? `${MESL[c.getMonth()]} ${c.getFullYear()}` : `Año ${c.getFullYear()}`; };
function pdKpi() {
  const ks = pdPeriodo().filter((k) => k <= K_HOY), D = ks.map(pdDia).filter(Boolean); if (!D.length) return [['Promedio cumplimiento', '—', ''], ['Días 100 %', '0', ''], ['Racha en meta', '0', 'días'], ['Bloque más sólido', '—', '']];
  let r = 0, x = ks[ks.length - 1]; while (pdDia(x) && pdDia(x).est === 'si') { r++; x = suma(x, -1); } let mejor = 0, n = 0; ks.forEach((k) => { const d = pdDia(k); n = d && d.est === 'si' ? n + 1 : 0; mejor = Math.max(mejor, n); });
  const B = {}; D.forEach((d) => d.bl.forEach((b) => { const o = B[b.n] || (B[b.n] = [0, 0]); o[1]++; if (b.T.k >= b.tope * .5 && b.T.k <= b.tope * 1.05) o[0]++; })); const [nb, o] = Object.entries(B).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0];
  return [['Promedio cumplimiento', Math.round(prom(D.map((d) => d.pct))), '%'], ['Días 100 %', D.filter((d) => d.est === 'si').length, `de ${D.length}`], ['Racha en meta', r, `${pl(r, 'día', 'días')}${ks.length > 1 && mejor > r ? ` · mejor ${mejor}` : ''}`], ['Bloque más sólido', nb, `${Math.round(o[0] / o[1] * 100)} %`]];
}

/* ---------- pliegues: abren hacia la derecha y abajo; cierran barriendo de derecha a izquierda y subiendo a su fila ---------- */
function pdAbrir(w, quieto) {
  if (w._cierra) { w._cierra.forEach((a) => a.cancel()); w._cierra = null; } w.hidden = false; if (quieto || reducido()) return; const c = w.firstElementChild, h = w.offsetHeight; w.classList.add('va');
  const a = w.animate([{ height: '0px' }, { height: `${h}px` }], { duration: 360, easing: PD_E });
  c.animate([{ clipPath: 'inset(0 97% 86% 0 round 16px)', opacity: 0 }, { clipPath: 'inset(0 70% 60% 0 round 16px)', opacity: 1, offset: .2 }, { clipPath: 'inset(0 0% 0% 0 round 16px)', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.3,.7,.3,1)' }); a.onfinish = () => w.classList.remove('va');
}
function pdCerrar(w, fin) {
  const listo = () => { w.hidden = true; w.classList.remove('va'); if (w._cierra) w._cierra.forEach((a) => a.cancel()); w._cierra = null; if (fin) fin(); }; if (w.hidden) return; if (w._cierra) return; if (reducido()) { listo(); return; }
  const c = w.firstElementChild, h = w.offsetHeight; w.classList.add('va');
  /* 1) barrido de derecha a izquierda · 2) la tira que queda sube y se guarda en la fila */
  const a = c.animate([{ clipPath: 'inset(0 0% 0% 0 round 16px)', transform: 'translateY(0)', opacity: 1, easing: 'cubic-bezier(.4,.1,.3,1)' }, { clipPath: 'inset(0 86% 0% 0 round 16px)', transform: 'translateY(0)', opacity: 1, offset: .56, easing: PD_E }, { clipPath: 'inset(0 90% 92% 0 round 16px)', transform: 'translateY(-14px)', opacity: 0 }], { duration: 410, fill: 'forwards' });
  const b = w.animate([{ height: `${h}px` }, { height: `${h}px`, offset: .5, easing: PD_E }, { height: '0px' }], { duration: 410, fill: 'forwards' }); w._cierra = [a, b]; b.onfinish = listo;
}

/* ---------- arte de puntos para las portadas ---------- */
const pdCaja = (x, y, cx, cy, w, h, r = 0) => { const a = Math.abs(x - cx) - w + r, b = Math.abs(y - cy) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
const pdLinea = (x, y, ax, ay, bx, by) => { const u = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); return Math.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay)); };
/* cada una responde, para un punto (y de −1 arriba a 1 abajo): 0 apagado · 1 tono secundario · 2 tono principal */
const ARTES = {
  taza: ['Amanecer', (x, y) => (pdCaja(x, y, 0, .34, .5, .36, .14) < 0 || Math.abs(Math.hypot(x - .56, y - .28) - .2) < .075 || pdCaja(x, y, 0, .86, .8, .06) < 0 ? 2 : Math.hypot(x, y + .06) < .66 && y < -.08 || (y < -.1 && Math.abs(Math.hypot(x, y + .06) - .92) < .07 && Math.sin(Math.atan2(y, x) * 14) > -.2) ? 1 : 0)],
  plato: ['Plato', (x, y) => { const r = Math.hypot(x, y); return Math.abs(r - .82) < .09 || pdLinea(x, y, -1.3, -.75, -1.3, .8) < .075 || pdLinea(x, y, 1.3, -.8, 1.3, .8) < .075 || pdCaja(x, y, -1.3, -.55, .2, .26) < 0 && Math.abs(Math.abs(x + 1.3) - .15) < .06 ? 2 : r < .5 ? 1 : 0; }],
  hoja: ['Hoja', (x, y) => { const a = -.62, u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a); if (Math.abs(v) < .055 && u > -1.35 && u < .8) return u < -.95 ? 2 : 0; return Math.max(Math.hypot(u, v - .72), Math.hypot(u, v + .72)) < 1.24 ? (v < 0 ? 2 : 1) : 0; }],
  mancuerna: ['Energía', (x, y) => { const a = Math.abs(x); return pdCaja(a, y, .74, 0, .14, .72, .05) < 0 ? 2 : pdCaja(a, y, 1.08, 0, .12, .46, .05) < 0 || pdCaja(x, y, 0, 0, .62, .1) < 0 || pdCaja(a, y, 1.28, 0, .1, .1) < 0 ? 1 : 0; }],
  ondas: ['Ritmo', (x, y) => { for (let i = 0; i < 3; i++) if (Math.abs(y - (i - 1) * .52 - .24 * Math.sin(x * 2.6 + i * 1.1)) < .11) return i === 1 ? 2 : 1; return 0; }],
  fuego: ['Déficit', (x, y) => { const f = (e, dy) => { const Y = (y - dy) / e, X = (x - .1 * Math.sin(y * 3.4)) / e; if (Y > .92 || Y < -.98) return false; const w = Y > .3 ? .62 * Math.sqrt(Math.max(0, 1 - ((Y - .3) / .62) ** 2)) : .62 * ((Y + .98) / 1.28) ** 1.15; return Math.abs(X) < w; }; return f(.5, .45) ? 1 : f(1, 0) ? 2 : 0; }],
  estrella: ['Constancia', (x, y) => { const f = Math.PI / 5, a0 = Math.atan2(x, -y - .06), a = Math.abs(((a0 + f) % (2 * f) + 2 * f) % (2 * f) - f), R = 1, r = .44, b = R * r * Math.sin(f) / (r * Math.sin(f - a) + R * Math.sin(a)), d = Math.hypot(x, y + .06); return d < b * .5 ? 1 : d < b ? 2 : 0; }],
  balanza: ['Equilibrio', (x, y) => { const a = Math.abs(x); return pdLinea(x, y, 0, -.8, 0, .8) < .07 || pdLinea(a, y, 0, -.52, .95, -.52) < .07 || pdLinea(a, y, 0, .84, .42, .84) < .07 || (Math.hypot(a - .95, y - .12) < .4 && y > .12) ? 2 : pdLinea(a, y, .95, -.5, .6, .1) < .055 || pdLinea(a, y, .95, -.5, 1.3, .1) < .055 ? 1 : 0; }],
};
const PD_PAL = { salvia: ['Salvia', '#5cc897'], laton: ['Latón', '#d4b475'], cian: ['Cian', '#4ac6e8'], terracota: ['Terracota', '#d47766'] };
const pdRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), pdMez = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), pdCol = (c) => `rgb(${c.map(Math.round).join(',')})`;
/* dibuja la portada; si ya había otra, una ola de puntos la transforma */
function pintarArte(cv, arte, pal) {
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; const r = Math.min(3, devicePixelRatio || 1), filas = H > 90 ? 19 : 15, s = H / filas, cols = Math.ceil(W / s), g = cv.getContext('2d'), f = (ARTES[arte] || ARTES.ondas)[1], dia0 = document.documentElement.dataset.tema === 'dia', c0 = pdRgb((PD_PAL[pal] || PD_PAL.salvia)[1]), c = dia0 ? pdMez(c0, [12, 24, 30], .3) : c0, fondo = pdRgb(dia0 ? '#c9d0d8' : '#20252e');
  cv.width = W * r; cv.height = H * r; const x0 = (W - (cols - 1) * s) / 2, N = []; for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) { const px = x0 + i * s, py = (j + .5) * s, v = f((px - W / 2) / (H * .43), (py - H / 2) / (H * .43)); N.push([px, py, s * (v ? .37 : .13), v === 2 ? c : v ? pdMez(c, fondo, .52) : pdMez(fondo, c, .12)]); }
  const A = cv._pts && cv._pts.length === N.length ? cv._pts : null, cuadro = (u) => { g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); N.forEach((q, i) => { const a = A ? A[i] : [0, 0, 0, q[3]], e = clamp(u * 1.7 - .7 * (q[0] / W * .8 + (1 - q[1] / H) * .2), 0, 1), k = e * e * (3 - 2 * e), R = a[2] + (q[2] - a[2]) * k + Math.sin(Math.PI * k) * s * .09; g.fillStyle = pdCol(pdMez(a[3], q[3], k)); g.beginPath(); g.arc(q[0], q[1], R, 0, 7); g.fill(); }); };
  cv._pts = N; if (A) durante(560, cuadro); else cuadro(1);
}

/* ---------- Campo de puntos: los mismos puntos se reubican entre Día, Semana, Mes y Año ---------- */
const pdCurva = (() => { const T = [[0, 0]]; for (let i = 1; i <= 200; i++) { const t = i / 200, m = 1 - t; T.push([3 * m * m * t * .22 + 3 * m * t * t * .36 + t ** 3, 3 * m * m * t + 3 * m * t * t + t ** 3]); } const L = []; let j = 0; for (let i = 0; i <= 256; i++) { const x = i / 256; while (j < 199 && T[j + 1][0] < x) j++; const [a, b] = [T[j], T[j + 1]]; L.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1)); } return (u) => L[Math.round(clamp(u, 0, 1) * 256)]; })();
const PdCampo = {
  N: 1440, P: null, raf: 0, cel: [], hov: -1,
  /* cada vista devuelve pts [x, y, radio, color, celda], lb (rótulos) y cel (zonas que responden al puntero) */
  dia(W, H, m) {
    const k = PD.foco, d = pdDia(k), R = m ? 108 : H / 2 - 17, cx = m ? W / 2 : R + 34, cy = m ? R + 18 : H / 2, pts = [], cel = [], B = d ? d.bl : [], hr = (h) => (minDe(h) % 1440) / 15, lb = [[0, '00', 0, -1], [24, '06', 1, 0], [48, '12', 0, 1], [72, '18', -1, 0]].map(([, t, x, y]) => `<span class="pd-h" style="left:${cx + x * (R + 15)}px;top:${cy + y * (R + 10)}px">${t}</span>`);
    for (let a = 0; a < 96; a++) { let bi = -1, dist = 9; B.forEach((b, i) => { let q = Math.abs(a - hr(b.h)); q = Math.min(q, 96 - q); if (b.T.k && q < dist) { dist = q; bi = i; } }); const b = B[bi], den = b ? Math.min(1, b.T.k / b.tope) : 0, ll = b && dist <= 5.5 ? Math.ceil(6 * den * (1 - (dist / 7) ** 2 * .55)) : 0;
      for (let j = 0; j < 6; j++) { const rr = R * (.62 + j * .076), t = a / 96 * 2 * Math.PI - Math.PI / 2, on = j < ll; pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t), (on ? 2.15 : 1.25) * (.8 + j * .05), on ? this.tonoB(b) : 'gr', on ? bi : -1]); } }
    lb.push(`<div class="pd-ce" style="left:${cx}px;top:${cy}px"><b>${d ? d.pct : '—'}<i>${d ? '%' : ''}</i></b><span>${d ? `${n0(d.T.k)} kcal` : 'Sin registro'}</span></div>`);
    const x0 = m ? 2 : cx + R + 64, y0 = m ? cy + R + 34 : 0, paso = B.length ? (m ? 52 : H / B.length) : 0, xb = m ? x0 : x0 + 132, fin = m ? W - 4 : W - 128, cols = Math.min(64, Math.floor((fin - xb) / 8.6)), s = (fin - xb) / cols;
    B.forEach((b, i) => { const y = y0 + paso * (i + .5) + (m ? 8 : 0), en = Math.round(cols * .8 * b.T.k / b.tope), tope = Math.round(cols * .8), c = this.tonoB(b); for (let q = 0; q < cols; q++) for (let j = 0; j < 2; j++) { const on = q < en; pts.push([xb + (q + .5) * s, y + (j - .5) * 8.6, on ? 2.7 : q === tope - 1 ? 2.2 : 1.5, on ? (q >= tope ? 'no' : c) : q === tope - 1 ? 'txt' : 'gr', i]); }
      const dif = Math.round(b.T.k - b.tope); lb.push(m ? `<span class="pd-r" style="left:${x0}px;top:${y - 31}px;width:${W - 6}px"><i>${b.h}</i> ${esc(b.n)}<em>${n0(b.T.k)} / ${n0(b.tope)}</em></span>` : `<span class="pd-r" style="left:${x0}px;top:${y - 10}px"><i>${b.h}</i> ${esc(b.n)}</span><span class="pd-r" style="left:${fin + 16}px;top:${y - 10}px"><em>${n0(b.T.k)} / ${n0(b.tope)}</em></span>`);
      cel.push({ x: m ? x0 : x0, y: y - paso / 2, w: W - x0, h: paso, px: xb + Math.min(en, cols) * s, py: y - 8, html: `<b>${esc(b.n)} · ${b.h}</b><p>${b.it.length ? b.it.map((q) => esc(q.corto || q.n)).join(', ') : 'Sin comidas'}</p><p class="mono">${n0(b.T.k)} kcal · ${dif > 0 ? `${n0(dif)} sobre el tope` : `${n0(-dif)} bajo el tope`}</p>` }); });
    return { pts, lb, cel, alto: m ? y0 + B.length * 52 + 12 : 0 };
  },
  tonoB: (b) => (b.T.k > b.tope * 1.25 ? 'no' : b.T.k > b.tope * 1.05 || b.T.k < b.tope * .5 ? 'medio' : 'si'),
  tip(k) { const d = pdDia(k); return `<b>${pdDiaN(k)} ${dm(k)}</b>${d ? `<span class="pd-es" data-e="${d.est}">${PD_N[d.est]} · ${d.pct} %</span><p class="mono">${n0(d.T.k)} kcal</p><p class="mono">P ${n0(d.T.p)} / C ${n0(d.T.c)} / G ${n0(d.T.f)}</p>` : `<p>${k > K_HOY ? 'Por venir' : 'Sin registro'}</p>`}`; },
  tono: (d) => (PD.f && d.est !== PD.f ? 'gr' : d.est),
  semana(W, H, m) {
    const ks = pdPeriodo(), cw = W / 7, s = Math.min(m ? 7.6 : 8.7, (H - 34) / 18.6), nc = Math.min(m ? 5 : 11, Math.floor((cw - 8) / s)), nf = 19, y0 = Math.max(2, (H - nf * s - 28) / 2) + s / 2, pts = [], lb = [], cel = [];
    ks.forEach((k, i) => { const d = pdDia(k), x0 = cw * (i + .5) - (nc - 1) * s / 2, sube = d ? Math.max(1, Math.round(d.pct / 100 * nf)) : 0, c = d && this.tono(d); for (let j = 0; j < nf; j++) for (let q = 0; q < nc; q++) { const alt = nf - 1 - j, on = alt < sube, pico = on && alt === sube - 1, lleno = d && d.est === 'si'; pts.push([x0 + q * s, y0 + j * s, on ? (pico && lleno ? 3.5 : 2.9) : 1.35, on ? (pico && lleno && c === 'si' ? 'pico' : c) : k > K_HOY ? 'gr2' : 'gr', i]); }
      lb.push(`<span class="pd-x${k === K_HOY ? ' hoy' : ''}" style="left:${cw * (i + .5)}px;top:${y0 + (nf - .5) * s + 7}px"><b>${L7[i]} ${fecha(k).getDate()}</b>${d ? `<em>${d.pct} %</em>` : ''}</span>`); cel.push({ k, x: cw * i, y: 0, w: cw, h: H, px: cw * (i + .5), py: y0 + (nf - Math.max(1, sube)) * s, html: this.tip(k) }); });
    return { pts, lb, cel };
  },
  mes(W, H, m) {
    const ks = pdPeriodo(), of = (fecha(ks[0]).getDay() + 6) % 7, nf = Math.ceil((of + ks.length) / 7), px = m ? W / 7 : Math.min(86, W * .56 / 7), py = (H - 20) / nf, s = Math.min(8.6, (py - 9) / 2.7), pts = [], lb = [], cel = [], sem = Array.from({ length: nf }, () => []);
    [...L7].forEach((t, i) => lb.push(`<span class="pd-x" style="left:${px * (i + .5)}px;top:0"><b>${t}</b></span>`));
    ks.forEach((k, n) => { const i = (of + n) % 7, j = Math.floor((of + n) / 7), d = pdDia(k), cx = px * (i + .5), cy = 20 + py * (j + .5), on = d ? Math.max(1, Math.round(d.pct / 100 * 9)) : 0, c = d && this.tono(d); if (d) sem[j].push(d.pct); for (let q = 0; q < 9; q++) { const e = 8 - q < on; pts.push([cx + (q % 3 - 1) * s, cy + (Math.floor(q / 3) - 1) * s, e ? s * .39 : 1.5, e ? c : k > K_HOY ? 'gr2' : 'gr', n]); } cel.push({ k, x: cx - px / 2, y: cy - py / 2, w: px, h: py, px: cx, py: cy - s * 1.5, html: this.tip(k) }); });
    if (!m) { const x0 = px * 7 + 128, fin = W - 58, cols = Math.min(60, Math.floor((fin - x0) / 8.6)), e = (fin - x0) / cols; sem.forEach((v, j) => { const y = 20 + py * (j + .5), p = v.length ? Math.round(prom(v)) : 0, on = Math.round(cols * p / 100), c = p >= 85 ? 'si' : p >= 45 ? 'medio' : 'no'; for (let q = 0; q < cols; q++) for (let r = 0; r < 2; r++) pts.push([x0 + (q + .5) * e, y + (r - .5) * 8.6, q < on ? 2.7 : 1.4, q < on ? (PD.f ? 'gr' : c) : 'gr', -1]); lb.push(`<span class="pd-r" style="left:${px * 7 + 40}px;top:${y - 10}px">Semana ${j + 1}</span><span class="pd-r" style="left:${fin + 14}px;top:${y - 10}px"><em>${v.length ? `${p} %` : '—'}</em></span>`); }); }
    return { pts, lb, cel };
  },
  anio(W, H, m) {
    const ks = pdPeriodo(), M = Array.from({ length: 12 }, () => []), pts = [], lb = [], cel = []; ks.forEach((k) => M[+k.slice(5, 7) - 1].push(k));
    const pon = (k, n, x, y, r, w, h, doble) => { const d = pdDia(k), c = d ? this.tono(d) : k > K_HOY ? 'gr2' : 'gr', R = d ? r : r * .42; if (doble) { pts.push([x, y - doble, R, c, n], [x, y + doble, R, c, n]); } else pts.push([x, y, R, c, n]); cel.push({ k, x: x - w / 2, y: y - h / 2, w, h, px: x, py: y - h / 2, html: this.tip(k) }); };
    const med = (L) => { const v = L.map(pdDia).filter(Boolean).map((d) => d.pct); return v.length ? `${Math.round(prom(v))} %` : '—'; }; let n = 0;
    if (m) { const py = (H - 6) / 12, px = (W - 34) / 31; M.forEach((L, j) => { lb.push(`<span class="pd-r" style="left:0;top:${py * (j + .5) - 9}px">${pdMay(MESC[j])}</span>`); L.forEach((k, i) => pon(k, n++, 34 + px * (i + .5), py * (j + .5), Math.min(px, py) * .4, px, py)); }); return { pts, lb, cel }; }
    const C = M.map((L) => { const of = (fecha(L[0]).getDay() + 6) % 7; return [of, Math.ceil((of + L.length) / 7)]; }), gap = 16, px = (W - 11 * gap) / C.reduce((s, c) => s + c[1], 0), py = (H - 42) / 7; let x0 = 0;
    M.forEach((L, j) => { const [of, nc] = C[j]; L.forEach((k, i) => pon(k, n++, x0 + px * (Math.floor((of + i) / 7) + .5), py * ((of + i) % 7 + .5), Math.min(px * .36, py * .2), px, py, py * .25)); lb.push(`<span class="pd-x" style="left:${x0 + nc * px / 2}px;top:${H - 38}px"><b>${pdMay(MESC[j])}</b><em>${L[0] <= K_HOY ? med(L) : ''}</em></span>`); x0 += nc * px + gap; });
    return { pts, lb, cel };
  },
  colores() { const e = getComputedStyle($('#cp-planes')), c = {}; ['si', 'medio', 'no', 'gr', 'gr2', 'pico', 'txt'].forEach((n) => { c[n] = pdRgb(e.getPropertyValue(`--pd-${n}`).trim()); }); return c; },
  ir(anima = true) {
    const caja = $('.pd-cvw'), cv = caja && $('canvas', caja); if (!cv || !caja.clientWidth) return; const m = movil(), W = caja.clientWidth; let H = m ? { semana: 214, mes: 290, anio: 286, dia: 470 }[PD.v] : 212;
    let v = this[PD.v](W, H, m); if (v.alto && v.alto !== H) H = v.alto; caja.style.height = `${H}px`; this.W = W; this.H = H; this.cel = v.cel; this.hov = -1; sinGlobo(caja, 'pd-tip');
    const r = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * r); cv.height = Math.round(H * r); cv.style.height = `${H}px`; this.r = r; this.g = cv.getContext('2d'); const col = this.colores(), l = $('.pd-lb', caja);
    l.innerHTML = v.lb.join(''); if (anima && !reducido()) l.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 560, easing: 'ease-out' });
    if (!this.P) this.P = Array.from({ length: this.N }, (_, i) => ({ x: W * (i + .5) / this.N, y: H * .5 + Math.sin(i * .02) * H * .12, r: 1.2, c: col.gr }));
    const P = this.P, T = v.pts.slice().sort((a, b) => Math.round((a[0] - b[0]) / 6) || a[1] - b[1]), n = T.length; P.sort((a, b) => Math.round((a.x - b.x) / 6) || a.y - b.y);   // vecinos con vecinos: nadie cruza todo el campo
    let ult = -1; P.forEach((p, i) => { const j = Math.min(n - 1, Math.floor(i * n / P.length)), t = T[j]; p.x0 = p.x; p.y0 = p.y; p.r0 = p.r; p.c0 = p.c; p.x1 = t[0]; p.y1 = t[1]; p.r1 = t[2]; p.c1 = col[t[3]]; p.cel = t[4]; p.d = t[0] / W * 130 + ((i * 7919) % 97) / 97 * 60; p.guia = j !== ult; ult = j; });   // si sobran puntos, se juntan de a varios en el mismo lugar
    cancelAnimationFrame(this.raf); this.mueve = false; if (!anima || reducido() || document.hidden) { this.fijar(); return; }
    this.mueve = true; const t0 = performance.now(), paso = (t) => { let vivo = false; P.forEach((p) => { const u = (t - t0 - p.d) / 480, e = pdCurva(u); if (u < 1) vivo = true; p.x = p.x0 + (p.x1 - p.x0) * e; p.y = p.y0 + (p.y1 - p.y0) * e; p.r = p.r0 + (p.r1 - p.r0) * e; p.c = pdMez(p.c0, p.c1, e); }); if (vivo) { this.dibujar(); this.raf = requestAnimationFrame(paso); } else { this.mueve = false; this.fijar(); } }; this.raf = requestAnimationFrame(paso);
  },
  fijar() { this.P.forEach((p) => { p.x = p.x1; p.y = p.y1; p.r = p.r1; p.c = p.c1; }); this.dibujar(); },
  dibujar() { const g = this.g; g.setTransform(this.r, 0, 0, this.r, 0, 0); g.clearRect(0, 0, this.W, this.H); let ult = ''; this.P.forEach((p) => { if (!this.mueve && !p.guia) return; const s = pdCol(p.c); if (s !== ult) { g.fillStyle = s; ult = s; } g.beginPath(); g.arc(p.x, p.y, p.r * (this.hov >= 0 && p.cel === this.hov ? 1.28 : 1), 0, 7); g.fill(); }); },
  apuntar(e) { const caja = $('.pd-cvw'), q = enEl(e, caja), i = this.cel.findIndex((c) => q.x >= c.x && q.x < c.x + c.w && q.y >= c.y && q.y < c.y + c.h); if (i === this.hov) return; this.hov = i; caja.style.cursor = i >= 0 && this.cel[i].k && pdDia(this.cel[i].k) ? 'pointer' : ''; if (i < 0) sinGlobo(caja, 'pd-tip'); else globo(caja, this.cel[i].px, this.cel[i].py, this.cel[i].html, 'pd-tip'); if (!this.mueve) this.dibujar(); },
  salir() { this.hov = -1; const c = $('.pd-cvw'); if (c) sinGlobo(c, 'pd-tip'); if (!this.mueve && this.g) this.dibujar(); },
};

/* ---------- vista ---------- */
const pdQ = (q) => esc(JSON.stringify([q.n, q.por || '', q.k, q.p, q.c, q.f, q.x || 1]));   // lo que muestra la tarjetita de cada comida
const pdMacT = (T) => `P ${n0(T.p)} / C ${n0(T.c)} / G ${n0(T.f)}`;
const pdPuntos = (n, r, c, tot = n) => `<span class="pd-pt" data-e="${c}" aria-hidden="true">${Array.from({ length: tot }, (_, i) => `<i${i < Math.round(r * n) ? ' class="on"' : ''}></i>`).join('')}</span>`;
/* un plan antiguo o importado no trae portada de puntos ni topes: se completan una vez */
function pdListo(x) { if (!x.arte) { x.arte = ({ plato: 'plato', barra: 'mancuerna', hoja: 'hoja', correr: 'ondas' })[x.trazo] || 'estrella'; x.pal = Object.keys(PD_PAL)[C().planes.indexOf(x) % 4] || 'salvia'; } x.bl.forEach((b) => { if (b.max == null) b.max = b.it.length ? Math.ceil(sumaIt(b.it).k / 10) * 10 : Math.round(x.k / x.bl.length / 10) * 10; }); return x; }
const pdPort = (x, cl = '') => (x.img ? portadaHTML(x, cl) : `<span class="cp-port pd-po ${cl}"><canvas data-arte="${x.arte}" data-pal="${x.pal}" role="img" aria-label="Portada: ${(ARTES[x.arte] || ARTES.ondas)[0]}"></canvas></span>`);
const pdPortadas = (el) => { cargarPortadas(el); $$('canvas[data-arte]', el).forEach((c) => pintarArte(c, c.dataset.arte, c.dataset.pal)); };
const pdActivo = () => plan(C().planAct) || C().planes[0];

VISTAS.planes = {
  montar(el) {
    el.innerHTML = `<header class="pd-cab"><h2>Comidas</h2>
        <div class="pd-sem" role="group" aria-label="Semana"><button data-cp="pd-sem" data-v="-7" data-fk="pd-a" aria-label="Semana anterior">${ic('iz')}</button><b aria-live="polite"></b><button data-cp="pd-sem" data-v="7" data-fk="pd-s" aria-label="Semana siguiente">${ic('de')}</button></div>
        <button class="pd-t" data-cp="pd-hoy" data-fk="pd-hoy">Ir a hoy</button><div class="pd-fi" role="group" aria-label="Filtrar días"></div><span class="hueco"></span>
        <button class="pd-t" data-cp="pd-comparar" data-fk="pd-co" aria-pressed="false">Comparar días</button>
        <button class="btn pd-mp" data-cp="pd-mis" data-fk="pd-mis" aria-expanded="false" aria-controls="pd-planes"><i></i>Mis planes de comida<span class="pd-ba"></span>${ic('bajar')}</button></header>
      <div class="pd-w pd-wp" id="pd-planes" hidden><section class="pd-tar pd-mis" aria-label="Mis planes de comida"></section></div>
      <section class="cp-s pd-campo" aria-label="Evolución de comidas"><div class="pd-cc"><div><h2>Evolución de comidas</h2><p>Mejora de cumplimiento<span class="pd-per"></span></p></div><div class="pd-vs" role="group" aria-label="Vista">${PD_V.map(([v, t]) => `<button data-cp="pd-vista" data-v="${v}" data-fk="pv-${v}">${t}</button>`).join('')}</div></div>
        <div class="pd-c2"><div class="pd-cvw"><canvas role="img"></canvas><div class="pd-lb" aria-hidden="true"></div></div><dl class="pd-kpi"></dl></div></section>
      <div class="pd-w pd-wc" hidden><section class="pd-tar pd-cmp" aria-label="Comparación de días"></section></div><section class="pd-dias" aria-label="Días de la semana"></section>`;
    const cv = $('.pd-cvw', el); cv.addEventListener('pointermove', (e) => PdCampo.apuntar(e)); cv.addEventListener('pointerdown', (e) => PdCampo.apuntar(e)); cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') PdCampo.salir(); });
    cv.addEventListener('click', () => { const c = PdCampo.cel[PdCampo.hov]; if (c && c.k && pdDia(c.k) && matchMedia('(hover: hover)').matches) pdIrDia(c.k); });
    let w0 = 0; new ResizeObserver(() => { const w = cv.clientWidth; if (w && w !== w0) { const nuevo = !!w0; w0 = w; if (nuevo) { PdCampo.ir(false); pdPortadas(el); } } }).observe(cv);
    const L = $('.pd-dias', el); L.addEventListener('click', (e) => { if (e.target.closest('button, input, textarea, .pd-w')) return; const r = e.target.closest('.pd-d'); if (r && r.dataset.k && pdDia(r.dataset.k)) (PD.cmp ? pdElegir : pdAlternar)(r.dataset.k); });
    L.addEventListener('change', (e) => { const i = e.target, k = (i.closest('.pd-d') || {}).dataset?.k; if (i.dataset.bl === undefined || !k) return; const d = pdDia(k), b = d.bl[+i.dataset.bl], v = i.value.trim(); if (!v) { i.value = b[i.dataset.c]; return; } b[i.dataset.c] = v; pdSumar(d); $('.pd-kpi', el).innerHTML = pdKpiH(); });
    L.addEventListener('input', (e) => { if (!e.target.matches('.pd-nota')) return; const r = e.target.closest('.pd-d'), d = pdDia(r.dataset.k); d.nota = e.target.value; $('.pd-in', r).hidden = !d.nota.trim(); });
  },
  pintar(que) {
    const el = $('#cp-planes'); if (PD.ver !== VER) { PD.ver = VER; PD.sem = lunes(VER); PD.foco = VER; }
    C().planes.forEach(pdListo); pdPop(); pdCabeza(el); pdMis(el); pdLista(el); pdCompara(el, true); pdCampoP(el, que === 'entra' || !PdCampo.P);
  },
};
function pdCabeza(el = $('#cp-planes')) {
  const c = fecha(suma(PD.sem, 3)), s = Math.ceil(c.getDate() / 7), esta = PD.sem === lunes(K_HOY); $('.pd-sem b', el).textContent = `${pdMay(MESC[c.getMonth()])} · Semana ${s}`;
  $('[data-v="7"]', el).disabled = esta; $('[data-v="-7"]', el).disabled = PD.sem <= '2026-01-05'; $('.pd-cab', el).classList.toggle('otra', !esta);
  $('.pd-fi', el).innerHTML = PD_F.map(([v, t]) => `<button data-cp="pd-filtro" data-v="${v}" data-fk="pf-${v}" aria-pressed="${v === PD.f}"${v ? ` data-e="${v}"` : ''}>${t}</button>`).join(''); $('.pd-ba', el).textContent = C().planes.length;
  $('[data-cp="pd-comparar"]', el).setAttribute('aria-pressed', String(!!PD.cmp)); $('.pd-mp', el).setAttribute('aria-expanded', String(PD.mis));
}
const pdKpiH = () => pdKpi().map(([t, v, u]) => `<div><dt>${t}</dt><dd><b${String(v).length > 5 ? ' class="tx"' : ''}>${esc(v)}</b> ${u}</dd></div>`).join('');
function pdCampoP(el = $('#cp-planes'), anima = true) {
  const i = PD_V.findIndex(([v]) => v === PD.v); $('.pd-vs', el).style.setProperty('--i', i); $$('.pd-vs button', el).forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); $('.pd-per', el).textContent = pdTitulo();
  $('.pd-kpi', el).innerHTML = pdKpiH(); $('.pd-cvw canvas', el).setAttribute('aria-label', `Campo de puntos, ${pdTitulo()}. ${pdKpi().map(([t, v, u]) => `${t}: ${v} ${u}`).join('. ')}`); PdCampo.ir(anima);
}

/* ---------- mis planes ---------- */
function pdMis(el = $('#cp-planes')) {
  const w = $('.pd-wp', el), P = C().planes, a = pdActivo(), bot = (x, act) => `<div class="pd-pb">${act ? '<span class="pd-ac">Activo</span>' : `<button class="btn prim" data-cp="pd-activar" data-id="${x.id}" data-fk="pa-${x.id}">Activar</button>`}<button class="btn" data-cp="pl-editar" data-id="${x.id}" data-fk="pe-${x.id}" aria-haspopup="dialog">Editar</button><button class="pd-ib" data-cp="pd-menu" data-id="${x.id}" data-fk="pm-${x.id}" aria-haspopup="dialog" aria-label="Más opciones de ${esc(x.n)}">${ic('puntos3')}</button></div>`;
  const mac = (x) => { const m = sumaPlan(x); return `<span class="mono">${n0(m.k)} kcal cargadas · <span>${pdMacT(m)}</span></span>`; };
  $('.pd-mis', el).innerHTML = `${a ? `<article class="pd-pa">${pdPort(a)}<div><h3>${esc(a.n)}</h3><p>${OBJETIVOS[a.obj].n} · ${n0(a.k)} kcal al día</p><p class="pd-to">${a.bl.map((b) => `<span>${esc(b.n)} <b>≤${n0(b.max)}</b></span>`).join('')}</p>${mac(a)}${bot(a, true)}</div></article>` : '<p class="pd-va">Aún no tienes planes. Crea uno con tus comidas de siempre.</p>'}
    <div class="pd-ot">${P.filter((x) => x !== a).map((x) => `<article>${pdPort(x)}<div><h3>${esc(x.n)}</h3><p>${OBJETIVOS[x.obj].n} · ${n0(x.k)} kcal · Inactivo</p>${mac(x)}</div>${bot(x)}</article>`).join('')}
    <div class="pd-pp"><button class="btn" data-cp="pl-nuevo" data-fk="pl-nuevo" aria-haspopup="dialog">${ic('mas')} Nuevo plan</button><button class="pd-t" data-cp="duo-importar" data-fk="pl-imp" aria-haspopup="dialog">Importar</button><button class="pd-t" data-cp="bloques" data-fk="pl-bl" aria-haspopup="dialog">Horarios de hoy</button></div></div>`;
  w.hidden = !PD.mis; if (PD.mis) pdPortadas(w);
}
function asignarPlan(i, id) { conDeshacer(id ? `${DIAS7[i]}: ${plan(id).n}` : `${DIAS7[i]} sin plan`, () => { if (id) C().semanaP[i] = id; else delete C().semanaP[i]; }); }
function borrarPlan(id) { conDeshacer(`«${plan(id).n}» eliminado`, () => { const c = C(); c.planes = c.planes.filter((q) => q.id !== id); Object.keys(c.semanaP).forEach((k) => { if (c.semanaP[k] === id) delete c.semanaP[k]; }); if (c.planAct === id) delete c.planAct; }); }
function pdMenu(b) {
  const id = b.dataset.id, x = plan(id);
  abrirPanel({ ancla: b, clase: 'ru-me', ancho: 292, titulo: x.n, html: `<div class="ru-ml" role="menu">${[['aplicar', 'ok', 'Aplicar al día de hoy'], ['duplicar', 'mas', 'Duplicar'], ['duo', 'compartir', 'Compartir en Dúo']].map(([v, i, n]) => `<button role="menuitem" data-v="${v}">${ic(i)}${n}</button>`).join('')}</div><div class="ru-md"><span>Asignar día</span><div role="group" aria-label="Asignar día">${DIAS7.map((d, i) => `<button data-d="${i}" aria-pressed="${C().semanaP[i] === id}" aria-label="${d}">${L7[i]}</button>`).join('')}</div></div><div class="ru-ml"><button role="menuitem" data-v="borrar" class="mal">${ic('basura')}Eliminar</button></div>`, montar: (p) => p.addEventListener('click', (e) => {
    const d = e.target.closest('[data-d]'); if (d) { const i = +d.dataset.d, ya = C().semanaP[i] === id; asignarPlan(i, ya ? '' : id); d.setAttribute('aria-pressed', String(!ya)); return; }
    const v = (e.target.closest('[data-v]') || { dataset: {} }).dataset.v; if (!v) return; cerrarPanel(true);
    if (v === 'aplicar') aplicarPlan(id, b); else if (v === 'duo') abrirCompartir('plan', id); else if (v === 'borrar') borrarPlan(id);
    else conDeshacer(`«${x.n}» duplicado`, () => { const y = JSON.parse(JSON.stringify(x)); y.id = nid('pl'); y.n = `${x.n.slice(0, 32)} (copia)`; y.bl.forEach((q) => { q.id = nid('b'); }); C().planes.splice(C().planes.indexOf(plan(id)) + 1, 0, y); });
  }) });
}

/* ---------- días ---------- */
function pdLista(el = $('#cp-planes')) {
  const ks = semDe(PD.sem), V = ks.filter((k) => !PD.f || (pdDia(k) && pdDia(k).est === PD.f));
  $('.pd-dias', el).innerHTML = V.map(pdFila).join('') || `<p class="pd-va">Ningún día de esta semana quedó «${PD_F.find(([v]) => v === PD.f)[1]}». <button class="pd-t" data-cp="pd-filtro" data-v="">Ver todos</button></p>`;
  V.forEach((k) => { if (PD.ab.has(k) && pdDia(k)) pdPonerDetalle(k, true); });
}
function pdFila(k) {
  const d = pdDia(k), i = (fecha(k).getDay() + 6) % 7, nom = `<div class="pd-n"><b>${DIAS7[i]}</b><span class="mono">${dm(k)}${k === K_HOY ? ' · hoy' : ''}</span>${d ? `<em class="pd-es" data-e="${d.est}">${pdEtq(d)}</em>` : ''}</div>`;
  if (!d) { const x = k > K_HOY && plan(C().semanaP[i]); return `<article class="pd-d vacio" data-k="${k}"><div class="pd-f">${nom}<p>${k > K_HOY ? (x ? `${esc(x.n)} <span class="mono">${n0(x.k)} kcal</span>` : 'Sin plan asignado') : 'Sin registro de comidas'}</p>${k > K_HOY ? `<button class="pd-t" data-cp="pl-dia" data-i="${i}" data-fk="p7-${i}" aria-haspopup="dialog">${x ? 'Cambiar plan' : 'Elegir plan'}</button>` : ''}</div></article>`; }
  const ch = d.bl.flatMap((b) => b.it), sel = PD.cmp && PD.cmp.includes(k);
  return `<article class="pd-d${sel ? ' sel' : ''}" data-k="${k}"><div class="pd-f">${nom}<div class="pd-k"><p><b>${n0(d.T.k)}</b> kcal</p><span class="mono">Meta ${n0(mockMealsData.meta.k)}</span>${pdPuntos(10, d.pct / 100, d.est)}</div>
    <div class="pd-ch">${ch.map((q) => `<button data-q="${pdQ(q)}">${esc(q.corto || q.n)}</button>`).join('')}</div>
    <div class="pd-fd"><span class="pd-in" title="Tiene nota"${(d.nota || '').trim() ? '' : ' hidden'}>${ic('nota')}</span>${PD.cmp ? `<button class="pd-ve" data-cp="pd-elegir" data-k="${k}" data-fk="pv-${k}" aria-pressed="${!!sel}">${sel ? 'Elegido' : 'Elegir'}</button>` : `<button class="pd-ve" data-cp="pd-ver" data-k="${k}" data-fk="pv-${k}" aria-expanded="${PD.ab.has(k)}" aria-controls="pd-x${k}"><span>${PD.ab.has(k) ? 'Ocultar' : 'Ver detalle'}</span>${ic('bajar')}</button>`}</div></div><div class="pd-w" id="pd-x${k}" hidden></div></article>`;
}
/* qué comida del catálogo habría cuadrado mejor ese día */
function pdConsejo(d) {
  const m = mockMealsData.meta, f = m.k - d.T.k, fp = m.p - d.T.p, cat = mockMealsData.catalogo.filter((q) => !q.tags.includes('ext'));
  if (f < -60) { let peor = null, pb = null; d.bl.forEach((b) => b.it.forEach((q) => { if (!peor || q.k * q.x > peor.k * peor.x) { peor = q; pb = b; } })); const c = cat.filter((q) => q.bl.includes(pb.n) && q.k < peor.k * peor.x * .75).sort((a, b) => b.p - a.p)[0]; return c ? `En ${pb.n.toLowerCase()}, cambiar ${peor.corto || peor.n} por ${c.corto} bajaba ${n0(peor.k * peor.x - c.k)} kcal${c.p > peor.p * peor.x ? ` y sumaba ${n0(c.p - peor.p * peor.x)} g de proteína` : ''}.` : 'El día quedó sobre la meta.'; }
  if (f > 90) { const c = cat.filter((q) => q.k <= f + 40).sort((a, b) => b.p - a.p)[0]; return `Quedaron ${n0(f)} kcal libres${fp > 5 ? ` y ${n0(fp)} g de proteína` : ''}. ${c.n} (${n0(c.k)} kcal, ${n0(c.p)} g P) calzaba bien.`; }
  return fp > 8 ? `Calorías en meta. Faltaron ${n0(fp)} g de proteína: la próxima vez, un yogur proteico en vez de fruta.` : 'Calorías y proteína en meta. Es un buen día para copiar.';
}
function pdDetalle(k) {
  const d = pdDia(k), m = mockMealsData.meta;
  return `<section class="pd-tar pd-de" aria-label="Detalle del ${pdDiaN(k).toLowerCase()} ${dm(k)}"><div class="pd-bl">${d.bl.map((b, i) => { const dif = Math.round(b.T.k - b.tope), e = PdCampo.tonoB(b); return `<div class="pd-b"><div class="pd-bc"><input type="time" value="${b.h}" data-bl="${i}" data-c="h" aria-label="Hora de ${esc(b.n)}"><input value="${esc(b.n)}" data-bl="${i}" data-c="n" maxlength="18" aria-label="Nombre del bloque"><b>${n0(b.T.k)}</b><span class="mono">/ ${n0(b.tope)}</span></div>
      <div class="pd-bt">${pdPuntos(20, b.T.k / b.tope, e, 24)}<span data-e="${e}">${!b.it.length ? 'Sin comidas' : dif > 0 ? `Sobraron ${n0(dif)}` : dif < 0 ? `Faltaron ${n0(-dif)}` : 'Justo en el tope'}</span></div>
      <ul>${b.it.map((q) => `<li><button data-q="${pdQ(q)}"><span>${esc(q.n)}${q.x !== 1 ? ` <i>×${n1(q.x)}</i>` : ''}</span><b>${n0(q.k * q.x)}</b><em>${n0(q.p * q.x)} P</em><em>${n0(q.c * q.x)} C</em><em>${n0(q.f * q.x)} G</em></button></li>`).join('')}</ul></div>`; }).join('')}</div>
    <div class="pd-la"><div class="pd-ma"><h3>Macros del día</h3>${PD_M.map(([x, n]) => { const r = d.T[x] / m[x]; return `<div><span>${n}</span>${pdPuntos(20, r, r > 1.15 ? 'no' : r < .6 ? 'medio' : 'si', 23)}<b class="mono">${n0(d.T[x])} / ${m[x]} g</b></div>`; }).join('')}</div>
      <div class="pd-re"><h3>Qué habría cuadrado mejor <i>Vista previa</i></h3><p>${esc(pdConsejo(d))}</p></div></div>
    <div class="pd-no"><h3>Nota del día</h3><textarea class="pd-nota" rows="3" maxlength="400" aria-label="Nota del día" placeholder="Hoy me salí de mis comidas porque…">${esc(d.nota || '')}</textarea><div class="pd-ctx" role="group" aria-label="Contexto del día">${mockMealsData.etiquetas.map((t) => `<button data-cp="pd-ctx" data-k="${k}" data-v="${esc(t)}" aria-pressed="${d.ctx.includes(t)}">${t}</button>`).join('')}</div><span class="pd-an"><i></i>Vínculo con Mente · Ánimo del día (${d.animo || '—'}/5)</span></div>
    <footer><button class="pd-t" data-cp="pd-copiar" data-k="${k}">Copiar día</button><button class="pd-t" data-cp="pd-con" data-k="${k}">Comparar con otro día</button><span class="hueco"></span><button class="btn" data-cp="pd-ver" data-k="${k}">Cerrar</button></footer></section>`;
}
function pdPonerDetalle(k, quieto) { const w = $(`#pd-x${k}`); if (!w) return; if (!w._cierra) w.innerHTML = pdDetalle(k); pdAbrir(w, quieto); }
function pdAlternar(k) {
  const w = $(`#pd-x${k}`), b = $(`.pd-d[data-k="${k}"] .pd-ve`), abre = !PD.ab.has(k); if (!w) return; pdPop(); if (abre) { PD.ab.add(k); pdPonerDetalle(k); } else { PD.ab.delete(k); if (w.contains(document.activeElement)) b.focus({ preventScroll: true }); pdCerrar(w, () => { w.innerHTML = ''; }); }
  if (b) { b.setAttribute('aria-expanded', String(abre)); $('span', b).textContent = abre ? 'Ocultar' : 'Ver detalle'; } if (abre && PD.foco !== k) { PD.foco = k; if (PD.v === 'dia') pdCampoP(); }
}
function pdSemana(k) { const s = lunes(k); if (s !== PD.sem) { PD.sem = s; PD.ab.clear(); PD.foco = semDe(s).filter(pdDia).pop() || s; } pdCabeza(); pdLista(); }
function pdIrDia(k) { pdSemana(k); if (PD.f && pdDia(k).est !== PD.f) { PD.f = ''; pdCabeza(); pdLista(); } PD.foco = k; if (!PD.ab.has(k)) pdAlternar(k); pdCampoP(); const r = $(`.pd-d[data-k="${k}"]`); if (r) r.scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' }); }

/* ---------- comparar dos días ---------- */
function pdElegir(k) { const L = PD.cmp, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else { if (L.length > 1) L.shift(); L.push(k); } pdLista(); pdCompara(); }
function pdCompara(el = $('#cp-planes'), quieto) {
  const w = $('.pd-wc', el), c = PD.cmp; if (!c) { if (quieto) w.hidden = true; else pdCerrar(w); return; } const D = c.map(pdDia), lleno = c.length === 2 && D.every(Boolean), [A, B] = D, m = mockMealsData.meta;
  const fila = (t, a, b, tope, u) => { const x = Math.max(a, b, tope), dif = Math.round(b) - Math.round(a); return `<tr><th scope="row">${t}</th>${[a, b].map((v) => `<td><b>${n0(v)}</b>${pdPuntos(24, v / x, v > tope * 1.05 ? 'no' : v < tope * .5 ? 'medio' : 'si')}</td>`).join('')}<td class="mono">${dif > 0 ? '+' : ''}${n0(dif)} ${u}</td></tr>`; };
  $('.pd-cmp', el).innerHTML = `<div class="pd-cc"><h3>Comparar días</h3><span class="hueco"></span><button class="pd-t" data-cp="pd-comparar">Salir de comparar</button></div>${lleno ? `<table><thead><tr><th></th>${c.map((k, i) => `<th scope="col">${pdDiaN(k)} <span class="mono">${dm(k)} · ${D[i].pct} %</span></th>`).join('')}<th scope="col">Diferencia</th></tr></thead><tbody>${fila('Calorías', A.T.k, B.T.k, m.k, 'kcal')}${PD_M.map(([x, n]) => fila(n, A.T[x], B.T[x], m[x], 'g')).join('')}${A.bl.map((b, i) => (B.bl[i] ? fila(esc(b.n), b.T.k, B.bl[i].T.k, b.tope, 'kcal') : '')).join('')}</tbody></table>` : `<p class="pd-va">${c.length ? `${pdDiaN(c[0])} ${dm(c[0])} elegido. Falta otro día; puedes cambiar de semana.` : 'Elige dos días de la lista. Puedes cambiar de semana entre uno y otro.'}</p>`}`;
  if (w.hidden || w._cierra) pdAbrir(w, quieto);
}

/* ---------- tarjetita de cada comida: aparece al pasar el mouse, al tocar o con el teclado ---------- */
let pdP = null, pdPT = 0;
/* todos los macros de una comida. [clave, nombre, macro al que pertenece ('' = es el macro), color] */
const PD_NU = [['p', 'Proteína', '', 'p'], ['pa', 'De origen animal', 'p', 'p'], ['pv', 'De origen vegetal', 'p', 'p'], ['c', 'Carbohidratos', '', 'c'], ['al', 'Almidón y otros', 'c', 'c'], ['az', 'Azúcares', 'c', 'c'], ['aa', 'Azúcares añadidos', 'c', 'c'], ['fi', 'Fibra', 'c', 'c'],
  ['f', 'Grasas', '', 'f'], ['gs', 'Saturadas', 'f', 'f'], ['gm', 'Monoinsaturadas', 'f', 'f'], ['gp', 'Poliinsaturadas', 'f', 'f'], ['o3', 'Omega-3', 'f', 'f'], ['o6', 'Omega-6', 'f', 'f'], ['gt', 'Trans', 'f', 'f'], ['ag', 'Agua', '', 'a'], ['ol', 'Alcohol', '', 'o']];
const PD_V0 = ['p', 'c', 'f'], PD_VMAX = 6, pdVista = () => { const v = C().vistaQ; return Array.isArray(v) ? v : PD_V0; };
/* gramos de cada uno; null = no hay dato */
function pdNutri([n, , , p, c, f, x]) {
  const d = mockMealsData.detalle[n], r = { p, c, f }; if (d) { const [an, fi, az, aa, gs, gm, gp, o3, gt, ag, ol = 0] = d; Object.assign(r, { pa: an, pv: Math.max(0, p - an), al: Math.max(0, c - az - fi), az, aa, fi, gs, gm, gp, o3, o6: Math.max(0, gp - o3), gt, ag, ol }); }
  return (id) => (r[id] == null ? null : r[id] * x);
}
/* los macros miden cuánto aportan de las calorías; sus partes, cuánto son de su macro */
function pdParte(g, id) { const E = { p: 4, c: 4, f: 9, ol: 7 }, [, , de] = PD_NU.find(([q]) => q === id), v = g(id); if (v == null) return 0; if (de) return g(de) ? v / g(de) : 0; if (id === 'ag') return 0; const t = Object.keys(E).reduce((s, q) => s + (g(q) || 0) * E[q], 0); return t ? v * E[id] / t : 0; }
const pdG = (v) => (v == null ? '—' : `${v > 0 && v < 10 && Math.round(v * 10) % 10 ? n1(v) : n0(v)} g`);
const pdFilas = (g) => PD_NU.filter(([id]) => pdVista().includes(id)).map(([id, m, , col]) => `<div class="m-${col}"><span>${m}</span><i><u style="width:${Math.round(Math.min(1, pdParte(g, id)) * 100)}%"></u></i><em>${pdG(g(id))}</em></div>`).join('');
function pdPop(b, fijo, extra) {
  clearTimeout(pdPT); if (pdP && pdP.b !== b) { pdP.el.remove(); pdP.b.removeAttribute('aria-describedby'); pdP = null; } if (!b) return; if (pdP) { pdP.fijo = pdP.fijo || fijo; if (!extra) return; pdP.el.remove(); pdP = null; }
  const Q0 = JSON.parse(b.dataset.q), [n, por, k, , , , x] = Q0, mas = !extra && !b.closest('.panel'), t = document.createElement('div'); t.className = `pd-pop${pdVista().some((i) => PD_NU.find(([q]) => q === i)[1].length > 13) ? ' lar' : ''}`; t.id = 'pd-pop'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', n);
  t.innerHTML = `<b>${esc(n)}</b><span class="mono">${esc(por || 'Porción sin detalle')}${x !== 1 ? ` · ×${n1(x)}` : ''}</span><p><b>${n0(k * x)}</b> kcal</p>${pdFilas(pdNutri(Q0))}${mas ? `<button class="pd-md" aria-haspopup="dialog">Más detalle${ic('de')}</button>` : ''}${extra || ''}`; APP().append(t);
  if (mas) $('.pd-md', t).addEventListener('click', () => { pdPop(); pdDetalle(b, Q0); });
  const r = APP().getBoundingClientRect(), a = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, W = r.width / Z, H = Math.min(r.height, innerHeight - r.top) / Z, cx = (a.left - r.left + a.width / 2) / Z, ar = (a.top - r.top) / Z, ab = (a.bottom - r.top) / Z, y = ar - h - 8 > Math.max(8, -r.top / Z + 8) ? ar - h - 8 : Math.min(ab + 8, H - h - 8), X = clamp(cx - w / 2, 10, W - w - 10);
  t.style.left = `${X}px`; t.style.top = `${y}px`; t.style.transformOrigin = `${cx - X}px ${y < ar ? h : 0}px`; b.setAttribute('aria-describedby', 'pd-pop'); pdP = { b, el: t, fijo }; if (!reducido()) t.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 140, easing: PD_E });
}
/* el mouse alcanza a llegar a la tarjetita (y a su botón) antes de que se cierre o cambie de comida */
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse' || !e.target.closest) return; const b = e.target.closest('[data-q]'); clearTimeout(pdPT);
  if (e.target.closest('.pd-pop') || (pdP && pdP.fijo)) return; if (b) { if (!pdP || pdP.b !== b) pdPT = setTimeout(() => b.isConnected && pdPop(b), pdP ? 130 : 90); } else if (pdP) pdPT = setTimeout(() => { if (pdP && !pdP.fijo) pdPop(); }, 240);
});
document.documentElement.addEventListener('pointerleave', () => { clearTimeout(pdPT); if (pdP && !pdP.fijo) pdPop(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { if (b.dataset.ed !== undefined) return; if (pdP && pdP.b === b && pdP.fijo) pdPop(); else { pdPop(b, true); if (!e.detail && pdP) { const m = $('.pd-md', pdP.el); if (m) m.focus({ preventScroll: true }); } } } else if (pdP && !e.target.closest('.pd-pop')) pdPop(); });
document.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('[data-q]'); if (b && b.matches(':focus-visible')) pdPop(b); else if (!b && pdP && !e.target.closest('.pd-pop')) pdPop(); });
/* «Más detalle»: todos los macros de la comida; tocar uno lo pone o lo saca de la vista rápida */
function pdDetalle(ancla, Q0) {
  const [n, por, k, , , , x] = Q0, g = pdNutri(Q0), hay = g('ag') != null, dib = typeof FOTOS === 'undefined' ? null : foAuto({ it: [{ n, k, x: 1 }] });
  const fila = ([id, m, de, col]) => { const v = g(id), u = pdParte(g, id); return `<button class="mdn m-${col}${de ? '' : ' es'}" data-n="${id}"><s aria-hidden="true">${ic('ok')}</s><span>${m}</span><i aria-hidden="true">${id === 'ag' ? '' : `<u style="width:${Math.round(Math.min(1, u) * 100)}%"></u>`}</i><small>${v == null || id === 'ag' ? '' : `${Math.round(u * 100)} %`}</small><b>${pdG(v)}</b></button>`; };
  const L = (a, b) => PD_NU.slice(a, b).map(fila).join('');
  abrirPanel({ ancla, clase: 'pd-sm mdn-p', ancho: 760, titulo: n, sub: `${esc(por || 'Porción sin detalle')}${x !== 1 ? ` · ×${n1(x)}` : ''}`, html: `<div class="mdn-h">${dib ? '<canvas aria-hidden="true"></canvas>' : ''}<p class="mdn-k"><b>${n0(k * x)}</b> kcal</p><div><p>Marca lo que quieres ver en la vista rápida.</p><p class="mdn-c" role="status"></p></div></div><div class="mdn-g"><div>${L(0, 3)}${L(3, 8)}</div><div>${L(8, 15)}${L(15, 17)}</div></div><p class="mdn-f">${hay ? 'En los macros, el porcentaje es de las calorías. En sus partes, es del macro.' : 'De esta comida solo tengo los tres macros principales.'}</p>`, montar: (p) => {
    const est = (aviso) => { const v = pdVista(); $$('.mdn', p).forEach((b) => b.setAttribute('aria-pressed', String(v.includes(b.dataset.n)))); $('.mdn-c', p).innerHTML = `${aviso || `${v.length} de ${PD_VMAX} elegidos`}${v.join() === PD_V0.join() ? '' : ' <button class="pd-t" data-v0>Volver a los tres de siempre</button>'}`; };
    est(); if (dib) requestAnimationFrame(() => foPintar($('canvas', p), dib, false));
    p.addEventListener('click', (e) => { const b = e.target.closest('.mdn'), v = pdVista(); if (e.target.closest('[data-v0]')) { C().vistaQ = [...PD_V0]; guardar(); est(); $('.mdn', p).focus({ preventScroll: true }); return; } if (!b) return; const id = b.dataset.n, esta = v.includes(id); if (!esta && v.length >= PD_VMAX) return est(`Caben ${PD_VMAX}. Saca uno para agregar otro.`); C().vistaQ = PD_NU.map(([q]) => q).filter((q) => (q === id ? !esta : v.includes(q))); guardar(); est(); });
  } });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pdP) { e.stopPropagation(); pdPop(); } }, true); document.addEventListener('scroll', (e) => { if (pdP && !(e.target.closest && e.target.closest('.pd-pop'))) pdPop(); }, true);

/* aplicar a hoy: meta, horarios y comidas. Si ya hay comidas anotadas, pregunta antes de reemplazarlas */
function aplicarPlan(id, ancla) {
  const x = plan(id), d = dia(K_HOY); if (!x) return;
  const va = (conComidas) => { cerrarPanel(true); if (VER !== K_HOY) irDia(K_HOY); conDeshacer(`«${x.n}» aplicado a hoy`, () => {
    const h = dia(K_HOY), c = C(), ids = {}, viejos = (h.bl || c.bloques).map((b) => ({ ...b })); c.objetivo = x.obj; c.metas[x.obj] = { k: x.k, p: x.p, c: x.c, f: x.f }; fijarMeta();
    h.bl = x.bl.map((b) => { ids[b.id] = nid('b'); return { id: ids[b.id], n: b.n, h: b.h }; });
    if (conComidas) h.comidas = x.bl.flatMap((b) => b.it.map((q) => ({ id: nid(), n: q.n, k: q.k, p: q.p, c: q.c, f: q.f, x: q.x, b: ids[b.id], e: false })));
    else h.comidas.forEach((q) => { const v = viejos.find((b) => b.id === q.b), y = v && x.bl.find((b) => sinTilde(b.n) === sinTilde(v.n)); if (y) q.b = ids[y.id]; else if (v) c.nombresB[q.b] = v.n; });   // lo anotado pasa al bloque del mismo nombre, o queda aparte
    h.plan = x.id;
  }); irSub('hoy'); };
  if (!d.comidas.length) { va(true); return; }
  const m = macros(d);
  abrirPanel({ ancla, ancho: 420, titulo: 'Aplicar al día de hoy', html: `<p>Hoy ya tienes ${d.comidas.length} ${pl(d.comidas.length, 'comida anotada', 'comidas anotadas')} (${n0(m.k)} kcal).</p><p class="nota">Reemplazarlas borra esos registros y pone los del plan. Puedes deshacerlo justo después.</p><div class="fila fin"><button class="chip" data-acc="cerrar">Cancelar</button><span class="hueco"></span><button class="btn" data-a="meta">Solo meta y horarios</button><button class="btn prim" data-a="todo" data-foco>Reemplazar comidas</button></div>`, montar: (p) => p.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) va(b.dataset.a === 'todo'); }) });
}


/* ---------- editor de plan: a la izquierda el plan, a la derecha las comidas ---------- */
function planNuevo() { const m = metaObjetivo(); return { id: nid('pl'), n: '', desc: '', obj: m.obj, k: m.k, p: m.p, c: m.c, f: m.f, trazo: 'plato', tono: TONOS[C().planes.length % TONOS.length], arte: 'plato', pal: 'salvia', notas: '', bl: C().bloques.map((b) => ({ id: nid('b'), n: b.n, h: b.h, max: Math.round(m.k * ({ Desayuno: .23, Almuerzo: .38, Once: .25, Colación: .14 }[b.n] || .2) / 10) * 10, it: [] })) }; }
const PD_ETQ = [['prot', 'Alta en proteína'], ['rap', 'Rápida'], ['eco', 'Económica']];
/* «borrador» sirve para volver del escáner con la comida leída sin perder lo escrito */
function editarPlan(orig, esNuevo, borrador, abierto = null) {
  const x = borrador || JSON.parse(JSON.stringify(orig)), cat = { t: 'rec', q: '', bl: '', tag: '' }; let ab = abierto; PD.propias = PD.propias || []; if (!borrador) pdListo(x);
  abrirPanel({ ancla: null, clase: 'centro pd-ed', ancho: 1180, titulo: esNuevo ? 'Nuevo plan de comida' : 'Editar plan', cerrar: () => pdPop(), html: `<div class="pd-pa2 seg" role="group" aria-label="Paso"><button data-paso="plan" aria-pressed="true">Plan</button><button data-paso="cat" aria-pressed="false">Comidas Chile</button></div><div class="pd-eg" data-paso="${ab ? 'cat' : 'plan'}"><div class="pd-ei"></div><div class="pd-ec"></div></div><div class="pd-ep">${esNuevo ? '' : '<button class="pd-t mal" data-a="borrar">Eliminar plan</button>'}<span class="hueco"></span><button class="btn" data-acc="cerrar">Cancelar</button><button class="btn prim" data-a="guardar">Guardar plan</button></div>`, montar: (p) => {
    const I = $('.pd-ei', p), D = $('.pd-ec', p), G = $('.pd-eg', p), act = () => x.bl.find((b) => b.id === ab);
    const paso = (v) => { G.dataset.paso = v; $$('[data-paso]', $('.pd-pa2', p)).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.paso === v))); $('.p-cuerpo', p).scrollTop = 0; };
    const pintaI = () => { I.innerHTML = `<div class="pd-eo">${pdPort(x, 'gr')}<div class="pd-ar"><div role="group" aria-label="Portada de puntos">${Object.entries(ARTES).map(([k, [n]]) => `<button data-arte-v="${k}" aria-pressed="${!x.img && x.arte === k}" aria-label="${n}" title="${n}"><canvas data-arte="${k}" data-pal="${x.pal}"></canvas></button>`).join('')}</div><div class="pd-pl" role="group" aria-label="Color de los puntos">${Object.entries(PD_PAL).map(([k, [n, c]]) => `<button data-pal-v="${k}" aria-pressed="${x.pal === k}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join('')}<label class="pd-t">Usar foto<input type="file" accept="image/*" hidden></label></div></div></div>
      <div class="cp-form pd-fo"><label>Nombre del plan<input data-r="n" value="${esc(x.n)}" maxlength="40" placeholder="Ej.: Déficit de verano"${esNuevo ? ' data-foco' : ''}></label><div class="pd-ob"><span>Objetivo</span><div class="seg" role="group" aria-label="Objetivo">${Object.entries(OBJETIVOS).map(([k, o]) => `<button type="button" data-ob="${k}" aria-pressed="${k === x.obj}">${o.n}</button>`).join('')}</div></div></div>
      <div class="cp-form pd-f4">${[['k', 'Meta (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carbos (g)'], ['f', 'Grasas (g)']].map(([k, n]) => `<label>${n}<input type="number" inputmode="numeric" min="0" max="8000" data-r="${k}" value="${x[k]}"></label>`).join('')}</div>
      <div class="pd-ebs"></div><div class="cp-form"><label>Notas e instrucciones del plan<textarea data-r="notas" rows="3" maxlength="600" placeholder="Priorizar proteína en el almuerzo, evitar frituras entre semana, no ceno">${esc(x.notas || '')}</textarea></label></div>`; pintaB(); pdPortadas(I); };
    const items = (b) => `<label class="pd-mx">máx.<input type="number" inputmode="numeric" min="0" max="4000" step="10" data-mx value="${b.max}" aria-label="Máximo de kcal en ${esc(b.n)}">kcal</label><div class="eb-it"><div class="pd-ei2">${b.it.map((q, j) => `<button type="button" data-q="${pdQ(q)}" data-ed="${j}">${esc(q.n)}${q.x !== 1 ? ` <i>×${n1(q.x)}</i>` : ''}</button>`).join('')}<button type="button" class="pd-mas" data-a="abre" aria-pressed="${ab === b.id}">${ic('mas')} Agregar</button></div><span class="mono pd-su${sumaIt(b.it).k > b.max ? ' pasa' : ''}">${n0(sumaIt(b.it).k)} / ${n0(b.max)}</span></div>`;
    const pintaB = () => { const m = sumaPlan(x), B = $('.pd-ebs', I), t = x.bl.reduce((s, b) => s + (+b.max || 0), 0); B.innerHTML = `<div class="pd-eh"><h3>Bloques y topes</h3><span class="mono">${n0(m.k)} de ${n0(x.k)} kcal · topes ${n0(t)}</span></div><ul class="eb-l pl-l2">${filasBloques(x.bl, items)}</ul><button type="button" class="pd-t" data-a="mas-b"${x.bl.length >= 8 ? ' disabled' : ''}>${ic('mas')} Agregar bloque</button>`; if (act()) $$('.eb', B)[x.bl.indexOf(act())].classList.add('act'); editorBloques(B, x.bl, { al: () => { if (!act()) ab = null; }, pinta: () => { pintaB(); pintaD(); } }); };
    const fuente = () => { const t = sinTilde(cat.q.trim()), L = [...PD.propias, ...mockMealsData.catalogo], ok = (q) => (!cat.bl || (q.bl || []).includes(cat.bl)) && (!cat.tag || (q.tags || []).includes(cat.tag)); if (cat.t === 'rec') return L.filter((q) => !(q.tags || []).includes('ext') && ok(q)); return [...L, ...S.rapidos.map((q) => ({ ...q, por: 'De tus comidas rápidas' }))].filter((q) => ok(q) && (!t || sinTilde(q.n).includes(t))); };
    let L = [];
    const pintaL = () => { L = fuente(); if (cat.t === 'bus' && cat.q.trim() && !L.length) { const it = interpretar(cat.q); if (it && it.k) L = [{ ...it, por: 'Leído de lo que escribiste' }]; } $('.pd-li', D).innerHTML = L.map((q, i) => `<li><div><b>${esc(q.n)}</b><span class="mono">${esc(q.por || '1 porción')}</span></div><p class="mono"><b>${n0(q.k)}</b> kcal<span>${pdMacT(q)}</span></p><button data-add="${i}" aria-label="Agregar ${esc(q.n)}">${ic('mas')}</button></li>`).join('') || `<li class="pd-va">Nada con esos filtros.${cat.t === 'bus' ? ' Puedes escribir «sopa 250» o crearla.' : ''}</li>`; };
    const pintaD = () => {
      const b = act(), bs = mockMealsData.topes.map(([n]) => n); D.classList.toggle('apagado', !b);
      D.innerHTML = `<div class="pd-eh"><h3>${b ? `Agregar a <em>${esc(b.n)}</em>` : 'Comidas'}</h3><span class="mono">${b ? `quedan ${n0(Math.max(0, b.max - sumaIt(b.it).k))} kcal` : ''}</span><button type="button" class="pd-t" data-a="scan">${ic('escaner')} Escanear</button></div>${b ? '' : '<p class="pd-gu">Pulsa «Agregar» en un bloque del plan para empezar.</p>'}
        <div class="pd-cu"${b ? '' : ' inert'}><div class="pd-ta" role="group" aria-label="Fuente de comidas">${[['rec', 'Recomendadas (Chile)'], ['bus', 'Buscar'], ['crear', '+ Crear comida']].map(([v, t]) => `<button data-ta="${v}" aria-pressed="${cat.t === v}">${t}</button>`).join('')}</div>
        ${cat.t === 'crear' ? `<form class="cp-form pd-cr"><label class="an">Nombre<input name="n" required maxlength="40" placeholder="Ej.: Porotos con riendas"></label><label>Peso o porción<input name="g" type="number" inputmode="numeric" min="1" max="3000" required></label><label>Unidad<select name="u"><option>g</option><option>ml</option></select></label><label>Calorías<input name="k" type="number" inputmode="numeric" min="0" max="5000" required></label>${PD_M.map(([k, n]) => `<label>${n} (g)<input name="${k}" type="number" inputmode="numeric" min="0" max="500" value="0"></label>`).join('')}<label class="an">Bloque sugerido<select name="b">${bs.map((n) => `<option${b && b.n === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn prim an">Crear y agregar</button></form>`
        : `${cat.t === 'bus' ? `<input class="pd-bu" type="search" value="${esc(cat.q)}" placeholder="Busca, o escribe «pollo 520 45p 55c 12g»" aria-label="Buscar comida">` : ''}<div class="pd-fs" role="group" aria-label="Filtros">${[['', 'Todas'], ...bs.map((n) => [n, n])].map(([v, t]) => `<button data-fb="${v}" aria-pressed="${cat.bl === v}">${t}</button>`).join('')}<i></i>${PD_ETQ.map(([v, t]) => `<button data-ft="${v}" aria-pressed="${cat.tag === v}">${t}</button>`).join('')}</div><ul class="pd-li"></ul>`}</div>`;
      if (cat.t !== 'crear') pintaL();
    };
    const pon = (it) => { const b = act(); if (!b) return; b.it.push({ ...com(it.n, Math.round(+it.k || 0), Math.round(+it.p || 0), Math.round(+it.c || 0), Math.round(+it.f || 0), it.x || 1), ...(it.por ? { por: it.por } : {}) }); pintaB(); const c = $$('.eb.act [data-ed]', I).pop(); if (c && !reducido()) c.animate([{ transform: 'scale(.8)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: PD_E }); $('.pd-eh .mono', D).textContent = `quedan ${n0(Math.max(0, b.max - sumaIt(b.it).k))} kcal`; anunciar(`${it.n} agregado a ${b.n}`); };
    pintaI(); pintaD(); if (ab) paso('cat');
    p.addEventListener('change', async (e) => { const t = e.target; if (t.type === 'file' && t.files[0]) { try { x.img = await IMG.guardar(t.files[0]); pintaI(); } catch (er) { avisar(er.message || 'No pude guardar la imagen'); } } else if (t.dataset.mx !== undefined) { x.bl[+t.closest('.eb').dataset.i].max = clamp(Math.round(+t.value || 0), 0, 4000); pintaB(); pintaD(); } });
    p.addEventListener('input', (e) => { const t = e.target, k = t.dataset.r; if (k) { x[k] = ['n', 'notas'].includes(k) ? t.value : clamp(Math.round(+t.value || 0), 0, 8000); if (k === 'k') $('.pd-ebs .pd-eh .mono', I).textContent = `${n0(sumaPlan(x).k)} de ${n0(x.k)} kcal · topes ${n0(x.bl.reduce((s, b) => s + b.max, 0))}`; } else if (t.matches('.pd-bu')) { cat.q = t.value; pintaL(); } });
    p.addEventListener('submit', (e) => { e.preventDefault(); const f = new FormData(e.target), q = { n: String(f.get('n')).trim(), por: `${f.get('g')} ${f.get('u')}`, k: +f.get('k'), p: +f.get('p'), c: +f.get('c'), f: +f.get('f'), bl: [f.get('b')], tags: [] }; if (!q.n) return; q.corto = q.n; PD.propias.unshift(q); pon(q); cat.t = 'rec'; cat.bl = ''; cat.tag = ''; pintaD(); });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const li = b.closest('.eb'), bl = li && x.bl[+li.dataset.i], a = b.dataset.a, d = b.dataset;
      if (d.paso) paso(d.paso);
      else if (d.ed !== undefined) { pdPop(b, true, `<div class="pd-por" role="group" aria-label="Porción">${POR.map(([v, t]) => `<button data-x="${v}" aria-pressed="${v === bl.it[+d.ed].x}">${t}</button>`).join('')}<button data-x="0" class="mal" aria-label="Quitar">${ic('basura')}</button></div>`); $('.pd-por', pdP.el).addEventListener('click', (ev) => { const o = ev.target.closest('[data-x]'); if (!o) return; if (+o.dataset.x) bl.it[+d.ed].x = +o.dataset.x; else bl.it.splice(+d.ed, 1); pdPop(); pintaB(); }); }
      else if (d.arteV || d.palV) { if (d.arteV) { x.arte = d.arteV; const foto0 = x.img; delete x.img; if (foto0) { pintaI(); return; } } else x.pal = d.palV; $$('[data-arte-v]', I).forEach((q) => q.setAttribute('aria-pressed', String(!x.img && q.dataset.arteV === x.arte))); $$('[data-pal-v]', I).forEach((q) => q.setAttribute('aria-pressed', String(q.dataset.palV === x.pal))); const c = $('.pd-po.gr canvas', I); if (c) pintarArte(c, x.arte, x.pal); if (d.palV) $$('.pd-ar canvas', I).forEach((q) => pintarArte(q, q.dataset.arte, x.pal)); }
      else if (d.ob) { x.obj = d.ob; const s = metaObjetivo(x.obj); Object.assign(x, { k: s.k, p: s.p, c: s.c, f: s.f }); pintaI(); $(`[data-ob="${x.obj}"]`, I).focus(); }
      else if (d.ta) { cat.t = d.ta; if (cat.t === 'bus') { cat.bl = ''; cat.tag = ''; } pintaD(); const i = $('.pd-bu, .pd-cr input', D); if (i) i.focus(); }
      else if (d.fb !== undefined) { cat.bl = d.fb; $$('[data-fb]', D).forEach((q) => q.setAttribute('aria-pressed', String(q === b))); pintaL(); }
      else if (d.ft) { cat.tag = cat.tag === d.ft ? '' : d.ft; $$('[data-ft]', D).forEach((q) => q.setAttribute('aria-pressed', String(q.dataset.ft === cat.tag))); pintaL(); }
      else if (d.add) { pon(L[+d.add]); b.innerHTML = ic('ok'); b.classList.add('ya'); setTimeout(() => { if (b.isConnected) { b.innerHTML = ic('mas'); b.classList.remove('ya'); } }, 900); }
      else if (a === 'abre') { ab = bl.id; cat.bl = mockMealsData.topes.some(([n]) => n === bl.n) ? bl.n : ''; cat.tag = ''; if (cat.t === 'crear') cat.t = 'rec'; pintaB(); pintaD(); paso('cat'); }
      else if (a === 'mas-b') { x.bl.push({ ...nuevoBloque(x.bl), max: 300, it: [] }); pintaB(); const n = $$('.eb-n', I); n[n.length - 1].focus(); n[n.length - 1].select(); }
      else if (a === 'scan') { const q = act() || x.bl[0]; abrirEscaner('eti', { titulo: `Para «${q.n}»`, al: (it) => { q.it.push(com(it.n, it.k, it.p, it.c, it.f, it.x || 1)); editarPlan(orig, esNuevo, x, q.id); }, cancelar: () => editarPlan(orig, esNuevo, x, q.id) }); }
      else if (a === 'borrar') { cerrarPanel(true); borrarPlan(orig.id); }
      else if (a === 'guardar') { if (!x.n.trim()) { paso('plan'); $('[data-r="n"]', p).focus(); avisar('Ponle un nombre al plan'); return; } if (!x.k) { paso('plan'); $('[data-r="k"]', p).focus(); avisar('Falta la meta de calorías'); return; } PD.mis = true; cerrarPanel(true); conDeshacer(`«${x.n}» guardado`, () => { const j = C().planes.findIndex((q) => q.id === x.id); if (j >= 0) C().planes[j] = x; else C().planes.push(x); }); }
    });
  } });
}

Object.assign(ACC, {
  'pd-sem': (b) => { const k = suma(PD.sem, +b.dataset.v); if (k > lunes(K_HOY)) return; pdSemana(k); pdCampoP(); },
  'pd-hoy': () => pdIrDia(K_HOY),
  'pd-filtro': (b) => { PD.f = b.dataset.v; pdCabeza(); pdLista(); PdCampo.ir(); },
  'pd-vista': (b) => { if (PD.v === b.dataset.v) return; PD.v = b.dataset.v; pdCampoP(); },
  'pd-mis': () => { const w = $('.pd-wp'); PD.mis = !PD.mis; if (PD.mis) { if (!w._cierra) pdMis(); w.hidden = false; pdPortadas(w); pdAbrir(w); } else pdCerrar(w); pdCabeza(); },
  'pd-activar': (b) => conDeshacer(`Plan activo: «${plan(b.dataset.id).n}»`, () => { C().planAct = b.dataset.id; }), 'pd-menu': pdMenu,
  'pd-ver': (b) => pdAlternar(b.dataset.k), 'pd-elegir': (b) => pdElegir(b.dataset.k),
  'pd-comparar': () => { PD.cmp = PD.cmp ? null : []; PD.ab.clear(); pdCabeza(); pdLista(); pdCompara(); },
  'pd-con': (b) => { PD.cmp = [b.dataset.k]; PD.ab.clear(); pdCabeza(); pdLista(); pdCompara(); $('.pd-wc').scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' }); },
  'pd-ctx': (b) => { const d = pdDia(b.dataset.k), v = b.dataset.v, i = d.ctx.indexOf(v); if (i >= 0) d.ctx.splice(i, 1); else d.ctx.push(v); b.setAttribute('aria-pressed', String(i < 0)); },
  'pd-copiar': (b) => { const k = b.dataset.k, d = pdDia(k); const t = [`${pdDiaN(k)} ${dm(k)} · ${n0(d.T.k)} kcal · ${pdMacT(d.T)}`, ...d.bl.map((q) => `${q.h} ${q.n}: ${q.it.map((i) => i.n).join(', ') || 'sin comidas'} (${n0(q.T.k)} kcal)`)].join('\n'); navigator.clipboard.writeText(t).then(() => avisar('Día copiado como texto'), () => avisar('El navegador no dejó copiar')); },
  'pl-nuevo': () => editarPlan(planNuevo(), true), 'pl-editar': (b) => editarPlan(plan(b.dataset.id)),
  'pl-dia': (b) => { const i = +b.dataset.i, act = C().semanaP[i];
    abrirPanel({ ancla: b, ancho: 320, titulo: `Comidas del ${DIAS7[i].toLowerCase()}`, html: `<div class="cp-form"><label>Plan<select data-foco><option value="">Sin plan</option>${C().planes.map((x) => `<option value="${x.id}"${x.id === act ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>`, montar: (p) => $('select', p).addEventListener('change', (e) => { cerrarPanel(); asignarPlan(i, e.target.value); }) }); },
});
