'use strict';
/* ============================================================
   VISTA «HOY» (Individual), en 5 recuadros: Nutrición (comida + macros + velocímetro), Pasos, Peso y
   Entrenamiento (fuerza.js) y Racha de Cuerpo (forja.js). Cada uno se mueve, se agranda y se minimiza (al final)
   ============================================================ */
const W = { nut: null, pasos: null, simN: null, simP: null };   // widgets y sus simulaciones de «Preview»
const CARRILES = [['p', 'Proteína', 'P', 'var(--verde)'], ['c', 'Carbos', 'C', 'var(--naranja)'], ['f', 'Grasas', 'G', 'var(--grasa)']];

VISTAS.hoy = {
  montar(el) {
    el.innerHTML = `
    <section class="cp-s cp-nut" id="m7" aria-label="Nutrición">
      <div class="nu-1"><div class="nu-a"><div class="cp-cab"><h2 class="nu-t">Nutrición</h2><span class="nu-obj"></span></div>
          <p class="nu-k"><b class="num"></b><span>/ <button class="nu-meta" data-cp="meta" data-fk="meta" aria-haspopup="dialog" title="Editar la meta y sus rangos"></button> kcal</span></p>
          <p class="nu-bal"><b class="num nu-b"></b><span></span></p></div>
        <div class="nu-g" id="w-nut" role="group" aria-label="Racha de nutrición"><div class="tc-m"></div><div class="nu-gd"><p class="w-n"><b class="num"></b> <span></span></p><p class="w-e"></p><p class="tc-g"><span>Marcha</span><b></b></p><button class="mini w-pv" data-cp="pv" data-v="nut" data-fk="pv-nut" aria-expanded="false">Preview</button></div>
          <div class="pv-c" hidden><span class="nota">Simular:</span>${[['boost', '100% (Meta exacta)'], ['cruiser', '50% (Rango aceptable)'], ['stalled', '0% (Freno en seco)']].map(([v, t]) => `<button class="mini" data-cp="sim-nut" data-v="${v}" data-fk="sn-${v}">${t}</button>`).join('')}<button class="mini" data-cp="pv" data-v="nut" data-fk="sn-no">Volver al real</button></div></div></div>
      <div class="nu-l nu-kb" data-k="k" style="--c:var(--marca)"><i role="img"></i></div><p class="nu-dice" aria-live="polite"></p>
      <div class="nu-m">${CARRILES.map(([k, n, , c]) => `<div class="nu-l" data-k="${k}" style="--c:${c}"><span>${n}</span><b></b><i></i></div>`).join('')}</div>
      <div class="nu-c"><div class="nu-bs" role="group" aria-label="Bloques de comida"></div><button class="mini" data-cp="bloques" data-fk="bloques" aria-haspopup="dialog">Editar comidas / horarios</button></div>
    </section>
    <section class="cp-s cp-pas" id="pas" aria-label="Pasos diarios"><div class="pas-i">
      <div class="w-pas" id="w-pas" role="group" aria-label="Racha de pasos"><div class="rp-m"></div><div class="w-pie"><button class="mini" data-cp="pasos" data-fk="pasos" aria-haspopup="dialog">Ajustar pasos</button><button class="mini w-pv" data-cp="pv" data-v="pas" data-fk="pv-pas" aria-expanded="false">Preview</button></div>
        <div class="pv-c" hidden><label class="pv-r"><span class="nota">Pasos simulados</span><input type="range" min="0" max="12000" step="50" data-sp aria-label="Pasos simulados"></label>${[['2500', '0% (2.500)'], ['7200', '50% (7.200)'], ['10500', '100% (10.500)']].map(([v, t]) => `<button class="mini" data-cp="sim-pas" data-v="${v}" data-fk="sp-${v}">${t}</button>`).join('')}<button class="mini" data-cp="sim-dia" data-v="1" data-fk="sd-1">+1 día</button><button class="mini" data-cp="sim-dia" data-v="0" data-fk="sd-0">Racha a 0</button><button class="mini" data-cp="pv" data-v="pas" data-fk="sp-no">Volver al real</button></div></div>
      <div class="pa-s pas-7" role="img" aria-label="Pasos de la semana, en miles"></div></div></section>${htmlPeso()}${htmlForja()}${htmlFuerza()}`;
    W.nut = new NutritionGaugeWidget($('.tc-m', el), { compacto: true }); W.pasos = new StepFootprintWidget($('.rp-m', el), { meta: metaP() }); montarForja(el); montarFuerza(el); montarAcomodo(el);
    $('[data-sp]', el).addEventListener('input', (e) => { W.simP = { p: +e.target.value, d: W.simP ? W.simP.d : rachaPasos() }; W.pasos.poner(W.simP.p, { dias: W.simP.d, directo: true }); marcarSim('pas'); });
    if (ro) { const m = $('#m6'); if (m) ro.observe(m); }
  },
  pintar(q) { pintarNutricion(); pintarRachas(q); pintarForja(); pintarFuerza(q); },
};

