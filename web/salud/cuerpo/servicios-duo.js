'use strict';
/* ============================================================
   SERVICIOS DE DÚO: las reglas, los datos y el guardado. Ninguna función de aquí dibuja.
     friendsService    «nessera_friends_v1»     amigos, solicitudes, rival activo y permisos
     duoSyncService    «nessera_duo_sync_v1»    Fuego Cruzado: qué día cumplieron los dos
     duoStateService   «nessera_duo_v2»         duelos, misión, sesiones, pausa, actividad y avisos
     duoChatService    «nessera_duo_chat_v1» + IndexedDB «nessera_duo_chat_media_db» (fotos)
   Hoy viven en este navegador. Para conectarlos (Supabase o WebSocket) basta con llenar RED:
   cada cambio ya pasa por RED.enviar(ruta, datos) y lo que llegue de afuera entra por RED.recibir(evento).
   ============================================================ */
const RED = { enviar(ruta, datos) { if (SERVICIOS.base) SERVICIOS.pedir(`/duo${ruta}`, datos).catch(() => { /* queda local; se reintenta al conectar */ }); }, recibir(ev) { if (ev && ev.t === 'mensaje') duoChatService.llega(ev.am, ev.m); if (ev && ev.t === 'dia') friendsService.dia(ev.am, ev.k, ev.v); } };
function almacen(ll, v, semilla) {
  let o = null; const guardar = () => { try { localStorage.setItem(ll, JSON.stringify(o)); } catch (e) { avisar('Sin espacio para guardar en este navegador'); } };
  const lee = () => { if (o) return o; try { if (Q.get('reset') === '1') localStorage.removeItem(ll); o = JSON.parse(localStorage.getItem(ll)); } catch (e) { o = null; } if (!o || o.v !== v) { o = semilla(); guardar(); } return o; };
  return { get o() { return lee(); }, cambiar(f) { const r = f(lee()); guardar(); cambioDuo(); return r; }, restaurar() { o = semilla(); guardar(); }, copia: () => JSON.stringify(lee()), volver(t) { o = JSON.parse(t); guardar(); cambioDuo(); } };
}
let cdRaf = 0; function cambioDuo() { if (cdRaf) return; cdRaf = requestAnimationFrame(() => { cdRaf = 0; if (SUBS_D[SUB]) pintarCuerpo(); else pintarCampana(); }); }
const hhmm = (ts = Date.now()) => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const hace = (ts) => { const d = new Date(ts), h = new Date(), n = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return n <= 0 ? hhmm(ts) : n === 1 ? 'ayer' : `hace ${n} d`; };

/* ---------- amigos ---------- */
/* lo normalizado va encendido; todo dato exacto parte apagado y solo lo enciende la persona */
const PERMISOS = { entreno: ['Entreno', '✓ y días de racha'], nut: ['Nutrición', '% y estado'], pasos: ['Pasos', '% de la meta'], evo: ['Cuerpo evolutivo', 'etapa'], peso: ['Peso exacto', 'kilos'], kcal: ['Kcal y macros exactos', 'cifras del día'], comidas: ['Comidas y fotos', 'nombres e imágenes'] };
const EXACTOS = ['peso', 'kcal', 'comidas'];
const permisos0 = () => ({ entreno: true, nut: true, pasos: true, evo: true, peso: false, kcal: false, comidas: false });
const DIRECTORIO = [['alex.fit', 'Alex'], ['cata.corre', 'Cata'], ['nico.lift', 'Nico'], ['javi.mov', 'Javi'], ['tomas.trail', 'Tomás'], ['anto.pilates', 'Anto'], ['seba.nada', 'Seba'], ['fer.ciclismo', 'Fer'], ['maida.box', 'Maida']];
const nuevoAmigo = (n, u, o = {}) => ({ id: u.replace(/^@/, '').split('.')[0], n, u: `@${u.replace(/^@/, '')}`, linea: false, pausa: null, racha: 0, etapa: 1, pico: 16, h2h: { yo: 0, el: 0, emp: 0 }, permisos: permisos0(), dias: {}, ...o });
const friendsStore = almacen('nessera_friends_v1', 1, () => ({ v: 1, activo: 'alex', yo: { n: 'Tú', u: 'tu.usuario', cod: 'NSR-4821' }, estricto: false,
  amigos: [nuevoAmigo('Alex', 'alex.fit', { linea: true, racha: 21, etapa: 3, pico: 16.3, h2h: { yo: 4, el: 3, emp: 1 } }), nuevoAmigo('Cata', 'cata.corre', { racha: 9, etapa: 2, pico: 11, h2h: { yo: 2, el: 5, emp: 0 }, pausa: { hasta: suma(K_HOY, 3), motivo: 'Viaje' } }), nuevoAmigo('Nico', 'nico.lift', { linea: true, racha: 33, etapa: 4, pico: 19, h2h: { yo: 1, el: 1, emp: 0 } })],
  recibidas: [{ u: '@javi.mov', n: 'Javi' }], enviadas: [{ u: '@tomas.trail', n: 'Tomás' }] }));
