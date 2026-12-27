'use strict';
/* ============================================================
   COMPARTIR E IMPORTAR por Dúo: código JSON corto, también en QR. Nada personal sale sin su interruptor.
   Tipos: r rutina · p plan · c comida · s resumen (en %) · y paquete diario de sincronía.
   Y la pestaña «Compartidos»: lo que se ha mandado y recibido.
   ============================================================ */
const MARCA_QR = 'NESSERA1:';
function mejores() { const M = {}; C().sesiones.forEach((s) => s.ej.forEach((e) => e.s.forEach((q) => { const v = q.kg ? q.kg * (1 + q.r / 30) : q.r, a = M[e.id]; if (!a || v > a.v) M[e.id] = { v, r: q.r, kg: q.kg ?? null }; }))); return Object.entries(M).sort((a, b) => b[1].v - a[1].v).slice(0, 5).map(([id, x]) => [id, x.r, x.kg]); }
function empaquetar(tipo, x, op = {}) {
  let o; if (tipo === 'rutina') o = { t: 'r', n: x.n, d: x.desc || '', nv: x.nivel, eq: x.eq, m: x.min, tr: x.trazo, ej: x.ej.map((e) => [e.id, e.s, e.r, op.prs ? e.kg : null, e.d, ...(e.ss ? [1] : [])]), ...(x.cal && x.cal.length ? { ca: x.cal.map((c) => [c.id, c.s, c.r, c.en === 'fin' ? 1 : 0]) } : {}) };
  else if (tipo === 'plan') o = { t: 'p', n: x.n, d: x.desc || '', ob: x.obj, k: x.k, p: x.p, c: x.c, f: x.f, tr: x.trazo, ...(x.arte ? { ar: x.arte, pa: x.pal } : {}), bl: x.bl.map((b) => [b.n, b.h, b.it.map((i) => [i.n, i.k, i.p, i.c, i.f, i.x]), b.max || 0]) };
  else if (tipo === 'token') o = { t: 'y', ...duoSyncService.token() };
  else if (tipo === 'comida') o = { t: 'c', n: x.n, k: x.k, p: x.p, c: x.c, f: x.f };
  else { const d = dia(K_HOY), m = macros(d); o = { t: 's', r: rachaCuerpo(), i: indice('yo'), ...(permite('pasos') ? { pp: yoDia(K_HOY).pasos } : {}), ...(permite('nut') ? { nu: estadoNut(K_HOY) } : {}), ...(permite('evo') ? { et: Math.floor(etapaDe(puntosEvo(K_HOY))) } : {}) }; if (op.kcal) o.kc = [Math.round(m.k), metaDia(K_HOY).k]; if (op.peso && d.peso != null) o.pe = d.peso; if (op.prs) o.pr = mejores(); if (op.fotos && op.fotos.length) o.fo = op.fotos; }
  return MARCA_QR + JSON.stringify(o);
}
/* lee un código ajeno sin confiar en él: revisa tipos, recorta textos y descarta lo que no conoce */
function desempaquetar(tx) {
  const s = String(tx).trim(), i = s.indexOf(MARCA_QR); if (i < 0) throw new Error('No es un código de Nessera. Empieza con «NESSERA1:»'); let o; try { o = JSON.parse(s.slice(i + MARCA_QR.length)); } catch (e) { throw new Error('El código está incompleto. Cópialo entero'); }
  const t = (v, n = 40) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), num = (v, a, b, d = 0) => (isFinite(+v) && v !== null && v !== '' ? clamp(+v, a, b) : d), tr = (v) => (TRAZOS[v] ? v : 'barra'), L = (v) => (Array.isArray(v) ? v : []);
  if (o.t === 'r') { const ej = L(o.ej).filter((e) => Array.isArray(e) && EJ[e[0]]).slice(0, 20).map((e) => e4(e[0], num(e[1], 1, 12, 3), num(e[2], 1, 200, 10), e[3] == null ? null : num(e[3], 0, 500, null), num(e[4], 0, 600, 90))).map((e, i) => (L(o.ej).filter((q) => Array.isArray(q) && EJ[q[0]])[i][5] === 1 ? { ...e, ss: true } : e)); limpiaSS(ej); const cal = L(o.ca).filter((c) => Array.isArray(c) && EJ[c[0]]).slice(0, 3).map((c) => ({ id: c[0], s: num(c[1], 1, 5, 1), r: num(c[2], 1, 90, 10), en: c[3] === 1 ? 'fin' : 'ini' })); if (!ej.length) throw new Error('La rutina no trae ejercicios que conozca'); return { tipo: 'rutina', x: rutinaNueva({ n: t(o.n) || 'Rutina importada', desc: t(o.d, 90), nivel: num(o.nv, 0, 3, 1), eq: ENTORNOS[o.eq] ? o.eq : 'C', min: num(o.m, 5, 240, 45), trazo: tr(o.tr), ej, ...(cal.length ? { cal } : {}) }) }; }
  if (o.t === 'p') { const bl = L(o.bl).slice(0, 8).map((b) => ({ id: nid('b'), n: t(b[0], 24) || 'Comida', h: /^\d{2}:\d{2}$/.test(b[1]) ? b[1] : '', it: L(b[2]).slice(0, 12).map((q) => com(t(q[0]), num(q[1], 0, 5000), num(q[2], 0, 500), num(q[3], 0, 900), num(q[4], 0, 400), [.5, 1, 1.5, 2].includes(q[5]) ? q[5] : 1)), ...(num(b[3], 0, 4000) ? { max: num(b[3], 0, 4000) } : {}) })); if (!bl.length) throw new Error('El plan no trae comidas'); return { tipo: 'plan', x: { id: nid('pl'), n: t(o.n) || 'Plan importado', desc: t(o.d, 90), obj: OBJETIVOS[o.ob] ? o.ob : 'deficit', k: num(o.k, 0, 8000, 1800), p: num(o.p, 0, 400), c: num(o.c, 0, 900), f: num(o.f, 0, 300), trazo: tr(o.tr), ...(Object.hasOwn(ARTES, o.ar) ? { arte: o.ar, pal: Object.hasOwn(PD_PAL, o.pa) ? o.pa : "salvia" } : {}), tono: TONOS[C().planes.length % TONOS.length], bl } }; }
  if (o.t === 'c') return { tipo: 'comida', x: { n: t(o.n) || 'Comida', k: num(o.k, 0, 5000), p: num(o.p, 0, 500), c: num(o.c, 0, 900), f: num(o.f, 0, 400) } };
  if (o.t === 's') return { tipo: 'resumen', x: { r: num(o.r, 0, 9999), i: num(o.i, 0, 2000), pp: o.pp == null ? null : num(o.pp, 0, 999), nu: NOMBRE_NUT[o.nu] ? o.nu : null, et: o.et == null ? null : num(o.et, 1, 5, 1), kc: L(o.kc).map((v) => num(v, 0, 9000)), pe: o.pe == null ? null : num(o.pe, 20, 300), pr: L(o.pr).filter((e) => Array.isArray(e) && EJ[e[0]]).slice(0, 5).map((e) => [e[0], num(e[1], 0, 200), e[2] == null ? null : num(e[2], 0, 500)]), fo: L(o.fo).filter((f) => /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(f)).slice(0, 3) } };
  if (o.t === 'y') { if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date) || typeof o.metGoal !== 'boolean') throw new Error('El paquete de sincronía está incompleto'); return { tipo: 'token', x: { date: o.date, userId: t(o.userId, 24), metGoal: o.metGoal, streakDays: num(o.streakDays, 0, 9999), agreedPause: o.agreedPause === true } }; }
  throw new Error('Ese código es de una versión que no conozco');
}
async function copiar(t, campo) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { campo.focus(); campo.select(); try { return document.execCommand('copy'); } catch (x) { return false; } } }
const fotosPropias = () => S.registros.flatMap((r) => r.fotos.filter((f) => !f.demo).map((f) => ({ id: f.id, k: r.k, pose: f.pose })));