/* ---------- nutrición ---------- */
function pintarNutricion() {
  const M = $('#m7'); if (!M) return;
  const d = dia(), m = macros(d), t = metaDia(), g = gastoRef(), o = OBJETIVOS[t.obj], hoy = VER === K_HOY, real = Math.round(m.k - g), a = avanceNut(), tol = t.tol || TOL0;
  $('.nu-t', M).textContent = hoy ? 'Nutrición' : `Nutrición · ${dm(VER)}`; $('.nu-obj', M).innerHTML = hoy ? seg('objetivo', Object.entries(OBJETIVOS).map(([k, x]) => [k, x.n]), t.obj, 'Objetivo') : `<span class="nota">Objetivo: ${o.n}</span>`;
  $('.nu-k b', M).textContent = n0(m.k); $('.nu-meta', M).textContent = n0(t.k); $('.nu-meta', M).disabled = !hoy;
  const bal = t.ed ? Math.round((t.k - g) / 10) * 10 : o.bal; $('.nu-b', M).textContent = firmado(bal, n0); $('.nu-bal', M).dataset.obj = t.obj; $('.nu-bal span', M).textContent = `${o.n.toLowerCase()} · gasto ${n0(g)}${real !== bal && d.comidas.length ? ` · ${hoy ? 'hoy vas' : 'ese día'} ${firmado(real, n0)}` : ''}`;
  $('.nu-dice', M).textContent = diceNut(); $('.nu-dice', M).dataset.z = a.pasa.length ? 'pasa' : a.lleno ? 'ok' : '';
  /* cada barra marca su rango admitido: la zona clara es donde ese número cuenta como completo */
  ['k', 'p', 'c', 'f'].forEach((k) => { const l = $(`.nu-l[data-k="${k}"]`, M), v = m[k], mx = Math.max((t[k] + tol[k]) * 1.12, v), P = (x) => `${(clamp(x / mx, 0, 1) * 100).toFixed(2)}%`, b = $('b', l); l.style.setProperty('--f', P(v)); l.style.setProperty('--ra', P(t[k] - tol[k])); l.style.setProperty('--rb', P(t[k] + tol[k])); l.dataset.z = a.N[k].z; l.title = `${N_MAC[k]}: ${n0(v)} de ${n0(t[k])}; rango ${n0(t[k] - tol[k])} a ${n0(t[k] + tol[k])}`; if (b) b.innerHTML = `${n0(v)}<small>/${n0(t[k])} g</small>`; if (k === 'k') $('i', l).setAttribute('aria-label', l.title); });
  const bs = bloquesDe(), ahora = hoy ? bloqueAhora() : null;
  $('.nu-bs', M).innerHTML = bs.map((b) => { const it = d.comidas.filter((c) => c.b === b.id), mm2 = macros({ comidas: it }); return `<div class="bq${b.id === ahora ? ' ahora' : ''}${it.length ? '' : ' vacio'}"><button class="bq-a" data-cp="comida" data-b="${b.id}" data-fk="bq-${b.id}" title="${esc(b.n)}" aria-label="${esc(b.n)}${b.h ? `, ${b.h}` : ''}: ${n0(mm2.k)} kilocalorías, ${n0(mm2.p)} gramos de proteína. Abrir"><span class="bq-h mono">${b.h || 'sin hora'}</span><span class="bq-n">${esc(b.n)}</span><b class="num">${it.length ? n0(mm2.k) : '—'}</b></button><button class="bq-m" data-cp="comida" data-b="${b.id}" data-fk="bm-${b.id}" aria-label="Agregar a ${esc(b.n)}">${ic('mas')}</button></div>`; }).join('');
}
/* meta de kcal y macros, con el rango (más y menos) que se admite en cada una */
function abrirMeta(ancla) {
  const t = metaObjetivo(), s = sugerida(t.obj), F = [['k', 'Calorías', 'kcal'], ['p', 'Proteína', 'g'], ['c', 'Carbos', 'g'], ['f', 'Grasas', 'g']];
  abrirPanel({ ancla, ancho: 400, titulo: `Meta · ${OBJETIVOS[t.obj].n}`, html: `<p class="nota">Sugerida: gasto ${n0(gastoRef(K_HOY))} ${firmado(OBJETIVOS[t.obj].bal, n0)} ≈ ${n0(s)} kcal.</p><form class="cp-form"><div class="me-t"><span></span><span>Meta</span><span>Rango ±</span>${F.map(([k, n, u]) => `<b>${n} <small>${u}</small></b><input type="number" inputmode="numeric" min="0" max="8000" name="${k}" value="${t[k]}" aria-label="Meta de ${n.toLowerCase()}"${k === 'k' ? ' data-foco' : ''}><input type="number" inputmode="numeric" min="0" max="1000" name="t${k}" value="${t.tol[k]}" aria-label="Rango admitido de ${n.toLowerCase()}">`).join('')}</div><p class="nota">Dentro del rango, el número cuenta como completo. Un macro puede faltar sin bajar la velocidad; si te pasas del rango, baja.</p><div class="fila fin"><button type="button" class="chip" data-r>Usar la sugerida</button><button class="btn prim">Guardar</button></div></form>`, montar: (p) => {
    $('form', p).addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, v = (k, a, b) => clamp(Math.round(+f[k].value || 0), a, b); cerrarPanel(); conDeshacer('Meta guardada', () => { C().metas[t.obj] = { k: v('k', 800, 8000), p: v('p', 20, 400), c: v('c', 0, 900), f: v('f', 0, 300) }; C().tol = { k: v('tk', 0, 600), p: v('tp', 0, 80), c: v('tc', 0, 150), f: v('tf', 0, 60) }; fijarMeta(); }); });
    $('[data-r]', p).addEventListener('click', () => { cerrarPanel(); conDeshacer(`Meta sugerida: ${n0(s)} kcal`, () => { delete C().metas[t.obj]; delete C().tol; fijarMeta(); }); });
  } });
}