const FR = () => friendsStore.o, amigo = (id) => FR().amigos.find((x) => x.id === id) || null, amigoAct = () => amigo(FR().activo) || FR().amigos[0] || nuevoAmigo('Sin amigo', 'nadie');
const friendsService = {
  async buscar(q) { const t = sinTilde(q.replace(/^@/, '').trim()); return t ? DIRECTORIO.filter(([u, n]) => (u.includes(t) || sinTilde(n).includes(t))).map(([u, n]) => ({ u: `@${u}`, n, ya: FR().amigos.some((x) => x.u === `@${u}`) ? 'amigo' : FR().enviadas.some((x) => x.u === `@${u}`) ? 'enviada' : FR().recibidas.some((x) => x.u === `@${u}`) ? 'recibida' : '' })) : []; },
  async solicitar(u, n) { RED.enviar('/solicitud', { u }); friendsStore.cambiar((o) => { if (!o.enviadas.some((x) => x.u === u)) o.enviadas.unshift({ u, n }); }); },
  /* un código de invitación propio o ajeno: NSR- y 4 números */
  async porCodigo(c) { const t = c.trim().toUpperCase(); if (!/^NSR-\d{4}$/.test(t)) throw new Error('El código tiene la forma NSR-1234'); if (t === FR().yo.cod) throw new Error('Ese es tu propio código: compártelo con tu amigo'); const [u, n] = DIRECTORIO.filter(([x]) => !FR().amigos.some((a) => a.u === `@${x}`) && !FR().enviadas.some((a) => a.u === `@${x}`))[0] || []; if (!u) throw new Error('No encontré a nadie con ese código'); await this.solicitar(`@${u}`, n); return n; },
  async responder(u, si) { RED.enviar('/respuesta', { u, si }); friendsStore.cambiar((o) => { const x = o.recibidas.find((y) => y.u === u); if (!x) return; o.recibidas = o.recibidas.filter((y) => y !== x); if (si) o.amigos.push(nuevoAmigo(x.n, x.u, { linea: true, racha: 5, etapa: 2 })); }); },
  async cancelar(u) { friendsStore.cambiar((o) => { o.enviadas = o.enviadas.filter((y) => y.u !== u); }); }, async eliminar(id) { friendsStore.cambiar((o) => { o.amigos = o.amigos.filter((x) => x.id !== id); if (o.activo === id) o.activo = (o.amigos[0] || {}).id || null; }); },
  async activar(id) { friendsStore.cambiar((o) => { o.activo = id; }); }, async renombrar(id, n) { friendsStore.cambiar((o) => { const x = o.amigos.find((y) => y.id === id); if (x && n) x.n = n.slice(0, 20); }); },
  async permiso(id, k, v) { friendsStore.cambiar((o) => { const x = o.amigos.find((y) => y.id === id); if (x) x.permisos[k] = v; }); }, async estricto(v) { friendsStore.cambiar((o) => { o.estricto = v; }); },
  async dia(id, k, v) { friendsStore.cambiar((o) => { const x = o.amigos.find((y) => y.id === id); if (x) x.dias[k] = v ? { ...(x.dias[k] || {}), ...v } : undefined; if (x && !v) delete x.dias[k]; }); },
};
/* ¿puede el amigo activo ver este dato mío? El modo estricto deja solo ✓ y puntos */
const permite = (k, a = amigoAct()) => (FR().estricto ? k === 'entreno' : !!(a.permisos || {})[k]);

