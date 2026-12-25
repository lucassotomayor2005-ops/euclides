'use strict';
/* ============================================================
   PLANES DE COMIDA: crear, editar, asignar a la semana, aplicar a hoy y compartir
   plan = { id, n, desc, obj, k, p, c, f, img?, trazo, tono, bl: [{ id, n, h, it: [{ n, k, p, c, f, x }] }] }   (x = porción: .5, 1, 1.5 o 2)
   ============================================================ */
const com = (n, k, p, c, f, x = 1) => ({ n, k, p, c, f, x });
function planesDemo() {
  return [
    { id: 'pl-d', n: 'Definición 1.800 kcal', desc: 'Déficit con proteína alta y 4 comidas.', obj: 'deficit', k: 1800, p: 165, c: 190, f: 60, trazo: 'plato', tono: ['#143036', '#0f171c'], bl: [
      { id: 'pd1', n: 'Desayuno', h: '08:30', it: [com('Avena con yogur y fruta', 420, 30, 55, 9)] }, { id: 'pd2', n: 'Almuerzo', h: '13:30', it: [com('Arroz con pollo y ensalada', 640, 58, 68, 16)] },
      { id: 'pd3', n: 'Once', h: '18:00', it: [com('Pan integral con huevos y palta', 420, 27, 38, 18)] }, { id: 'pd4', n: 'Colación', h: '22:00', it: [com('Yogur proteico', 160, 25, 12, 2), com('Atún al agua', 120, 26, 0, 1)] }] },
    { id: 'pl-e', n: 'Día de entreno intenso', desc: 'Más carbohidratos antes y después de entrenar.', obj: 'volumen', k: 2700, p: 165, c: 330, f: 80, trazo: 'barra', tono: ['#33271a', '#17130f'], bl: [
      { id: 'pe1', n: 'Desayuno', h: '08:00', it: [com('Avena con plátano y maní', 560, 24, 78, 18)] }, { id: 'pe2', n: 'Almuerzo', h: '13:00', it: [com('Fideos con carne molida', 760, 52, 92, 20)] },
      { id: 'pe3', n: 'Pre-entreno', h: '17:00', it: [com('Pan con mermelada y plátano', 340, 9, 72, 3)] }, { id: 'pe4', n: 'Post-entreno', h: '19:30', it: [com('Batido de proteína con leche', 300, 34, 28, 6)] },
      { id: 'pe5', n: 'Cena', h: '21:30', it: [com('Salmón con papas', 640, 44, 52, 28)] }] },
    { id: 'pl-l', n: 'Día liviano', desc: 'Para descansar: menos carbohidratos, igual proteína.', obj: 'deficit', k: 1650, p: 160, c: 140, f: 58, trazo: 'hoja', tono: ['#1c2b24', '#111815'], bl: [
      { id: 'pv1', n: 'Desayuno', h: '09:30', it: [com('Huevos con tostada y quesillo', 410, 34, 30, 17)] }, { id: 'pv2', n: 'Almuerzo', h: '14:00', it: [com('Merluza con papas y verduras', 580, 60, 48, 15)] },
      { id: 'pv3', n: 'Cena', h: '20:30', it: [com('Ensalada con pollo y lentejas', 650, 64, 60, 18)] }] },
  ];
}
const plan = (id) => C().planes.find((x) => x.id === id);
const sumaIt = (L) => macros({ comidas: L }), sumaPlan = (x) => sumaIt(x.bl.flatMap((b) => b.it));
const planDe = (k = VER) => plan(C().semanaP[(fecha(k).getDay() + 6) % 7]);

