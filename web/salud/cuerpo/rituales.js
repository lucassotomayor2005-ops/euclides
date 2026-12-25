'use strict';
/* ============================================================
   RITUALES: las reglas de la «Racha de Cuerpo» y su guardado. No dibuja nada ni depende de Salud:
   también lo carga Finanzas para «Pausar 48 h» y «Dinero protegido».
   Hay UNA racha: la suman el entreno del día o la Brasa de 2 minutos. Hora Dorada, Noche y Filtro 48 h no llevan racha: cargan el día.
   Guarda en localStorage «nessera_rituales_v1». Los días son fechas locales AAAA-MM-DD; las 48 h son horas reales.
   Cada cambio avisa con el evento «rituales» (misma página) y «storage» (Salud ↔ Finanzas).
   ============================================================ */
const Rituales = (() => {
  const LL = 'nessera_rituales_v1', H48 = 48 * 36e5;
  /* ---------- fechas locales, a mediodía: ni el huso ni el cambio de hora corren un día ---------- */
  const clave = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mas = (k, n) => { const [a, m, d] = k.split('-').map(Number); return clave(new Date(a, m - 1, d + n, 12)); };
  let cont = 0; const id = () => `f${Date.now().toString(36)}${(cont++).toString(36)}`;

  /* ---------- reglas puras ---------- */
  /* días seguidos que cumplen; si hoy aún no, cuenta hasta ayer */
  function seguidos(ok, hoy) { let n = 0, k = hoy; if (!ok(k)) k = mas(k, -1); while (n < 999 && ok(k)) { n++; k = mas(k, -1); } return n; }
  /* qué sostuvo la racha un día: el entreno manda sobre la brasa */
  const base = (e, k, entreno) => (entreno(k) === 'si' ? 'entreno' : e.brasa.dias[k] ? 'brasa' : entreno(k) === 'descanso' ? 'descanso' : null);
  /* la racha: entreno y brasa suman un día; el descanso programado ni suma ni corta. «entera» = llega sin cortes hasta el primer día anotado */
  function racha(e, hoy, entreno, ini) {
    let n = 0, k = base(e, hoy, entreno) ? hoy : mas(hoy, -1);
    while (k >= ini) { const b = base(e, k, entreno); if (!b) return { n, entera: false }; if (b !== 'descanso') n++; k = mas(k, -1); }
    return { n, entera: true };
  }
  const dorada = (e, hoy) => ({ n: seguidos((k) => e.dorada.dias[k] === 'si', hoy), hoy: e.dorada.dias[hoy] || null });
  const listos = (e, k) => { const n = e.friccion.noches[k] || []; return e.friccion.items.filter((x) => n.includes(x.id)).length; };
  const sellada = (e, k) => listos(e, k) === e.friccion.items.length;
  /* carga del día, de 0 a 100: base 40 y 20 por cada pilar. Nutrición y pasos (extra, de 0 a 10) solo ayudan cuando ya hay base; el 100 pide los cuatro */
  function carga(e, k, entreno, extra = 0) {
    const b = base(e, k, entreno), p = [b === 'entreno' || b === 'brasa', e.dorada.dias[k] === 'si', sellada(e, k), e.filtro.dias[k] === 'si'], n = p.filter(Boolean).length;
    return { base: b, pilares: p, n, pct: n === 4 ? 100 : (p[0] ? 40 + extra : 0) + (n - (p[0] ? 1 : 0)) * 20 };
  }
  const restante = (it, ahora) => Math.max(0, it.creado + H48 - ahora);
  const estadoItem = (it, ahora) => (it.estado !== 'espera' ? it.estado : restante(it, ahora) ? 'espera' : 'listo');
  const protegido = (e) => Math.max(0, e.filtro.items.filter((x) => x.estado === 'descartado').reduce((s, x) => s + x.m, 0) + (e.filtro.base || 0) - (e.filtro.abonado || 0));
  const reloj = (ms) => { const s = Math.ceil(ms / 1000), p = (v) => String(v).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };

  /* ---------- datos de ejemplo ---------- */
  const NOCHE = [{ id: 'p1', n: 'Ropa lista' }, { id: 'p2', n: 'Escritorio' }, { id: 'p3', n: 'Comida y agua' }];
  function semilla(hoy) {
    const ahora = Date.now(), dias = (n, v) => Object.fromEntries(Array.from({ length: n }, (_, i) => [mas(hoy, -1 - i), v]));
    return {
      v: 1, modelo: 2, brasa: { habito: '2 min de movilidad articular', opciones: ['2 min de movilidad articular', '20 flexiones', '2 min de core'], dias: { [mas(hoy, -5)]: { h: '22:40', n: '20 flexiones' } }, reloj: null },
      dorada: { min: 45, hora: '07:30', dias: { ...dias(6, 'si'), [mas(hoy, -7)]: 'no' }, reloj: null },
      friccion: { items: NOCHE.map((x) => ({ ...x })), noches: dias(4, NOCHE.map((x) => x.id)) },
      filtro: { base: 0, abonado: 0, salida: [], dias: Object.fromEntries([1, 2, 6, 9, 12].map((n) => [mas(hoy, -n), 'si'])), items: [
        { id: 'a1', n: 'Audífonos inalámbricos', m: 54990, cat: 'Tecnología', nota: 'Los actuales funcionan', creado: ahora - 17 * 36e5, estado: 'espera' },
        { id: 'a2', n: 'Zapatillas de temporada', m: 69990, cat: 'Ropa', nota: '', creado: ahora - 50 * 36e5, estado: 'espera' },
        { id: 'a3', n: 'Suscripción de juegos', m: 8990, cat: 'Ocio', nota: '', creado: ahora - 9 * 864e5, estado: 'descartado', fin: ahora - 6 * 864e5 },
        { id: 'a4', n: 'Lámpara de escritorio', m: 24990, cat: 'Hogar', nota: '', creado: ahora - 12 * 864e5, estado: 'descartado', fin: ahora - 9 * 864e5 }] },
    };
  }

  /* ---------- lo guardado con el modelo de 4 rachas pasa al de una sola: no se pierde ningún día, ítem ni monto ---------- */
  const VIEJOS = { 'Ropa de entrenamiento separada': 'Ropa lista', 'Escritorio y cocina despejados': 'Escritorio', 'Comidas y botella de agua planificadas': 'Comida y agua' };
  function migrar(o) {
    if (o.modelo === 2) return o;
    o.brasa = { habito: '2 min de movilidad articular', opciones: [], dias: {}, reloj: null, ...o.brasa }; o.dorada = { min: 45, hora: '07:30', dias: {}, reloj: null, ...o.dorada };
    o.friccion = { items: NOCHE.map((x) => ({ ...x })), noches: {}, ...o.friccion }; o.friccion.items.forEach((x) => { x.n = VIEJOS[x.n] || x.n; });   // solo los textos de fábrica; los propios no se tocan
    const f = o.filtro = { base: 0, abonado: 0, salida: [], items: [], dias: {}, ...o.filtro };
    f.items.forEach((x) => { if (x.creado) f.dias[clave(new Date(x.creado))] = 'si'; }); f.items.forEach((x) => { if (x.fin) f.dias[clave(new Date(x.fin))] = x.estado === 'roto' ? 'no' : 'si'; });
    if ('racha' in f) { o.previo = { rachaFiltro: f.racha, claridad: f.claridad }; delete f.racha; delete f.claridad; }
    o.modelo = 2; return o;
  }

  /* ---------- guardado: siempre parte de lo último escrito, para no pisar lo que hizo la otra página ---------- */
  let E = null, HOY0 = clave(new Date());
  const crudo = () => { try { const o = JSON.parse(localStorage.getItem(LL)); if (o && o.v === 1) return o; } catch (x) { /* dañado o sin permiso */ } return null; };
  const leer = () => { const o = crudo(); return o && migrar(o); };
  const est = () => E || (E = leer() || semilla(HOY0));
  const avisa = () => dispatchEvent(new CustomEvent('rituales'));
  function cambiar(f) { const o = leer() || est(); const r = f(o); E = o; try { localStorage.setItem(LL, JSON.stringify(o)); } catch (x) { /* sin espacio: sigue en memoria */ } avisa(); return r; }
  addEventListener('storage', (e) => { if (e.key === LL) { E = leer() || E; avisa(); } });
  const poner = (t) => cambiar((o) => { Object.keys(o).forEach((k) => delete o[k]); Object.assign(o, JSON.parse(t)); });
  const conItem = (i, f) => cambiar((o) => { const x = o.filtro.items.find((y) => y.id === i); if (x) { f(x, o.filtro); x.fin = Date.now(); } });

  return {
    LL, H48, mas, base, racha, carga, dorada, listos, sellada, restante, estadoItem, protegido, reloj, seguidos, semilla, migrar,
    iniciar(hoy, reset) { HOY0 = hoy; if (reset) try { localStorage.removeItem(LL); } catch (x) { /* nada */ } const c = crudo(), nuevo = !c || c.modelo !== 2; E = leer(); if (nuevo) cambiar(() => {}); },
    get e() { return est(); }, copia: () => JSON.stringify(est()), volver: poner, restaurar: () => poner(JSON.stringify(semilla(HOY0))),
    /* brasa */
    brasaLista: (k, h) => cambiar((o) => { o.brasa.dias[k] = { h, n: o.brasa.habito }; o.brasa.reloj = null; }), brasaQuitar: (k) => cambiar((o) => { delete o.brasa.dias[k]; }),
    habito: (t) => cambiar((o) => { o.brasa.habito = t; if (!o.brasa.opciones.includes(t)) { o.brasa.opciones.unshift(t); o.brasa.opciones.length = Math.min(5, o.brasa.opciones.length); } }), brasaReloj: (v) => cambiar((o) => { o.brasa.reloj = v; }),
    /* hora dorada */
    doradaEmpezar: () => cambiar((o) => { o.dorada.reloj = Date.now(); }), doradaParar: () => cambiar((o) => { o.dorada.reloj = null; }), doradaCerrar: (k, v) => cambiar((o) => { if (v) o.dorada.dias[k] = v; else delete o.dorada.dias[k]; o.dorada.reloj = null; }), doradaAjuste: (a) => cambiar((o) => { Object.assign(o.dorada, a); }),
    /* noche lista */
    preparar: (k, i) => cambiar((o) => { const n = o.friccion.noches[k] || []; o.friccion.noches[k] = n.includes(i) ? n.filter((x) => x !== i) : [...n, i]; if (!o.friccion.noches[k].length) delete o.friccion.noches[k]; }), renombrar: (i, n) => cambiar((o) => { const x = o.friccion.items.find((y) => y.id === i); if (x && n) x.n = n; }),
    /* filtro de 48 h: pausar o decidir deja cumplido el día; romper una pausa lo apaga. Nada de esto toca la racha */
    pausar: (x) => cambiar((o) => { const it = { id: id(), n: String(x.n || 'Antojo').slice(0, 50), m: Math.max(0, Math.round(+x.m || 0)), cat: x.cat || 'Otros', nota: String(x.nota || '').slice(0, 140), creado: Date.now(), estado: 'espera' }; if (!o.filtro.dias[HOY0]) { o.filtro.dias[HOY0] = 'si'; it.dia = HOY0; } o.filtro.items.unshift(it); return it; }),
    descartar: (i) => conItem(i, (x, f) => { x.estado = 'descartado'; f.dias[HOY0] = 'si'; }), romper: (i) => conItem(i, (x, f) => { x.estado = 'roto'; f.dias[HOY0] = 'no'; }),
    comprar: (i, aFinanzas) => conItem(i, (x, f) => { x.estado = 'comprado'; f.dias[HOY0] = 'si'; if (aFinanzas) f.salida.push({ n: x.n, m: x.m, cat: x.cat, ts: Date.now() }); }),
    filtroDia: (k, v) => cambiar((o) => { if (v) o.filtro.dias[k] = v; else delete o.filtro.dias[k]; }),
    borrar: (i) => cambiar((o) => { const x = o.filtro.items.find((y) => y.id === i); if (x && x.dia) delete o.filtro.dias[x.dia]; o.filtro.items = o.filtro.items.filter((y) => y.id !== i); }), adelantar: () => cambiar((o) => { const x = o.filtro.items.find((y) => y.estado === 'espera' && restante(y, Date.now())); if (x) x.creado -= H48; return x; }),
    /* lo que Finanzas recoge al abrirse, y lo que abona a una meta */
    recoger: () => (est().filtro.salida.length ? cambiar((o) => o.filtro.salida.splice(0)) : []), abonar: (m) => cambiar((o) => { o.filtro.abonado = (o.filtro.abonado || 0) + m; }),
    /* enlace futuro con «Higiene digital»: devolver los minutos de redes tras despertar, o null si no hay datos */
    ganchos: { redesAlDespertar: async () => null },
  };
})();