/* ---------- editor de bloques: de 1 a 8, nombre, hora y orden libres ---------- */
function filasBloques(L, op = '') {
  return L.map((b, i) => `<li class="eb" data-i="${i}"><button type="button" class="eb-a" data-eb="arrastra" aria-label="Mover ${esc(b.n)}" title="Arrastra, o usa las flechas arriba y abajo">⋮⋮</button><input class="eb-h" type="time" value="${b.h || ''}" data-c="h" aria-label="Hora de ${esc(b.n)}"><input class="eb-n" value="${esc(b.n)}" maxlength="24" data-c="n" aria-label="Nombre del bloque ${i + 1}">${op ? op(b) : ''}<button type="button" class="x" data-eb="quita" aria-label="Quitar ${esc(b.n)}"${L.length <= 1 ? ' disabled' : ''}>${ic('x')}</button></li>`).join('');
}
/* conecta una lista de bloques: escribir, quitar, agregar y reordenar (arrastrando o con flechas). «al» se llama después de cada cambio */
function editorBloques(raiz, L, { al, orden, pinta }) {
  const ul = $('.eb-l', raiz), mueve = (a, b) => { if (b < 0 || b >= L.length || a === b) return false; const [x] = L.splice(a, 1); L.splice(b, 0, x); if (orden) orden('manual'); al(); pinta(); return true; };
  ul.addEventListener('change', (e) => { const li = e.target.closest('.eb'); if (!li || !e.target.dataset.c) return; const b = L[+li.dataset.i], v = e.target.value.trim(); if (e.target.dataset.c === 'n') b.n = v || b.n; else b.h = v; al(); pinta(); });
  ul.addEventListener('click', (e) => { const q = e.target.closest('[data-eb="quita"]'); if (!q || L.length <= 1) return; const i = +q.closest('.eb').dataset.i, [b] = L.splice(i, 1); C().nombresB[b.id] = b.n; al(b); pinta(); });
  ul.addEventListener('keydown', (e) => { const a = e.target.closest('[data-eb="arrastra"]'); if (!a || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); const i = +a.closest('.eb').dataset.i, j = i + (e.key === 'ArrowUp' ? -1 : 1); if (mueve(i, j)) $$('[data-eb="arrastra"]', ul)[j].focus(); });
  ul.addEventListener('pointerdown', (e) => {
    const a = e.target.closest('[data-eb="arrastra"]'); if (!a || e.button) return; e.preventDefault(); const li = a.closest('.eb'), i = +li.dataset.i, hs = $$('.eb', ul), R = hs.map((h) => h.getBoundingClientRect()), y0 = e.clientY, paso = R[i].height + (R[1] ? R[1].top - R[0].bottom : 0); let j = i; li.classList.add('va'); a.setPointerCapture(e.pointerId);
    const mv = (ev) => { const dy = ev.clientY - y0; const cen = R[i].top + R[i].height / 2 + dy; j = R.filter((r, k) => k !== i && r.top + r.height / 2 < cen).length; li.style.transform = `translateY(${dy / Z}px)`; hs.forEach((h, k) => { if (h !== li) h.style.transform = k > i && k <= j ? `translateY(${-paso / Z}px)` : k < i && k >= j ? `translateY(${paso / Z}px)` : ''; }); };
    const fin = () => { a.removeEventListener('pointermove', mv); li.classList.remove('va'); hs.forEach((h) => { h.style.transform = ''; }); if (!mueve(i, j)) pinta(); };
    a.addEventListener('pointermove', mv); a.addEventListener('pointerup', fin, { once: true }); a.addEventListener('pointercancel', fin, { once: true });
  });
}
/* la hora propuesta: 2 horas después del último o, si ya es tarde, la mitad del hueco más grande del día */
const nuevoBloque = (L) => { const hs = L.map((b) => minDe(b.h)).filter((m) => m < 1e4).sort((a, b) => a - b), u = hs.length ? hs[hs.length - 1] : 7 * 60; let m = u + 120; if (m > 22 * 60 + 30) { let g = 0; hs.forEach((x, i) => { if (i && x - hs[i - 1] > g) { g = x - hs[i - 1]; m = Math.round((x + hs[i - 1]) / 60) * 30; } }); m = Math.min(m, 23 * 60 + 30); } return { id: nid('b'), n: ((n) => (L.some((b) => b.n === n) ? `Comida ${L.length + 1}` : n))(m < 600 ? 'Desayuno' : m < 720 ? 'Media mañana' : m < 930 ? 'Almuerzo' : m < 1140 ? 'Merienda' : m < 1320 ? 'Cena' : 'Comida nocturna'), h: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }; };
function abrirBloques(ancla) {
  const hoy = VER === K_HOY, d = dia(), antes = foto(); if (!hoy && !d.bl) d.bl = C().bloques.map((b) => ({ ...b }));
  const L = () => (d.bl || C().bloques);
  abrirPanel({ ancla, ancho: 460, clase: 'eb-p', titulo: 'Comidas y horarios', sub: hoy ? 'De 1 a 8 bloques; el nombre y la hora los eliges tú' : `Solo para el ${dm(VER)}`, html: '<ul class="eb-l"></ul><div class="fila eb-pie"></div><p class="nota eb-no"></p>', montar: (p) => {
    const ordena = () => { if (C().orden === 'auto') L().sort((a, b) => minDe(a.h) - minDe(b.h)); };
    const pinta = () => {
      ordena(); $('.eb-l', p).innerHTML = filasBloques(L());
      $('.eb-pie', p).innerHTML = `<button class="btn" data-a="mas"${L().length >= 8 ? ' disabled' : ''}>${ic('mas')} Agregar bloque</button><span class="hueco"></span><div class="seg" role="group" aria-label="Orden"><button data-a="auto" aria-pressed="${C().orden === 'auto'}">Por hora</button><button data-a="manual" aria-pressed="${C().orden === 'manual'}">Manual</button></div>`;
    };
    const al = (b) => { guardar(); pintarCuerpo(); $('.eb-no', p).textContent = b && d.comidas.some((c) => c.b === b.id) ? `«${b.n}» tenía comidas anotadas: siguen en el día, en un bloque aparte.` : ''; };
    pinta(); editorBloques(p, L(), { al, orden: (o) => { C().orden = o; }, pinta });
    $('.eb-pie', p).addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'mas') { L().push(nuevoBloque(L())); al(); pinta(); const n = $$('.eb-n', p); n[n.length - 1].focus(); n[n.length - 1].select(); } else { C().orden = a.dataset.a; al(); pinta(); } });
  }, cerrar: () => { if (foto() !== antes) avisar('Comidas actualizadas', volver(antes)); } });
}

/* ---------- rachas de nutrición y pasos ---------- */
function pintarRachas(q) {
  if (!W.nut) return; const d = dia(), a = avanceNut(), e = W.simN || estadoNut(), n = W.simN ? (W.simN === 'stalled' ? 0 : rachaNut() + (W.simN === 'cruiser' ? 1 : 0)) : rachaNut(), g = marcha(n), A = $('#w-nut');
  W.nut.poner(e, { otra: q === 'sim-nut', vel: W.simN ? VEL[W.simN] : d.comidas.length ? a.v : 0, texto: `Marcha ${g.g}. ${n} ${pl(n, 'día', 'días')}. ${W.simN ? '' : diceNut()}` });
  $('.w-n b', A).textContent = n; $('.w-n span', A).textContent = `${pl(n, 'día', 'días')}`; $('.w-e', A).innerHTML = `<b>${NOMBRE_NUT[e]}</b>${W.simN ? ' simulación' : ''}`; $('.tc-g b', A).textContent = g.g; $('.tc-g', A).dataset.t = g.t || ''; A.dataset.nut = e;
  W.pasos.meta = metaP(); const sp = W.simP; W.pasos.poner(sp ? sp.p : d.pasos || 0, { dias: sp ? sp.d : rachaPasos() }); $('.pas-7').innerHTML = semPasos(metaP()); if (!sp) $('[data-sp]').value = d.pasos || 0;
}
function marcarSim(w) { const s = $(`#w-${w}`), on = !!{ nut: W.simN, pas: W.simP }[w]; s.classList.toggle('sim', on); }
Object.assign(ACC, {
  meta: (b) => abrirMeta(b), bloques: (b) => abrirBloques(b), comida: (b) => abrirEstacion(b.dataset.b), pasos: () => abrirPasos(),
  pv: (b) => { const s = $(`#w-${b.dataset.v}`), c = $('.pv-c', s), abre = c.hidden; c.hidden = !abre; $('.w-pv', s).setAttribute('aria-expanded', String(abre)); if (!abre) { W[{ nut: 'simN', pas: 'simP' }[b.dataset.v]] = null; marcarSim(b.dataset.v); pintarRachas(); $('.w-pv', s).focus({ preventScroll: true }); } },
  'sim-nut': (b) => { W.simN = b.dataset.v; marcarSim('nut'); pintarRachas('sim-nut'); },
  'sim-pas': (b) => { W.simP = { p: +b.dataset.v, d: W.simP ? W.simP.d : rachaPasos() }; $('[data-sp]').value = b.dataset.v; marcarSim('pas'); pintarRachas(); },
  'sim-dia': (b) => { const a = W.simP || { p: dia().pasos || 0, d: rachaPasos() }; W.simP = { p: a.p, d: b.dataset.v === '1' ? a.d + 1 : 0 }; marcarSim('pas'); pintarRachas(); },
});