VISTAS.planes = {
  montar(el) {
    el.innerHTML = `<section class="cp-s ru-cal pl-cal" aria-label="Planes de la semana"><div class="cp-cab"><h2>Semana de comidas</h2><span class="nota">Arrastra un plan a un día, o tócalo para elegir</span><span class="hueco"></span><button class="mini" data-cp="bloques" data-fk="pl-bl" aria-haspopup="dialog">Editar comidas / horarios de hoy</button></div><div class="ru-7"></div></section>
      <section class="cp-s pl-mis" aria-label="Mis planes"><div class="cp-cab"><h2>Mis planes</h2><span class="nota pl-n"></span><span class="hueco"></span><button class="mini" data-cp="duo-importar" data-fk="pl-imp" aria-haspopup="dialog">Importar</button><button class="mini" data-cp="pl-nuevo" data-fk="pl-nuevo" aria-haspopup="dialog">${ic('mas')} Nuevo plan</button></div><div class="pl-g"></div></section>`;
    const g = $('.pl-g', el), s7 = $('.ru-7', el);
    g.addEventListener('dragstart', (e) => { const c = e.target.closest('[data-pid]'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.pid); e.dataTransfer.effectAllowed = 'copy'; s7.classList.add('recibe'); });
    g.addEventListener('dragend', () => { s7.classList.remove('recibe'); $$('.encima', s7).forEach((x) => x.classList.remove('encima')); });
    s7.addEventListener('dragover', (e) => { const d = e.target.closest('[data-i]'); if (!d) return; e.preventDefault(); $$('.encima', s7).forEach((x) => x !== d && x.classList.remove('encima')); d.classList.add('encima'); });
    s7.addEventListener('drop', (e) => { const d = e.target.closest('[data-i]'), id = e.dataTransfer.getData('text/plain'); if (!d || !plan(id)) return; e.preventDefault(); asignarPlan(+d.dataset.i, id); });
  },
  pintar() {
    const el = $('#cp-planes'), ks = semDe(VER), P = C().planes;
    $('.ru-7', el).innerHTML = ks.map((k, i) => { const x = plan(C().semanaP[i]), hoy = k === K_HOY, ap = hoy && dia(k).plan === (x && x.id); return `<button class="d7${x ? ' e-pendiente' : ' e-nada'}${hoy ? ' hoy' : ''}" data-cp="pl-dia" data-i="${i}" data-fk="p7-${i}" aria-haspopup="dialog" aria-label="${DIAS7[i]} ${fecha(k).getDate()}: ${x ? esc(x.n) : 'sin plan'}"><span class="d7-d">${L7[i]} <small>${fecha(k).getDate()}</small></span><b>${x ? esc(x.n) : 'Sin plan'}</b><span class="d7-e">${x ? `${n0(x.k)} kcal${ap ? ' · aplicado' : ''}` : 'Elegir'}</span></button>`; }).join('');
    $('.pl-n', el).textContent = `${P.length} ${pl(P.length, 'plan', 'planes')}`;
    $('.pl-g', el).innerHTML = P.map((x) => { const m = sumaPlan(x), ap = dia(K_HOY).plan === x.id; return `<article class="tj tj-pl" draggable="true" data-pid="${x.id}">${portadaHTML(x)}<div class="tj-b"><b>${esc(x.n)}</b><span class="nota">${OBJETIVOS[x.obj].n} · meta ${n0(x.k)} kcal · ${x.bl.length} ${pl(x.bl.length, 'comida', 'comidas')}</span>
        <p class="pc-m"><b class="num">${n0(m.k)}</b> kcal cargadas · ${n0(m.p)} P · ${n0(m.c)} C · ${n0(m.f)} G</p>
        <ul class="pc-b">${x.bl.map((b) => `<li><span class="mono">${b.h || '—'}</span><span>${esc(b.n)}</span><b>${b.it.length ? n0(sumaIt(b.it).k) : '—'}</b></li>`).join('')}</ul>
        <div class="fila"><button class="btn prim" data-cp="pl-aplicar" data-id="${x.id}" data-fk="pa-${x.id}">${ap ? 'Aplicado hoy' : 'Aplicar al día de hoy'}</button><button class="btn" data-cp="pl-editar" data-id="${x.id}" data-fk="pe-${x.id}" aria-haspopup="dialog">Editar</button><button class="btn" data-cp="pl-compartir" data-id="${x.id}" data-fk="ps-${x.id}" aria-haspopup="dialog">Compartir plan</button></div></div></article>`; }).join('') || '<p class="nota">Aún no tienes planes. Crea uno con tus comidas de siempre.</p>';
    cargarPortadas(el);
  },
};
function asignarPlan(i, id) { conDeshacer(id ? `${DIAS7[i]}: ${plan(id).n}` : `${DIAS7[i]} sin plan`, () => { if (id) C().semanaP[i] = id; else delete C().semanaP[i]; }); }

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

