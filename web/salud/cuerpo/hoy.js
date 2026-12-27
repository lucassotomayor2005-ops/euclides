'use strict';
/* ============================================================
   VISTA «HOY» (Individual): un solo recuadro a toda la vista (27-dic). Arriba, la cordillera de puntos con el monito que sube la montaña de hoy;
   abajo, los 4 pilares con su racha: Nutrición (motor y fuego de macros), Entrenamiento (el brazo), Peso corporal (regla chica) y Pasos (la huella).
   El detalle de Nutrición se abre en un panel; el de Entrenamiento vive en Rutinas. La escena se pinta desde forja.js
   ============================================================ */
const W = { nut: null, pas: null, fue: null, bra: null };   // velocímetro, huella, fuego de macros y brazo
const CARRILES = [['p', 'Proteína', 'P', 'var(--mp)'], ['c', 'Carbos', 'C', 'var(--mc)'], ['f', 'Grasas', 'G', 'var(--mf)']];   // los mismos tres colores del fuego
const hyCab = (t, k) => `<header class="hy-c"><h2>${t}</h2><p class="hy-r" data-r="${k}">racha <b class="num"></b> <span></span></p></header>`;

VISTAS.hoy = {
  montar(el) {
    el.innerHTML = `<section class="cp-s cp-fj" id="fj" data-vista="sem" aria-label="Hoy">
      <div class="rc-s"><ol class="rc-7" aria-label="Carga de los últimos 7 días"></ol><ol class="rc-l"></ol><div class="rc-h"><p class="rc-x"><b class="num"></b><span></span></p><div class="rc-e"><b></b><p></p></div></div>
        <div class="rc-v">${seg('fj-vista', [['sem', 'Semana'], ['mes', 'Mes'], ['anio', 'Año']], 'sem', 'Cuánto se ve')}</div>
        <div class="rc-c"><button class="rc-co" data-cp="fj-lam" data-fk="fj-lam" aria-haspopup="dialog" aria-label="Compartir"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500L12 3.500l4 4M6 11.500v7.500h12v-7.500"/></svg><span>Compartir</span></button><button data-cp="fj-det" data-fk="fj-det" aria-haspopup="dialog">Detalle<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16.500 7.500M9.500 7h7.500v7.500"/></svg></button><button data-cp="fj-prev" data-fk="fj-prev" aria-haspopup="dialog" aria-expanded="false">Preview</button></div></div>
      <div class="hy-4">
        <section class="hy hy-nut" id="m7" aria-label="Nutrición y motor"><div class="tc-m"></div><div class="hy-d">${hyCab('Nutrición', 'nut')}
          <button class="hy-k hy-fm" data-cp="nutri" data-fk="nutri" aria-haspopup="dialog"><span class="hy-kt"><b class="num"></b><span></span></span><canvas class="fm" aria-hidden="true"></canvas></button></div></section>
        <section class="hy hy-ent" id="hy-ent" aria-label="Entrenamiento">${hyCab('Entrenamiento', 'ent')}<div class="hy-e"><canvas class="br" aria-hidden="true"></canvas><div><p class="hy-v"><b></b></p><p class="hy-n"></p></div></div><div class="hy-b"><button class="btn prim" data-cp="hy-tr" data-fk="hy-tr"></button><button class="btn" data-cp="hy-rut" data-fk="hy-rut">Ver en Rutinas</button></div></section>
        ${htmlPeso()}
        <section class="hy hy-pas" id="pas" aria-label="Pasos diarios">${hyCab('Pasos', 'pas')}<p class="hy-k"><b class="num"></b><span></span></p><div class="hy-hu"></div><div class="hy-b"><button class="btn" data-cp="pasos-mas" data-fk="pasos-mas" aria-haspopup="dialog">Ver más</button><button class="btn" data-cp="pasos" data-fk="pasos" aria-haspopup="dialog">Ajustar</button></div></section>
      </div></section>`;
    W.nut = new NutritionGaugeWidget($('.tc-m', el), { compacto: true }); W.pas = new StepFootprintWidget($('.hy-hu', el), { meta: metaP(), compacto: true }); W.fue = new FuegoMacros($('.fm', el)); W.bra = new Brazo($('.br', el)); montarForja(el); montarPeso(el);
    if (ro) ro.observe($('#m6'));
  },
  pintar(q) { if (q === 'entra') entradaHoy(); pintarModulos(); pintarForja(); },
};
/* cada vez que se entra: el motor parte de 0 y el monito, de la base */
function entradaHoy(espera) { if (!FJ.w || !FJ.w.mono) return; if (!reducido() && W.nut) { W.nut.fijar(0); W.nut.estado = null; } FJ.w.mono.entrada(espera); }
let salio = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { salio = Date.now(); return; } if (Date.now() - salio > 15e3 && PEST === 'cuerpo' && SUB === 'hoy' && $('#fj')) { entradaHoy(); pintarModulos(); } });