function abrirCompartir(tipo = 'resumen', id = null) {
  const o = { tipo, id, fotos: false, sel: [] }, per = { peso: permite('peso'), kcal: permite('kcal'), prs: false };   // parte de tus permisos con ese amigo; las fotos parten apagadas en cada envío
  const listas = { rutina: () => C().rutinas, plan: () => C().planes, comida: () => S.rapidos };
  abrirPanel({ ancla: null, clase: 'centro co-pa', ancho: 760, titulo: `Compartir con ${amigoAct().n}`, html: '<div class="cm-g"><div class="cm-i"></div><div class="cm-d"></div></div>', montar: (p) => {
    const I = $('.cm-i', p), D = $('.cm-d', p); let codigo = ''; const nombreDe = () => (listas[o.tipo] ? listas[o.tipo]().find((q) => q.id === o.id).n : o.tipo === 'token' ? `Sincronía del ${dm(hoyD())}` : 'Mi resumen de hoy');
    const sw = (k, t, nota) => `<label class="cp-sw"><input type="checkbox" data-per="${k}"${(k === 'fotos' ? o.fotos : per[k]) ? ' checked' : ''}> <span>${t}<small>${nota}</small></span></label>`;
    const pintaI = () => {
      const L = listas[o.tipo] && listas[o.tipo](); if (L && !L.some((x) => x.id === o.id)) o.id = L[0] ? L[0].id : null; const fp = fotosPropias();
      I.innerHTML = `<div class="seg" role="group" aria-label="Qué compartir">${[['resumen', 'Mi resumen'], ['rutina', 'Rutina'], ['plan', 'Plan'], ...(enDuo() ? [] : [['comida', 'Comida']]), ['token', 'Sincronía']].map(([v, t]) => `<button data-t="${v}" aria-pressed="${v === o.tipo}">${t}</button>`).join('')}</div>${L ? `<div class="cp-form"><label>Cuál<select data-cual>${L.map((x) => `<option value="${x.id}"${x.id === o.id ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>` : o.tipo === 'token' ? '<p class="nota">El paquete de hoy lleva solo 5 datos: la fecha, tu usuario, si cumpliste, los días de racha y si hay pausa. Nunca peso, calorías, fotos ni montos.</p>' : '<p class="nota">Siempre va: racha de discos e índice de la semana. Pasos (%), nutrición y etapa van según tu semáforo.</p>'}
        ${o.tipo === 'resumen' ? `<h3>Qué más autorizas</h3>${sw('peso', 'Peso corporal', 'el registro de hoy')}${sw('kcal', 'Calorías', 'comidas y meta de hoy')}${sw('prs', 'Mejores marcas (PR)', 'tus 5 mejores series')}${sw('fotos', 'Fotos de progreso', 'apagado en cada envío; eliges una por una')}${o.fotos ? (fp.length ? `<div class="cm-f">${fp.map((f) => `<label><input type="checkbox" data-fo="${f.id}"${o.sel.includes(f.id) ? ' checked' : ''}> ${dm(f.k)} · ${esc(f.pose)}</label>`).join('')}</div><p class="nota">Van solo en el código copiado, no en el QR. Máximo 3.</p>` : '<p class="nota">No tienes fotos propias. Las de ejemplo no se comparten.</p>') : ''}` : o.tipo === 'rutina' ? `<h3>Privacidad</h3>${sw('prs', 'Incluir mis kilos', 'si no, va solo la estructura')}` : ''}`;
    };
    const chica = async (idf) => { const r = await IMG_FOTO(idf); if (!r) return null; const b = await createImageBitmap(r), c = aLienzo(b, b.width, b.height, 360); return c.toDataURL('image/jpeg', .7); };
    const pintaD = async () => {
      const x = listas[o.tipo] ? listas[o.tipo]().find((q) => q.id === o.id) : null; if (listas[o.tipo] && !x) { D.innerHTML = '<p class="nota">No hay nada de ese tipo para compartir.</p>'; return; }
      const op = { peso: per.peso, kcal: per.kcal, prs: per.prs, fotos: [] }, qr = empaquetar(o.tipo, x, op); if (o.tipo === 'resumen' && o.fotos && o.sel.length) op.fotos = (await Promise.all(o.sel.map(chica))).filter(Boolean); codigo = empaquetar(o.tipo, x, op); let s; try { s = QR.svg(qr); } catch (e) { s = '<p class="nota">Es muy largo para un QR; usa el código copiado.</p>'; }
      D.innerHTML = `<div class="cm-q">${s}</div><textarea readonly rows="3" aria-label="Código para compartir">${esc(codigo.length > 900 ? `${codigo.slice(0, 900)}…` : codigo)}</textarea><div class="fila fin"><span class="nota">${n0(codigo.length)} caracteres</span><span class="hueco"></span><button class="btn" data-copia>Copiar código</button><button class="btn prim" data-chat>Enviar al chat</button></div><p class="nota">El código se crea en este equipo. No sale de aquí hasta que tú lo mandes.</p>`;
    };
    pintaI(); pintaD();
    p.addEventListener('click', async (e) => { const t = e.target.closest('[data-t]'); if (t) { o.tipo = t.dataset.t; o.id = null; pintaI(); pintaD(); $(`[data-t="${o.tipo}"]`, I).focus(); } if (e.target.closest('[data-copia]')) { const a = $('textarea', D), corto = a.value; a.value = codigo; const ok = await copiar(codigo, a); a.value = corto; avisar(ok ? 'Código copiado' : 'No pude copiar: selecciona el texto y cópialo'); } if (e.target.closest('[data-chat]')) { const n = nombreDe(), am = amigoAct(); cerrarPanel(true); await duoChatService.enviar(am.id, { t: 'pack', pk: o.tipo, n, cod: codigo }); await duoStateService.compartido({ t: o.tipo, n, de: 'yo', cod: codigo }); avisar(`Enviado al chat con ${am.n}`); } });
    p.addEventListener('change', (e) => { const k = e.target.dataset.per; if (e.target.dataset.cual !== undefined) o.id = e.target.value; else if (k === 'fotos') { o.fotos = e.target.checked; o.sel = []; pintaI(); } else if (k) per[k] = e.target.checked; else if (e.target.dataset.fo) { const f = e.target.dataset.fo; o.sel = e.target.checked ? [...o.sel, f].slice(0, 3) : o.sel.filter((q) => q !== f); } pintaD(); });
  } });
}
/* la foto guardada en la bóveda (IndexedDB de Salud), solo si la persona la marcó */
const IMG_FOTO = async (id) => { try { return await fotoGet(id); } catch (e) { return null; } };

function abrirImportar() {
  abrirPanel({ ancla: null, clase: 'centro', ancho: 480, titulo: 'Importar un código', html: '<form class="cp-form"><label>Pega el código<textarea rows="4" data-foco placeholder="NESSERA1:{…}" aria-label="Código de Nessera"></textarea></label><p class="nota im-e" role="alert"></p><div class="fila fin"><button type="button" class="btn" data-q>Escanear QR</button><span class="hueco"></span><button class="btn prim">Revisar</button></div></form>', montar: (p) => {
    $('[data-q]', p).addEventListener('click', () => { cerrarPanel(true); abrirEscaner('qr'); });
    $('form', p).addEventListener('submit', (e) => { e.preventDefault(); const t = $('textarea', p).value; try { desempaquetar(t); } catch (er) { $('.im-e', p).textContent = er.message; return; } cerrarPanel(true); importarCodigo(t); });
  } });
}
/* lo que trae un paquete, en limpio: lo usan la ventana de importar y la pestaña Compartidos */
function vistaPaquete({ tipo, x }, deQ = amigoAct()) {
  return tipo === 'rutina' ? `${portadaHTML(x, 'gr')}<p class="nota">${NIVELES[x.nivel]} · ${ENTORNOS[x.eq]} · ~${x.min} min</p><ul class="im-l">${x.ej.map((e) => `<li>${miniPalito(EJ[e.id])}<span>${esc(EJ[e.id].n)}</span><b>${e.s}×${e.r}${e.kg ? ` · ${kgT(e.kg)}` : ''}</b></li>`).join('')}</ul>`
    : tipo === 'plan' ? `${pdPort(pdListo(x), 'gr')}<p class="nota">${OBJETIVOS[x.obj].n} · meta ${n0(x.k)} kcal · ${n0(x.p)} g de proteína</p><ul class="im-l">${x.bl.map((b) => `<li><span class="mono">${b.h || '—'}</span><span>${esc(b.n)}: ${b.it.map((q) => esc(q.n)).join(', ') || 'sin comidas'}</span><b>${n0(sumaIt(b.it).k)}</b></li>`).join('')}</ul>`
    : tipo === 'token' ? `<ul class="im-l"><li><span>Amigo</span><b>${esc(deQ.n)}</b></li><li><span>Día</span><b>${dm(x.date)}</b></li><li><span>Cumplió</span><b>${x.metGoal ? 'Sí' : 'Todavía no'}</b></li><li><span>Racha cooperativa</span><b>${x.streakDays} d</b></li>${x.agreedPause ? '<li><span>Pausa acordada</span><b>Sí</b></li>' : ''}</ul>`
    : tipo === 'comida' ? `<p>${n0(x.k)} kcal · ${n0(x.p)} P · ${n0(x.c)} C · ${n0(x.f)} G</p>`
    : `<ul class="im-l"><li><span>Racha</span><b>${x.r} días</b></li><li><span>Índice de la semana</span><b>${n0(x.i)}</b></li>${x.pp != null ? `<li><span>Pasos</span><b>${x.pp}%</b></li>` : ''}${x.nu ? `<li><span>Nutrición</span><b>${NOMBRE_NUT[x.nu]}</b></li>` : ''}${x.kc.length ? `<li><span>Calorías</span><b>${n0(x.kc[0])} / ${n0(x.kc[1])}</b></li>` : ''}${x.pe ? `<li><span>Peso</span><b>${n1(x.pe)} kg</b></li>` : ''}${x.pr.map(([id, q, kg]) => `<li><span>${esc(EJ[id].n)}</span><b>${q}×${kgT(kg)}</b></li>`).join('')}</ul>${x.fo.length ? `<div class="fila">${x.fo.map((f) => `<img src="${f}" alt="Foto compartida por tu compañero" class="im-f">`).join('')}</div>` : ''}`;
}
/* siempre muestra qué trae antes de guardar */
function importarCodigo(tx) {
  let r; try { r = desempaquetar(tx); } catch (e) { avisar(e.message); return; } const { tipo, x } = r;
  const T = { rutina: 'Rutina', plan: 'Plan de comida', comida: 'Comida', resumen: 'Resumen de tu compañero', token: 'Paquete de sincronía' }[tipo], deQ = tipo === 'token' ? FR().amigos.find((a) => a.u === x.userId) || amigoAct() : null;
  const cuerpo = vistaPaquete(r, deQ);
  abrirPanel({ ancla: null, clase: 'centro im-p', ancho: 460, titulo: tipo === 'resumen' || tipo === 'token' ? T : x.n, sub: tipo === 'resumen' || tipo === 'token' ? '' : T, html: `${cuerpo}<div class="fila fin"><button class="chip" data-acc="cerrar">Cancelar</button><span class="hueco"></span>${tipo === 'comida' ? '<button class="btn" data-hoy>Agregar a hoy</button>' : ''}<button class="btn prim" data-ok data-foco>${tipo === 'resumen' ? 'Guardar en Actividad' : tipo === 'comida' ? 'Guardar en rápidos' : tipo === 'token' ? 'Sincronizar' : 'Importar'}</button></div>`, montar: (p) => {
    if (tipo === 'plan') pdPortadas(p);
    $('[data-ok]', p).addEventListener('click', async () => {
      cerrarPanel(true); if (tipo === 'token') { if (x.date > hoyD()) { avisar('Ese paquete es de un día que aún no llega'); return; } await friendsService.dia(deQ.id, x.date, { met: x.metGoal }); if (x.agreedPause && x.date === hoyD()) await duoSyncService.pausar(deQ.id); if (x.date !== hoyD()) syncStore.cambiar(() => { const d = par(deQ.id).dias[x.date] || {}; par(deQ.id).dias[x.date] = { ...d, el: x.metGoal, sello: !!d.yo && x.metGoal }; }); avisar(`Sincronizado con ${deQ.n}`); if (enDuo()) irSub('arena'); return; }
      if (tipo === 'resumen') feedDuo(`${amigoAct().n} compartió su resumen: ${x.r} días de racha y ${n0(x.i)} pts`); else { conDeshacer(`${T}: guardado`, () => { if (tipo === 'rutina') C().rutinas.unshift(x); else if (tipo === 'plan') C().planes.unshift(x); else S.rapidos.unshift({ id: nid('q'), corto: '', ...x }); }); }
      await duoStateService.compartido({ t: tipo, n: tipo === 'resumen' ? `Resumen de ${amigoAct().n}` : x.n, de: 'el', cod: tx }); if (!enDuo() && tipo !== 'comida' && tipo !== 'resumen') irSub({ rutina: 'rutinas', plan: 'planes' }[tipo]);
    });
    const h = $('[data-hoy]', p); if (h) h.addEventListener('click', () => { cerrarPanel(true); agregarComida(x, bloqueAhora()); });
  } });
}

/* ---------- pestaña Compartidos ---------- */
const TIPO_CO = { rutina: 'Rutina', plan: 'Plan de comida', comida: 'Comida', resumen: 'Resumen', token: 'Sincronía' }, ICO_CO = { rutina: 'rayo', plan: 'ok', comida: 'ok', resumen: 'compartir', token: 'repetir' };
let CO_F = '', CO_S = null;
VISTAS.compartidos = {
  montar(el) { el.innerHTML = `<section class="cp-s co-s" aria-label="Compartidos"><div class="cp-cab"><h2>Compartidos</h2><span class="nota">Rutinas, planes y paquetes que han ido y venido</span><span class="hueco"></span><button class="mini" data-cp="duo-importar" data-fk="co-imp" aria-haspopup="dialog">${ic('importar')} Importar código</button><button class="mini" data-cp="duo-qr" data-fk="co-qr" aria-haspopup="dialog">${ic('escaner')} Escanear QR</button></div>
      <div class="co-a">${[['rutina', 'Compartir rutina', 'Ejercicios, series y descansos'], ['plan', 'Compartir plan', 'Bloques y comidas del plan que elijas'], ['resumen', 'Compartir resumen', 'Racha e índice, en porcentajes'], ['token', 'Sincronizar día', 'Solo si cumpliste hoy']].map(([k, t, n]) => `<button data-cp="duo-compartir" data-v="${k}" data-fk="co-${k}" aria-haspopup="dialog">${ic(ICO_CO[k])}<b>${t}</b><span>${n}</span></button>`).join('')}</div>
      <div class="fila co-fi" role="group" aria-label="Filtrar">${[['', 'Todo'], ['el', 'Recibidos'], ['yo', 'Enviados']].map(([v, t]) => `<button class="chip" data-cp="co-filtro" data-v="${v}">${t}</button>`).join('')}</div><div class="co-g"><ul class="co-ls"></ul><div class="co-v" aria-live="polite"></div></div></section>`; },
  pintar() {
    const el = $('#cp-compartidos'), L = DU().compartidos.filter((x) => !CO_F || x.de === CO_F); $$('.co-fi .chip', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === CO_F))); if (!L.some((x) => x.id === CO_S)) CO_S = L[0] ? L[0].id : null;
    $('.co-ls', el).innerHTML = L.map((x) => { const a = amigo(x.am), q = a ? a.n : 'un amigo'; return `<li class="${x.id === CO_S ? 'on' : ''}">${ic(ICO_CO[x.t] || 'compartir')}<button class="co-n" data-cp="co-ver" data-id="${x.id}" data-fk="cv-${x.id}" aria-pressed="${x.id === CO_S}"><b>${esc(x.n)}</b><br><span>${TIPO_CO[x.t] || 'Paquete'} · ${x.de === 'yo' ? `enviado a ${esc(q)}` : `de ${esc(q)}`} · ${hace(x.ts)}</span></button>${x.de === 'el' ? `<button class="mini" data-cp="co-abrir" data-id="${x.id}">Ver e importar</button>` : `<button class="mini" data-cp="co-copiar" data-id="${x.id}">Copiar código</button>`}</li>`; }).join('') || '<li class="nota">Nada por aquí todavía. Comparte una rutina o importa un código.</li>';
    const V = $('.co-v', el); let h = ''; if (CO_S) try { const r = desempaquetar(codCompartido(CO_S)), x = L.find((q) => q.id === CO_S); h = `<h3>${esc(x.n)}</h3>${r.tipo === 'plan' ? `<p class="nota">${r.x.bl.length} comidas al día. El detalle se ve al importarlo, en Individual.</p>` : vistaPaquete(r)}`; } catch (e) { h = `<p class="nota">${esc(e.message)}</p>`; } V.innerHTML = h;
  },
};
const codCompartido = (id) => { const x = DU().compartidos.find((y) => y.id === id); if (!x) return ''; const D = rutinasDemo(), i = DU().compartidos.indexOf(x); return x.cod || empaquetar('rutina', { ...(D.find((r) => r.n === x.n) || D[(i + 2) % D.length]), n: x.n }); };
Object.assign(ACC, {
  'duo-compartir': (b) => abrirCompartir((b && b.dataset.v) || 'resumen'), 'duo-importar': () => abrirImportar(), 'duo-qr': () => abrirEscaner('qr'), 'co-filtro': (b) => { CO_F = b.dataset.v; pintarCuerpo(); }, 'co-ver': (b) => { CO_S = b.dataset.id; pintarCuerpo(); }, 'co-abrir': (b) => importarCodigo(codCompartido(b.dataset.id)),
  'co-copiar': async (b) => { const t = document.createElement('textarea'); t.value = codCompartido(b.dataset.id); t.className = 'sr'; b.after(t); avisar((await copiar(t.value, t)) ? 'Código copiado' : 'No pude copiar'); t.remove(); },
});
