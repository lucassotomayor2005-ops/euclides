'use strict';
/* ============================================================
   CUERPO · núcleo: estado, metas, bloques de comida, rachas, imágenes y servicios
   Todo vive en S.cuerpo (mismo guardado que Salud: localStorage «nessera.salud.v1»).
   Las portadas y capturas van a IndexedDB («nessera-cuerpo»), comprimidas a 1200 px.
   ============================================================ */

/* ---------- objetivo: la meta sugerida sale del gasto del día + el balance del objetivo ---------- */
const OBJETIVOS = {
  deficit: { n: 'Déficit', bal: -600, p: 165, c: 190, f: 60 },
  mantener: { n: 'Mantener', bal: 0, p: 150, c: 275, f: 75 },
  volumen: { n: 'Volumen', bal: 300, p: 160, c: 330, f: 82 },
};
const BLOQUES0 = [['des', 'Desayuno', '08:30'], ['alm', 'Almuerzo', '13:30'], ['onc', 'Once', '18:00'], ['col', 'Colación', '22:00']];
/* dos modos que no se mezclan: en Dúo no existe en pantalla nada de lo personal */
const SUBS_I = { hoy: 'Hoy', rutinas: 'Rutinas', planes: 'Planes de comida' }, SUBS_D = { arena: 'Arena', amigos: 'Amigos', chat: 'Chat', compartidos: 'Compartidos' }, SUBS = { ...SUBS_I, ...SUBS_D };
const enDuo = () => S.modo === 'duo', subsDe = () => (enDuo() ? SUBS_D : SUBS_I);
const DIAS7 = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], L7 = 'LMXJVSD';

function cuerpo0() {
  return {
    v: 1, sub: 'hoy', objetivo: 'deficit', metas: {}, orden: 'auto',
    bloques: BLOQUES0.map(([id, n, h]) => ({ id, n, h })), nombresB: {},
    rutinas: typeof rutinasDemo === 'function' ? rutinasDemo() : [], semanaR: { 0: 'ru-a', 1: 'ru-l', 2: 'ru-c', 3: 'ru-g', 4: 'ru-a', 5: 'ru-m', 6: 'descanso' }, sesiones: typeof sesionesDemo === 'function' ? sesionesDemo() : [],
    planes: typeof planesDemo === 'function' ? planesDemo() : [], semanaP: { 0: 'pl-d', 1: 'pl-e', 2: 'pl-d', 3: 'pl-e', 4: 'pl-d', 5: 'pl-l', 6: 'pl-l' },
    silueta: 'A', aura: true, coach: [],
  };
}
/* C(): el estado de Cuerpo; se crea solo la primera vez, sin tocar lo que ya había */
function C() { if (!S.cuerpo || S.cuerpo.v !== 1) S.cuerpo = cuerpo0(); return S.cuerpo; }

/* ---------- metas ---------- */
/* rango admitido alrededor de cada meta (más y menos): dentro de él, ese número cuenta como completo */
const TOL0 = { k: 100, p: 12, c: 25, f: 8 };
const gastoRef = (k = VER) => dia(k).gasto || 2380;
const sugerida = (obj) => Math.round((gastoRef(K_HOY) + OBJETIVOS[obj].bal) / 50) * 50;
function metaObjetivo(obj = C().objetivo) { const o = OBJETIVOS[obj], e = C().metas[obj] || {}; return { obj, k: e.k || sugerida(obj), p: e.p || o.p, c: e.c || o.c, f: e.f || o.f, ed: !!e.k, tol: { ...TOL0, ...C().tol } }; }
/* un día pasado conserva la meta que tenía; si es de antes del rediseño, era la de déficit */
function metaDia(k = VER) { if (k === K_HOY) return metaObjetivo(); return dia(k).meta || { obj: 'deficit', k: META.kcal, p: META.p, c: META.c, f: META.f }; }
function fijarMeta() { const { k, p, c, f, obj, tol } = metaObjetivo(); dia(K_HOY).meta = { obj, k, p, c, f, tol }; }