/* lo que muestra Hoy; «Preview» (FJ.prev) solo cambia esta lectura, nunca los datos */
const rachaPeso = (k = VER) => rachaDe((x) => dia(x).peso != null, k);
function hoyEs() {
  const d = dia(), p = FJ.prev || {}, a = avanceNut(), n = rachaNut(), sim = p.kmh != null, est = sim ? (p.kmh >= 199 ? 'boost' : p.kmh > 0 ? 'cruiser' : 'stalled') : estadoNut(), g = sim ? marcha([0, 1, 4, 8, 15, 22, 31][Math.ceil(p.kmh / 200 * 6)]) : marcha(n), pasos = p.pasos ?? (d.pasos || 0);
  return { d, est, n, g, kmh: sim ? p.kmh : est === 'boost' ? 200 : d.comidas.length ? a.v : 0, pasos, kg: p.kg ?? pesoAhora() ?? refPeso() ?? 75, tr: 'tr' in p ? p.tr : d.tr, f: clamp(pasos / metaP(), 0, 1) };
}
function pintarMono() { if (!FJ.w || !FJ.w.mono) return; const h = hoyEs(); FJ.w.mono.poner({ f: h.f, kmh: h.kmh, marcha: +h.g.g[0] || 0, kg: h.kg, activo: h.tr === 'si' }); if (reducido()) FJ.w.dibujar(); }
function pintarModulos() {
  const F = $('#fj'); if (!F || !W.nut) return; const h = hoyEs(), { d } = h, m = macros(d), t = metaDia(), a = avanceNut(), hoy = VER === K_HOY, R = racha();
  const pon = (k, n) => { const e = $(`[data-r="${k}"]`, F); poneT($('b', e), String(n)); poneT($('span', e), pl(n, 'día', 'días')); };
  pon('nut', h.n); pon('ent', R.n); pon('pes', rachaPeso()); pon('pas', rachaPasos());
  W.nut.poner(h.est, { vel: h.kmh, texto: `Marcha ${h.g.g}. ${h.n} ${pl(h.n, 'día', 'días')} de racha. ${diceNut()}` });
  poneT($('.hy-kt b', F), n0(m.k)); poneT($('.hy-kt span', F), `/ ${n0(t.k)} kcal`);
  /* el fuego: cada macro llena su parte; dentro de su rango cuenta como completa */
  { const v = CARRILES.map(([k]) => (d.comidas.length ? (a.N[k].z === 'falta' ? clamp(m[k] / Math.max(1, t[k]), 0, .99) : 1) : 0)), b = $('.hy-fm', F), tx = CARRILES.map(([k, n]) => `${n} ${n0(m[k])} de ${n0(t[k])} g`).join(' · '); W.fue.poner(v); b.title = tx; b.setAttribute('aria-label', `${n0(m.k)} de ${n0(t.k)} kilocalorías. ${tx}. Abrir el detalle de nutrición`); }
  /* entreno: hecho o no, qué tocaba y cómo marcarlo */
  const E = $('#hy-ent'), q = tocaEl(VER), hecho = h.tr === 'si', des = h.tr === 'descanso'; E.dataset.e = hecho ? 'si' : des ? 'des' : 'no'; poneT($('.hy-v b', E), hecho ? 'Hecho' : des ? 'Descanso' : esBrasa(VER) ? 'Brasa' : 'Pendiente'); poneT($('.hy-n', E), q.r ? `${q.r.n} · ${hecho && d.min ? d.min : `~${q.r.min}`}\u00a0min` : q.descanso || des ? 'Hoy toca recuperar' : 'Sin rutina asignada');
  W.bra.poner(hecho);
  const b = $('[data-cp="hy-tr"]', E); poneT(b, hecho ? 'Editar' : 'Completar'); b.classList.toggle('prim', !hecho);
  poneT($('.hy-pas .hy-k b', F), n0(h.pasos)); poneT($('.hy-pas .hy-k span', F), `/ ${n0(metaP())}`); W.pas.meta = metaP(); W.pas.poner(h.pasos, { dias: rachaPasos() }); $('.rp-huella', F).setAttribute('aria-label', `Huella: ${Math.round(h.f * 100)} % de la meta de pasos, ${rachaPasos()} ${pl(rachaPasos(), 'día', 'días')} de racha`);
  if (!M6.edita) pintarPeso(); $('.hy-nut h2', F).textContent = hoy ? 'Nutrición' : `Nutrición · ${dm(VER)}`; pintarMono(); if (panel && $('.nu-det', panel)) pintarNutricion();
}
/* el detalle completo de nutrición, en un panel */
function abrirNutricion() {
  abrirPanel({ ancla: null, clase: 'cajon nu-p', ancho: 520, titulo: 'Nutrición', html: `<div class="nu-det cp-nut"><div class="cp-cab"><span class="nu-obj"></span></div>
      <p class="nu-k"><b class="num"></b><span>/ <button class="nu-meta" data-cp="meta" data-fk="meta" aria-haspopup="dialog" title="Editar la meta y sus rangos"></button> kcal</span></p><p class="nu-bal"><b class="num nu-b"></b><span></span></p>
      <div class="nu-l nu-kb" data-k="k" style="--c:var(--marca)"><i role="img"></i></div><p class="nu-dice" aria-live="polite"></p>
      <div class="nu-m">${CARRILES.map(([k, n, , c]) => `<div class="nu-l" data-k="${k}" style="--c:${c}"><span>${n}</span><b></b><i></i></div>`).join('')}</div>
      <h3>Comidas</h3><div class="nu-bs" role="group" aria-label="Bloques de comida"></div><button class="btn" data-cp="bloques" data-fk="bloques" aria-haspopup="dialog">Editar comidas y horarios</button></div>` }); pintarNutricion(); $('.x', panel).focus({ preventScroll: true });
}

