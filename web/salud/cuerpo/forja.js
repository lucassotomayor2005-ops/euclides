'use strict';
/* ============================================================
   LA ESCENA DE HOY: la racha general de Cuerpo, la Cordillera de puntos y el monito. La carga de cada día sale de los 4 pilares de Cuerpo.
   El dibujo está en cordillera.js y monito.js; los módulos de abajo, en hoy.js. Hora Dorada, Noche y Filtro 48 h ya no son de Cuerpo: sus botones están en Mente
   y sus paneles siguen aquí. Las reglas y el guardado de todos están en rituales.js.
   ============================================================ */
Rituales.iniciar(K_HOY, Q.get('reset') === '1');
const FJ_CATS = ['Tecnología', 'Ropa', 'Ocio', 'Comida', 'Hogar', 'Otros'];
const FJ_Z = { riesgo: 'En riesgo', salvada: 'Salvada', activa: 'Activa', sobrecarga: 'Sobrecarga' };
/* prev = lo que simula «Preview» { pasos, kmh, kg, tr, mas } · pide = ítem del filtro que espera una segunda decisión */
/* vista = sem, mes o anio · ficha = la montaña que se tocó */
const FJ = { vista: 'sem', ficha: null, w: null, ver: null, prev: null, pide: null, firma: null, pv: null, pulsoT: 0 };
const clp = (v) => `$${n0(v)}`;
const mm = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const entrenoDe = (k) => (k < K_INI ? null : (S.dias[k] || {}).tr);
const esBrasa = (k) => !!Rituales.e.brasa.dias[k];

/* ---------- la única racha: entreno o brasa suman 1; si llega sin cortes al primer día anotado, sigue la que ya traías ---------- */
function rachaCuerpo(k = K_HOY) { const r = Rituales.racha(Rituales.e, k, entrenoDe, K_INI); return r.n + (r.entera ? S.rachaBase || 0 : 0); }
/* nutrición y pasos ayudan un poco al brillo (0 a 10); si algún día faltan esos datos, cuentan 0 */
function extraDe(k) { try { return ({ boost: 5, cruiser: 3 }[estadoNut(k)] || 0) + ({ max: 5, medio: 3 }[estadoPasos(dia(k).pasos || 0)] || 0); } catch (e) { return 0; } }
/* la carga del día, de 0 a 100: los 4 pilares de Cuerpo valen 25 cada uno. En Nutrición y Pasos cuenta el avance; la Brasa vale medio entreno */
function cargaDe(k, s = {}) {
  if (k < K_INI || k > K_HOY) return { base: null, pilares: [0, 0, 0, 0], n: 0, pct: 0 }; const d = dia(k), tr = s.tr ?? d.tr, base = tr === 'si' ? 'entreno' : esBrasa(k) ? 'brasa' : tr === 'descanso' ? 'descanso' : null;
  const P = [s.kmh != null ? s.kmh / 200 : d.comidas.length ? avanceNut(k).s : 0, base === 'brasa' ? .5 : base ? 1 : 0, (s.kg ?? d.peso) != null ? 1 : 0, clamp((s.pasos ?? (d.pasos || 0)) / metaP(), 0, 1)].map((v) => (v >= .995 ? 1 : v));
  return { base, pilares: P, n: P.filter((v) => v === 1).length, pct: Math.round(25 * P.reduce((a, b) => a + b, 0)) };
}
/* resumen para «Nessera hoy» (inicio de Euclides): se escribe cada vez que Salud guarda. Las cifras salen de las mismas funciones que pintan los recuadros */
const LL_REC = 'nessera.recado.salud';
function resumir() {
  try {
    const d = dia(K_HOY), hs = noches(K_HOY).map((n) => n.h).filter((h) => h != null), ks = semDe(K_HOY), t = tocaEl(K_HOY);
    localStorage.setItem('nessera.resumen.salud', JSON.stringify({ v: 1, k: K_HOY, tr: d.tr, ini: d.ini && d.ini.m === d.min ? 1 : 0, min: t.r ? t.r.min : 60, hechos: d.tr === 'si' ? d.min || 0 : 0, descanso: t.descanso ? 1 : 0, extra: extraDe(K_HOY), sueno: hs.length ? hmT(prom(hs)).replace(/ m$/, '') : '',
      ent: ks.filter((k) => k >= K_INI && k <= K_HOY && (S.dias[k] || {}).tr === 'si').length, meta: ks.filter(asignada).length, pasos: d.pasos || 0, metaP: metaP(), bpm: d.bpm || 0, bpmH: d.bpmH || '', kcal: Math.round(macros(d).k), metaK: Math.round(metaDia(K_HOY).k) }));
  } catch (e) { /* sin almacenamiento, o Salud todavía está abriendo */ }
}
/* el entreno marcado (o desmarcado) en el inicio llega como recado y se anota igual que con «Completar»; «ini» recuerda cómo estaba el día, para poder deshacerlo */
function recogerRecado() {
  let D = {}; try { D = (JSON.parse(localStorage.getItem(LL_REC)) || {}).dias || {}; } catch (e) { return; } const ks = Object.keys(D).filter((k) => k >= K_INI && k <= K_HOY); if (!ks.length) return;   // un recado de ayer se anota en ayer
  ks.forEach((k) => {
    const r = D[k], d = dia(k), t = tocaEl(k); delete D[k];
    if (r.tr === 'si' && d.tr !== 'si') { const a = { tr: d.tr, min: d.min }; d.tr = 'si'; d.min = d.min || (t.r ? t.r.min : 60); d.ini = { ...a, m: d.min }; } else if (r.tr !== 'si' && d.tr === 'si' && d.ini) { d.tr = d.ini.tr; d.min = d.ini.min; delete d.ini; }
  });
  guardar(); pintarTodo(); if (Object.keys(D).length) localStorage.setItem(LL_REC, JSON.stringify({ dias: D })); else localStorage.removeItem(LL_REC);
}
/* todo lo que se dibuja sale de aquí; «Preview» solo cambia esta lectura, nunca los datos */
function estadoForja() {
  const p = FJ.prev || {}, real = cargaDe(VER), s = cargaDe(VER, p), vivo = (b) => b === 'entreno' || b === 'brasa';
  s.racha = rachaCuerpo(VER) + (p.mas || 0) + (p.tr !== undefined ? vivo(s.base) - vivo(real.base) : 0); s.z = s.n === 4 ? 'sobrecarga' : !s.base ? 'riesgo' : s.n >= 2 || s.base === 'entreno' ? 'activa' : 'salvada';
  s.capas = s.pilares.map((v) => v * .25); s.linea = `${VER === K_HOY ? 'Hoy ' : ''}${s.n} de 4 · ${s.pct}% carga`; return s;
}