/* ---------- editor ---------- */
function planNuevo() { const m = metaObjetivo(); return { id: nid('pl'), n: '', desc: '', obj: m.obj, k: m.k, p: m.p, c: m.c, f: m.f, trazo: 'plato', tono: TONOS[C().planes.length % TONOS.length], bl: C().bloques.map((b) => ({ id: nid('b'), n: b.n, h: b.h, it: [] })) }; }
/* «borrador» sirve para volver del escáner con la comida leída sin perder lo escrito */
function editarPlan(orig, esNuevo, borrador, abierto = null) {
  const x = borrador || JSON.parse(JSON.stringify(orig)); let ab = abierto;
  abrirPanel({ ancla: null, clase: 'centro ed-p pl-e', ancho: 1060, titulo: esNuevo ? 'Nuevo plan de comida' : 'Editar plan', html: '<div class="ed-g"><div class="ed-i"></div><div class="ed-d"></div></div>', montar: (p) => {
    const I = $('.ed-i', p), D = $('.ed-d', p);
    const pintaI = () => { I.innerHTML = `${campoPortada(x)}<div class="cp-form"><label>Nombre<input data-r="n" value="${esc(x.n)}" maxlength="40" placeholder="Ej.: Definición 1.800 kcal" data-foco></label><label>Descripción<input data-r="desc" value="${esc(x.desc || '')}" maxlength="90"></label></div><div class="fila">${`<div class="seg" role="group" aria-label="Objetivo">${Object.entries(OBJETIVOS).map(([k, o]) => `<button type="button" data-ob="${k}" aria-pressed="${k === x.obj}">${o.n}</button>`).join('')}</div>`}</div>
      <div class="cp-form g2">${[['k', 'Meta (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carbos (g)'], ['f', 'Grasas (g)']].map(([k, n]) => `<label>${n}<input type="number" inputmode="numeric" min="0" max="8000" data-r="${k}" value="${x[k]}"></label>`).join('')}</div>
      <div class="fila fin">${esNuevo ? '' : '<button class="chip" data-a="borrar">Eliminar</button>'}<span class="hueco"></span><button class="btn prim" data-a="guardar">Guardar plan</button></div>`; cargarPortadas(I); };
    const items = (b) => `<div class="eb-it">${b.it.map((q, j) => `<div class="pi" data-j="${j}"><span class="pi-n">${esc(q.n)}</span><span class="nota">${n0(q.k * q.x)} kcal · ${n0(q.p * q.x)} P</span><select data-x aria-label="Porción de ${esc(q.n)}">${POR.map(([v, t]) => `<option value="${v}"${v === q.x ? ' selected' : ''}>${t}</option>`).join('')}</select><button type="button" class="x" data-a="saca" aria-label="Quitar ${esc(q.n)}">${ic('x')}</button></div>`).join('')}
      ${ab === b.id ? `<form class="pi-f"><input class="pi-in" placeholder="Escribe: «2 huevos» o «pollo 520 45p 55c 12g»" maxlength="80" aria-label="Agregar comida a ${esc(b.n)}"><button class="btn">Agregar</button><button type="button" class="ico-b" data-a="scan" aria-label="Escanear" title="Escanear">${ic('escaner')}</button></form><div class="pi-r">${S.rapidos.slice(0, 8).map((q) => `<button type="button" class="chip" data-rapi="${q.id}">${esc(q.corto || q.n)} <small>${n0(q.k)}</small></button>`).join('')}</div>` : `<button type="button" class="mini" data-a="abre">${ic('mas')} Agregar comida</button>`}</div>`;
    const pintaD = () => { const m = sumaPlan(x); D.innerHTML = `<div class="cp-cab"><h3>Comidas · ${x.bl.length}</h3><span class="nota">${n0(m.k)} de ${n0(x.k)} kcal · ${n0(m.p)} de ${n0(x.p)} g de proteína</span><span class="hueco"></span><button class="mini" data-a="mas-b"${x.bl.length >= 8 ? ' disabled' : ''}>${ic('mas')} Bloque</button></div><ul class="eb-l pl-l2">${filasBloques(x.bl, items)}</ul>`; editorBloques(D, x.bl, { al: () => {}, pinta: pintaD }); };
    pintaI(); pintaD(); conectarPortada(p, x, pintaI);
    const pon = (b, it) => { b.it.push(com(it.n, Math.round(+it.k || 0), Math.round(+it.p || 0), Math.round(+it.c || 0), Math.round(+it.f || 0), it.x || 1)); pintaD(); const i = $('.pi-in', D); if (i) i.focus(); };
    I.addEventListener('input', (e) => { const k = e.target.dataset.r; if (k) x[k] = ['n', 'desc'].includes(k) ? e.target.value : clamp(Math.round(+e.target.value || 0), 0, 8000); if (k === 'k' || k === 'p') pintaD(); });
    D.addEventListener('submit', (e) => { e.preventDefault(); const i = $('.pi-in', D), it = interpretar(i.value); if (!it) { avisar('No la reconozco: agrega las calorías, por ejemplo «sopa 250»'); i.focus(); return; } pon(x.bl.find((b) => b.id === ab), it); });
    D.addEventListener('change', (e) => { if (e.target.dataset.x === undefined) return; const li = e.target.closest('.eb'); x.bl[+li.dataset.i].it[+e.target.closest('.pi').dataset.j].x = +e.target.value; pintaD(); });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const li = b.closest('.eb'), bl = li && x.bl[+li.dataset.i], a = b.dataset.a;
      if (b.dataset.ob) { x.obj = b.dataset.ob; const s = metaObjetivo(x.obj); Object.assign(x, { k: s.k, p: s.p, c: s.c, f: s.f }); pintaI(); pintaD(); $(`[data-ob="${x.obj}"]`, I).focus(); }
      else if (b.dataset.rapi) pon(bl, S.rapidos.find((q) => q.id === b.dataset.rapi));
      else if (a === 'abre') { ab = bl.id; pintaD(); $('.pi-in', D).focus(); }
      else if (a === 'saca') { bl.it.splice(+b.closest('.pi').dataset.j, 1); pintaD(); }
      else if (a === 'mas-b') { x.bl.push({ ...nuevoBloque(x.bl), it: [] }); pintaD(); const n = $$('.eb-n', D); n[n.length - 1].focus(); n[n.length - 1].select(); }
      else if (a === 'scan') abrirEscaner('eti', { titulo: `Para «${bl.n}»`, al: (it) => { bl.it.push(com(it.n, it.k, it.p, it.c, it.f, it.x || 1)); editarPlan(orig, esNuevo, x, ab); }, cancelar: () => editarPlan(orig, esNuevo, x, ab) });
      else if (a === 'borrar') { cerrarPanel(); conDeshacer(`«${orig.n}» eliminado`, () => { C().planes = C().planes.filter((q) => q.id !== x.id); Object.keys(C().semanaP).forEach((k) => { if (C().semanaP[k] === x.id) delete C().semanaP[k]; }); }); }
      else if (a === 'guardar') { if (!x.n.trim()) { $('[data-r="n"]', p).focus(); avisar('Ponle un nombre al plan'); return; } if (!x.k) { $('[data-r="k"]', p).focus(); avisar('Falta la meta de calorías'); return; } cerrarPanel(); conDeshacer(`«${x.n}» guardado`, () => { const j = C().planes.findIndex((q) => q.id === x.id); if (j >= 0) C().planes[j] = x; else C().planes.unshift(x); }); }
    });
  } });
}
Object.assign(ACC, {
  'pl-nuevo': () => editarPlan(planNuevo(), true), 'pl-editar': (b) => editarPlan(plan(b.dataset.id)), 'pl-aplicar': (b) => aplicarPlan(b.dataset.id, b), 'pl-compartir': (b) => abrirCompartir('plan', b.dataset.id),
  'pl-dia': (b) => { const i = +b.dataset.i, act = C().semanaP[i], hoy = semDe(VER)[i] === K_HOY;
    abrirPanel({ ancla: b, ancho: 320, titulo: `Comidas del ${DIAS7[i].toLowerCase()}`, html: `<div class="cp-form"><label>Plan<select data-foco><option value="">Sin plan</option>${C().planes.map((x) => `<option value="${x.id}"${x.id === act ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>${hoy && act ? '<div class="fila fin"><button class="btn prim" data-a>Aplicar al día de hoy</button></div>' : ''}`, montar: (p) => { $('select', p).addEventListener('change', (e) => { cerrarPanel(); asignarPlan(i, e.target.value); }); const a = $('[data-a]', p); if (a) a.addEventListener('click', () => { cerrarPanel(true); aplicarPlan(act, b); }); } }); },
});