/* ---------- el día de cada uno, siempre en % y sí/no ---------- */
const hoyD = () => suma(K_HOY, SY().salto || 0);
const puntos = (en, pasos, nu) => (en ? 40 : 0) + (pasos >= 100 ? 30 : pasos >= 50 ? 15 : 0) + (nu === 'boost' ? 30 : nu === 'cruiser' ? 15 : 0);
const vacioD = { en: false, brasa: false, pasos: 0, nut: 0, nu: 'stalled', dor: false, pts: 0, completo: false };
function yoDia(k = hoyD()) { if (k > K_HOY && (SY().sim || {})[k]) return { ...vacioD, en: true, pasos: 104, nut: 100, nu: 'boost', pts: 100, completo: true }; if (k > K_HOY || k < K_INI) return { ...vacioD }; const t = trio(k); return { en: t.en, desc: t.desc, brasa: esBrasa(k), pasos: Math.round(t.pasos / metaP() * 100), nut: dia(k).comidas.length ? Math.round(avanceNut(k).s * 100) : 0, nu: t.nu, dor: Rituales.e.dorada.dias[k] === 'si', pts: t.pts, completo: t.completo }; }
/* semana escrita de Alex; el resto sale de una regla fija por amigo y fecha (datos de ejemplo) */
const SEM_ALEX = { 0: [1, 102, 100, 1], 1: [1, 109, 78, 0], 2: [0, 111, 100, 1], 3: [1, 114, 100, 1], 4: [1, 105, 81, 1] };
function amDia(a = amigoAct(), k = hoyD()) {
  let v; if (k > K_HOY) v = [0, 0, 0, 0]; else if (a.id === 'alex' && lunes(k) === lunes(K_HOY)) v = SEM_ALEX[entre(lunes(k), k)] || [0, 0, 0, 0]; else { const h = [...(a.id + k)].reduce((x, c) => x * 31 + c.charCodeAt(0) >>> 0, 7); v = a.pausa && k === K_HOY ? [0, 18, 40, 0] : [h % 7 < 5 ? 1 : 0, 62 + h % 53, h % 3 ? 70 + h % 25 : 100, h % 2]; }
  const o = { en: !!v[0], brasa: false, pasos: v[1], nut: v[2], dor: !!v[3], ...((a.dias || {})[k] || {}) }; o.nu = o.nut >= 100 ? 'boost' : o.nut >= 50 ? 'cruiser' : 'stalled'; o.pts = puntos(o.en, o.pasos, o.nu); o.completo = o.en && o.pasos >= 100 && o.nu === 'boost'; return o;
}
const rachaComp = (k = K_HOY) => Math.max(0, amigoAct().racha - dias(suma(k, 1), K_HOY).filter((x) => amDia(amigoAct(), x).en).length), compEntreno = (k = K_HOY) => amDia(amigoAct(), k).en;
/* ritmo fantasma: a qué % suele ir el amigo a una hora (0 a 24) */
const ritmo = (a, h) => Math.round(100 / (1 + Math.exp(-(h - a.pico) / 2.2)));