/* ---------- ajustar pasos: cifra, meta y la semana ---------- */
const semPasos = (mt) => semDe(VER).map((k, i) => { const f = k > K_HOY || k < K_INI, v = f ? 0 : dia(k).pasos || 0; return `<span class="${f ? 'fut' : estadoPasos(v)}${k === VER ? ' hoy' : ''}" title="${f ? 'por venir' : `${n0(v)} pasos`}"><i style="--h:${clamp(v / mt, 0, 1)}"></i><b>${f ? '·' : n1(v / 1000)}</b>${L7[i]}</span>`; }).join('');
function abrirPasos() {
  const d = dia(), html = () => { const mt = metaP(); return `<form class="cp-form"><div class="fila pa-f"><button type="button" class="btn" data-dp="-500">−500</button><input type="number" inputmode="numeric" min="0" max="80000" name="v" value="${d.pasos || 0}" aria-label="Pasos" data-foco><button type="button" class="btn" data-dp="500">+500</button><button type="button" class="btn" data-dp="1000">+1.000</button></div>
      <label class="g1">Meta diaria<input type="number" inputmode="numeric" min="1000" max="40000" step="500" name="mt" value="${mt}"></label><div class="pa-s" aria-label="Pasos de la semana">${semPasos(mt)}</div><p class="nota">Miles de pasos por día. La racha sigue desde ${n0(mt / 2)} pasos.</p><div class="fila fin"><button class="btn prim">Guardar</button></div></form>`; };
  abrirPanel({ ancla: $('[data-fk="pasos"]'), ancho: 400, titulo: 'Ajustar pasos', html: html(), montar: (p) => { const f = $('form', p); f.addEventListener('click', (e) => { const b = e.target.closest('[data-dp]'); if (b) f.v.value = clamp((+f.v.value || 0) + +b.dataset.dp, 0, 80000); }); f.addEventListener('submit', (e) => { e.preventDefault(); const v = clamp(Math.round(+f.v.value || 0), 0, 80000), mt = clamp(Math.round((+f.mt.value || 10000) / 100) * 100, 1000, 40000); cerrarPanel(); W.simP = null; marcarSim('pas'); conDeshacer(`Pasos guardados · ${n0(v)}`, () => { d.pasos = v; S.metaPasos = mt; }); }); } });
}

/* ============================================================
   ACOMODAR HOY: cada recuadro se mueve, se agranda y se minimiza. Usa el tablero de Salud (rejilla de 24 × 48);
   al soltar uno sobre otro se abre espacio o cambian de lugar, y los vecinos llenan el hueco
   ============================================================ */
const ANCHO_H = { m7: 10, pas: 5, m6: 5, fj: 10, m1: 8, rut: 8 }, SEP_H = 12;   // columnas mínimas · separación en píxeles
const PIDE_H = { m7: (w) => (w < 700 ? 362 : 272), pas: (w) => (w < 560 ? 226 : 204), m6: () => 250, fj: (w) => (w < 480 ? 350 : w < 742 ? 300 : 240), m1: (w) => (w < 470 ? 318 : 272), rut: () => 232 };   // alto mínimo según el ancho, en píxeles
const FL_H = { sube: 'M12 18V7M7 11.500l5-5 5 5', baja: 'M12 6v11M7 12.500l5 5 5-5' };
function medHoy() { const b = $('#cp-hoy'), H = $('#cuerpo').clientHeight - 2 * SEP_H, W = b.clientWidth; return { H, ux: (W + SEP_H) / 24, uy: (H + SEP_H) / 48 }; }
const pideFilas = (id, w, m) => Math.ceil((PIDE_H[id](w * m.ux - SEP_H) + SEP_H - 1) / m.uy);
/* si un recuadro necesita más alto del que hay, el tablero crece y la página baja: nada se corta */
function altoHoy(L) {
  const b = $('#cp-hoy'); if (!b) return; if (movil() || !b.offsetParent) { if (movil()) b.style.height = ''; return; } const m = medHoy(); if (m.H < 100) return;
  b.style.height = `${Math.ceil(Math.max(m.H, ...Object.entries(L).map(([k, r]) => (PIDE_H[k](r.w * m.ux - SEP_H) + SEP_H - 1) / r.h * 48 - SEP_H)))}px`;
  Object.entries(L).forEach(([k, r]) => { const e = $(`#${k}`); if (e) e.dataset.zona = r.y + r.h / 2 > 24 ? 'abajo' : 'arriba'; });
}
AL_CAMBIAR.cuerpo = () => { if (PEST === 'cuerpo' && SUB === 'hoy') altoHoy(LAY()); };
const cabeHoy = (id, c, m, o) => c.x >= 0 && c.y >= 0 && c.x + c.w <= 24 && c.y + c.h <= 48 && ((c.w >= ANCHO_H[id] && c.h >= pideFilas(id, c.w, m)) || !!(o && c.w >= o.w && c.h >= o.h));
const sinChoques = (L) => { const ks = Object.keys(L); return ks.every((a, i) => ks.slice(i + 1).every((b) => !choca(L[a], L[b]))); };
const lleno = (L) => sinChoques(L) && Object.values(L).reduce((s, r) => s + r.w * r.h, 0) === 1152;
const sirveHoy = (L, m) => !!L && lleno(L) && Object.keys(L).every((k) => (m ? cabeHoy(k, L[k], m) : L[k].w >= ANCHO_H[k] && L[k].h > 2));
const igualDis = (A, B) => { const a = Object.keys(A), b = Object.keys(B); return a.length === b.length && a.every((k) => B[k] && ['x', 'y', 'w', 'h'].every((q) => A[k][q] === B[k][q])); };
/* al irse uno, sus vecinos de fila (si no hay, de columna) se reparten su espacio según su tamaño */
function sacarHoy(L, id) {
  const A = L[id]; delete L[id];
  for (const [p, l, q, n] of [['x', 'w', 'y', 'h'], ['y', 'h', 'x', 'w']]) {
    const f = Object.keys(L).filter((k) => L[k][q] === A[q] && L[k][n] === A[n]).sort((a, b) => L[a][p] - L[b][p]), T = { ...L, [id]: A }, g = [...f, id].sort((a, b) => T[a][p] - T[b][p]); let a = g.indexOf(id), b = a; while (a > 0 && T[g[a - 1]][p] + T[g[a - 1]][l] === T[g[a]][p]) a--; while (b < g.length - 1 && T[g[b]][p] + T[g[b]][l] === T[g[b + 1]][p]) b++;
    const run = g.slice(a, b + 1), r = run.filter((k) => k !== id); if (!r.length) continue; const s = r.reduce((v, k) => v + L[k][l], 0), t = s + A[l]; let x = T[run[0]][p], ac = 0; const x0 = x; r.forEach((k, i) => { ac += L[k][l]; const fin = i === r.length - 1 ? x0 + t : x0 + Math.round(t * ac / s); L[k][p] = x; L[k][l] = fin - x; x = fin; }); return L;
  }
  rellenar(L); if (Object.keys(L).length && !lleno(L)) { const c = copia(L); c[id] = A; const N = planHoy(c, Object.keys(L)); if (N) Object.keys(L).forEach((k) => { L[k] = N[k]; }); }
  return L;
}
/* cuando correr a los vecinos no alcanza: de todos los tableros posibles por filas o por columnas, el más parecido al de ahora.
   Con «p», el recuadro que se mueve («id») tiene que quedar bajo el puntero */
