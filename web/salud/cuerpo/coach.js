'use strict';
/* ============================================================
   MONA (antes «Coach IA»): lee tus datos de hoy y propone acciones que se aplican con un botón
   Con servidor: POST /coach { tipo: 'pregunta', texto, contexto }. Sin servidor: reglas locales con tus datos reales (no inventa respuestas).
   respuesta = { x: texto, op: [{ t: etiqueta, a: acción, d: datos }] }
   ============================================================ */
const CO_LISTA = [['Yogur proteico', 140, 20, 12, 1], ['Atún al agua con galletas de agua', 190, 27, 14, 2], ['Huevos revueltos (2)', 156, 12, 1, 11], ['Batido de proteína con leche', 240, 32, 20, 4], ['Pan integral con palta y pavo', 290, 18, 30, 11], ['Arroz con pollo', 420, 38, 48, 7], ['Plátano', 105, 1, 27, 0], ['Manzana', 95, 0, 25, 0], ['Quesillo con tomate', 120, 13, 6, 5], ['Clara de huevo con avena', 210, 20, 27, 3]].map(([n, k, p, c, f]) => ({ n, k, p, c, f }));
const aiCoach = {
  contexto() {
    const d = dia(K_HOY), m = macros(d), t = metaDia(K_HOY), T = trio(K_HOY), q = tocaEl(K_HOY), mt = metaP();
    return { kcal: Math.round(t.k - m.k), p: Math.round(t.p - m.p), c: Math.round(t.c - m.c), f: Math.round(t.f - m.f), meta: t.k, objetivo: OBJETIVOS[t.obj].n, pasos: d.pasos || 0, faltanPasos: Math.max(0, mt - (d.pasos || 0)), racha: rachaCuerpo(), entreno: d.tr, rutina: q.r ? q.r.n : null, rid: q.r ? q.r.id : null, descanso: q.descanso, trio: T, nut: estadoNut(K_HOY), duo: amigoAct().n, difRacha: racha(K_HOY).n - rachaComp(K_HOY), difIndice: indice('yo') - indice('el'), bono: bonoEn(K_HOY) };
  },
  falta() {
    const x = this.contexto(), L = []; if (!x.trio.en) L.push(x.entreno === 'descanso' ? 'hoy marcaste descanso: la racha sigue, pero el Trío pide entrenar' : x.rutina ? `entrenar ${x.rutina} (+40)` : 'entrenar (+40)');
    if (x.trio.pa !== 'max') L.push(`${n0(x.faltanPasos)} pasos, unos ${Math.max(1, Math.round(x.faltanPasos / 110))} minutos caminando (+${x.trio.pa === 'medio' ? 15 : 30})`);
    if (x.nut !== 'boost') L.push(x.kcal > 0 ? `${n0(x.kcal)} kcal${x.p > 0 ? ` con ${n0(x.p)} g de proteína` : ''} (+${x.nut === 'cruiser' ? 15 : 30})` : `la nutrición quedó ${n0(-x.kcal)} kcal sobre la meta: hoy suma como ${NOMBRE_NUT[x.nut]}`);
    const falta = 100 - x.trio.pts, sale = x.difIndice + falta + (x.bono && !x.trio.completo ? 50 : 0), cab = L.length ? `Para el Trío te falta: ${L.join('; ')}.` : 'El Trío de hoy está completo.';
    const du = x.difIndice < 0 ? ` En Dúo vas ${-x.difIndice} pts atrás de ${x.duo}; si cierras el día quedas ${sale > 0 ? `${sale} adelante` : sale < 0 ? `a ${-sale}` : 'empatado'}${x.bono ? ', contando el bono' : ''}.` : x.difIndice > 0 ? ` En Dúo vas ${x.difIndice} pts sobre ${x.duo}.` : ` Vas igual que ${x.duo}.`;
    const op = []; if (!x.trio.en && x.rid) op.push({ t: 'Abrir rutina', a: 'rutina', d: x.rid }); if (x.nut !== 'boost' && x.kcal > 60) op.push({ t: 'Sugerir comida', a: 'pide', d: 'comida' }); if (x.difIndice < 0 && !x.bono) op.push({ t: 'Activar Bono (48 h)', a: 'bono' });
    return { x: cab + du, op };
  },
  comida() {
    const x = this.contexto(), pool = [...S.rapidos, ...CO_LISTA.filter((q) => !S.rapidos.some((r) => sinTilde(r.n) === sinTilde(q.n)))]; if (x.kcal < 60) return { x: `Ya estás en tu meta (${x.kcal >= 0 ? `quedan ${n0(x.kcal)}` : `${n0(-x.kcal)} sobre`} kcal). No hace falta sumar nada; si tienes hambre, algo liviano como tomate, pepino o un té no te mueve del rango.`, op: [] };
    /* gana la que mejor llena lo que queda sin pasarse: pesa más la proteína */
    const L = pool.flatMap((q) => [.5, 1, 1.5, 2].map((v) => ({ ...q, x: v }))).filter((q) => q.k * q.x <= x.kcal * 1.04 + 20 && q.k > 30).map((q) => ({ ...q, s: Math.abs(x.kcal - q.k * q.x) / Math.max(x.kcal, 200) + (x.p > 0 ? Math.max(0, x.p - q.p * q.x) / Math.max(x.p, 20) * 1.4 : 0) + Math.max(0, q.f * q.x - Math.max(x.f, 4)) / 30 })).sort((a, b) => a.s - b.s), v = [], n = new Set(); L.forEach((q) => { if (v.length < 3 && !n.has(q.n)) { n.add(q.n); v.push(q); } });
    const b = bloqueAhora(K_HOY); return { x: `Te quedan ${n0(x.kcal)} kcal${x.p > 0 ? ` y ${n0(x.p)} g de proteína` : ''}. Esto calza, para ${nomB(b, K_HOY)}:`, op: v.map((q) => ({ t: `${q.x === 1 ? '' : `${{ .5: '½', 1.5: '1½', 2: '2' }[q.x]}× `}${q.n} · ${n0(q.k * q.x)} kcal · ${n0(q.p * q.x)} P`, a: 'agrega', d: { it: { n: q.n, k: q.k, p: q.p, c: q.c, f: q.f, x: q.x }, b } })) };
  },
  armar() { return { x: '¿Con qué equipo cuentas hoy?', op: Object.entries(ENTORNOS).map(([k, n]) => ({ t: n, a: 'arma', d: k })) }; },
  async rutinaDe(eq) {
    const hechos7 = {}; C().sesiones.filter((s) => s.k >= suma(K_HOY, -4)).forEach((s) => s.ej.forEach((e) => EJ[e.id] && EJ[e.id].m.forEach((m) => { hechos7[m] = (hechos7[m] || 0) + 1; }))); const foco = Object.keys(MUSCULOS).filter((m) => m !== 'fb' && EJERCICIOS.some((e) => e.eq.includes(eq) && e.m.includes(m))).sort((a, b) => (hechos7[a] || 0) - (hechos7[b] || 0)).slice(0, 3);
    const r = await aiRutinas.generar({ nivel: 1, eq, dias: 1, foco, min: 45 }); r.desc = `Para hoy: ${foco.map((m) => MUSCULOS[m].toLowerCase()).join(', ')}.`; delete r.aviso;
    return { x: `Elegí ${foco.map((m) => MUSCULOS[m].toLowerCase()).join(', ')}: es lo que menos trabajaste en los últimos 4 días. ${r.ej.map((e) => `${EJ[e.id].n} ${e.s}×${e.r}`).join(' · ')}.`, op: [{ t: 'Guardar en Rutinas', a: 'guarda', d: r }, { t: 'Guardar y empezar', a: 'empieza', d: r }] };
  },
  cambiar() { const x = this.contexto(), r = x.rid ? rutina(x.rid) : C().rutinas[0]; if (!r) return { x: 'Aún no tienes rutinas. Crea una y vuelvo a mirar.', op: [] }; return { x: `De ${r.n}, ¿cuál quieres reemplazar?`, op: r.ej.map((e, i) => ({ t: EJ[e.id].n, a: 'cambia', d: { r: r.id, i } })) }; },
  alternativas({ r, i }) { const R = rutina(r), e = R && R.ej[i]; if (!e) return { x: 'Esa rutina cambió. Empecemos de nuevo.', op: [{ t: 'Reemplazar un ejercicio', a: 'pide', d: 'cambiar' }] }; const x = EJ[e.id], L = recomendar({ m: x.m[0], eq: R.eq, dif: x.dif, sin: R.ej.map((q) => q.id) }).slice(0, 3); return L.length ? { x: `En lugar de ${x.n}, para ${MUSCULOS[x.m[0]].toLowerCase()} con el mismo equipo:`, op: L.map((q) => ({ t: `${q.n} · ${NIVELES[q.dif]}`, a: 'pone', d: { r, i, id: q.id } })) } : { x: `No tengo otro ejercicio de ${MUSCULOS[x.m[0]].toLowerCase()} con ese equipo en el catálogo.`, op: [] }; },
  /* pregunta libre */
  async preguntar(txt) {
    if (SERVICIOS.base) try { const r = await SERVICIOS.pedir('/coach', { tipo: 'pregunta', texto: txt, contexto: this.contexto() }); if (r && r.texto) return { x: String(r.texto).slice(0, 1200), op: [] }; } catch (e) { /* sigue local */ }
    const t = sinTilde(txt); if (/reemplaz|cambi/.test(t)) return this.cambiar(); if (/etiqueta|escane|codigo/.test(t)) return { x: 'Abre el escáner y encuadra la etiqueta.', op: [{ t: 'Abrir escáner', a: 'escaner' }] }; if (/com[eoi]|cena|hambre|macro|prote|once|almuerz|desayun/.test(t)) return this.comida(); if (/rutina|entren|ejercicio|gimnasio/.test(t)) return /hoy|arma|haz/.test(t) ? this.armar() : this.falta(); if (/trio|duo|falta|paso|remont|alex/.test(t)) return this.falta();
    return { x: 'Sin el servidor de IA solo respondo con tus datos: qué te falta hoy, qué comer, armar una rutina o cambiar un ejercicio. Elige una de las opciones de abajo.', op: [] };
  },
};
const CO_RAPIDAS = [['falta', '¿Qué me falta hoy para el Trío y remontar en Dúo?'], ['comida', 'Sugiere una comida rápida para mis macros restantes'], ['armar', 'Ármame una rutina para hoy según mi equipo'], ['cambiar', 'Reemplazar un ejercicio'], ['escaner', 'Analizar etiqueta']];
function abrirCoach() {
  abrirPanel({ ancla: null, clase: 'cajon co-p', ancho: 440, titulo: 'MONA', sub: SERVICIOS.base ? 'Conectado al servidor' : 'Modo local, con tus datos de hoy', cab: '<button class="mini" data-co-limpia>Limpiar</button>', html: `<ul class="co-x" aria-label="Lo que estoy leyendo"></ul><div class="co-l" role="log" aria-live="polite"></div><div class="co-r">${CO_RAPIDAS.map(([v, t]) => `<button class="chip" data-q="${v}">${t}</button>`).join('')}</div><form class="co-f" autocomplete="off"><input aria-label="Pregúntale a MONA" placeholder="Pregunta algo de tu día" maxlength="160" data-foco><button class="btn prim">Enviar</button></form>`, montar: (p) => {
    const L = C().coach, log = $('.co-l', p); let ocupado = false;
    const pinta = () => {
      const x = aiCoach.contexto(); $('.co-x', p).innerHTML = [[x.kcal >= 0 ? n0(x.kcal) : `+${n0(-x.kcal)}`, x.kcal >= 0 ? 'kcal quedan' : 'kcal sobre'], [`${n0(Math.max(0, x.p))} g`, 'proteína falta'], [n0(x.pasos), 'pasos'], [`${x.racha} d`, 'racha'], [x.difIndice > 0 ? `+${x.difIndice}` : x.difIndice < 0 ? `−${-x.difIndice}` : '0', `pts con ${esc(x.duo)}`]].map(([a, b]) => `<li><b class="num">${a}</b><span>${b}</span></li>`).join('');
      log.innerHTML = L.length ? L.map((m, i) => `<div class="co-m${m.y ? ' yo' : ''}"><p>${esc(m.x)}</p>${m.op && m.op.length ? `<div class="fila">${m.op.map((o, j) => `<button class="btn${m.h === j ? ' ya' : ''}" data-i="${i}" data-j="${j}"${m.h != null ? ' disabled' : ''}>${m.h === j ? `${ic('ok')} ` : ''}${esc(o.t)}</button>`).join('')}</div>` : ''}</div>`).join('') : `<p class="nota co-v">Objetivo: ${x.objetivo} · meta ${n0(x.meta)} kcal. ${x.rutina ? `Hoy toca ${esc(x.rutina)}.` : x.descanso ? 'Hoy toca descanso.' : 'Hoy no tienes rutina asignada.'}</p>`;
      const u = $$('.co-m', log).pop(); if (u) { const c = $('.p-cuerpo', p); log.scrollTop = log.scrollHeight; if (c) c.scrollTop = c.scrollHeight; }
    };
    const di = (m) => { L.push(m); while (L.length > 24) L.shift(); guardar(); if (p.isConnected) pinta(); };
    const pide = async (v, texto) => { if (ocupado) return; if (v === 'escaner') { cerrarPanel(true); abrirEscaner('eti'); return; } ocupado = true; try { if (texto) di({ y: 1, x: texto }); const r = v === 'libre' ? await aiCoach.preguntar(texto) : await aiCoach[v](); di({ x: r.x, op: r.op }); } finally { ocupado = false; } };
    const hace = async (o) => {
      const d = o.d; if (o.a === 'agrega') agregarComida(d.it, d.b); else if (o.a === 'rutina') { cerrarPanel(true); abrirSesion(d); } else if (o.a === 'pide') pide(d); else if (o.a === 'bono') duoStateService.bono(true);
      else if (o.a === 'arma') { const r = await aiCoach.rutinaDe(d); di({ x: r.x, op: r.op }); } else if (o.a === 'guarda' || o.a === 'empieza') { const r = JSON.parse(JSON.stringify(d)); conDeshacer(`«${r.n}» guardada en Rutinas`, () => { if (!rutina(r.id)) C().rutinas.unshift(r); }); if (o.a === 'empieza') { cerrarPanel(true); abrirSesion(r.id); } }
      else if (o.a === 'cambia') { const r = aiCoach.alternativas(d); di({ x: r.x, op: r.op }); } else if (o.a === 'pone') { const R = rutina(d.r); if (R && R.ej[d.i]) conDeshacer(`${EJ[R.ej[d.i].id].n} → ${EJ[d.id].n}`, () => { const e = R.ej[d.i]; R.ej[d.i] = { ...e, id: d.id, kg: usaKg(EJ[d.id]) ? e.kg ?? 10 : null }; }); }
      else if (o.a === 'escaner') { cerrarPanel(true); abrirEscaner('eti'); }
    };
    pinta();
    p.addEventListener('click', (e) => { const q = e.target.closest('[data-q]'), b = e.target.closest('[data-j]'); if (q) pide(q.dataset.q, q.textContent); else if (b) { const m = L[+b.dataset.i], j = +b.dataset.j; if (!m || m.h != null) return; m.h = j; guardar(); hace(m.op[j]); if (p.isConnected) pinta(); } else if (e.target.closest('[data-co-limpia]')) { L.length = 0; guardar(); pinta(); $('.co-f input', p).focus(); } });
    $('.co-f', p).addEventListener('submit', (e) => { e.preventDefault(); const i = $('input', e.target), t = i.value.trim(); if (!t) return; i.value = ''; pide('libre', t); });
  } });
}
Object.assign(ACC, { coach: () => abrirCoach() });