/* ---------- Fuego Cruzado: la racha sube solo si los dos cumplen el mismo día ---------- */
const REGLAS = { cualquiera: 'Cualquier meta del día', entreno: 'Solo entreno o Brasa', pasos: 'Solo pasos ≥ 10k', dorada: 'Hora Dorada compartida' };
const DUAL_DESDE = 5, SYNC_MULTIPLIER = 1.5;
const cumple = (d, regla) => d.met ?? ({ entreno: d.en || d.brasa, pasos: d.pasos >= 100, dorada: d.dor, cualquiera: d.en || d.brasa || d.pasos >= 100 || d.nu === 'boost' || d.dor })[regla];
/* pura: cuenta hacia atrás desde «hoy». Una pausa acordada no suma ni corta; un día sin los dos, corta */
function contarSinc(ds, hoy) { let n = 0, k = hoy; const d = ds[hoy]; if (!(d && (d.sello || d.pausa))) k = suma(hoy, -1); for (let i = 0; i < 999; i++) { const x = ds[k]; if (x && x.sello) n++; else if (!(x && x.pausa)) break; k = suma(k, -1); } return n; }
const syncStore = almacen('nessera_duo_sync_v1', 1, () => { const d = (n) => suma(K_HOY, -n), si = { yo: true, el: true, sello: true }; return { v: 1, mult: SYNC_MULTIPLIER, salto: 0, por: { alex: { regla: 'cualquiera', mejor: 14, dias: { [d(7)]: si, [d(6)]: si, [d(5)]: { yo: false, el: true }, [d(4)]: { yo: true, el: false }, [d(3)]: si, [d(2)]: si, [d(1)]: si } }, cata: { regla: 'pasos', mejor: 6, dias: { [d(1)]: { yo: false, el: false, pausa: true }, [d(2)]: si, [d(3)]: si } }, nico: { regla: 'entreno', mejor: 3, dias: { [d(1)]: { yo: true, el: false } } } } }; });
const SY = () => syncStore.o, par = (id = amigoAct().id) => SY().por[id] || (SY().por[id] = { regla: 'cualquiera', mejor: 0, dias: {} });
const duoSyncService = {
  /* mira el día de hoy de los dos y lo sella (o lo abre, si algo se deshizo) */
  revisar(id = amigoAct().id) {
    const a = amigo(id); if (!a) return null; const p = par(id), k = hoyD(), yo = !!cumple(yoDia(k), p.regla), el = !!cumple(amDia(a, k), p.regla), d = p.dias[k] || {}, sello = yo && el && !(d.pausa && !d.auto), antes = contarSinc(p.dias, k);
    /* tu pausa general también cuida esta racha: el día queda en pausa solo si no cumplieron los dos */
    const g = !!DU().pausa && k <= DU().pausa.hasta && !sello; if (g && !d.pausa) { p.dias[k] = { ...d, pausa: true, auto: true }; syncStore.cambiar(() => {}); return this.estado(id); } if (d.auto && !g) { delete d.pausa; delete d.auto; }
    if (d.yo !== yo || d.el !== el || !!d.sello !== sello) { p.dias[k] = { ...d, yo, el, sello }; const n = contarSinc(p.dias, k); if (sello && !d.av) { p.dias[k].av = true; p.mejor = Math.max(p.mejor, n); if (n === DUAL_DESDE) feedDuo(`Fuego Dual activado con ${a.n} · ×${String(SY().mult).replace('.', ',')} pts`, 1); else feedDuo(`Fuego Cruzado encendido · Día ${n}`, 1); } syncStore.cambiar(() => {}); RED.enviar('/dia', this.token(id)); }
    return this.estado(id, antes);
  },
  estado(id = amigoAct().id) {
    const p = par(id), k = hoyD(), d = p.dias[k] || {}, n = contarSinc(p.dias, k), ay = p.dias[suma(k, -1)] || {}, corte = !n && !d.sello && !d.pausa && !ay.sello && !ay.pausa && p.mejor > 0 && p.reen !== k;
    return { n, yo: !!d.yo, el: !!d.el, pausa: !!d.pausa, sello: !!d.sello, mejor: Math.max(p.mejor, n), regla: p.regla, dual: n >= DUAL_DESDE, z: d.pausa ? 'pausa' : d.sello ? (n >= DUAL_DESDE ? 'dual' : 'cruzado') : d.yo ? 'solo-yo' : d.el ? 'solo-el' : corte ? 'corte' : 'pend', escudo: !dias(lunes(k), k).some((x) => (p.dias[x] || {}).pausa) };
  },
  async regla(id, r) { syncStore.cambiar(() => { par(id).regla = r; }); }, async pausar(id) { syncStore.cambiar(() => { const p = par(id), k = hoyD(); p.dias[k] = { ...(p.dias[k] || {}), pausa: true, sello: false }; }); }, async quitarPausa(id) { syncStore.cambiar(() => { const d = par(id).dias[hoyD()]; if (d) delete d.pausa; }); },
  async reencender(id) { syncStore.cambiar(() => { par(id).reen = hoyD(); }); }, async mult(v) { syncStore.cambiar((o) => { o.mult = clamp(v, 1, 3); }); }, async simularDia() { syncStore.cambiar((o) => { o.salto = (o.salto || 0) + 1; }); }, async simularYo() { syncStore.cambiar((o) => { const k = hoyD(); o.sim = { ...o.sim, [k]: !(o.sim || {})[k] }; }); },
  /* lo único que viaja: la fecha, quién, si cumplió, la racha y la pausa. Ni peso, ni calorías, ni fotos, ni plata */
  token(id = amigoAct().id) { const e = this.estado(id); return { date: hoyD(), userId: FR().yo.u, metGoal: e.yo, streakDays: e.n, agreedPause: e.pausa }; },
};
/* ¿ese día estaban en Fuego Dual? Multiplica los puntos de los dos */
const dualEn = (k) => { const p = par(); return !!(p.dias[k] || {}).sello && contarSinc(p.dias, k) >= DUAL_DESDE; };