/* ---------- bloques de comida: de 1 a 8, con nombre y hora libres ---------- */
const minDe = (h) => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : 1e4; };
function bloquesDe(k = VER) {
  const d = dia(k), base = (d.bl || C().bloques).map((b) => ({ ...b }));
  if (C().orden === 'auto') base.sort((a, b) => minDe(a.h) - minDe(b.h));
  [...new Set(d.comidas.map((x) => x.b))].filter((id) => !base.some((b) => b.id === id)).forEach((id) => base.push({ id, n: C().nombresB[id] || (BLOQUES0.find((b) => b[0] === id) || [0, 'Otra comida'])[1], h: '', suelto: true }));
  return base;
}
const nomB = (id, k = VER) => (bloquesDe(k).find((b) => b.id === id) || { n: 'Comida' }).n;
const minutosAhora = () => { const h = Q.get('hora'), d = new Date(); return h != null ? +h * 60 : d.getHours() * 60 + d.getMinutes(); };
/* el bloque que toca por hora: el último que ya empezó (con 45 min de anticipo) */
function bloqueAhora(k = VER) { const bs = bloquesDe(k).filter((b) => !b.suelto).sort((a, b) => minDe(a.h) - minDe(b.h)), m = minutosAhora() + 45; let r = bs[0]; bs.forEach((b) => { if (minDe(b.h) <= m) r = b; }); return r ? r.id : 'des'; }

/* ---------- estados y rachas ---------- */
/* avance del día, de 0 a 1: es lo que mueve el velocímetro.
   Cada número suma hasta entrar en su rango; si se pasa del rango, resta. Se perdona UN macro que falte:
   con las calorías y los otros dos macros en rango, ya es velocidad máxima. */
function avanceNut(k = VER) {
  const m = macros(dia(k)), t = metaDia(k), tol = t.tol || TOL0;
  const uno = (x) => { const v = m[x], lo = Math.max(1, t[x] - tol[x]), hi = t[x] + tol[x]; return v < lo ? { r: v / lo, z: 'falta', d: lo - v } : v <= hi ? { r: 1, z: 'ok', d: 0 } : { r: clamp(1 - (v - hi) / (t[x] * (x === 'k' ? .25 : .4)), 0, 1), z: 'pasa', d: v - hi }; };
  const N = { k: uno('k'), p: uno('p'), c: uno('c'), f: uno('f') }, M = ['p', 'c', 'f'], falta = M.filter((x) => N[x].z === 'falta').sort((a, b) => N[a].r - N[b].r)[0] || null;
  const s = .4 * N.k.r + (falta ? M.filter((x) => x !== falta).reduce((a, x) => a + .3 * N[x].r, 0) : M.reduce((a, x) => a + .2 * N[x].r, 0));
  return { s, v: Math.round(s * 200), N, falta, lleno: s >= .995, pasa: ['k', 'p', 'c', 'f'].filter((x) => N[x].z === 'pasa') };
}
/* boost = velocidad máxima · cruiser = en marcha · stalled = sin comidas, muy lejos al cerrar el día o muy pasado */
function estadoNut(k = VER) {
  if (!dia(k).comidas.length) return 'stalled'; const a = avanceNut(k); if (a.lleno) return 'boost';
  return a.s >= .5 || (k === K_HOY && !a.pasa.length) ? 'cruiser' : 'stalled';
}
const N_MAC = { k: 'calorías', p: 'proteína', c: 'carbos', f: 'grasas' };
/* una línea que explica por qué va a esa velocidad */
function diceNut(k = VER) {
  if (!dia(k).comidas.length) return 'Sin comidas: el motor espera'; const a = avanceNut(k), u = (x) => (x === 'k' ? 'kcal' : `g de ${N_MAC[x]}`);
  if (a.pasa.length) return `Baja: ${a.pasa.map((x) => `${n0(a.N[x].d)} ${u(x)}`).join(' y ')} sobre el rango`;
  if (a.lleno) return a.falta ? `Todo en rango; ${N_MAC[a.falta]} puede faltar` : 'Todo en rango';
  const q = ['k', 'p', 'c', 'f'].filter((x) => a.N[x].z === 'falta' && x !== a.falta); return `Sube: faltan ${q.map((x) => `${n0(a.N[x].d)} ${u(x)}`).join(' y ')}`;
}
const rachaNut = (k = VER) => rachaDe((x) => dia(x).comidas.length > 0 && estadoNut(x) !== 'stalled', k);
const estadoPasos = (p, mt = metaP()) => (p >= mt ? 'max' : p >= mt / 2 ? 'medio' : 'off');
const rachaPasos = (k = VER) => rachaDe((x) => estadoPasos(dia(x).pasos || 0) !== 'off', k);
const marcha = (n) => (n > 30 ? { g: '6ª', t: 'Turbo' } : n > 21 ? { g: '5ª' } : n > 14 ? { g: '4ª' } : n > 7 ? { g: '3ª' } : n > 3 ? { g: '2ª' } : n > 0 ? { g: '1ª' } : { g: 'N' });
/* Trío de Cuerpo: entreno + nutrición + pasos. Sirve para el cuerpo evolutivo y para el índice del Dúo */
function trio(k = VER) {
  const d = dia(k), en = d.tr === 'si', nu = estadoNut(k), pa = estadoPasos(d.pasos || 0);
  const pts = (en ? 40 : 0) + (pa === 'max' ? 30 : pa === 'medio' ? 15 : 0) + (nu === 'boost' ? 30 : nu === 'cruiser' ? 15 : 0);
  return { en, desc: d.tr === 'descanso', nu, pa, pasos: d.pasos || 0, pts, completo: en && nu === 'boost' && pa === 'max', n: (en ? 1 : 0) + (nu === 'boost' ? 1 : nu === 'cruiser' ? .5 : 0) + (pa === 'max' ? 1 : pa === 'medio' ? .5 : 0) };
}

