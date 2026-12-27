'use strict';
/* ============================================================
   COMIDAS: anotar, cambiar y borrar; estación rápida con buscador, rápidos y porciones
   ============================================================ */
const M7 = { tab: null, abre: null, edR: null };
const sinTilde = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function repintarComidas() { pintarCuerpo(); pintarBarra(); pintaCajon(); }
/* ---------- agregar, cambiar y borrar comidas ---------- */
function agregarComida(it, b, quieto) {
  const d = dia(), antesT = foto(); d.comidas.push({ id: nid(), n: it.n, k: Math.round(+it.k || 0), p: Math.round(+it.p || 0), c: Math.round(+it.c || 0), f: Math.round(+it.f || 0), b, x: +it.x || 1, e: !!it.e });
  guardar(); repintarComidas();
  if (!quieto) avisar(`${it.n} · ${nomB(b)}`, volver(antesT));
}
function borrarComida(id) {
  const d = dia(), antesT = foto(), it = d.comidas.find((x) => x.id === id); if (!it) return;
  d.comidas = d.comidas.filter((x) => x.id !== id); guardar(); repintarComidas();
  avisar(`«${it.n}» eliminado`, volver(antesT));
}
/* diccionario local editable: kcal, proteína, carbos, grasas por porción común (valores aproximados) */
const DIC = { huevo: [78, 6, 1, 5], pollo: [165, 31, 0, 4], ave: [165, 31, 0, 4], pechuga: [165, 31, 0, 4], arroz: [205, 4, 45, 0], palta: [120, 2, 6, 11], pan: [270, 8, 56, 2], marraqueta: [270, 8, 56, 2], platano: [105, 1, 27, 0], yogur: [100, 9, 12, 2], leche: [120, 8, 12, 5], avena: [150, 5, 27, 3], queso: [110, 7, 0, 9], ensalada: [60, 2, 8, 2], manzana: [95, 0, 25, 0], atun: [120, 26, 0, 1], jamon: [45, 7, 1, 2], te: [2, 0, 0, 0], cafe: [5, 0, 1, 0], carne: [250, 26, 0, 15], fideos: [220, 8, 43, 1], tallarines: [220, 8, 43, 1], papas: [160, 4, 37, 0], lentejas: [230, 18, 40, 1], porotos: [225, 15, 40, 1], nueces: [185, 4, 4, 18], almendras: [165, 6, 6, 14], galletas: [140, 2, 20, 6], tomate: [22, 1, 5, 0], salmon: [210, 23, 0, 13], merluza: [110, 22, 0, 2], quinoa: [220, 8, 39, 4], proteina: [120, 24, 3, 2], whey: [120, 24, 3, 2], milo: [80, 1, 15, 1], mantequilla: [100, 0, 0, 11], mani: [165, 7, 6, 14] };
function interpretar(txt) {
  const t = txt.trim(); if (!t) return null;
  const rp = S.rapidos.find((q) => sinTilde(q.n) === sinTilde(t)); if (rp) return { ...rp, e: false };
  const tok = t.split(/\s+/), num = (s) => parseFloat(s.replace(',', '.'));
  const rk = tok.find((x) => /^\d+([.,]\d+)?$/.test(x) && num(x) >= 15 && !/^\d+([.,]\d+)?[pcg]$/i.test(x));
  const suf = (l) => { const x = tok.find((y) => new RegExp(`^\\d+([.,]\\d+)?${l}$`, 'i').test(y)); return x ? num(x) : null; };
  const p = suf('p'), c = suf('c'), g = suf('g');
  if (rk || p != null || c != null || g != null) {
    const nom = tok.filter((x) => !/^\d+([.,]\d+)?[pcg]?$/i.test(x)).join(' ');
    const k = rk ? num(rk) : Math.round(4 * (p || 0) + 4 * (c || 0) + 9 * (g || 0));
    return { n: nom ? nom[0].toUpperCase() + nom.slice(1) : 'Comida', k, p: p || 0, c: c || 0, f: g || 0, e: false };
  }
  let q = 1, sumo = [0, 0, 0, 0], hubo = false;
  for (const w of tok) {
    const s = sinTilde(w);
    if (/^(\d+([.,]\d+)?|½|1\/2|medio|media|un|una|dos|tres)$/.test(s)) { q = { '½': .5, '1/2': .5, medio: .5, media: .5, un: 1, una: 1, dos: 2, tres: 3 }[s] ?? num(s); continue; }
    const base = DIC[s] || DIC[s.replace(/es$/, '')] || DIC[s.replace(/s$/, '')];
    if (base) { sumo = sumo.map((v, i) => v + base[i] * q); hubo = true; q = 1; }
  }
  if (!hubo) return null;
  return { n: t[0].toUpperCase() + t.slice(1), k: Math.round(sumo[0]), p: Math.round(sumo[1]), c: Math.round(sumo[2]), f: Math.round(sumo[3]), e: true };
}
const barraMac = (m) => { const tot = (m.p * 4 + m.c * 4 + m.f * 9) || 1; return `<span class="it-bar" aria-hidden="true"><i style="flex:${m.p * 4 / tot};background:var(--verde)"></i><i style="flex:${m.c * 4 / tot};background:var(--naranja)"></i><i style="flex:${m.f * 9 / tot};background:var(--grasa)"></i></span>`; };
const POR = [[.5, '½×'], [1, '1×'], [1.5, '1½×'], [2, '2×']];
function pintaCajon() {
  const p = $('.panel.estacion-p'); if (!p) return;
  const d = dia(), m = macros(d), foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
  $('.ce-res', p).innerHTML = `<b>${n0(m.k)}</b> / ${n0(metaDia().k)} kcal · <b>${n0(m.p)}</b> / ${n0(metaDia().p)} g P · ${n0(m.c)} C · ${n0(m.f)} G`;
  $$('[data-tab]', p).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === M7.tab)));
  $('.ce-rap', p).innerHTML = (M7.edR ? (() => { const q = M7.edR === 'nuevo' ? { n: '', k: '', p: '', c: '', f: '' } : S.rapidos.find((x) => x.id === M7.edR); return `<div class="rp-form"><input data-rf="n" value="${esc(q.n)}" placeholder="Nombre" aria-label="Nombre" maxlength="40" data-fk="rfn">${['k', 'p', 'c', 'f'].map((k) => `<label>${{ k: 'kcal', p: 'P', c: 'C', f: 'G' }[k]}<input type="number" inputmode="numeric" data-rf="${k}" value="${q[k]}" min="0" max="3000"></label>`).join('')}<div class="fila">${M7.edR !== 'nuevo' ? '<button class="chip" data-op="rp-borra">Eliminar</button>' : ''}<span class="hueco"></span><button class="chip" data-op="rp-no">Cancelar</button><button class="btn prim" data-op="rp-ok">Guardar</button></div></div>`; })() : '') +
    S.rapidos.map((q) => `<div class="rap-i"><button class="rp-b" data-rap="${q.id}" data-fk="rp${q.id}"><b>${esc(q.n)}</b><span>${n0(q.k)} kcal · ${n0(q.p)} g P</span></button><button class="rp-ed" data-edr="${q.id}" aria-label="Editar ${esc(q.n)}">${ic('lapiz')}</button></div>`).join('');
  $('.ce-lista', p).innerHTML = bloquesDe().map(({ id: b, n, h }) => {
    const it = d.comidas.filter((x) => x.b === b); if (!it.length && b !== M7.tab) return '';
    return `<div class="ce-g${b === M7.tab ? ' act' : ''}"><p class="rot">${esc(n)}${h ? ` · ${h}` : ''}${it.length ? ` · ${n0(macros({ comidas: it }).k)} kcal` : ''}</p>${it.length ? it.map((x) => { const mm = macros({ comidas: [x] }), ab = M7.abre === x.id; return `<div class="it7${ab ? ' abierto' : ''}" data-id="${x.id}">
        <button class="it-cab" data-op="abre" data-fk="ia${x.id}" aria-expanded="${ab}"><span class="it-n">${esc(x.n)}${x.e ? ' <em class="est">~est.</em>' : ''}</span><span class="it-k">${n0(mm.k)} kcal · ${n0(mm.p)} P</span>${barraMac(mm)}</button>
        <div class="seg it-por" role="radiogroup" aria-label="Porción">${POR.map(([v, t]) => `<button role="radio" aria-checked="${porcion(x) === v}" data-por="${v}" data-fk="po${x.id}${v}">${t}</button>`).join('')}</div>
        <button class="fle" data-op="estrella" aria-label="Guardar en tus rápidos" title="Guardar en tus rápidos">${ic('estrella')}</button><button class="fle" data-op="borra" aria-label="Eliminar ${esc(x.n)}">${ic('x')}</button>
        ${ab ? `<div class="it-ed">${['k', 'p', 'c', 'f'].map((k) => `<label>${{ k: 'kcal', p: 'Proteína', c: 'Carbos', f: 'Grasas' }[k]}<input type="number" inputmode="numeric" min="0" max="3000" data-campo="${k}" value="${x[k]}" data-fk="ie${x.id}${k}"></label>`).join('')}</div>` : ''}</div>`; }).join('') : '<p class="nota">Nada anotado aún. Usa la barra o un rápido.</p>'}</div>`;
  }).join('');
  if (foco) { const f = $(`[data-fk="${foco}"]`, p); if (f) f.focus({ preventScroll: true }); }
}
function abrirEstacion(b) {
  M7.tab = b || bloqueAhora(); M7.abre = null; M7.edR = null;
  const d = dia();
  abrirPanel({ ancla: null, clase: 'cajon estacion-p', ancho: 470, titulo: 'Anotar comida', sub: VER === K_HOY ? 'Hoy' : dm(VER), html: `<div class="ce-top"><div class="ce-res" aria-live="polite"></div><span class="hueco"></span><button class="mini" data-cp="escanear">${ic('camara')} Escanear</button></div>
    <div class="seg ce-tabs" role="tablist" aria-label="Comida">${bloquesDe().map(({ id: k, n }) => `<button role="tab" data-tab="${k}">${n}</button>`).join('')}</div>
    <form class="ce-barra" autocomplete="off"><input class="ce-in" placeholder="Busca o escribe: «2 huevos», «pollo arroz 520 45p 55c 12g»" aria-label="Agregar comida" maxlength="80" data-foco><button class="btn prim">Agregar</button></form>
    <div class="ce-sug" role="listbox" aria-label="Sugerencias" hidden></div>
    <div class="ce-sec"><span class="rot">Tus rápidos</span><span class="hueco"></span><button class="mini" data-op="ayer">${ic('repetir')} Repetir ayer</button><button class="mini" data-op="nuevo-r">${ic('mas')} Nuevo</button></div>
    <div class="ce-rap"></div><div class="ce-sec"><span class="rot">${VER === K_HOY ? 'Hoy' : 'Ese día'}</span></div><div class="ce-lista"></div>`, montar: (p) => {
    pintaCajon();
    const inp = $('.ce-in', p), sug = $('.ce-sug', p);
    const sugiere = () => {
      const q = sinTilde(inp.value.trim()); if (q.length < 2) { sug.hidden = true; return; }
      const r = S.rapidos.filter((x) => sinTilde(x.n).includes(q)).slice(0, 4), pr = interpretar(inp.value);
      sug.innerHTML = r.map((x) => `<button role="option" data-rap="${x.id}"><b>${esc(x.n)}</b><span>${n0(x.k)} kcal · ${n0(x.p)} P</span></button>`).join('') + (pr && !r.some((x) => x.n === pr.n) ? `<p class="nota">${pr.e ? '~est. ' : ''}Se anotará: <b>${esc(pr.n)}</b> · ${n0(pr.k)} kcal · ${n0(pr.p)} P · ${n0(pr.c)} C · ${n0(pr.f)} G</p>` : '') + (!r.length && !pr ? '<p class="nota">No la reconozco: agrega las calorías, por ejemplo «sopa 250».</p>' : '');
      sug.hidden = false;
    };
    inp.addEventListener('input', sugiere);
    $('.ce-barra', p).addEventListener('submit', (e) => { e.preventDefault(); const it = interpretar(inp.value); if (!it) { sugiere(); return; } agregarComida(it, M7.tab); inp.value = ''; sug.hidden = true; inp.focus(); });
    p.addEventListener('click', (e) => {
      const bt = e.target.closest('button'); if (!bt) return; const it7 = bt.closest('.it7'), id = it7 && it7.dataset.id, x = id && d.comidas.find((y) => y.id === id);
      if (bt.dataset.tab) { M7.tab = bt.dataset.tab; pintaCajon(); }
      else if (bt.dataset.rap) { const q = S.rapidos.find((y) => y.id === bt.dataset.rap); if (q) { agregarComida(q, M7.tab); inp.value = ''; sug.hidden = true; } }
      else if (bt.dataset.edr) { M7.edR = bt.dataset.edr; pintaCajon(); const f = $('[data-rf="n"]', p); if (f) f.focus(); }
      else if (bt.dataset.op === 'nuevo-r') { M7.edR = 'nuevo'; pintaCajon(); $('[data-rf="n"]', p).focus(); }
      else if (bt.dataset.op === 'rp-no') { M7.edR = null; pintaCajon(); }
      else if (bt.dataset.op === 'rp-ok') {
        const v = (k) => $(`[data-rf="${k}"]`, p).value, n = v('n').trim(); if (!n) { $('[data-rf="n"]', p).focus(); return; }
        const nuevo = { n, k: Math.round(+v('k') || 0), p: Math.round(+v('p') || 0), c: Math.round(+v('c') || 0), f: Math.round(+v('f') || 0) };
        if (M7.edR === 'nuevo') S.rapidos.unshift({ id: nid('q'), corto: '', ...nuevo }); else Object.assign(S.rapidos.find((y) => y.id === M7.edR), nuevo);
        M7.edR = null; guardar(); repintarComidas(); avisar(`Rápido guardado · ${n}`);
      }
      else if (bt.dataset.op === 'rp-borra') { const antesT = foto(), q = S.rapidos.find((y) => y.id === M7.edR); S.rapidos = S.rapidos.filter((y) => y.id !== M7.edR); M7.edR = null; guardar(); repintarComidas(); avisar(`«${q.n}» quitado de tus rápidos`, volver(antesT)); }
      else if (bt.dataset.op === 'ayer') {
        const ay = dia(suma(VER, -1)).comidas.filter((y) => y.b === M7.tab);
        if (!ay.length) { avisar(`Ayer no hubo ${nomB(M7.tab).toLowerCase()} anotado`); return; }
        const antesT = foto(); ay.forEach((y) => d.comidas.push({ ...y, id: nid() })); guardar(); repintarComidas(); avisar(`${nomB(M7.tab)} de ayer repetido`, volver(antesT));
      }
      else if (bt.dataset.op === 'abre' && x) { M7.abre = M7.abre === id ? null : id; pintaCajon(); }
      else if (bt.dataset.por && x) { x.x = +bt.dataset.por; guardar(); repintarComidas(); }
      else if (bt.dataset.op === 'estrella' && x) { if (S.rapidos.some((q) => q.n === x.n)) { avisar('Ya está en tus rápidos'); return; } S.rapidos.unshift({ id: nid('q'), n: x.n, k: x.k, p: x.p, c: x.c, f: x.f, corto: '' }); guardar(); pintaCajon(); avisar(`«${x.n}» guardado en tus rápidos`); }
      else if (bt.dataset.op === 'borra' && x) borrarComida(id);
    });
    p.addEventListener('change', (e) => { const k = e.target.dataset.campo; if (!k) return; const x = d.comidas.find((y) => y.id === e.target.closest('.it7').dataset.id); x[k] = clamp(Math.round(+e.target.value || 0), 0, 3000); x.e = false; guardar(); repintarComidas(); });
  } });
}