/* ---------- puntos de la semana ---------- */
const bonoEn = (k) => { const b = DU().bono; return !!b && b.am === amigoAct().id && k >= b.de && k <= suma(b.de, 1); };   // 48 h: el día en que se activa y el siguiente
/* los multiplicadores no se suman entre sí: vale el mayor */
function ptsDia(k, quien) { const t = quien === 'yo' ? yoDia(k) : amDia(amigoAct(), k), m = Math.max(dualEn(k) ? SY().mult : 1, quien === 'yo' && t.completo && bonoEn(k) ? 1.5 : 1); return Math.round(t.pts * m); }
const diasSem = () => semDe(hoyD()).filter((k) => k <= hoyD() && k >= K_INI), indice = (quien) => diasSem().reduce((s, k) => s + ptsDia(k, quien), 0);

/* ---------- duelos, misión, sesiones, pausa y avisos ---------- */
const DUELOS = { pasos: ['Pasos', (d) => Math.min(100, d.pasos)], prot: ['Nutrición %', (d) => d.nut], entreno: ['Entreno o Brasa', (d) => (d.en || d.brasa ? 100 : 0)], dorada: ['Hora Dorada', (d) => (d.dor ? 100 : 0)] };
const MISIONES = { pasos: ['pasos combinados', 140000], sesiones: ['sesiones sumadas', 8], dorada: ['Horas Doradas sumadas', 10] };
const TIPOS_SES = ['Entrenar', 'Caminar', 'Correr', 'Movilidad'];
const stateStore = almacen('nessera_duo_v2', 2, () => { const a = Date.now(), h = 36e5; return { v: 2, bono: null, apuesta: { alex: 'Quien pierde graba 50 burpees', cata: 'Quien pierde invita el café' }, insignias: [{ n: '8 sesiones sumadas', sem: suma(lunes(K_HOY), -7) }], mision: { tipo: 'pasos', meta: 140000, sem: lunes(K_HOY) },
  duelos: [{ id: 'du1', am: 'alex', tipo: 'pasos', h: 24, est: 'pendiente', de: 'el', ts: a - 2 * h }, { id: 'du2', am: 'alex', tipo: 'prot', h: 48, est: 'activo', de: 'yo', ts: a - 21 * h, t0: a - 20 * h, k0: suma(K_HOY, -1) }],
  sesiones: [{ id: 'se1', am: 'alex', k: suma(K_HOY, 1), h: '10:00', tipo: 'Correr', yo: null, el: 'listo' }], pausa: null, compartidos: [{ id: 'co1', t: 'rutina', n: 'Push de Alex', de: 'el', am: 'alex', ts: a - 26 * h, cod: null }, { id: 'co2', t: 'rutina', n: 'Calistenia Upper A', de: 'yo', am: 'alex', ts: a - 75 * h, cod: null }, { id: 'co3', t: 'rutina', n: 'Pierna de Nico', de: 'el', am: 'nico', ts: a - 98 * h, cod: null }],
  feed: [{ ts: a - 3 * h, x: 'Alex completó su entreno · +40 pts' }, { ts: a - 5 * h, x: 'Alex llegó al 100% de pasos · +30 pts' }, { ts: a - 25 * h, x: 'Fuego Cruzado encendido · Día 3', y: 1 }, { ts: a - 27 * h, x: 'Alex te mandó «¡Buen entreno!»' }],
  avisos: [{ id: 'av1', t: 'toque', x: 'Alex te dio un toque', ts: a - 3 * h, v: false }] }; });