/* ---------- imágenes (portadas y capturas) ---------- */
const IMG = {
  p: null, urls: new Map(),
  abrir() { return this.p || (this.p = new Promise((ok, no) => { if (!('indexedDB' in window)) { no(new Error('sin IndexedDB')); return; } const r = indexedDB.open('nessera-cuerpo', 1); r.onupgradeneeded = () => r.result.createObjectStore('imagenes'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
  async tx(modo, f) { const db = await this.abrir(); return new Promise((ok, no) => { const t = db.transaction('imagenes', modo), r = f(t.objectStore('imagenes')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); },
  async guardar(archivo) { const b = await comprimir(archivo), id = nid('im'); await this.tx('readwrite', (s) => s.put(b, id)); return id; },
  async url(id) { if (this.urls.has(id)) return this.urls.get(id); const b = await this.tx('readonly', (s) => s.get(id)); if (!b) return null; const u = URL.createObjectURL(b); this.urls.set(id, u); return u; },
  limpiar() { return this.tx('readwrite', (s) => { s.clear(); return null; }).catch(() => {}); },
};
/* portada propia o una por defecto: un trazo por tipo, sin fotos de banco */
const TRAZOS = {
  barra: '<path d="M40 60h120M58 42v36M50 48v24M142 42v36M150 48v24"/>', anillas: '<path d="M78 14v34M122 14v34"/><circle cx="78" cy="62" r="14"/><circle cx="122" cy="62" r="14"/>',
  correr: '<path d="M30 84c30-40 50-50 74-50s34 12 66 8M44 96h112"/>', sentadilla: '<path d="M46 40h108M62 28v24M138 28v24M100 40v26l-22 16v18M100 66l22 16v18"/>',
  plato: '<circle cx="100" cy="60" r="34"/><circle cx="100" cy="60" r="20"/><path d="M48 32v56M152 32c-10 12-10 22 0 28v28"/>', hoja: '<path d="M62 88c0-40 26-58 76-60-2 44-26 66-62 60M62 88c14-20 30-32 52-42"/>',
};
function portadaHTML(x, clase = '') {
  const [a, b] = x.tono || ['#1d2530', '#141a21'];
  return `<span class="cp-port ${clase}" style="--pa:${a};--pb:${b}"${x.img ? ` data-img="${x.img}"` : ''}><svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${TRAZOS[x.trazo] || TRAZOS.barra}</svg></span>`;
}
function cargarPortadas(raiz) { $$('[data-img]', raiz).forEach((e) => { if (e.dataset.ok) return; e.dataset.ok = '1'; IMG.url(e.dataset.img).then((u) => { if (u) e.style.backgroundImage = `url(${u})`; if (u) e.classList.add('foto'); }).catch(() => {}); }); }

/* ---------- servicios: la app pide aquí; el servidor local  se conecta poniendo su dirección ----------
   SERVICIOS.conectar('https://mi-servidor')  → usa POST {base}/etiqueta, /producto, /coach, /duo
   Las claves de cualquier API viven en ese servidor, nunca en esta página. Sin servidor, cada servicio responde en modo local. */
const SERVICIOS = {
  base: (() => { try { return localStorage.getItem('nessera.servicios.base') || ''; } catch (e) { return ''; } })(),
  conectar(base) { this.base = (base || '').replace(/\/$/, ''); try { localStorage.setItem('nessera.servicios.base', this.base); } catch (e) { /* sin espacio */ } },
  async pedir(ruta, datos) {
    if (!this.base) throw new Error('sin-servidor');
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try { const r = await fetch(this.base + ruta, { method: 'POST', signal: c.signal, ...(datos instanceof Blob ? { body: datos } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) }) }); if (!r.ok) throw new Error(`servidor ${r.status}`); return await r.json(); } finally { clearTimeout(t); }
  },
};

/* íconos que faltaban en Salud */
Object.assign(ICONOS, { rayo: 'M13 3L5 14h6l-1 7 8-11h-6z', escaner: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10', compartir: 'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6', luz: 'M9 3h6l-1 7h3l-6 11 1-8H8z', coach: 'M4 5h16v11H11l-4 4v-4H4zM8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01', importar: 'M12 4v11M8 11l4 4 4-4M5 15v5h14v-5' });

/* ---------- acciones: un solo escucha; cada componente registra las suyas en ACC ---------- */
const ACC = {};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-cp]'); if (b && !b.disabled && ACC[b.dataset.cp]) ACC[b.dataset.cp](b, e); });
/* hacer algo con «Deshacer» */
function conDeshacer(texto, f) { const t = foto(); f(); guardar(); pintarTodo(); avisar(texto, volver(t)); }
const seg = (op, lista, sel, etiqueta) => `<div class="seg" role="group" aria-label="${etiqueta}">${lista.map(([v, t]) => `<button data-cp="${op}" data-v="${v}" data-fk="${op}-${v}" aria-pressed="${v === sel}">${t}</button>`).join('')}</div>`;

/* ---------- vistas: Individual (Hoy, Rutinas, Planes) y Dúo (Arena, Amigos, Chat, Compartidos) ---------- */
const VISTAS = {};   // cada vista: { montar(el), pintar(que) }
let SUB = null;
function montarCuerpo() {
  $('#cuerpo').innerHTML = Object.keys(SUBS).map((s) => `<div class="cp-v" id="cp-${s}" role="tabpanel" aria-labelledby="st-${s}" hidden></div>`).join('');
  const q = Q.get('sub') === 'duo' ? 'arena' : Q.get('sub'); if (Q.get('modo')) S.modo = Q.get('modo') === 'duo' ? 'duo' : 'individual'; if (SUBS[q]) { S.modo = SUBS_D[q] ? 'duo' : 'individual'; C()[enDuo() ? 'subD' : 'sub'] = q; }
  document.documentElement.dataset.modo = S.modo; irSub(C()[enDuo() ? 'subD' : 'sub'], true);
}
/* cambiar de modo vacía las vistas del otro: en Dúo no queda ni en el código de la página una comida, un gramo o un peso */
function ponerModo(m) {
  if (panel) cerrarPanel(true); if (M6.edita) M6.edita = false; S.modo = m; if (enDuo() && VER !== K_HOY) { VER = K_HOY; M1sem = lunes(K_HOY); } document.documentElement.dataset.modo = m;
  Object.keys(enDuo() ? SUBS_I : SUBS_D).forEach((s) => { const v = $(`#cp-${s}`); v.innerHTML = ''; delete v.dataset.ok; }); W.nut = null; if (typeof FJ !== 'undefined') { cerrarPrev(); FJ.w = null; } $('#barra .subs').innerHTML = '';
  guardar(); irSub(C()[enDuo() ? 'subD' : 'sub']); pintarBarra(); anunciar(enDuo() ? 'Modo Dúo: tus datos personales no se muestran' : 'Modo Individual');
}
function irSub(s, quieto) {
  if (!subsDe()[s]) s = Object.keys(subsDe())[0];
  const cambia = s !== SUB; SUB = s; C()[enDuo() ? 'subD' : 'sub'] = s; document.documentElement.dataset.sub = s;
  Object.keys(SUBS).forEach((k) => { const v = $(`#cp-${k}`); v.hidden = k !== s; if (k === s && !v.dataset.ok) { v.dataset.ok = '1'; VISTAS[k].montar(v); } });
  if (cambia && !quieto) { if (panel) cerrarPanel(true); try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch (e) { /* sin espacio */ } const c = $('#cuerpo'); c.scrollTop = 0; if (movil()) scrollTo(0, 0); if (!reducido()) $(`#cp-${s}`).animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  pintarSubs(); VISTAS[s].pintar(cambia ? 'entra' : ''); pintarDock();
}
function pintarSubs() {
  const b = $('#barra .subs'), n = SUBS_D[SUB] ? noLeidos() : 0, L = subsDe(); if (!b) return; if (b.children.length !== Object.keys(L).length) b.innerHTML = Object.entries(L).map(([v, t]) => `<button role="tab" id="st-${v}" data-cp="sub" data-v="${v}" data-fk="st-${v}" aria-controls="cp-${v}">${t}</button>`).join('');
  $$('[role="tab"]', b).forEach((x) => { const si = x.dataset.v === SUB; x.setAttribute('aria-selected', String(si)); x.tabIndex = si ? 0 : -1; if (x.dataset.v === 'chat') x.innerHTML = `Chat${n ? ` <i class="cuenta" aria-label="${n} sin leer">${n}</i>` : ''}`; });
  const s = $('[aria-selected="true"]', b); if (s && s.offsetWidth) { b.style.setProperty('--x', `${s.offsetLeft}px`); b.style.setProperty('--w', `${s.offsetWidth}px`); requestAnimationFrame(() => b.classList.add('lista')); }   // la pastilla se desliza a la sección abierta
}
addEventListener('resize', () => { if (PEST === 'cuerpo' && SUB) pintarSubs(); }); if (document.fonts) document.fonts.ready.then(() => { if (PEST === 'cuerpo' && SUB) pintarSubs(); });
function pintarCuerpo(que) { if (PEST !== 'cuerpo' || !SUB) return; pintarSubs(); VISTAS[SUB].pintar(que); if (typeof pintarCampana === 'function') pintarCampana(); }
/* nombres que ya usa el resto de Salud (check-in, fotos, teléfono): todos repintan Cuerpo */
const pintarM1 = (q) => pintarCuerpo(q), pintarM6 = (q) => pintarCuerpo(q), pintarM7 = (q) => pintarCuerpo(q);
/* llegar a una parte de Cuerpo desde otro lado: Entrenamiento está en Rutinas y lo demás, en Hoy */
function verEnHoy(id, f) { const s = id === 'm1' || id === 'rut' ? 'rutinas' : 'hoy'; if (PEST !== 'cuerpo') mostrarPestana('cuerpo'); if (enDuo()) ponerModo('individual'); if (SUB !== s) irSub(s); const m = $(`#${id}`); if (m) m.scrollIntoView({ block: 'nearest', behavior: reducido() ? 'auto' : 'smooth' }); if (f) setTimeout(f, 60); }

Object.assign(ACC, {
  sub: (b) => irSub(b.dataset.v),
  objetivo: (b) => { if (b.dataset.v === C().objetivo) return; conDeshacer(`Objetivo: ${OBJETIVOS[b.dataset.v].n} · meta ${n0(metaObjetivo(b.dataset.v).k)} kcal`, () => { C().objetivo = b.dataset.v; fijarMeta(); }); },
});
document.addEventListener('keydown', (e) => {   // flechas en las sub-pestañas
  const t = e.target.closest && e.target.closest('.subs [role="tab"]'); if (!t || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault(); const ks = Object.keys(subsDe()), s = ks[(ks.indexOf(SUB) + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]; irSub(s); $(`#st-${s}`).focus();
});