const PLANES = { k: '', l: [] };
function repartir(total, minimos, pesos) {   // cada uno su mínimo y lo que sobra según el peso; si no alcanza, proporcional al mínimo
  const sm = minimos.reduce((s, v) => s + v, 0), sp = pesos.reduce((s, v) => s + v, 0) || 1, sobra = total - sm; let ac = 0, antes = 0;
  return minimos.map((v, i) => { ac += sobra >= 0 ? v + sobra * pesos[i] / sp : total * v / sm; const x = i === minimos.length - 1 ? total : Math.round(ac), w = x - antes; antes = x; return w; });
}
/* «fijo» = [recuadro, 'w' o 'h', cuánto]: ese queda con ese tamaño exacto */
function planesHoy(base, ids, fijo) {
  const m = medHoy(), fi = (k, l) => (fijo && fijo[0] === k && fijo[1] === l ? fijo[2] : 0), clave = ids.join() + (fijo || '') + JSON.stringify(base) + Math.round(m.ux * 10) + Math.round(m.uy * 10); if (PLANES.k === clave) return PLANES.l;
  const todos = [], de = (k) => base[k] || BASE.cuerpo[k], an0 = (k) => Math.max(ANCHO_H[k], fi(k, 'w')), al0 = (k, w) => Math.max(pideFilas(k, w, m), fi(k, 'h')), pw = (k) => (fi(k, 'w') ? .001 : Math.max(0, de(k).w - ANCHO_H[k]) + 1), ph = (q, p) => (q.some((k) => fi(k, 'h')) ? .001 : Math.max(0, Math.max(...q.map((k) => de(k).h)) - p) + 1), perm = (q, v) => (q.length ? q.flatMap((k, i) => perm([...q.slice(0, i), ...q.slice(i + 1)], [...v, k])) : [v]);
  /* con seis recuadros son miles de tableros: lo que pide cada grupo se calcula una sola vez */
  const M1 = new Map(), M2 = new Map(), una = (M, c, f) => { let v = M.get(c); if (v === undefined) M.set(c, v = f()); return v; };
  const fila = (q) => una(M1, q.join(), () => { if (q.reduce((t, k) => t + an0(k), 0) > 24) return null; const an = repartir(24, q.map(an0), q.map(pw)), pide = Math.max(...q.map((k, j) => al0(k, an[j]))); return { an, pide, ph: ph(q, pide) }; });
  const colu = (q, w) => una(M2, `${q.join()} ${w}`, () => { const pide = q.map((k) => al0(k, w)); return { al: repartir(48, pide, q.map((k, j) => ph([k], pide[j]))), cabe: pide.reduce((t, v) => t + v, 0) <= 48 }; });
  for (const o of perm(ids, [])) for (let c = 0; c < 1 << (ids.length - 1); c++) {
    const g = [[o[0]]]; for (let i = 1; i < o.length; i++) { if (c >> (i - 1) & 1) g.push([o[i]]); else g[g.length - 1].push(o[i]); }
    for (const filas of g.length === 1 ? [true] : [true, false]) {
      const L = {}; let cabe = true, y = 0, x = 0;
      if (filas) {
        const f = g.map(fila); if (f.includes(null)) continue;
        const pide = f.map((v) => v.pide); cabe = pide.reduce((t, v) => t + v, 0) <= 48; const al = repartir(48, pide, f.map((v) => v.ph));
        g.forEach((q, i) => { x = 0; q.forEach((k, j) => { L[k] = { x, y, w: f[i].an[j], h: al[i] }; x += f[i].an[j]; }); y += al[i]; });
      } else {
        const mn = g.map((q) => Math.max(...q.map(an0))); if (mn.reduce((t, v) => t + v, 0) > 24) continue; const an = repartir(24, mn, g.map((q, i) => (q.some((k) => fi(k, 'w')) ? .001 : Math.max(0, Math.max(...q.map((k) => de(k).w)) - mn[i]) + 1)));
        g.forEach((q, i) => { const { al, cabe: si } = colu(q, an[i]); if (!si) cabe = false; y = 0; q.forEach((k, j) => { L[k] = { x, y, w: an[i], h: al[j] }; y += al[j]; }); x += an[i]; });
      }
      todos.push({ L, cabe });
    }
  }
  PLANES.k = clave; PLANES.l = todos; return todos;
}
function planHoy(base, ids, id, p) {
  let mejor = null, min = Infinity; const cx = (q) => q.x + q.w / 2, cy = (q) => (q.y + q.h / 2) / 2;   // dos filas de la rejilla pesan como una columna
  for (const { L, cabe } of planesHoy(base, ids)) {
    let d = cabe ? 0 : 60; if (p) { const q = L[id]; if (p.x < q.x || p.x >= q.x + q.w || p.y < q.y || p.y >= q.y + q.h) continue; d += Math.abs(cx(q) - p.x) + Math.abs(cy(q) - p.y / 2); }
    for (const k of ids) { if (p && k === id) continue; const a = base[k] || BASE.cuerpo[k], q = L[k]; d += 2 * (Math.abs(cx(q) - cx(a)) + Math.abs(cy(q) - cy(a))) + Math.abs(q.w - a.w) / 2 + Math.abs(q.h - a.h) / 4; if (d >= min) break; }
    if (d < min) { min = d; mejor = L; }
  }
  return mejor && copia(mejor);
}
/* el tablero más parecido donde «id» alcanza (casi) el tamaño que se le está pidiendo */
function planMayor(base, id, l, pide, tiene) {
  let mejor = null, min = Infinity; const o = base[id], ids = Object.keys(base), esc = l === 'w' ? 1 : .5;
  for (const { L, cabe } of planesHoy(base, ids, [id, l, pide])) {
    const q = L[id]; if (!cabe || Math.abs(q[l] - pide) >= Math.abs(tiene - pide)) continue; let d = 14 * esc * Math.abs(q[l] - pide) + 3 * Math.abs(q.x - o.x) + 1.5 * Math.abs(q.y - o.y) + (l === 'w' ? Math.abs(q.h - o.h) / 2 : Math.abs(q.w - o.w));
    for (const k of ids) { if (k === id) continue; const a = base[k], r = L[k]; d += Math.abs(r.x - a.x) + Math.abs(r.y - a.y) / 2 + Math.abs(r.w - a.w) / 2 + Math.abs(r.h - a.h) / 4; if (d >= min) break; }
    if (d < min) { min = d; mejor = L; }
  }
  return mejor && copia(mejor);
}
/* poner «id» en la misma fila (o columna) que «t», antes o después; si ya estaba ahí solo cambia el orden, si no, los demás se achican parejo */
function enTira(base, id, t, antes, eje, m) {
  const [p, l, q, n] = eje === 'x' ? ['x', 'w', 'y', 'h'] : ['y', 'h', 'x', 'w'];
  const tira = (L) => { const T = L[t], f = Object.keys(L).filter((k) => L[k][q] === T[q] && L[k][n] === T[n]).sort((a, b) => L[a][p] - L[b][p]); let a = f.indexOf(t), b = a; while (a > 0 && L[f[a - 1]][p] + L[f[a - 1]][l] === L[f[a]][p]) a--; while (b < f.length - 1 && L[f[b]][p] + L[f[b]][l] === L[f[b + 1]][p]) b++; return f.slice(a, b + 1); };
  const pon = (L, orden, largo) => { let x = Math.min(...orden.filter((k) => L[k]).map((k) => L[k][p])); const T = L[t], z = { [q]: T[q], [n]: T[n] }, R = copia(L); orden.forEach((k) => { R[k] = { ...z, [p]: x, [l]: largo[k] }; x += largo[k]; }); return R; };
  const meter = (f) => { const o = f.filter((k) => k !== id); o.splice(o.indexOf(t) + (antes ? 0 : 1), 0, id); return o; };
  const f0 = base[id] ? tira(base) : []; if (f0.includes(id)) return pon(base, meter(f0), Object.fromEntries(f0.map((k) => [k, base[k][l]])));
  const L = copia(base), quiere = (base[id] || BASE.cuerpo[id])[l]; if (base[id]) sacarHoy(L, id);
  const f = tira(L), min = (k) => (eje === 'x' ? ANCHO_H[k] : m ? pideFilas(k, L[t].w, m) : 12), holg = f.map((k) => Math.max(0, L[k][l] - min(k))), tot = holg.reduce((s, v) => s + v, 0), pide = Math.min(quiere, tot); if (pide < min(id)) return null;
  const largo = {}; let falta = pide; f.forEach((k, i) => { const r = Math.min(falta, Math.floor(pide * holg[i] / tot)); largo[k] = L[k][l] - r; falta -= r; }); f.forEach((k) => { const r = Math.min(falta, largo[k] - min(k)); largo[k] -= r; falta -= r; });
  largo[id] = pide; return pon(L, meter(f), largo);
}
/* soltar «id» en el punto (x, y) de la rejilla: al centro de otro, cambian de lugar; cerca de un borde, entra por ese lado */
function soltarHoy(base, id, x, y) {
  const m = medHoy(), A = base[id], t = Object.keys(base).find((k) => x >= base[k].x && x < base[k].x + base[k].w && y >= base[k].y && y < base[k].y + base[k].h); if (t === id) return base;
  if (!t) return null;
  const T = base[t], fx = (x - T.x) / T.w, fy = (y - T.y) / T.h, an = T.w * m.ux, al = T.h * m.uy;
  const lados = [['x', true, fx * an], ['x', false, (1 - fx) * an], ['y', true, fy * al], ['y', false, (1 - fy) * al]].sort((a, b) => a[2] - b[2]), centro = lados[0][2] > Math.min(an, al) * .28;
  const cambio = () => { const L = copia(base); L[id] = { ...T }; L[t] = { ...A }; return L; }, por = lados.map(([e, a]) => (q) => enTira(base, id, t, a, e, q)), lista = centro ? [cambio, ...por] : [por[0], cambio, ...por.slice(1)];
  for (const f of lista) { const L = f(m); if (L && sirveHoy(rellenar(L), m)) return L; }
  return planHoy(base, Object.keys(base), id, { x, y });
}
/* agrandar o achicar: se mueve la línea completa entre recuadros, así nunca queda un hueco. El vecino cede hasta su mínimo y, si no le alcanza, empuja al que sigue */
function correrLinea(base, id, eje, fin, d, m, hondo = 0) {
  const [p, l, q, n] = eje === 'x' ? ['x', 'w', 'y', 'h'] : ['y', 'h', 'x', 'w'], e = fin ? base[id][p] + base[id][l] : base[id][p], tope = eje === 'x' ? 24 : 48; if (e <= 0 || e >= tope || hondo > 4) return null;
  const A = new Set(), B = new Set(); (fin ? A : B).add(id); const toca = (a, b) => base[a][q] < base[b][q] + base[b][n] && base[b][q] < base[a][q] + base[a][n];
  for (let sigue = true; sigue;) { sigue = false; for (const k of Object.keys(base)) { const r = base[k]; if (r[p] + r[l] === e && !A.has(k) && [...B].some((b) => toca(k, b))) { A.add(k); sigue = true; } if (r[p] === e && !B.has(k) && [...A].some((a) => toca(k, a))) { B.add(k); sigue = true; } } }
  let L = copia(base); const min = (k) => Math.min(base[k][l], eje === 'x' ? ANCHO_H[k] : pideFilas(k, base[k].w, m)), cede = d > 0 ? B : A;
  for (const k of cede) { const falta = min(k) + Math.abs(d) - L[k][l]; if (falta > 0) { L = correrLinea(L, k, eje, d > 0, Math.sign(d) * falta, m, hondo + 1); if (!L) return null; } }
  A.forEach((k) => { L[k][l] += d; }); B.forEach((k) => { L[k][p] += d; L[k][l] -= d; });
  if (eje === 'x' && !m.suelto) for (const k of Object.keys(L)) { const falta = pideFilas(k, L[k].w, m) - L[k].h; if (falta > 0 && L[k].w !== base[k].w && falta > pideFilas(k, base[k].w, m) - base[k].h) { L = correrLinea(L, k, 'y', true, falta, m, hondo + 1) || correrLinea(L, k, 'y', false, -falta, m, hondo + 1); if (!L) return null; } }   // al angostarse puede pedir más alto
  return lleno(L) && Object.values(L).every((r) => r.w > 0 && r.h > 0) ? L : null;
}
function estirarHoy(base, id, modo, dx, dy) {
  const b = $('#cp-hoy'), m = { ...medHoy(), uy: (b.offsetHeight + SEP_H) / 48 }; let L = base;
  for (const [eje, d, fin] of [modo.includes('d') && ['x', dx, true], modo.includes('i') && ['x', dx, false], modo.includes('b') && ['y', dy, true], modo.includes('a') && ['y', dy, false]].filter(Boolean)) {
    const L0 = L, o = L[id], alFinal = eje === 'x' ? o.x + o.w === 24 : o.y + o.h === 48, orilla = fin ? alFinal : (eje === 'x' ? o.x : o.y) === 0;   // en la orilla del tablero no hay línea que mover: cambia por el otro lado
    for (let v = d; v; v -= Math.sign(v)) { const N = correrLinea(L, id, eje, orilla ? !fin : fin, orilla ? -v : v, m); if (N) { L = N; break; } }
    /* los vecinos ya no pueden achicarse más: si se sigue agrandando, se cambian de lugar */
    const l = eje === 'x' ? 'w' : 'h', pide = Math.min(eje === 'x' ? 24 : 48, o[l] + (fin ? d : -d)), falta = pide - L[id][l]; if (pide > o[l] && falta >= (eje === 'x' ? 1 : 3)) L = planMayor(base, id, l, pide, L[id][l]) || L;
    /* el tablero ya es más alto que la pantalla (seis recuadros): el ancho se respeta igual y el tablero crece lo que haga falta */
    if (eje === 'x' && L[id].w !== pide && b.offsetHeight > m.H + 1) for (let v = d; v; v -= Math.sign(v)) { const N = correrLinea(L0, id, eje, orilla ? !fin : fin, orilla ? -v : v, { ...m, suelto: true }); if (N) { if (Math.abs(N[id].w - pide) < Math.abs(L[id].w - pide)) L = N; break; } }
  }
  return L;
}
/* traer de vuelta uno minimizado: si nada cambió, queda todo como estaba; si no, entra lo más cerca posible de su lugar */
function volverHoy(L, id, r) {
  if (r && r.luego && r.antes && igualDis(L, r.luego)) return copia(r.antes); if (!Object.keys(L).length) return { [id]: { x: 0, y: 0, w: 24, h: 48 } };
  const o = r || BASE.cuerpo[id], m = medHoy(), dist = (N) => ['x', 'y', 'w', 'h'].reduce((s, q) => s + Math.abs(N[id][q] - o[q]), 0);
  { const q = m, op = Object.keys(L).flatMap((t) => [['x', true], ['x', false], ['y', true], ['y', false]].map(([e, a]) => { const N = enTira(L, id, t, a, e, q); return N && rellenar(N); })).filter((N) => sirveHoy(N, q)).sort((a, b) => dist(a) - dist(b)); if (op.length) return op[0]; }
  return planHoy({ ...L, [id]: o }, [...Object.keys(L), id]);
}
/* teléfono: el orden de la hoja */
const ordenDe = () => { const v = PESTANAS.cuerpo.ids; return [...(DIS.orden || ['m7', 'fj', 'pas', 'm6', 'm1']).filter((k) => v.includes(k)), ...v.filter((k) => !(DIS.orden || DE_CUERPO).includes(k))]; };
function ordenHoy() {
  const o = ordenDe(), v = o.filter((k) => !minimizado(k)); o.forEach((k, i) => { const e = $(`#${k}`); if (!e) return; e.style.order = i; const a = $('[data-cp="mod-sube"]', e), b = $('[data-cp="mod-baja"]', e); if (a) { a.disabled = v[0] === k; b.disabled = v[v.length - 1] === k; } });
}
function correrHoy(b, d) {
  const id = b.closest('.cp-s').id, o = ordenDe(), v = o.filter((k) => !minimizado(k)), j = v[v.indexOf(id) + d]; if (!j) return;
  const a = $(`#${id}`), z = $(`#${j}`), ra = a.getBoundingClientRect(), rz = z.getBoundingClientRect(), i1 = o.indexOf(id), i2 = o.indexOf(j); [o[i1], o[i2]] = [o[i2], o[i1]]; DIS.orden = o; guardarDis(); ordenHoy();
  scrollBy(0, a.getBoundingClientRect().top - ra.top); const n = a.getBoundingClientRect(), y = z.getBoundingClientRect();   // el que se mueve queda bajo el dedo y el otro pasa al lado
  if (!reducido()) { z.animate([{ transform: `translateY(${rz.top - y.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' }); a.animate([{ transform: `translateY(${ra.top - n.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  anunciar(`${NOMBRES[id]}: lugar ${v.indexOf(id) + d + 1} de ${v.length}`); if (b.disabled) $(`.min-m`, a).focus({ preventScroll: true });
}
Object.assign(ACC, { 'mod-sube': (b) => correrHoy(b, -1), 'mod-baja': (b) => correrHoy(b, 1) });
function verAcomodo() { const h = $('#cp-hoy'); if (!h || !$('#m7', h)) return; CON_RUT = !!DIS.rut; [...DE_CUERPO, 'rut'].forEach((id) => { $(`#${id}`).hidden = minimizado(id) || (id === 'rut' && !CON_RUT); }); ordenHoy(); aplicarDis(DIS.cuerpo, true); vacioTab(); }
function montarAcomodo(el) {
  const fl = (q, id, t) => `<button class="ord-m" data-cp="mod-${q}" data-fk="${q}-${id}" aria-label="${t} ${NOMBRES[id]}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${FL_H[q]}"/></svg></button>`;
  [...DE_CUERPO, 'rut'].forEach((id) => $(`#${id}`, el).insertAdjacentHTML('beforeend', `<div class="mando-m"><button class="asa-m" data-mueve="${id}" data-fk="asa-${id}" aria-label="Mover ${NOMBRES[id]}. Flechas: mover; Mayúscula y flechas: cambiar tamaño" title="Arrastra para mover"><i></i></button>${fl('sube', id, 'Subir')}${fl('baja', id, 'Bajar')}<button class="min-m" data-acc="minimizar" data-id="${id}" data-fk="min-${id}" aria-label="Minimizar ${NOMBRES[id]}" title="Minimizar">${ICO_MIN}</button></div>${['i', 'd', 'a', 'b', 'db'].map((q) => `<span class="tir tir-${q}" data-tira="${q}" aria-hidden="true"></span>`).join('')}`));
  el.insertAdjacentHTML('beforeend', '<p class="vacio-tab" hidden></p>'); verAcomodo(); if (el.dataset.aco) return; el.dataset.aco = '1'; if (ro) ro.observe($('#cuerpo'));
  el.addEventListener('pointerdown', (e) => {
    const asa = e.target.closest('.asa-m, .tir'); if (!asa || movil() || e.button) return; e.preventDefault(); if (panel) cerrarPanel(true);
    const m = asa.closest('.cp-s'), id = m.id, modo = asa.dataset.tira || 'm', base = copia(DIS.cuerpo), cu = $('#cuerpo'), x0 = e.clientX, y0 = e.clientY + cu.scrollTop * Z; let ultimo = base, fan = null;
    document.body.classList.add('arrastrando', `c-${{ m: 'mueve', i: 'd', a: 'b' }[modo] || modo}`); m.classList.add('lleva-m'); sinGlobos();
    if (modo === 'm') { fan = document.createElement('div'); fan.className = 'fantasma-m'; fan.style.setProperty('--area', area(base[id])); el.append(fan); }
    const mueve = (ev) => {
      const q = cu.getBoundingClientRect(); if (ev.clientY > q.bottom - 24) cu.scrollTop += 14; else if (ev.clientY < q.top + 24) cu.scrollTop -= 14;
      const r = el.getBoundingClientRect(), px = (r.width + SEP_H * Z) / 24, py = (r.height + SEP_H * Z) / 48, dx = ev.clientX - x0, dy = ev.clientY + cu.scrollTop * Z - y0; if (modo === 'm') m.style.transform = `translate(${dx / Z}px, ${dy / Z}px)`;
      const L = modo === 'm' ? soltarHoy(base, id, clamp((ev.clientX - r.left) / px, 0, 23.99), clamp((ev.clientY - r.top) / py, 0, 47.99)) : estirarHoy(base, id, modo, Math.round(dx / px), Math.round(dy / py)); if (!L || igualDis(L, ultimo)) return;
      ultimo = L; if (modo === 'm') { aplicarDis({ ...L, [id]: base[id] }, false, id); fan.style.setProperty('--area', area(L[id])); } else aplicarDis(L);
    };
    const suelta = (ev) => {
      removeEventListener('pointermove', mueve); removeEventListener('pointerup', suelta); removeEventListener('pointercancel', suelta); document.body.classList.remove('arrastrando', 'c-mueve', 'c-d', 'c-b', 'c-db');
      const a = m.getBoundingClientRect(); if (ev.type === 'pointercancel') ultimo = base; m.classList.remove('lleva-m'); m.style.transform = ''; if (fan) fan.remove(); DIS.cuerpo = ultimo; aplicarDis(ultimo, true);
      if (modo === 'm' && !reducido()) { const b = m.getBoundingClientRect(); m.animate([{ transform: `translate(${(a.left - b.left) / Z}px, ${(a.top - b.top) / Z}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
      if (!igualDis(ultimo, base)) { guardarDis(); anunciar(dec(ultimo, id)); avisar('Diseño guardado', () => { DIS.cuerpo = base; if (PEST === 'cuerpo') aplicarDis(base); guardarDis(); }); }
    };
    addEventListener('pointermove', mueve); addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  });
  el.addEventListener('keydown', (e) => {
    const asa = e.target.closest('.asa-m'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!asa || movil() || !d) return; e.preventDefault();
    const id = asa.dataset.mueve, base = copia(DIS.cuerpo), o = base[id]; let L;
    if (e.shiftKey) L = estirarHoy(base, id, 'db', d[0], d[1]);
    else { const x = d[0] < 0 ? o.x - .5 : d[0] > 0 ? o.x + o.w + .5 : o.x + o.w / 2, y = d[1] < 0 ? o.y - .5 : d[1] > 0 ? o.y + o.h + .5 : o.y + o.h / 2, t = x < 0 || y < 0 || x >= 24 || y >= 48 ? null : Object.keys(base).find((k) => x >= base[k].x && x < base[k].x + base[k].w && y >= base[k].y && y < base[k].y + base[k].h); if (t) { const T = base[t]; L = soltarHoy(base, id, d[0] ? (d[0] < 0 ? T.x + .1 : T.x + T.w - .1) : T.x + T.w / 2, d[1] ? (d[1] < 0 ? T.y + .1 : T.y + T.h - .1) : T.y + T.h / 2); } }
    if (!L || igualDis(L, base)) { anunciar(`${NOMBRES[id]} no se puede mover más hacia allá`); return; } DIS.cuerpo = L; aplicarDis(L); guardarDis(); anunciar(dec(L, id)); asa.focus({ preventScroll: true });
  });
}