const DU = () => stateStore.o;
function feedDuo(x, mio) { stateStore.cambiar((o) => { o.feed.unshift({ ts: Date.now(), x, ...(mio ? { y: 1 } : {}) }); o.feed.length = Math.min(o.feed.length, 40); }); }
function avisoDuo(t, x) { stateStore.cambiar((o) => { o.avisos.unshift({ id: nid('av'), t, x, ts: Date.now(), v: false }); o.avisos.length = Math.min(o.avisos.length, 30); }); }
const carrera = (d) => { if (d.res) return d.res; const f = DUELOS[d.tipo][1], a = amigo(d.am), n = d.h / 24, ks = d.k0 ? dias(d.k0, suma(d.k0, n - 1)).filter((k) => k <= hoyD()) : []; const s = (g) => Math.round(ks.reduce((t, k) => t + f(g(k)), 0) / n); return { yo: s((k) => yoDia(k)), el: a ? s((k) => amDia(a, k)) : 0 }; };
const finDuelo = (d) => (d.t0 ? d.t0 + d.h * 36e5 + (d.congelado || 0) : 0);
const duoStateService = {
  async lanzar(am, tipo, h) { const d = { id: nid('du'), am, tipo, h, est: 'pendiente', de: 'yo', ts: Date.now() }; stateStore.cambiar((o) => { o.duelos.unshift(d); }); await duoChatService.enviar(am, { t: 'duelo', ref: d.id }); RED.enviar('/duelo', d); feedDuo(`Duelo lanzado a ${amigo(am).n}: ${DUELOS[tipo][0]}, ${h} h`, 1); return d; },
  async aceptar(id) { stateStore.cambiar((o) => { const d = o.duelos.find((x) => x.id === id); if (d && d.est === 'pendiente') Object.assign(d, { est: 'activo', t0: Date.now(), k0: hoyD() }); }); }, async rechazar(id) { stateStore.cambiar((o) => { const d = o.duelos.find((x) => x.id === id); if (d) d.est = 'rechazado'; }); },
  /* cierra los que cumplieron su plazo real y anota el marcador histórico */
  cerrar(id, res) { const d = DU().duelos.find((x) => x.id === id); if (!d || d.est !== 'activo') return; const r = res || carrera(d), g = r.yo === r.el ? 'emp' : r.yo > r.el ? 'yo' : 'el'; stateStore.cambiar(() => { d.est = 'fin'; d.res = r; d.gana = g; }); friendsStore.cambiar((o) => { const a = o.amigos.find((x) => x.id === d.am); if (a) a.h2h[g]++; }); const n = (amigo(d.am) || {}).n; feedDuo(g === 'emp' ? `Duelo empatado con ${n}` : g === 'yo' ? `Ganaste el duelo de ${DUELOS[d.tipo][0].toLowerCase()} a ${n}` : `${n} ganó el duelo de ${DUELOS[d.tipo][0].toLowerCase()}`, g === 'yo' ? 1 : 0); avisoDuo('duelo', `Duelo terminado con ${n}: ${r.yo}% a ${r.el}%`); },
  revisar() { if (DU().pausa && hoyD() > DU().pausa.hasta) this.pausar(null); if (DU().pausa) return; DU().duelos.filter((d) => d.est === 'activo' && Date.now() >= finDuelo(d)).forEach((d) => this.cerrar(d.id)); },
  async apuesta(am, t) { stateStore.cambiar((o) => { o.apuesta[am] = t.slice(0, 80); }); }, async bono(si) { stateStore.cambiar((o) => { o.bono = si ? { de: hoyD(), am: amigoAct().id } : null; }); if (si) feedDuo('Activaste el Bono de Remontada (48 h)', 1); },
  async mision(tipo, meta) { stateStore.cambiar((o) => { o.mision = { tipo, meta, sem: lunes(hoyD()) }; }); }, avanceMision() { const m = DU().mision, a = amigoAct(), f = { pasos: (d) => d.pasos * 100, sesiones: (d) => (d.en ? 1 : 0), dorada: (d) => (d.dor ? 1 : 0) }[m.tipo], s = (g) => semDe(m.sem).filter((k) => k <= hoyD()).reduce((t, k) => t + f(g(k)), 0), yo = s((k) => yoDia(k)), el = s((k) => amDia(a, k)); return { yo: yo / m.meta, el: el / m.meta, t: m.ok ? 1 : Math.min(1, (yo + el) / m.meta) }; },
  revisarMision() { const m = DU().mision; if (!m.ok && this.avanceMision().t >= 1) { stateStore.cambiar((o) => { o.mision.ok = true; o.insignias.unshift({ n: `${n0(m.meta)} ${MISIONES[m.tipo][0]}`, sem: m.sem }); }); feedDuo('Misión cooperativa cumplida: insignia para los dos', 1); } },
  async agendar(s) { stateStore.cambiar((o) => { o.sesiones.push({ id: nid('se'), yo: null, el: null, ...s }); o.sesiones.sort((a, b) => (a.k + a.h < b.k + b.h ? -1 : 1)); }); RED.enviar('/sesion', s); }, async marcarSesion(id, quien, v) { stateStore.cambiar((o) => { const s = o.sesiones.find((x) => x.id === id); if (!s) return; s[quien] = v; if (s.yo === 'sesion' && s.el === 'sesion') s.t0 = s.t0 || Date.now(); else delete s.t0; }); }, async borrarSesion(id) { stateStore.cambiar((o) => { o.sesiones = o.sesiones.filter((x) => x.id !== id); }); },
  /* pausa: congela plazos de duelos y no corta el Fuego Cruzado; el amigo solo ve «En pausa hasta…» */
  async pausar(p) { stateStore.cambiar((o) => { if (p) o.pausa = { ...p, desde: Date.now() }; else if (o.pausa) { const t = Date.now() - o.pausa.desde; o.duelos.forEach((d) => { if (d.est === 'activo') d.congelado = (d.congelado || 0) + t; }); o.pausa = null; } }); RED.enviar('/pausa', p ? { hasta: p.hasta } : null); feedDuo(p ? `En pausa hasta el ${dm(p.hasta)}` : 'Volviste de la pausa', 1); },
  async compartido(x) { stateStore.cambiar((o) => { o.compartidos.unshift({ id: nid('co'), ts: Date.now(), am: amigoAct().id, ...x }); o.compartidos.length = Math.min(o.compartidos.length, 40); }); }, async vistos() { stateStore.cambiar((o) => { o.avisos.forEach((x) => { x.v = true; }); }); },
};