/* ---------- nutrición ---------- */
function pintarNutricion() {
  const M = panel && $('.nu-det', panel); if (!M) return;
  const d = dia(), m = macros(d), t = metaDia(), g = gastoRef(), o = OBJETIVOS[t.obj], hoy = VER === K_HOY, real = Math.round(m.k - g), a = avanceNut(), tol = t.tol || TOL0;
  $('.p-cab h2, .p-cab h3', panel) && ($('.p-cab h2, .p-cab h3', panel).textContent = hoy ? 'Nutrición' : `Nutrición · ${dm(VER)}`); $('.nu-obj', M).innerHTML = hoy ? seg('objetivo', Object.entries(OBJETIVOS).map(([k, x]) => [k, x.n]), t.obj, 'Objetivo') : `<span class="nota">Objetivo: ${o.n}</span>`;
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

Object.assign(ACC, {
  meta: (b) => abrirMeta(b), bloques: (b) => abrirBloques(b), comida: (b) => abrirEstacion(b.dataset.b), pasos: () => abrirPasos(),
  nutri: () => abrirNutricion(), 'hy-rut': () => irSub('rutinas'), 'hy-tr': (b) => { alReal(); if (dia().tr === 'si') abrirSlot(VER, b); else entrenar(); },
});

/* ---------- ajustar pasos: cifra, meta y la semana ---------- */
const semPasos = (mt) => semDe(VER).map((k, i) => { const f = k > K_HOY || k < K_INI, v = f ? 0 : dia(k).pasos || 0; return `<span class="${f ? 'fut' : estadoPasos(v)}${k === VER ? ' hoy' : ''}" title="${f ? 'por venir' : `${n0(v)} pasos`}"><i style="--h:${clamp(v / mt, 0, 1)}"></i><b>${f ? '·' : n1(v / 1000)}</b>${L7[i]}</span>`; }).join('');
function abrirPasos() {
  const d = dia(), html = () => { const mt = metaP(); return `<form class="cp-form"><div class="fila pa-f"><button type="button" class="btn" data-dp="-500">−500</button><input type="number" inputmode="numeric" min="0" max="80000" name="v" value="${d.pasos || 0}" aria-label="Pasos" data-foco><button type="button" class="btn" data-dp="500">+500</button><button type="button" class="btn" data-dp="1000">+1.000</button></div>
      <label class="g1">Meta diaria<input type="number" inputmode="numeric" min="1000" max="40000" step="500" name="mt" value="${mt}"></label><div class="pa-s" aria-label="Pasos de la semana">${semPasos(mt)}</div><p class="nota">Miles de pasos por día. La racha sigue desde ${n0(mt / 2)} pasos.</p><div class="fila fin"><button class="btn prim">Guardar</button></div></form>`; };
  abrirPanel({ ancla: $('[data-fk="pasos"]'), ancho: 400, titulo: 'Ajustar pasos', html: html(), montar: (p) => { const f = $('form', p); f.addEventListener('click', (e) => { const b = e.target.closest('[data-dp]'); if (b) f.v.value = clamp((+f.v.value || 0) + +b.dataset.dp, 0, 80000); }); f.addEventListener('submit', (e) => { e.preventDefault(); const v = clamp(Math.round(+f.v.value || 0), 0, 80000), mt = clamp(Math.round((+f.mt.value || 10000) / 100) * 100, 1000, 40000); cerrarPanel(); alReal(); conDeshacer(`Pasos guardados · ${n0(v)}`, () => { d.pasos = v; S.metaPasos = mt; }); }); } });
}

/* ---------- «Ver más»: los pasos de los días anteriores, 14 a la vez ---------- */
function abrirMasPasos(ancla) {
  let fin = VER, sel = VER; const N = 14;
  abrirPanel({ ancla, clase: 'fj-pan mp', ancho: 520, titulo: 'Pasos', html: '<div class="mp-c"><p class="mp-n" aria-live="polite"><b class="num"></b><span></span></p><div class="nav"><button data-mp="-14" aria-label="Días anteriores">' + ic('iz') + '</button><button data-mp="14" aria-label="Días siguientes">' + ic('de') + '</button></div></div><div class="mp-g"></div><div class="mp-p"><p></p><button class="btn" data-mp="ir"></button></div>', montar: (p) => {
    const G = $('.mp-g', p), pinta = () => {
      const D = dias(suma(fin, 1 - N), fin).map((k) => ({ k, v: k < K_INI || k > K_HOY ? null : k === VER ? hoyEs().pasos : dia(k).pasos || 0 })), mt = metaP(), mx = Math.max(mt * 1.12, ...D.map((d) => d.v || 0)), con = D.filter((d) => d.v !== null);
      G.style.setProperty('--mt', mt / mx); G.innerHTML = `<i class="mp-m"><span>Meta ${n0(mt)}</span></i>${D.map((d) => `<button data-k="${d.k}" class="${d.v === null ? 'nada' : d.v >= mt ? 'max' : ''}" aria-pressed="${d.k === sel}"${d.v === null ? ' disabled' : ''} aria-label="${dm(d.k)}: ${d.v === null ? 'sin registro' : n0(d.v) + ' pasos'}"><i style="--h:${(d.v || 0) / mx}"></i><span>${LETRA[fecha(d.k).getDay()]}<b>${+d.k.slice(8)}</b></span></button>`).join('')}`;
      poneT($('.mp-p p', p), con.length ? `Promedio ${n0(prom(con.map((d) => d.v)))} · ${con.filter((d) => d.v >= mt).length} de ${con.length} días en la meta` : 'Sin registro en estos días'); $('[data-mp="-14"]', p).disabled = suma(fin, -N) < K_INI; $('[data-mp="14"]', p).disabled = fin >= K_HOY; dice();
    }, dice = () => { const v = sel === VER ? hoyEs().pasos : dia(sel).pasos || 0; poneT($('.mp-n b', p), n0(v)); poneT($('.mp-n span', p), `${sel === K_HOY ? 'hoy' : `${DSEM[fecha(sel).getDay()].toLowerCase()} ${dm(sel)}`}`); $$('.mp-g button', p).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === sel))); const b = $('[data-mp="ir"]', p); b.hidden = sel === VER; poneT(b, 'Ir a ese día'); };
    p.addEventListener('click', (e) => { const k = e.target.closest('.mp-g button'), b = e.target.closest('[data-mp]'); if (k) { sel = k.dataset.k; dice(); return; } if (!b) return; if (b.dataset.mp === 'ir') { cerrarPanel(); irDia(sel); return; } fin = suma(fin, +b.dataset.mp); if (fin > K_HOY) fin = K_HOY; pinta(); });
    pinta(); if (!reducido()) $$('.mp-g button > i', p).forEach((n, i) => n.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 260, delay: i * 12, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  } });
}
ACC['pasos-mas'] = (b) => abrirMasPasos(b);