/* ---------- la escena: se arma una vez y después solo cambian textos, así ningún botón pierde el foco ni corta su animación ---------- */
function montarForja(el) {
  FJ.w = new Cordillera($('#fj', el) || el); FJ.firma = null; FJ.sem = FJ.ver = FJ.ficha = null; FJ.vista = 'sem'; FJ.w.alMedir = () => { situarLejos(); if (FJ.ficha !== null) situarFicha(); };
  /* pasar por una cumbre (o tocarla, o llegar con el teclado) muestra la carga de ese día en la cifra */
  $$('.rc-7, .rc-l', el).forEach((L) => { const i = (e) => { const b = e.target.closest('button'); return b ? +b.dataset.i : null; };
  L.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') { clearTimeout(FJ.verT); FJ.verT = setTimeout(verDia, 70, i(e)); } }); L.addEventListener('pointerleave', () => { clearTimeout(FJ.verT); FJ.verT = setTimeout(verDia, 90, null); });
  L.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) verDia(i(e)); }); L.addEventListener('focusout', () => verDia(null)); });
  /* los relieves de Mes y Año se preparan cuando el navegador está libre, para que el primer viaje parta al tiro */
  (window.requestIdleCallback || setTimeout)(() => { if (FJ.w && FJ.vista === 'sem') { FJ.w.relieveLejos('mes', aLente(diasMes(estadoForja()))); FJ.w.relieveLejos('anio', aLente(mesesAnio())); } }, { timeout: 2500 });
}
const poneT = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const verDia = (i) => { if (i === null && FJ.ficha !== null) i = FJ.ficha; if (FJ.ver === i) return; FJ.ver = i; pintarForja(); };
/* pasarse de la meta de pasos hace crecer la montaña: con la mitad más, un 30 % más alta */
const creceDe = (p) => 1 + .3 * clamp((p / metaP() - 1) / .5, 0, 1);
const pasosDe = (k) => (k < K_INI || k > K_HOY ? 0 : (k === VER && FJ.prev && FJ.prev.pasos != null ? FJ.prev.pasos : dia(k).pasos || 0));
const aLente = (D) => D.map((d) => ({ p: d.pct / 100, crece: d.crece, hoy: d.hoy }));
/* Mes: los últimos 28 días; la fila de adelante es la misma semana de siempre */
const diasMes = (s) => dias(suma(VER, -27), VER).map((k) => { const c = k === VER ? s : cargaDe(k); return { k, pct: c.pct || 0, base: c.base, crece: creceDe(pasosDe(k)), hoy: k === VER, sin: k < K_INI }; });
/* Año: el promedio de cada mes. Antes del primer día anotado no hay registro: esos meses llevan datos de ejemplo [carga %, pasos, entrenos, peso] y así se dicen */
const ANIO_EJ = [[46, 5200, 9, 86.4], [55, 6100, 11, 85.7], [63, 7300, 14, 84.9], [58, 6600, 12, 84.6], [71, 8400, 17, 83.8], [66, 7900, 15, 83.3], [49, 5600, 10, 83.5], [76, 8900, 18, 82.6], [87, 10900, 20, 81.7], [82, 9600, 19, 81.1], [74, 8300, 17, 80.6], [68, 8000, 16, 80.1]];
function mesesAnio() {
  const [a, m] = VER.split('-').map(Number); return Array.from({ length: 12 }, (_, i) => { const f = new Date(a, m - 12 + i, 1, 12), mk = clave(f).slice(0, 7), ks = dias(`${mk}-01`, clave(new Date(f.getFullYear(), f.getMonth() + 1, 0, 12))).filter((k) => k >= K_INI && k <= K_HOY), n = MESL[f.getMonth()], e = ANIO_EJ[f.getMonth()];
    if (!ks.length) return { mk, n, pct: e[0], pasos: e[1], ent: e[2], kg: e[3], crece: creceDe(e[1]), ej: true }; const kg = ks.map((k) => dia(k).peso).filter((v) => v != null), pasos = prom(ks.map(pasosDe));
    return { mk, n, pct: Math.round(prom(ks.map((k) => cargaDe(k, k === VER && FJ.prev ? FJ.prev : {}).pct))), pasos, ent: ks.filter((k) => dia(k).tr === 'si').length, kg: kg.length ? prom(kg) : null, crece: creceDe(pasos), fin: ks[ks.length - 1] }; });
}
/* los 28 días o los 12 meses de la vista actual, y el botón de cada uno sobre su montaña */
function situarLejos() {
  const L = $('#fj .rc-l'); if (!L || !FJ.w || FJ.vista === 'sem' || !L.children.length) return; const S = $('#fj .rc-s'), ox = S.offsetLeft, oy = S.offsetTop, mes = FJ.vista === 'mes';
  const P = FJ.w.lugares(FJ.vista); P.forEach((q, i) => { const li = L.children[i]; if (!li) return; if (!mes) li.classList.toggle('ap', Math.abs((P[i + 1] || P[i - 1]).bx - q.bx) < 68 || i > 0 && Math.abs(P[i - 1].bx - q.bx) < 68); const w = Math.max(mes ? 24 : 22, q.w * (mes ? .94 : 1)); Object.assign(li.style, { left: `${q.bx - ox - w / 2 + (mes ? 0 : (q.x - q.bx) * .3)}px`, top: `${q.y - oy - 8}px`, width: `${w}px`, height: `${Math.max(34, q.by - q.y + (mes ? -4 : 16))}px` }); if (mes) { li.style.left = `${q.x - ox - w / 2}px`; li.style.setProperty('--y', `${8 + clamp((q.by - q.y) * .36, 10, 40)}px`); } });
}
function pintarLejos(D) {
  const L = $('#fj .rc-l'), mes = FJ.vista === 'mes', h = D.map((d, i) => `<li${d.hoy ? ' class="hoy"' : ''}><button data-cp="fj-dia" data-i="${i}" data-fk="fj-${FJ.vista}-${i}" aria-label="${mes ? `${dm(d.k)}: ${d.sin ? 'sin registro' : `${d.pct}% de carga`}` : `${d.n}: promedio ${d.pct}% de carga`}">${mes ? `${i > 20 ? `<i>${LETRA[fecha(d.k).getDay()]}</i>` : ''}${+d.k.slice(8)}` : `${movil() ? d.n[0] : d.n.slice(0, 3)}<i>${d.pct}%</i>`}</button></li>`).join('');
  if (L.dataset.h !== h) { const f = document.activeElement && L.contains(document.activeElement) ? document.activeElement.dataset.fk : null; L.innerHTML = h; L.dataset.h = h; if (f) { const b = $(`[data-fk="${f}"]`, L); if (b) b.focus({ preventScroll: true }); } } situarLejos();
}
/* cambiar de lente: la cámara viaja y las letras aparecen al llegar */
function verVista(v) {
  if (v === FJ.vista || !FJ.w) return; const a = FJ.vista, F = $('#fj'), L = $('.rc-l', F); cerrarFicha(); FJ.vista = v; FJ.ver = null; F.dataset.vista = v; $$('.rc-v button', F).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); L.setAttribute('aria-label', v === 'mes' ? 'Carga de los últimos 28 días' : 'Promedio de carga de los últimos 12 meses');
  pintarForja(); const n = v === 'sem' ? $('.rc-7', F) : L; if (!reducido()) n.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: a !== 'mes' && v !== 'mes' ? 2300 : 1700, easing: 'linear' });
}