/* ---------- chat: texto en localStorage, fotos en IndexedDB ---------- */
const MEDIA = {
  p: null, urls: new Map(),
  abrir() { return this.p || (this.p = new Promise((ok, no) => { if (!('indexedDB' in window)) { no(new Error('Este navegador no guarda fotos')); return; } const r = indexedDB.open('nessera_duo_chat_media_db', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
  async tx(modo, f) { const db = await this.abrir(); return new Promise((ok, no) => { const t = db.transaction('fotos', modo), r = f(t.objectStore('fotos')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); },
  /* máximo 1.200 px de lado; WebP a 0,78 (JPEG si el navegador no sabe WebP) */
  async comprimir(archivo) { let b; try { b = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch (e) { throw new Error('No pude abrir esa imagen. Prueba con JPG, PNG o WebP'); } const k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d'); g.fillStyle = '#0e1115'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); const a = (t) => new Promise((ok) => c.toBlob(ok, t, .78)); let r = await a('image/webp'); if (!r || r.type !== 'image/webp') r = await a('image/jpeg'); if (!r) throw new Error('No pude comprimir la imagen'); return { blob: r, w: c.width, h: c.height }; },
  async guardar(blob) { const id = nid('cf'); await this.tx('readwrite', (s) => s.put(blob, id)); return id; }, async blob(id) { return this.tx('readonly', (s) => s.get(id)); }, async url(id) { if (this.urls.has(id)) return this.urls.get(id); const b = await this.blob(id); if (!b) return null; const u = URL.createObjectURL(b); this.urls.set(id, u); return u; },
  borrar(id) { this.urls.delete(id); return this.tx('readwrite', (s) => { s.delete(id); return null; }).catch(() => {}); }, limpiar() { this.urls.clear(); return this.tx('readwrite', (s) => { s.clear(); return null; }).catch(() => {}); },
};
const REACC = { fuego: ['Fuego', 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z'], bien: ['Bien', 'M5 12.500l4.500 4.500L19 7'], vamos: ['Vamos', 'M13 3L5 14h6l-1 7 8-11h-6z'], pulgar: ['Pulgar', 'M7 11v9H4v-9zM7 11l4-7c2 0 2 2 1.500 5H18c1.500 0 2 1 1.700 2.300l-1.500 6.500C18 19.400 17 20 16 20H7'] };
const chatStore = almacen('nessera_duo_chat_v1', 1, () => { const a = Date.now(), h = 36e5; return { v: 1, visto: { alex: a - 2.5 * h, cata: a, nico: a }, hilos: {
  alex: [{ id: 'm1', de: 'el', t: 'txt', x: '¿Entrenas hoy?', ts: a - 26 * h }, { id: 'm2', de: 'yo', t: 'txt', x: 'Sí, Upper A en la tarde', ts: a - 25.8 * h, est: 'leido', rx: { el: 'vamos' } }, { id: 'm3', de: 'el', t: 'foto', demo: true, x: 'Ya cerré el mío', ts: a - 25 * h }, { id: 'm4', de: 'yo', t: 'txt', x: 'Buena. Mañana te alcanzo', ts: a - 24.5 * h, est: 'leido' }, { id: 'm5', de: 'el', t: 'duelo', ref: 'du1', ts: a - 2 * h }],
  cata: [{ id: 'm6', de: 'el', t: 'txt', x: 'Estoy de viaje, vuelvo el lunes', ts: a - 30 * h }], nico: [{ id: 'm7', de: 'yo', t: 'txt', x: '¿Pierna el martes?', ts: a - 50 * h, est: 'leido' }, { id: 'm8', de: 'el', t: 'txt', x: 'Dale, a las 19', ts: a - 49 * h }] } }; });
const CH = () => chatStore.o, hilo = (id) => CH().hilos[id] || (CH().hilos[id] = []), sinLeer = (id) => hilo(id).filter((m) => m.de === 'el' && m.ts > (CH().visto[id] || 0)).length, noLeidos = () => FR().amigos.reduce((s, a) => s + sinLeer(a.id), 0);
const duoChatService = {
  async enviar(id, m) { const x = { id: nid('ms'), de: 'yo', ts: Date.now(), est: 'enviado', ...m }; chatStore.cambiar(() => { hilo(id).push(x); }); RED.enviar('/mensaje', { a: id, t: x.t, x: x.x }); if (!SERVICIOS.base) this.simularEntrega(id, x.id); return x; },
  /* sin servidor, el «entregado» y el «leído» son parte del ejemplo */
  simularEntrega(id, m) { const pon = (e, t) => setTimeout(() => { const x = hilo(id).find((y) => y.id === m); if (x) chatStore.cambiar(() => { x.est = e; }); }, t); pon('entregado', 900); if ((amigo(id) || {}).linea) pon('leido', 2600); },
  async llega(id, m) { chatStore.cambiar(() => { hilo(id).push({ id: nid('ms'), de: 'el', ts: Date.now(), ...m }); }); if (SUB === 'chat' && CT.am === id) this.leer(id); }, async leer(id) { if (sinLeer(id)) chatStore.cambiar((o) => { o.visto[id] = Date.now(); }); },
  async reaccion(id, m, r) { chatStore.cambiar(() => { const x = hilo(id).find((y) => y.id === m); if (!x) return; x.rx = x.rx || {}; if (x.rx.yo === r) delete x.rx.yo; else x.rx.yo = r; }); }, async borrar(id, m) { const x = hilo(id).find((y) => y.id === m); chatStore.cambiar((o) => { o.hilos[id] = hilo(id).filter((y) => y.id !== m); }); return x; },
};
/* vuelve todo Dúo a los datos de ejemplo */
function restaurarDuo() { [friendsStore, syncStore, stateStore, chatStore].forEach((x) => x.restaurar()); MEDIA.limpiar(); if (typeof FU !== 'undefined') FU.prev = null; cambioDuo(); }