/* ---------- el fuego de los macros: la misma llama «Píxel» de Planes de comida (evolucion.js), pero repartida en tres colores. La izquierda es la proteína; el centro, los carbos; la derecha, las grasas.
   Cada parte se enciende de abajo hacia arriba según cuánto se completó; lo que falta queda apagado, en gris ---------- */
const FM_C = { p: ['#5c0f2e', '#b81f55', '#ff4a7f', '#ffb3c8'], c: ['#0c3560', '#1667b5', '#35a8ff', '#b5e1ff'], f: ['#5e4700', '#b88c00', '#ffd02e', '#fff0b0'], x: ['#1d2128', '#262b33', '#30363f', '#3a414b'] };
const fmH = (x, y) => { const f = (v) => v - Math.floor(v); let a = f(x * .1031), b = f(y * .1130); const d = a * (b + 33.33) + b * (a + 33.33); a += d; b += d; return f((a + b) * a * 7.13 + b * 3.7); };
const fmN = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j); return mezcla(mezcla(fmH(i, j), fmH(i + 1, j), u), mezcla(fmH(i, j + 1), fmH(i + 1, j + 1), u), v); };
const fmB = (x, y) => fmN(x, y) * .55 + fmN(x * 2.03 + 7.1, y * 2.03 + 7.1) * .28 + fmN(x * 4.1 + 3.7, y * 4.1 + 3.7) * .17;
class FuegoMacros {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.v = [0, 0, 0]; this.m = [0, 0, 0]; this.t = 11; this.ac = 1; this.col = Object.fromEntries(Object.entries(FM_C).map(([k, L]) => [k, L.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))])); cv.width = 23; cv.height = 28; if (io) io.observe(cv); this.f = (t, dt) => this.cuadro(dt); }
  poner(m) { this.m = m; if (reducido()) { this.v = [...m]; this.dibujar(); return; } if (this.ac >= 1) this.dibujar(); LATEN.add(this.f); arrancar(); }
  cuadro(dt) { if (!this.cv.isConnected) { LATEN.delete(this.f); return; } this.t += dt; this.v = this.v.map((x, i) => x + (this.m[i] - x) * (1 - Math.exp(-dt * 3.4))); this.ac += dt; if (this.ac < 1 / 14 || !seVe(this.cv) || !this.cv.offsetParent) return; this.ac = 0; this.dibujar(); }
  dibujar() {
    const { g, col, v } = this, W = 23, H = 28, base = 3, t = Math.floor(this.t * 14) / 14, D = g.createImageData(W, H), c = 4, tot = prom(v), w = 64 + 12 * tot, h = 94 + 10 * tot, s = 2;
    const pon = (x, y, q, a = 255) => { if (x < 0 || x >= W || y < 0 || y >= H) return; const i = ((H - 1 - y) * W + x) * 4; D.data[i] = q[0]; D.data[i + 1] = q[1]; D.data[i + 2] = q[2]; D.data[i + 3] = a; };
    for (let j = 0; j < H - base; j++) for (let i = 0; i < W; i++) {
      const x = (i - 11) * c, y = j * c, b = y / h, kx = x / w, ky = y / w, k = clamp(b / .85, 0, 1), e = k * k * (3 - 2 * k), A = fmB(kx * 1.5 + s, ky * 1.25 - t * 1.45) - .5, B2 = fmN(s * 3 + t * .5, ky * .6 - t * .85) - .5, u = x / (w * .5) + (A * 1.7 + B2 * 1.2) * e, al = .74 + .5 * fmN(kx * 2.1 + s * 5, t * 1.25), z = b / al, er = fmB(kx * 2.7 + s * 2, ky * 1.5 - t * 2.2), le = 2.1 * Math.max(z + .06, 0) ** .38 * Math.max(1 - z, 0) ** 1.2 - Math.abs(u) + .16 - er * (.22 + z * .95); if (le <= .03) continue;
      /* a qué macro le toca esta parte: el límite entre colores ondula con la llama; arriba se angosta con ella */
      const an = Math.max(.25, 2.1 * Math.max(z + .06, 0) ** .38 * Math.max(1 - z, 0) ** 1.2), q = u / an + (A * .5), m = q < -.27 ? 0 : q < .27 ? 1 : 2, on = v[m] > .015 && (v[m] >= .995 || b < v[m] * .8 + A * .16), te = clamp(Math.floor((le * 1.05 + .22 * (1 - z)) * 2.9), 0, 3); pon(i, j + base, on ? col['pcf'[m]][te] : col.x[te], on ? 255 : 210);
    }
    for (let i = -7; i <= 7; i++) for (let j = 0; j < 2; j++) { const lw = 6 + (j ? 0 : 1); if (Math.abs(i) > lw) continue; const pt = Math.abs(i) >= lw, br = tot > .02 && !pt && fmH(i + 40, j + Math.floor(t * 3)) > .62; pon(11 + i, 1 + j, br ? [150, 60, 40] : pt ? [140, 97, 64] : (i + j + 30) % 3 < 1 ? [59, 36, 31] : [84, 51, 38]); }
    g.putImageData(D, 0, 0);
  }
}