/* ---------- la ficha: al tocar una montaña, lo que pasó ese día (o el promedio de ese mes) ---------- */
function cerrarFicha() { const f = $('#fj .rc-fi'); FJ.ficha = null; if (f) f.remove(); $$('#fj [data-cp="fj-dia"][aria-expanded]').forEach((b) => b.removeAttribute('aria-expanded')); }
const botonFicha = () => $(`#fj ${FJ.vista === 'sem' ? '.rc-7' : '.rc-l'} [data-i="${FJ.ficha}"]`);
function situarFicha() {
  const f = $('#fj .rc-fi'), b = botonFicha(), S = $('#fj .rc-s'); if (!f || !b) return; const r = S.getBoundingClientRect(), a = b.getBoundingClientRect(), k = r.width / S.offsetWidth || 1, x0 = (a.left - r.left) / k, x1 = (a.right - r.left) / k, y = (a.top - r.top) / k, w = f.offsetWidth, h = f.offsetHeight, W = S.offsetWidth, H = S.offsetHeight, mo = movil();
  f.style.left = `${mo ? clamp((x0 + x1) / 2 - w / 2, 0, W - w) : x1 + 10 + w <= W ? x1 + 10 : Math.max(0, x0 - 10 - w)}px`; f.style.top = `${clamp(mo && y > h + 12 ? y - h - 8 : y - 6, mo ? 0 : 44, Math.max(0, H - h - 4))}px`;
}
function abrirFicha(i) {
  if (FJ.ficha === i) { cerrarFicha(); verDia(null); return; } cerrarFicha(); FJ.ficha = i; const f = document.createElement('div'); f.className = 'rc-fi'; f.setAttribute('role', 'dialog'); let t, L, b = '';
  if (FJ.vista === 'anio') { const m = mesesAnio()[i]; t = `${m.n}${m.ej ? ' <small>ejemplo</small>' : ''}`; L = [['Carga promedio', `${m.pct} %`], ['Pasos al día', n0(m.pasos)], ['Entrenos', String(m.ent)], ['Peso promedio', m.kg == null ? '—' : `${n1(m.kg)} kg`]]; if (m.fin) b = `<button class="btn" data-cp="fj-aldia" data-v="mes" data-k="${m.mk === VER.slice(0, 7) ? VER : m.fin}">Ver sus días</button>`; }
  else {
    const k = suma(VER, i - (FJ.vista === 'mes' ? 27 : 6)), d = k < K_INI ? null : dia(k), h = k === VER ? hoyEs() : null, c = k === VER ? cargaDe(k, FJ.prev || {}) : cargaDe(k), tr = h ? h.tr : d && d.tr, q = d ? tocaEl(k) : {}; t = `${DSEM[fecha(k).getDay()]} ${dm(k)}`;
    L = d ? [['Carga', `${c.pct} %`], ['Pasos', n0(pasosDe(k))], ['Comida', d.comidas.length ? `${n0(macros(d).k)} kcal` : 'Sin registro'], ['Entreno', tr === 'si' ? `${q.r ? esc(q.r.n) : 'Hecho'}${d.min ? `, ${d.min}\u00a0min` : ''}` : { brasa: 'Brasa', descanso: 'Descanso' }[c.base] || (k === K_HOY ? 'Pendiente' : 'No')], ['Peso', (h ? h.kg : d.peso) == null ? '—' : `${n1(h ? h.kg : d.peso)} kg`]] : null; if (d && k !== VER) b = `<button class="btn" data-cp="fj-aldia" data-k="${k}">Ir a ese día</button>`;
  }
  f.setAttribute('aria-label', t.replace(/<[^>]+>/g, '')); f.innerHTML = `<header><b>${t}</b><button data-cp="fj-ficha-x" aria-label="Cerrar">${ic('x')}</button></header>${L ? `<dl>${L.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '<p>Sin registro</p>'}${b}`; $('#fj .rc-s').append(f); const o = botonFicha(); if (o) o.setAttribute('aria-expanded', 'true'); situarFicha(); verDia(i);
  if (!reducido()) f.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
document.addEventListener('pointerdown', (e) => { if (FJ.ficha !== null && !e.target.closest('.rc-fi, [data-cp="fj-dia"]')) { cerrarFicha(); verDia(null); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && FJ.ficha !== null && !panel) { const b = botonFicha(); cerrarFicha(); verDia(null); if (b) b.focus({ preventScroll: true }); } });
const N_BASE = { entreno: 'Entreno', brasa: 'Brasa', descanso: 'Descanso' };
function pintarForja() {
  const F = $('#fj'); if (!F || !FJ.w) return; const s = estadoForja(), num = $('.rc-x b', F), antes = FJ.firma, ks = dias(suma(VER, -20), VER), D = ks.map((k) => (k === VER ? s : cargaDe(k))), vi = FJ.vista, me = vi === 'sem' ? null : diasMes(s), an = vi === 'anio' ? mesesAnio() : null, Q0 = an || me || D.slice(14).map((c, i) => ({ k: ks[14 + i], pct: c.pct || 0, base: c.base, hoy: i === 6 })), v = FJ.ver, q = v === null ? null : Q0[v], d = !q || q.hoy ? null : q;
  F.dataset.z = s.z; if (d) F.style.setProperty('--ev', cdCss(cdTono(d.pct / 100))); else F.style.removeProperty('--ev'); num.style.setProperty('--n', Math.max(2, String(s.racha).length)); poneT(num, String(q ? q.pct : s.racha)); poneT($('.rc-x span', F), v === null ? pl(s.racha, 'día', 'días') : '%');
  poneT($('.rc-e b', F), d ? (an ? d.n : d.sin ? 'Sin registro' : N_BASE[d.base] || 'Sin entreno') : FJ_Z[s.z]); poneT($('.rc-e p', F), !q ? (an ? `Promedio del año · ${Math.round(prom(an.map((x) => x.pct)))}% carga` : me ? `Promedio de 28 días · ${Math.round(prom(me.filter((x) => !x.sin).map((x) => x.pct)))}% carga` : s.linea) : an ? 'Promedio del mes' : q.hoy ? (VER === K_HOY ? 'Carga de hoy' : `Carga del ${dm(VER)}`) : `Carga del ${dm(q.k)}`);
  FJ.w.poner({ z: s.z, num: s.racha, pct: s.pct, capas: s.capas, cargas: D.map((c) => (c.pct || 0) / 100), tipos: D.slice(14).map((c) => c.base), crece: ks.map((k) => creceDe(pasosDe(k))) });
  FJ.w.mirar(v, q ? { v: q.pct, hoy: q.hoy } : null); if (me) { FJ.w.lente(vi, { mes: aLente(me), ...(an ? { anio: aLente(an) } : {}) }); pintarLejos(Q0); } else if (FJ.w.leM) FJ.w.lente('sem', {});
  const sem = $('.rc-7', F), h = D.slice(14).map((c, i) => { const k = suma(VER, i - 6); return `<button data-cp="fj-dia" data-i="${i}" data-fk="fj-dia-${i}" aria-label="${dm(k)}: ${(N_BASE[c.base] || 'sin entreno').toLowerCase()}, ${c.pct}% de carga">${LETRA[fecha(k).getDay()]}</button>`; });
  if (!sem.children.length) { sem.innerHTML = h.map((x, i) => `<li${i === 6 ? ' class="hoy"' : ''}>${x}</li>`).join(''); FJ.w.medir(); } else if (FJ.sem !== h.join('')) h.forEach((x, i) => { const n = document.createElement('i'); n.innerHTML = x; const b = sem.children[i].firstChild; b.setAttribute('aria-label', n.firstChild.getAttribute('aria-label')); b.textContent = n.textContent; }); FJ.sem = h.join('');
  /* un pilar que se completa sale volando de su módulo hacia la cumbre de hoy */
  const f = { r: s.racha, p: s.pilares }; if (antes) { const nue = [0, 1, 2, 3].filter((i) => f.p[i] === 1 && antes.p[i] !== 1); if (nue.length) nue.forEach((i) => FJ.w.volar($$('.hy h2', F)[i], i)); else if (f.r > antes.r) pulsoForja(); } FJ.firma = f;
}
const barraDia = (k, c) => `<li class="${c.base || 'nada'}${k === K_HOY ? ' hoy' : ''}" style="--h:${Math.max(c.base ? .18 : 0, (c.pct || 0) / 100)}" title="${dm(k)}: ${(N_BASE[c.base] || 'sin entreno').toLowerCase()}, ${c.pct}% de carga"><i></i>${LETRA[fecha(k).getDay()]}</li>`;
function pulsoForja() { const t = performance.now(); if (!FJ.w || t - FJ.pulsoT < 120) return; FJ.pulsoT = t; FJ.w.pulso(1); }
/* llegar desde otro lado (la campana, Dúo): la Brasa está en Entrenamiento, dentro de Rutinas; lo demás, en Mente */
function abrirForja(q) { if (q === 'brasa') { verEnHoy('m1', () => { const b = $('#m1 .fu-br'); if (b && b.offsetParent) b.focus(); }); return; } if (enDuo()) ponerModo('individual'); if (PEST !== 'mente') mostrarPestana('mente'); setTimeout(() => { const b = $$(`.hd-chip[data-cp="${{ dorada: 'dorada', noche: 'rk-noche', filtro: 'rk-filtro' }[q]}"]`).find((x) => x.offsetParent); if (q === 'noche') abrirNoche(b); else if (q === 'filtro') abrirFiltro(b); else abrirDetalle('dorada'); }, 160); }

/* ---------- paneles ---------- */
/* junto al botón, sin tapar la tarjeta: debajo si cabe; si no, encima. En el teléfono sube como hoja */
function junto(p, ancla, derecha) {
  if (movil() && !p.matches('.fj-pv')) return; const r = APP().getBoundingClientRect(), a = ancla.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, W = r.width / Z, H = movil() ? Infinity : r.height / Z, x0 = (a.left - r.left) / Z, y0 = (a.top - r.top) / Z, y1 = (a.bottom - r.top) / Z + 8;
  p.style.left = `${clamp(derecha ? (a.right - r.left) / Z - w : x0 + a.width / Z / 2 - w / 2, 12, W - w - 12)}px`; p.style.top = `${y1 + h > H - 10 ? (y0 - 8 - h >= 10 ? y0 - 8 - h : Math.max(10, H - h - 10)) : y1}px`;
}
const sw = (cp, on, txt, x = '') => `<button class="sw" role="switch" aria-checked="${on}" data-cp="${cp}" ${x}><span>${txt}</span><i></i></button>`;
function abrirNoche(ancla) {
  const p = abrirPanel({ ancla: null, clase: 'fj-pan pn', ancho: 292, titulo: 'Noche lista', html: '<div class="pn-l"></div><button class="lnk" data-cp="fj-det" data-v="noche">Editar textos</button>', montar: () => {} }); panel.classList.add('ov-l'); pintarPaneles(); junto(p, ancla); $('.sw', p).focus({ preventScroll: true });
}
function abrirFiltro(ancla) {
  FJ.pide = null; const p = abrirPanel({ ancla: null, clase: 'fj-pan f48', ancho: 560, titulo: 'Filtro 48 h', cab: '<p class="f48-p"><b class="num"></b> protegidos</p>', html: `<ul class="f48-l"></ul><form class="f48-f" autocomplete="off"><label class="f48-n">Nombre<input name="n" maxlength="50" required></label><label>Monto CLP<input name="m" inputmode="numeric" placeholder="$0" required></label><label>Categoría<select name="cat">${FJ_CATS.map((c) => `<option>${c}</option>`).join('')}</select></label><button class="btn prim">Pausar 48 h</button></form><div class="f48-d"></div>` }); panel.classList.add('ov-l');
  pintarPaneles(); junto(p, ancla); p.focus && $('.x', p).focus({ preventScroll: true });
  $('[name="m"]', p).addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 9); e.target.value = v ? clp(+v) : ''; });
}
function filaFiltro(x, a) {
  const r = Rituales.restante(x, a), q = FJ.pide && FJ.pide.id === x.id ? FJ.pide.q : null, b = (v, t, c = '') => `<button class="mini ${c}" data-cp="f48" data-v="${v}" data-id="${x.id}" data-fk="f48-${v}-${x.id}">${t}</button>`, url = /^https?:\/\/\S+$/.test(x.nota || '');
  const nom = `<p class="f48-t" title="${esc(x.n)}${x.nota ? ` · ${esc(x.nota)}` : ''}"><b>${esc(x.n)}</b><span>${clp(x.m)}</span>${url ? `<a href="${esc(x.nota)}" target="_blank" rel="noopener noreferrer">enlace</a>` : ''}</p>`;
  if (q === 'comprar') return `<li>${nom}<div>${b('finanzas', 'Anotar en Finanzas', 'ok')}${b('resuelto', 'Solo resolver')}</div></li>`;
  if (q === 'romper') return `<li>${nom}<div>${b('no', 'Seguir esperando')}${b('roto', 'Sí, romper')}</div></li>`;
  return r ? `<li>${nom}<div><b class="num f48-r" data-reloj="${x.id}">${Rituales.reloj(r)}</b>${b('romper', 'Romper pausa')}</div></li>` : `<li class="ya">${nom}<div>${b('descartar', 'Descartar', 'ok')}${b('comprar', 'Comprar consciente')}</div></li>`;
}
/* dos cajones con lo que se edita poco: el de Cuerpo (14 días y la base del día) y el de Mente (Hora Dorada, Noche y el historial del filtro) */
function abrirDetalle(donde) {
  const mente = ['dorada', 'noche', 'filtro'].includes(donde), p = abrirPanel({ ancla: null, clase: `cajon fj-pan dt${mente ? ' dt-me' : ''}`, ancho: 440, titulo: mente ? 'Hora Dorada, Noche y Filtro' : 'Carga de Cuerpo', html: '' }); pintarDetalle(); const s = donde && $(`.dt-${donde}`, p); if (s) { s.scrollIntoView({ block: 'start' }); const i = $('input', s); if (i && donde === 'brasa' && !movil()) { i.focus({ preventScroll: true }); i.select(); } } else $('.x', p).focus({ preventScroll: true });
}
function pintarDetalle() {
  const c = panel && $('.dt .p-cuerpo', panel); if (!c) return; const act = document.activeElement; if (act && c.contains(act) && act.matches('input, select')) { FJ.pend = true; return; } const fk = act && c.contains(act) ? act.dataset.fk : null, y = c.scrollTop;
  const e = Rituales.e, hoy = cargaDe(K_HOY), b = hoy.base, D = e.dorada, dh = D.dias[K_HOY], mins = [...new Set([45, 60, D.min])].sort(), R = e.filtro.items.filter((x) => x.estado !== 'espera').sort((x, z) => (z.fin || 0) - (x.fin || 0));
  c.innerHTML = !$('.dt-me', panel) ? `<section><ol class="dt-14" aria-label="Últimos 14 días">${dias(suma(K_HOY, -13), K_HOY).map((k) => barraDia(k, cargaDe(k))).join('')}</ol><p class="dt-ley"><span class="entreno"><i></i>Entreno</span><span class="brasa"><i></i>Brasa</span><span class="descanso"><i></i>Descanso</span></p></section>
    <section class="dt-pil"><h3>Hoy, ${hoy.pct}% de carga</h3><ul>${['Nutrición', 'Entrenamiento', 'Peso corporal', 'Pasos diarios'].map((n, i) => `<li><span>${n}</span><i style="--f:${hoy.pilares[i]}"></i><b class="num">${Math.round(hoy.pilares[i] * 25)}/25</b></li>`).join('')}</ul></section>
    <section class="dt-brasa"><h3>Base del día</h3><div class="fila">${b === 'entreno' ? '<span class="dt-ok">Entreno hecho</span>' : '<button class="btn" data-cp="fj-entreno" data-fk="fj-entreno">Marcar entreno</button>'}${b === 'brasa' ? '<button class="btn" data-cp="br-quita" data-fk="br-quita">Quitar brasa</button>' : b === 'entreno' ? '' : '<button class="btn" data-cp="br-ok" data-fk="br-ok">Marcar brasa</button>'}<button class="btn" data-cp="br-prueba" data-fk="br-prueba">${e.brasa.reloj ? 'Detener 2:00' : 'Probar 2:00'}</button></div>
      <label>Micro-hábito<input data-f="habito" maxlength="40" value="${esc(e.brasa.habito)}"></label><div class="fila">${e.brasa.opciones.filter((x) => x !== e.brasa.habito).slice(0, 4).map((x) => `<button class="chip" data-cp="br-hab" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></section>`
    : `<section class="dt-dorada"><h3>Hora Dorada</h3><div class="fila">${dh ? `<span class="${dh === 'si' ? 'dt-ok' : 'dt-no'}">${dh === 'si' ? 'Hoy sin redes' : 'Hoy con redes'}</span><button class="btn" data-cp="hd-cierra" data-v="" data-fk="hd-corr">Corregir</button>` : D.reloj ? '<b class="num" data-hd></b><button class="btn" data-cp="hd-si" data-fk="hd-si">Sin redes ✓</button><button class="btn" data-cp="hd-reset" data-fk="hd-reset">Reset</button>' : `<button class="btn prim" data-cp="hd-ini" data-fk="hd-ini">Empezar ${D.min}:00</button><button class="btn" data-cp="hd-cierra" data-v="si" data-fk="hd-c-si">Cumplí sin redes</button><button class="btn" data-cp="hd-cierra" data-v="no" data-fk="hd-c-no">Abrí redes</button>`}</div>
      <div class="dt-2"><div class="dt-l"><span>Duración</span>${seg('hd-min', mins.map((m) => [String(m), `${m} min`]), String(D.min), 'Duración')}</div><label>Hora habitual<input type="time" data-f="hora" value="${D.hora}"></label></div></section>
    <section class="dt-noche"><h3>Noche lista</h3>${e.friccion.items.map((x, i) => `<input data-f="prep" data-id="${x.id}" maxlength="28" value="${esc(x.n)}" aria-label="Preparativo ${i + 1}">`).join('')}</section>
    <section class="dt-filtro"><h3>Historial del filtro</h3>${R.length ? `<ul>${R.slice(0, 12).map((x) => `<li><span title="${esc(x.n)}">${esc(x.n)}</span><small>${{ descartado: 'Descartado', comprado: 'Comprado', roto: 'Pausa rota' }[x.estado]}${x.fin ? ` · ${dm(claveDe(x.fin))}` : ''}</small><b class="num">${clp(x.m)}</b></li>`).join('')}</ul>` : '<p class="nota">Todavía no hay compras resueltas.</p>'}<div class="fila"><button class="btn" data-cp="fj-48" data-fk="fj-48">Avanzar +48 h (ejemplo)</button><button class="btn" data-cp="fj-demo" data-fk="fj-demo">Restaurar ejemplo</button></div></section>`;
  c.scrollTop = y; if (fk) { const n = $(`[data-fk="${fk}"]`, c); if (n) n.focus({ preventScroll: true }); } pintarDorada();
}
const claveDe = (ts) => clave(new Date(ts));
function pintarPaneles() {
  if (!panel) return; const e = Rituales.e, a = Date.now(), act = document.activeElement, fk = act && panel.contains(act) ? act.dataset.fk : null; pintarDetalle();
  const n = $('.pn-l', panel); if (n) { const h = e.friccion.noches[K_HOY] || []; if (n.children.length !== e.friccion.items.length) n.innerHTML = e.friccion.items.map((x) => sw('nl', false, esc(x.n), `data-id="${x.id}" data-fk="nl-${x.id}"`)).join(''); e.friccion.items.forEach((x, i) => n.children[i].setAttribute('aria-checked', String(h.includes(x.id)))); }
  const l = $('.f48-l', panel); if (l) { $('.f48-p b', panel).textContent = clp(Rituales.protegido(e)); l.innerHTML = e.filtro.items.filter((x) => x.estado === 'espera').sort((x, y) => x.creado - y.creado).map((x) => filaFiltro(x, a)).join('') || '<li class="nota">Nada en espera.</li>'; const d = $('.f48-d', panel), v = e.filtro.dias[K_HOY] === 'si'; if (d.firstChild) d.firstChild.setAttribute('aria-checked', String(v)); else d.innerHTML = sw('f48-dia', v, 'Hoy sin compras impulsivas', 'data-fk="f48-dia"'); if (fk) { const q = $(`[data-fk="${fk}"]`, panel) || $('.f48-l button', panel); if (q && !panel.contains(document.activeElement)) q.focus({ preventScroll: true }); } }
}
/* Preview: los controles de prueba. Flota a la izquierda, sin tapar al monito, no es modal y nunca toca los datos. Al cerrarlo vuelve lo real */
const PV = [['pasos', 'Pasos del día', 0, 16000, 100, (v) => n0(v)], ['kmh', 'Motor', 0, 200, 1, (v) => `${v} km/h`], ['kg', 'Peso (mochila)', 45, 115, .5, (v) => `${n1(v)} kg`]], PV_T = [['w', 'Ancho del recuadro', 48, 100, 1, (v) => `${v}%`], ['h', 'Alto del recuadro', 55, 100, 1, (v) => `${v}%`]];
function tamPrev(q) { const F = $('#fj'); if (!F) return; if (!q) { F.style.width = F.style.height = ''; return; } F.style.width = q.w < 100 ? `${q.w}%` : ''; F.style.height = q.h < 100 ? `${q.h}%` : ''; }
function cerrarPrev() { if (!FJ.pv) return; FJ.pv.remove(); FJ.pv = null; tamPrev(); const b = $('[data-cp="fj-prev"]'); if (b) b.setAttribute('aria-expanded', 'false'); if (FJ.prev) { FJ.prev = null; FJ.firma = null; pintarModulos(); pintarForja(); } }
function abrirPrev(b) {
  const p = FJ.pv = document.createElement('div'), T = { w: 100, h: 100 }; p.className = 'fj-pv'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Preview');
  const desl = ([k, n, a, z, s]) => `<label class="pv-d"><span>${n}</span><b class="num"></b><input type="range" min="${a}" max="${z}" step="${s}" data-pv="${k}"></label>`;
  p.innerHTML = `<header><b>Preview</b><button data-cp="fj-prev" aria-label="Cerrar Preview">${ic('x')}</button></header>${PV.map(desl).join('')}<div class="pv-s" role="group" aria-label="Entreno de hoy"><button data-cp="pv-tr" data-v="si">Entrenado</button><button data-cp="pv-tr" data-v="no">Acostado</button></div>${PV_T.map(desl).join('')}
    <div class="pv-a"><button data-cp="pv-otra">Ver la entrada otra vez</button><button data-cp="pv-red" role="switch"><span>Reducir movimiento</span><i></i></button><button data-cp="fj-mas">Sumar 1 día</button><button data-cp="pv-real">Volver a lo real</button></div>`;
  p.addEventListener('input', (e) => { const k = e.target.dataset.pv, v = +e.target.value; if (!k) return; if (k === 'w' || k === 'h') { T[k] = v; tamPrev(T); } else { FJ.prev = { ...FJ.prev, [k]: v }; pintarModulos(); pintarForja(); } marcarPrev(); });
  p.addEventListener('change', (e) => { if (e.target.dataset.pv === 'kmh') { FJ.w.mono.entrada(.1); } });   // al soltar el motor, sube otra vez para comparar la velocidad
  $('#cp-hoy').append(p); b.setAttribute('aria-expanded', 'true'); marcarPrev(); if (!reducido()) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
function marcarPrev() {
  const p = FJ.pv; if (!p) return; const h = hoyEs(), F = $('#fj'), V = { pasos: h.pasos, kmh: Math.round(h.kmh), kg: h.kg, w: parseFloat(F.style.width) || 100, h: parseFloat(F.style.height) || 100 };
  [...PV, ...PV_T].forEach(([k, , a, z, , f]) => { const i = $(`[data-pv="${k}"]`, p); if (document.activeElement !== i) i.value = V[k]; i.style.setProperty('--f', `${(V[k] - a) / (z - a) * 100}%`); $('b', i.parentElement).textContent = f(V[k]); });
  $$('[data-cp="pv-tr"]', p).forEach((x) => x.setAttribute('aria-pressed', String((h.tr === 'si') === (x.dataset.v === 'si')))); $('[data-cp="pv-red"]', p).setAttribute('aria-checked', String(reducido()));
}

/* ---------- acciones ---------- */
/* toda acción real sale de la simulación, avisa y se puede deshacer */
const alReal = () => { if (FJ.prev) { FJ.prev = null; FJ.firma = null; if ($('#fj')) { pintarModulos(); pintarForja(); } marcarPrev(); } };
const conVuelta = (txt, f) => { alReal(); const t = Rituales.copia(); f(); avisar(txt, () => { FJ.firma = null; Rituales.volver(t); }); };
function sellarBrasa() { if (dia(K_HOY).tr === 'si') { avisar('Hoy ya entrenaste'); return; } conVuelta('Brasa hecha: la racha sigue', () => Rituales.brasaLista(K_HOY, ahoraHM())); }
function brasaVa(prueba) { alReal(); if (Rituales.e.brasa.reloj) Rituales.brasaReloj(null); else Rituales.brasaReloj({ fin: Date.now() + 12e4, prueba: !!prueba }); }
Object.assign(ACC, {
  'fj-det': (b) => abrirDetalle(b.dataset.v),
  'rk-noche': (b) => abrirNoche(b), 'rk-filtro': (b) => abrirFiltro(b), dorada: () => abrirDetalle('dorada'),
  'hd-ini': () => Rituales.doradaEmpezar(), 'hd-si': () => conVuelta('Hora Dorada cumplida', () => Rituales.doradaCerrar(K_HOY, 'si')), 'hd-reset': () => conVuelta('Hora Dorada en cero', () => Rituales.doradaParar()),
  'hd-cierra': (b) => { const v = b.dataset.v; conVuelta(v === 'si' ? 'Hora Dorada cumplida' : v === 'no' ? 'Anotado' : 'Hora Dorada por confirmar', () => Rituales.doradaCerrar(K_HOY, v)); }, 'hd-min': (b) => Rituales.doradaAjuste({ min: +b.dataset.v }),
  nl: (b) => { alReal(); Rituales.preparar(K_HOY, b.dataset.id); }, 'f48-dia': () => { alReal(); Rituales.filtroDia(K_HOY, Rituales.e.filtro.dias[K_HOY] === 'si' ? null : 'si'); },
  /* desde Entrenamiento, en Rutinas: parte (o detiene) el cronómetro ahí mismo */
  brasa: () => { if (esBrasa(K_HOY) && !Rituales.e.brasa.reloj) abrirDetalle('brasa'); else brasaVa(); },
  'br-ok': () => sellarBrasa(), 'br-prueba': () => brasaVa(true), 'br-hab': (b) => Rituales.habito(b.dataset.v), 'br-quita': () => conVuelta('Brasa quitada', () => Rituales.brasaQuitar(K_HOY)), 'fj-entreno': () => { alReal(); if (VER !== K_HOY) irDia(K_HOY); entrenar(); pintarDetalle(); },
  'fj-prev': (b) => (FJ.pv ? cerrarPrev() : abrirPrev(b)), 'fj-dia': (b) => { clearTimeout(FJ.verT); abrirFicha(+b.dataset.i); }, 'fj-ficha-x': () => { const b = botonFicha(); cerrarFicha(); verDia(null); if (b) b.focus({ preventScroll: true }); },
  'fj-aldia': (b) => { const v = b.dataset.v; cerrarFicha(); FJ.ver = null; if (b.dataset.k !== VER) irDia(b.dataset.k); if (v) verVista(v); }, 'fj-vista': (b) => verVista(b.dataset.v),
  'pv-tr': (b) => { FJ.prev = { ...FJ.prev, tr: b.dataset.v === 'si' ? 'si' : null }; pintarModulos(); pintarForja(); marcarPrev(); }, 'pv-otra': () => { entradaHoy(.1); pintarModulos(); }, 'pv-red': () => { reducir(!reducido()); marcarPrev(); }, 'pv-real': () => { FJ.prev = null; FJ.firma = null; tamPrev(); pintarModulos(); pintarForja(); marcarPrev(); },
  'fj-mas': () => { FJ.prev = { ...FJ.prev, mas: ((FJ.prev || {}).mas || 0) + 1 }; pintarForja(); marcarPrev(); }, 'fj-48': () => { const t = Rituales.copia(), x = Rituales.adelantar(); avisar(x ? `«${x.n}» ya cumplió 48 h` : 'No hay nada en espera', x ? () => Rituales.volver(t) : null); pulsoForja(); },
  'fj-demo': () => { FJ.prev = null; FJ.firma = null; marcarPrev(); conVuelta('Datos de ejemplo restaurados', () => Rituales.restaurar()); pulsoForja(); },
  f48: (b) => {
    const id = b.dataset.id, x = Rituales.e.filtro.items.find((y) => y.id === id), v = b.dataset.v; if (!x) return;
    if (v === 'comprar' || v === 'romper' || v === 'no') { FJ.pide = v === 'no' ? null : { id, q: v }; pintarPaneles(); const s = $(`[data-id="${id}"]`, panel); if (s) s.focus({ preventScroll: true }); return; }
    FJ.pide = null; if (v === 'descartar') conVuelta(`${clp(x.m)} protegidos`, () => Rituales.descartar(id)); else if (v === 'roto') conVuelta('Pausa rota: hoy el filtro no suma', () => Rituales.romper(id)); else conVuelta(v === 'finanzas' ? 'Anotado para Finanzas' : 'Marcado como resuelto', () => Rituales.comprar(id, v === 'finanzas')); if (v !== 'roto') pulsoForja();
  },
});
document.addEventListener('change', (e) => { const f = e.target.dataset && e.target.dataset.f, v = e.target.value.trim(); if (!f || !e.target.closest('.dt')) return; if (f === 'habito' && v) Rituales.habito(v); else if (f === 'hora' && v) Rituales.doradaAjuste({ hora: v }); else if (f === 'prep' && v) Rituales.renombrar(e.target.dataset.id, v); });
document.addEventListener('focusout', (e) => { if (FJ.pend && e.target.closest && e.target.closest('.dt')) setTimeout(() => { FJ.pend = false; pintarDetalle(); }, 0); });
document.addEventListener('submit', (e) => { const f = e.target; if (!f.matches('.f48-f')) return; e.preventDefault(); const m = +f.m.value.replace(/\D/g, ''), n = f.n.value.trim(); if (!n) { f.n.focus(); return; } if (!m) { f.m.focus(); avisar('Falta el monto'); return; } const cat = f.cat.value; f.reset(); conVuelta(`«${n}» en espera por 48 h`, () => Rituales.pausar({ n, m, cat })); pulsoForja(); $('.f48-l', panel).scrollTop = 1e4; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && FJ.pv && !panel) { cerrarPrev(); const b = $('[data-cp="fj-prev"]'); if (b) b.focus({ preventScroll: true }); } });
addEventListener('rituales', () => { if (PEST === 'cuerpo') pintarCuerpo(); pintarDorada(); pintarPaneles(); if (typeof pintarCampana === 'function') pintarCampana(); });
/* un solo reloj, dos veces por segundo para no saltarse ninguno: solo reescribe los números que están a la vista */
setInterval(() => {
  const e = Rituales.e, a = Date.now(), b = e.brasa.reloj; if (FJ.pv && !($('#fj') || {}).offsetParent) cerrarPrev();
  if (b && a >= b.fin) { if (b.prueba || dia(K_HOY).tr === 'si') { Rituales.brasaReloj(null); pulsoForja(); avisar('2:00 completos'); } else sellarBrasa(); return; }
  let r = false; $$('.f48-l [data-reloj]').forEach((n) => { const x = e.filtro.items.find((y) => y.id === n.dataset.reloj); if (!x) return; const f = Rituales.restante(x, a); poneT(n, Rituales.reloj(f)); if (!f) r = true; }); if (r) pintarPaneles();
  pintarBrasa(); pintarDorada();
}, 500);

/* el cronómetro de la Brasa vive en su botón de Entrenamiento */
function pintarBrasa() { const b = $('#m1 .fu-br'), r = Rituales.e.brasa.reloj; if (b && b.offsetParent) poneT(b, r ? `Detener ${mm(r.fin - Date.now())}` : esBrasa(K_HOY) ? 'Brasa hecha' : 'Brasa 2:00'); }

/* ---------- Hora Dorada, Noche y Filtro 48 h: tres botones de Mente ---------- */
const htmlDorada = () => '<span class="hd-f">' + [['dorada', 'hd'], ['rk-noche', 'no'], ['rk-filtro', 'fi']].map(([c, k]) => `<button class="btn hd-chip hd-${k}" data-cp="${c}" data-fk="hd-${k}" aria-haspopup="dialog"><i></i><span></span></button>`).join('') + '</span>';
function pintarDorada() {
  const e = Rituales.e, D = e.dorada, a = Date.now(), s = Rituales.dorada(e, K_HOY), f = D.reloj ? D.reloj + D.min * 6e4 - a : 0, no = Rituales.listos(e, K_HOY), ya = e.filtro.items.filter((x) => x.estado === 'espera' && !Rituales.restante(x, a)).length, x = panel && $('[data-hd]', panel); if (x) poneT(x, mm(f));
  const T = enDuo() ? ['', '', ''] : [D.reloj ? (f > 0 ? `Hora Dorada ${mm(f)}` : 'Hora Dorada: confirma') : `Hora Dorada · ${{ si: 'hecha', no: 'hoy no' }[s.hoy] || 'pendiente'}`, `Noche · ${no}/3`, `Filtro 48 h · ${ya ? `${ya} por decidir` : clp(Rituales.protegido(e))}`];
  $$('.hd-f').forEach((g) => [...g.children].forEach((b, i) => { b.classList.toggle('oro', i ? i === 1 && no === 3 : s.n >= 7); b.classList.toggle('va', i ? i === 2 && !!ya : !!D.reloj); poneT($('span', b), T[i]); }));
}