/* ---------- el brazo: entrenó, levanta la mancuerna; no entrenó, queda en el suelo. Se arma con cápsulas y se pasa a puntos, igual que el monito ---------- */
class Brazo {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.e = 0; this.on = null; this.rep = 0; this.f = (t, dt) => this.cuadro(dt); if (ro && !this.ro) { this.ro = new ResizeObserver(() => this.dibujar()); this.ro.observe(cv); } }
  poner(on) { if (on === this.on) return; const nace = this.on === null; this.on = on; if (reducido() || (nace && !on)) { this.e = on ? 1 : 0; this.dibujar(); return; } this.rep = 0; this.t = 0; LATEN.add(this.f); arrancar(); }
  /* al completar: la toma del suelo, la sube, hace una repetición más y se queda arriba. Al deshacer, la deja */
  cuadro(dt) { if (!this.cv.isConnected) { LATEN.delete(this.f); return; } this.t += dt; const u = this.t, k = (a, b) => suave(clamp((u - a) / (b - a), 0, 1)); this.e = this.on ? .34 * k(0, .3) + .66 * k(.3, .85) - .5 * k(1, 1.35) + .5 * k(1.35, 1.85) : Math.min(this.e, 1 - .66 * k(0, .5) - .34 * k(.5, .8)); if (u > (this.on ? 1.9 : .85)) { this.e = this.on ? 1 : 0; LATEN.delete(this.f); } this.dibujar(); }
  dibujar() {
    const W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H) return; const r = Math.min(3, (devicePixelRatio || 1) * (typeof Z === 'number' ? Z : 1)), g = this.g, cw = Math.round(W * r), ch = Math.round(H * r); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
    const e = this.e, a = clamp(e / .34, 0, 1), b = clamp((e - .34) / .66, 0, 1), m = (p, q, s) => p.map((v, i) => mezcla(mezcla(v, q[i], a), s[i], b)), S = m([10, 6], [13, 10], [7, 21.500]), M = m([13.500, 29], [30.500, 31], [26, 9.500]), P = b > 0 ? M : [30.500, 31]; if (b > 0) M[0] += Math.sin(b * Math.PI) * 5;
    const l = 13.800, dx = M[0] - S[0], dy = M[1] - S[1], d = Math.min(Math.hypot(dx, dy) || .01, l * 1.99), h = Math.sqrt(Math.max(0, l * l - d * d / 4)), C = [(S[0] + M[0]) / 2 - dy / d * h, (S[1] + M[1]) / 2 + dx / d * h], L = [], cap = (p, q, r1, r2, c) => L.push([p[0], p[1], q[0], q[1], r1, r2, c]), en = (p, q, t) => [mezcla(p[0], q[0], t), mezcla(p[1], q[1], t)];
    /* discos de atrás hacia adelante; el agarre queda dentro de la mano */
    cap([1.500, 36.300], [43, 36.300], .5, .5, 'suelo'); cap([P[0] - 9, P[1]], [P[0] + 9, P[1]], 1.05, 1.05, 'barra'); [-1, 1].forEach((s) => { cap([P[0] + s * 6.300, P[1] - 2.900], [P[0] + s * 6.300, P[1] + 2.900], 1.700, 1.700, 'disco'); cap([P[0] + s * 9.300, P[1] - 1.700], [P[0] + s * 9.300, P[1] + 1.700], 1.450, 1.450, 'disco2'); });
    cap(S, C, 4, 3.200, 'piel'); const nx = (C[1] - S[1]) / l, ny = -(C[0] - S[0]) / l, mu = 1.600 + 2.900 * b, B = en(S, C, .52); cap([B[0] + nx * mu * .62 - (C[0] - S[0]) * .12, B[1] + ny * mu * .62 - (C[1] - S[1]) * .12], [B[0] + nx * mu * .62 + (C[0] - S[0]) * .12, B[1] + ny * mu * .62 + (C[1] - S[1]) * .12], 3.200 + 1.100 * b, 3.200 + 1.100 * b, 'piel');
    cap(C, M, 3.700, 2.500, 'piel'); const an = en(C, M, .3); cap(an, en(C, M, .5), 3.600, 3.100, 'piel'); cap([M[0] - 1.300, M[1]], [M[0] + 1.300, M[1]], 2.700, 2.700, 'mano'); cap([S[0] - 5, S[1] + 1.500], en(S, C, .16), 5.200, 4.500, 'manga'); cap([S[0] + (C[0] - S[0]) * .3 - nx * -3.600, S[1] + (C[1] - S[1]) * .3 - ny * -3.600], [S[0] + (C[0] - S[0]) * .3 - nx * 3.600, S[1] + (C[1] - S[1]) * .3 - ny * 3.600], .800, .800, 'puno');
    [-1.900, 0, 1.900].forEach((x) => cap([M[0] + x, M[1] - 1.200], [M[0] + x, M[1] + 1], .850, .850, 'dedo'));
    const q = 1.080, k = Math.min(W / 45, H / 38), ox = (W - 45 * k) / 2, oy = H - 38 * k, COL = { piel: [.79, .54, .38], mano: [.88, .65, .49], manga: [.894, .341, .239], puno: [1, .69, .4], dedo: [1, .8, .64], barra: [.62, .67, .74], disco: [.36, .56, 1], disco2: [.23, .4, .85], suelo: [.36, .4, .46] }; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    for (let y = 0; y < 38; y += q) for (let x = 0; x < 45; x += q) for (let i = L.length - 1; i >= 0; i--) { const o = L[i], vx = o[2] - o[0], vy = o[3] - o[1], D2 = vx * vx + vy * vy, u = D2 ? clamp(((x - o[0]) * vx + (y - o[1]) * vy) / D2, 0, 1) : 0, A = x - o[0] - vx * u, E = y - o[1] - vy * u, ra = o[4] + (o[5] - o[4]) * u; if (A * A + E * E <= ra * ra) { const lu = .9 - .24 * E / ra - .14 * A / ra; g.fillStyle = `rgb(${COL[o[6]].map((v) => Math.round(Math.min(1, v * lu) * 255)).join()})`; g.beginPath(); g.arc(ox + x * k, oy + y * k, q * k * .47, 0, 7); g.fill(); break; } }
  }
}
