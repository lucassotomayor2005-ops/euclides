/* Axioma › Agenda (26-dic-2026). Calendario por formas, racha de puntitos, lista «Hoy», radar de entregas y sus ventanas.
   Un solo estado (S) para el marco de PC y el de teléfono, guardado en localStorage. Todo dato es de EJEMPLO (ver semilla()).
   Orden del archivo: fechas · estado · semilla · cálculos · piezas · zonas de la pantalla · ventanas · acciones.
   Las zonas (data-z) se vuelven a dibujar solo si su HTML cambió. Clics: data-ax="acción", ver ACC al final.
   Sus clases empiezan con «ax»; los colores que elige la persona van en línea y las paletas no los tiñen (data-sin-tinte). */
(function () {
  'use strict';
  const R = window.R6, ic = R.ic;
  const CLAVE = 'euclides_axioma_agenda_v2';
  const TODAY = '2026-12-10', INICIO = 9 * 60 + 41;          // el «hoy» de toda la maqueta: jueves 10, 9:41 (la hora del teléfono)
  const T0 = performance.now();
  const reducir = () => document.documentElement.dataset.reducir === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios || uno + 's'}`;

  /* ================== fechas y horas (sin zona horaria: todo en UTC) ================== */
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], DC = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'], DL = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const deF = (f) => { const [y, m, d] = f.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const mas = (f, n) => new Date(deF(f) + n * 864e5).toISOString().slice(0, 10);
  const dif = (a, b) => Math.round((deF(b) - deF(a)) / 864e5);
  const dow = (f) => (new Date(deF(f)).getUTCDay() + 6) % 7;
  const dia = (f) => +f.slice(8), mesN = (f) => +f.slice(5, 7) - 1;
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const larga = (f) => `${DIAS[dow(f)]} ${dia(f)} de ${MESES[mesN(f)]}`;
  const corta = (f) => f === TODAY ? 'Hoy' : f === mas(TODAY, 1) ? 'Mañana' : `${cap(DC[dow(f)])} ${dia(f)}${mesN(f) !== mesN(TODAY) ? ' ' + MESES[mesN(f)].slice(0, 3) : ''}`;
  const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const aHora = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dura = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return !h ? `${r} min` : r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`; };
  const ahora = () => Math.min(1439, INICIO + Math.floor((performance.now() - T0) / 60000));
  const c15 = (m) => Math.ceil(m / 15) * 15, r15 = (m) => Math.round(m / 15) * 15;
  const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* ================== catálogos ================== */
  const TIPOS = { evaluacion: ['Prueba', 'Pruebas'], entrega: ['Entrega', 'Entregas'], tarea: ['Tarea', 'Tareas'], clase: ['Clase o reunión', 'Clases y reuniones'], estudio: ['Estudio', 'Estudio'], personal: ['Personal', 'Personales'] };
  const KT = Object.keys(TIPOS), RANGO = { evaluacion: 0, entrega: 1, clase: 2, estudio: 3, tarea: 4, personal: 5 };
  const GORROS = { todo: ['Todo', ''], uni: ['Universidad', '#51bd62'], grupo: ['Grupo', '#ff9fb4'], huerto: ['Huerto', '#2fd0c4'], diseno: ['Diseño', '#ffc24a'], personal: ['Personal', '#c9c9d6'] };
  const SOLIDOS = ['#51bd62', '#2fd0c4', '#6ea6c8', '#3f8cff', '#8b7bff', '#b9a7ff', '#e35bd6', '#ff9fb4', '#ff6b70', '#f0783c', '#f0a860', '#ffc24a', '#c9c9d6', '#8d8d9b'];
  const GRADS = [['Fuego', '#ff9a3d', '#ff2e4c'], ['Océano', '#2fd0c4', '#3f6df6'], ['Menta', '#51bd62', '#9dd5da'], ['Aurora', '#8b7bff', '#2fd0c4'], ['Neón', '#e35bd6', '#3fa2ff'], ['Ámbar', '#ffd76a', '#f0783c'], ['Violeta', '#c9b8ff', '#7a4df0'], ['Grafito', '#b4b4c2', '#565664']];
  /* los siete símbolos: se eligen al crear y parten en gris. FIGT = el que se sugiere mientras no elija. TRAZO = su contorno, para la línea de afuera */
  const FIGS = { cuadrado: 'Cuadrado', triangulo: 'Triángulo', circulo: 'Círculo', rombo: 'Rombo', estrella: 'Estrella', destello: 'Estrella de 4 puntas', pildora: 'Píldora' }, KF = Object.keys(FIGS), GRIS = '#8d8d9b';
  const FIGT = { evaluacion: 'rombo', entrega: 'cuadrado', tarea: 'circulo', clase: 'pildora', estudio: 'triangulo', personal: 'destello' };
  const TRAZO = { cuadrado: 'M26 0H74Q100 0 100 26V74Q100 100 74 100H26Q0 100 0 74V26Q0 0 26 0Z', circulo: 'M50 0A50 50 0 1 1 49.9 0Z', pildora: 'M25 0H75A25 50 0 0 1 75 100H25A25 50 0 0 1 25 0Z', rombo: 'M50 2 98 50 50 98 2 50Z', triangulo: 'M50 6 98 92H2Z', estrella: 'M50.0 3.0 64.1 33.6 97.6 37.5 72.8 60.4 79.4 93.5 50.0 77.0 20.6 93.5 27.2 60.4 2.4 37.5 35.9 33.6Z', destello: 'M50 0 64 36 100 50 64 64 50 100 36 64 0 50 36 36Z' };
  const ANIMS = [['', 'Ninguna'], ['pulso', 'Pulso'], ['shimmer', 'Brillo'], ['halo', 'Halo']];
  const ACCESOS = { Obsidian: 'obsidian://open?vault=Apuntes', Overleaf: 'https://www.overleaf.com/project', MATLAB: 'https://matlab.mathworks.com', Drive: 'https://drive.google.com', 'Aula Virtual': 'https://moodle.org' };
  const urlOk = (u) => /^(https?|obsidian):/i.test(u);
  const hexOk = (c, d = '#8d8d9b') => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;

  /* ================== estado ================== */
  let S, IDX = {};
  const uiBase = () => ({ gorro: 'todo', vista: 'mes', modo: 'compacto', racha: 14, noTipos: [], noRamos: [], lejos: false, sinListas: false });
  function reindexar() { IDX = {}; S.items.forEach((x) => (IDX[x.f] = IDX[x.f] || []).push(x)); }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: vale hasta recargar */ } };
  function cargar() {
    try { const o = JSON.parse(localStorage.getItem(CLAVE)); if (o && o.v === 2 && Array.isArray(o.items) && o.ramos && o.ui) S = o; } catch (e) { /* dañado: se parte del ejemplo */ }
    if (!S) S = semilla(); completar(); reindexar();
  }
  function completar() {                                                      // lo que se fue sumando a la maqueta, sin tocar lo que ya se cambió
    if (!S.anual) { S.items.push(...anual()); S.anual = 1; }
    if (!S.contorno) { S.contorno = [1, 0, 0, 0, 0, 0, 0, 0]; S.items.forEach((x) => { if (!x.fig && /^(Examen|Cumpleaños|Nochebuena|Navidad|Año Nuevo)/.test(x.t)) x.fig = 'estrella'; }); guardar(); }
  }
  const item = (id) => S.items.find((x) => x.id === id);
  const deDia = (f) => IDX[f] || [];
  const nuevoId = () => 'n' + (++S.sig);

  /* ================== semilla: datos de EJEMPLO, todos relativos a TODAY ================== */
  function semilla() {
    let n = 0; const items = [], d = (k) => mas(TODAY, k);
    const add = (k, tipo, ramo, t, h = '', dur = 0, o = {}) => { items.push(Object.assign({ id: 'a' + (++n), t, tipo, ramo, f: d(k), h, dur, e: 'pend', nota: '', prio: 2, lugar: '', tras: null, v: null, links: [], esp: '', hito: false, serie: '', real: 0 }, o)); };
    const L = (...k) => k.map((x) => [x, ACCESOS[x]]), viaje = (ida, vuelta) => ({ de: 'Casa', a: 'Campus', min: 35, ida, vuelta });
    const H = { e: 'hecho' };

    /* los últimos 30 días: [hechas, a medias, total]. La racha sale de estas actividades, no de una lista aparte */
    const PAS = [[4, 0, 5], [5, 0, 5], [5, 0, 9], [0, 0, 3], [1, 0, 4], [6, 0, 7], [3, 0, 3], [3, 1, 6], [6, 0, 7], [4, 0, 4], [5, 0, 5], [1, 0, 4], [0, 0, 3], [5, 0, 9], [6, 0, 7], [4, 0, 4], [6, 0, 7], [3, 1, 6], [4, 0, 4], [5, 0, 6], [0, 0, 2],
      [6, 0, 7], [4, 0, 4], [4, 0, 6], [6, 0, 7], [1, 0, 3], [3, 0, 3], [6, 0, 7], [5, 0, 5], [6, 0, 7]];
    const FIJ = { '-9': [['evaluacion', 'cal', 'Control 2 · Cálculo', '10:00', 60]], '-7': [['entrega', 'est', 'Avance del informe · Estadística', '15:00', 0]], '-6': [['clase', 'gru', 'Grupo de estudio', '20:30', 60]], '-3': [['clase', 'fis', 'Clase · Física', '08:15', 80]],
      '-2': [['tarea', 'prg', 'Revisar el buscador', '18:00', 45]], '-1': [['clase', 'fis', 'Clase · Física', '08:15', 80], ['estudio', 'cal', 'Estudio · Cálculo', '16:00', 90]], '-22': [['evaluacion', 'fis', 'Prueba 2 · Física', '12:00', 90]], '-14': [['entrega', 'prg', 'Entrega 1 · Programación', '18:00', 0]] };
    const CL = [['cal', 'Clase · Cálculo', '10:00', 90], ['est', 'Clase · Estadística', '11:45', 90], ['prg', 'Clase · Programación', '14:00', 90], ['hue', 'Reunión · Huerto', '17:00', 60]];
    const ES = [['fis', 'Repaso · Física', '15:45', 75], ['est', 'Estudio · Estadística', '16:00', 90], ['cal', 'Ejercicios · Cálculo', '15:45', 60]];
    const TA = [['gru', 'Ordenar los resúmenes del grupo', 40], ['fis', 'Pasar apuntes en limpio', 25], ['dis', 'Responder a un cliente', 15], ['hue', 'Actualizar el tablero del huerto', 20], ['est', 'Correr el modelo en MATLAB', 45], ['per', 'Compras de la semana', 40], ['cal', 'Completar la bibliografía', 20], ['dis', 'Ajustar una portada web', 35], ['per', 'Pagar cuentas', 15]];
    let kc = 0, ke = 0, kt = 0;
    PAS.forEach(([si, medio, tot], i) => {
      const k = i - 30, finde = dow(d(k)) > 4, floja = si < 2, fijas = FIJ[k] || [];
      for (let j = 0; j < tot; j++) {
        const e = j < si ? 'hecho' : j < si + medio ? 'parcial' : 'pend', o = { e };
        if (e === 'parcial') o.nota = 'Quedó la mitad; falta revisar los resultados';
        if (fijas[j]) { const [tp, r, t, h, du] = fijas[j]; add(k, tp, r, t, h, du, o); continue; }
        const q = floja || j >= si ? 't' : finde ? (j % 2 ? 't' : 'e') : 'cetctetct'[j];
        if (q === 'c') { const c = CL[kc++ % CL.length]; add(k, 'clase', c[0], c[1], c[2], c[3], o); }
        else if (q === 'e') { const c = ES[ke++ % ES.length]; if (e === 'hecho') o.real = r15(c[3] * [1, 1.25, 1, 1.2][ke % 4]); add(k, 'estudio', c[0], c[1], c[2], c[3], o); }
        else { const c = TA[kt++ % TA.length]; if (e === 'hecho' && kt % 2) o.real = Math.round(c[2] * [1, 1.2, .9][kt % 3]); add(k, c[0] === 'per' ? 'personal' : 'tarea', c[0], c[1], '', c[2], o); }
      }
    });

    /* hoy: 10 actividades, 3 hechas (30 %), más los traslados que salen de ellas */
    add(0, 'clase', 'fis', 'Clase · Física', '08:15', 80, { ...H, lugar: 'Sala B-204', tras: viaje(1, 0) });
    add(0, 'tarea', 'gru', 'Aviso al grupo de estudio', '', 10, { ...H, real: 10 });
    add(0, 'tarea', 'dis', 'Mandar los textos del afiche', '', 25, { ...H, real: 30 });
    add(0, 'evaluacion', 'prg', 'Control 3 · Programación', '12:00', 60, { prio: 3, lugar: 'Sala B-206', tras: viaje(0, 1) });
    add(0, 'entrega', 'cal', 'Tarea 3 · Cálculo', '18:00', 0, { prio: 3, nota: 'Falta el gráfico y la conclusión', links: L('Overleaf', 'MATLAB'), v: { a: '#ff9a3d', b: '#ff2e4c', an: 'halo' } });
    add(0, 'estudio', 'est', 'Repaso · Estadística', '15:00', 90, { links: L('Obsidian') });
    add(0, 'clase', 'hue', 'Reunión · Huerto', '17:10', 40);
    add(0, 'clase', 'gru', 'Grupo de estudio', '20:30', 60, { links: L('Aula Virtual') });
    add(0, 'tarea', 'gru', 'Subir el resumen 3', '', 20, { links: L('Aula Virtual') });
    add(0, 'tarea', 'dis', 'Publicar la página del cliente', '', 30, { esp: 'el cliente' });

    /* lo que viene: 1, 2, 3,5 y 7 días; 8 y 12 para «Ver > 7 días» */
    add(1, 'clase', 'cal', 'Clase · Cálculo', '10:00', 90, { lugar: 'Sala B-205', tras: viaje(1, 1) });
    add(1, 'entrega', 'est', 'Tarea 2 · Estadística', '12:00', 0, { prio: 3, links: L('Overleaf') });
    add(1, 'estudio', 'prg', 'Estudio · Programación', '16:00', 90);
    add(1, 'tarea', 'hue', 'Preparar la minuta de la reunión', '', 25);
    add(2, 'entrega', 'dis', 'Afiche de la feria · Diseño', '11:00', 0, { links: L('Drive') });
    add(2, 'personal', 'per', 'Almuerzo familiar', '13:30', 120);
    add(2, 'estudio', 'fis', 'Repaso · Física', '16:30', 90, { links: L('Obsidian') });
    add(3, 'entrega', 'gru', 'Resumen 4 · Grupo de estudio', '23:00', 0);
    add(3, 'tarea', 'fis', 'Ordenar apuntes de la unidad 4', '', 45, { links: L('Obsidian') });
    add(4, 'clase', 'fis', 'Clase · Física', '08:15', 80, { lugar: 'Sala B-204', tras: viaje(1, 1) });
    add(4, 'estudio', 'cal', 'Ejercicios · Cálculo', '15:00', 90);
    add(4, 'clase', 'hue', 'Reunión · Huerto', '17:10', 60);
    add(5, 'clase', 'est', 'Clase · Estadística', '11:45', 90, { tras: viaje(1, 1) });
    add(5, 'estudio', 'est', 'Estudio · Estadística', '16:00', 120);
    add(5, 'tarea', 'dis', 'Revisar la lista de un cliente', '', 20);
    add(6, 'clase', 'fis', 'Clase · Física', '08:15', 80, { lugar: 'Sala B-204', tras: viaje(1, 1) });
    add(6, 'estudio', 'prg', 'Estudio · Programación', '16:00', 90);
    add(7, 'entrega', 'prg', 'Entrega 2 · Programación', '23:59', 0, { prio: 3, links: L('Drive') });
    add(7, 'clase', 'cal', 'Clase · Cálculo', '10:00', 90);
    add(7, 'estudio', 'fis', 'Repaso · Física', '15:30', 90);
    /* el día lleno: 4 pruebas, 3 tareas, 2 estudios, 1 personal y 1 entrega */
    add(8, 'evaluacion', 'cal', 'Prueba 3 · Cálculo', '08:15', 90, { prio: 3, v: { a: '#2fd0c4', b: '#3f6df6', an: 'pulso' } });
    add(8, 'evaluacion', 'est', 'Prueba 2 · Estadística', '10:00', 90, { prio: 3 });
    add(8, 'evaluacion', 'prg', 'Control 4 · Programación', '12:00', 60);
    add(8, 'evaluacion', 'fis', 'Control de lectura · Física', '14:00', 45);
    add(8, 'entrega', 'hue', 'Propuesta · Huerto', '18:00', 0);
    add(8, 'tarea', 'gru', 'Subir los resúmenes', '', 30); add(8, 'tarea', 'dis', 'Enviar una cotización', '', 20); add(8, 'tarea', 'hue', 'Revisar la propuesta final', '', 40);
    add(8, 'estudio', 'prg', 'Repaso · Programación', '15:00', 60); add(8, 'estudio', 'fis', 'Repaso · Física', '16:15', 60);
    add(8, 'personal', 'per', 'Cumpleaños de un amigo', '20:45', 75, { v: { a: '#c9b8ff', b: '#7a4df0', an: '' } });
    add(9, 'personal', 'per', 'Descanso', '', 0);
    add(10, 'estudio', 'est', 'Cerrar el informe · Estadística', '15:00', 120, { e: 'parcial', nota: 'Listo hasta el capítulo 3', links: L('Overleaf') });
    add(11, 'entrega', 'est', 'Informe final · Estadística', '09:00', 0, { prio: 3, links: L('Overleaf') });
    add(11, 'estudio', 'fis', 'Repaso · Física', '15:00', 120);
    add(12, 'entrega', 'hue', 'Informe de avance · Huerto', '18:00', 0);
    add(12, 'estudio', 'fis', 'Repaso · Física', '15:00', 120, { links: L('Obsidian') });
    add(13, 'evaluacion', 'fis', 'Examen · Física', '12:30', 120, { prio: 3, lugar: 'Sala A-1', tras: viaje(1, 1), v: { a: '#8b7bff', b: '#2fd0c4', an: 'shimmer' } });
    add(14, 'personal', 'per', 'Nochebuena', '', 0); add(15, 'personal', 'per', 'Navidad', '', 0);
    add(18, 'clase', 'dis', 'Reunión · Diseño', '11:00', 60); add(19, 'tarea', 'hue', 'Cerrar el año en el tablero', '', 45); add(21, 'personal', 'per', 'Año Nuevo', '', 0);

    items.push(...anual()); return { v: 2, sig: 0, anual: 1, items, ramos: {
      fis: { n: 'Física', g: 'uni', v: { a: '#b9a7ff', b: '#b9a7ff', an: '' } }, cal: { n: 'Cálculo', g: 'uni', v: { a: '#51bd62', b: '#51bd62', an: '' } },
      est: { n: 'Estadística', g: 'uni', v: { a: '#6ea6c8', b: '#6ea6c8', an: '' } }, prg: { n: 'Programación', g: 'uni', v: { a: '#f0a860', b: '#f0a860', an: '' } },
      gru: { n: 'Grupo de estudio', g: 'grupo', v: { a: '#ff9fb4', b: '#ff9fb4', an: '' } }, hue: { n: 'Huerto', g: 'huerto', v: { a: '#2fd0c4', b: '#2fd0c4', an: '' } },
      dis: { n: 'Diseño', g: 'diseno', v: { a: '#ffc24a', b: '#ffc24a', an: '' } }, per: { n: 'Personal', g: 'personal', v: { a: '#c9c9d6', b: '#c9c9d6', an: '' } } },
      sagrados: [{ id: 's1', n: 'Entrenamiento', a: '19:00', b: '20:30', on: true, dias: [1, 1, 1, 1, 1, 0, 0] }, { id: 's2', n: 'Descanso nocturno', a: '22:00', b: '07:30', on: true, dias: [1, 1, 1, 1, 1, 1, 1] }],
      nessera: { sueno: 7, energia: 3, animo: 3, estres: 3 }, ui: { pc: uiBase(false), movil: uiBase(true) } };
  }

  /* el resto de 2026, para la vista Año: dos semestres de EJEMPLO (2 mar–10 jul y 3 ago–9 nov), todo hecho. No toca la racha, que parte 30 días antes de TODAY */
  function anual() {
    const o = [], C = [['fis', 'Física', '08:15', 80], ['cal', 'Cálculo', '10:00', 90], ['est', 'Estadística', '11:45', 90], ['prg', 'Programación', '14:00', 90]], P = ['fis', 'cal', 'est', 'prg', 'gru'], N = { fis: 'Física', cal: 'Cálculo', est: 'Estadística', prg: 'Programación', gru: 'Grupo de estudio' };
    const add = (f, tipo, ramo, t, h, dur) => o.push({ id: 'y' + (o.length + 1), t, tipo, ramo, f, h, dur, e: 'hecho', nota: '', prio: 2, lugar: '', tras: null, v: null, links: [], esp: '', hito: false, serie: '', real: 0 });
    for (let f = '2026-03-02', k = 0; f < mas(TODAY, -30); f = mas(f, 1), k++) {
      const w = dow(f), s = Math.floor(k / 7), libre = f > '2026-07-10' && f < '2026-08-03', se = libre ? 0 : (f < '2026-08-03' ? s : s - 22), az = (k * 37 + s * 11) % 10;
      if (libre) { if (w === 2) add(f, 'clase', 'dis', 'Reunión · Diseño', '11:00', 60); if (w === 4 && s % 2) add(f, 'personal', 'per', 'Salida con amigos', '20:00', 120); continue; }
      if (w < 5) { const c = C[(w + s) % 4], d = C[(w + 2) % 4]; add(f, 'clase', c[0], 'Clase · ' + c[1], c[2], c[3]); if (az > 3 && d !== c) add(f, 'clase', d[0], 'Clase · ' + d[1], d[2], d[3]); }
      if (w === 0) add(f, 'clase', 'hue', 'Reunión · Huerto', '17:00', 60);
      if ((w === 1 || w === 3) && az > 2) { const r = P[(s + w) % 4]; add(f, 'estudio', r, 'Repaso · ' + N[r], '16:00', 90); }
      if (se > 2 && se % 5 > 2 && (w === 1 || w === 4)) { const r = P[(se + w) % 4]; add(f, 'evaluacion', r, `${se % 2 ? 'Control' : 'Prueba'} ${1 + Math.floor(se / 5) % 3} · ${N[r]}`, w === 1 ? '10:00' : '12:00', 90); }
      if (se > 1 && w === 3 && se % 2) { const r = P[se % 5]; add(f, 'entrega', r, `Tarea ${1 + Math.floor(se / 4)} · ${N[r]}`, '23:00', 0); }
      if (w === 5 && az % 3) add(f, 'personal', 'per', 'Compras de la semana', '', 40); if (w === 6 && az > 5) add(f, 'estudio', P[s % 4], 'Estudio · ' + N[P[s % 4]], '16:00', 120);
    }
    return o;
  }

  /* ================== cálculos ================== */
  const ramo = (x) => S.ramos[x.ramo] || { n: 'Sin ramo', g: 'personal', v: { a: '#8d8d9b', b: '#8d8d9b', an: '' } };
  const estilo = (x) => { const v = x.v || ramo(x).v; return { a: hexOk(v.a), b: hexOk(v.b, hexOk(v.a)), an: v.an || '' }; };
  const esEntrega = (x) => x.tipo === 'evaluacion' || x.tipo === 'entrega' || x.hito;
  const ocupa = (x) => !!(x.h && x.dur && x.tipo !== 'entrega');            // la hora de una entrega es su límite, no un bloque
  const orden = (a, b) => (a.e === 'hecho') - (b.e === 'hecho') || (RANGO[a.tipo] - RANGO[b.tipo]) || b.prio - a.prio || (a.h || '99').localeCompare(b.h || '99');
  const porHora = (a, b) => (a.h || '99').localeCompare(b.h || '99');
  const horario = (x) => !x.h ? '' : x.tipo === 'entrega' ? `vence ${x.h}` : x.dur ? `${x.h}–${aHora(aMin(x.h) + x.dur)}` : x.h;

  /* traslados: bloques punteados que cuelgan de una actividad */
  function viajes(x) {
    if (!x.tras || !x.h) return []; const a = aMin(x.h), b = a + (x.tipo === 'entrega' ? 0 : x.dur), t = x.tras, o = [];
    if (t.ida) o.push({ a: a - t.min, b: a, t: `${t.de} → ${t.a}`, x }); if (t.vuelta) o.push({ a: b, b: b + t.min, t: `${t.a} → ${t.de}`, x }); return o;
  }
  function franjas(f) {                                                       // horarios sagrados de un día, en minutos
    const o = [], w = dow(f); let noche = false;
    S.sagrados.forEach((s) => { if (!s.on) return; const a = aMin(s.a), b = aMin(s.b);
      if (b > a) { if (s.dias[w]) o.push([a, b, s.n]); } else { noche = true; if (s.dias[w]) o.push([a, 1440, s.n]); if (s.dias[(w + 6) % 7]) o.push([0, b, s.n]); } });
    if (!noche) { const fin = 23 * 60 + 30, des = fin + S.nessera.sueno * 60 - 1440; o.push([fin, 1440, 'Sueño'], [0, des, 'Sueño']); }   // sin franja nocturna, mandan las horas de sueño
    return o;
  }
  function bloques(f, sin = []) {                                             // todo lo que ocupa hora ese día, sin lo ya hecho
    const o = franjas(f);
    deDia(f).forEach((x) => { if (sin.includes(x.id) || x.e === 'hecho') return; if (ocupa(x)) o.push([aMin(x.h), aMin(x.h) + x.dur, x.t]); viajes(x).forEach((v) => o.push([v.a, v.b, v.t])); });
    return o;
  }
  function libres(f, sin = [], extra = []) {
    let a = f === TODAY ? ahora() : 0; const o = [];
    bloques(f, sin).concat(extra).sort((p, q) => p[0] - q[0]).forEach(([i, b]) => { if (i > a) o.push([a, i]); a = Math.max(a, b); });
    if (a < 1440) o.push([a, 1440]); return o;
  }
  const libreHoy = () => libres(TODAY).reduce((s, [a, b]) => s + b - a, 0);
  const choque = (f, h, dur, sin = []) => { const a = aMin(h), b = a + dur; return bloques(f, sin).find(([i, j]) => a < j && b > i); };

  /* huecos reales para mover algo: primero uno por día, después los que falten */
  function proponer(dur, { desde = 0, hasta = 2, n = 3, sin = [], reserva = {}, min = 1, temprano = 540 } = {}) {
    const uno = [], otros = [];
    for (let k = desde; k <= Math.max(hasta, 14); k++) {
      if (k > hasta && uno.length + otros.length >= min) break;
      const f = mas(TODAY, k); let hay = 0;
      for (const [a, b] of libres(f, sin, reserva[f] || [])) {
        const i = c15(Math.max(a, k ? temprano : a)); if (b - i < dur) continue;
        (hay++ ? otros : uno).push({ f, h: aHora(i) }); if (hay > 2) break;
      }
    }
    return uno.concat(otros).slice(0, n).sort((p, q) => (p.f + p.h).localeCompare(q.f + q.h));
  }

  function avance(f) { const l = deDia(f), x = l.reduce((s, i) => s + (i.e === 'hecho' ? 1 : i.e === 'parcial' ? .5 : 0), 0); return { x, y: l.length, p: l.length ? Math.round(x / l.length * 100) : 0 }; }
  const nivel = (a) => !a.y ? 'v' : a.p === 0 ? 0 : a.p < 40 ? 1 : a.p < 70 ? 2 : a.p < 100 ? 3 : 4;
  /* racha: 40 % o más suma un día; 1–39 % la salva sin sumar; 0 % la corta; un día sin nada anotado no cuenta. Hoy suma si ya llegó a 40 %. */
  function racha() { let n = avance(TODAY).p >= 40 ? 1 : 0; for (let k = 1; k < 400; k++) { const a = avance(mas(TODAY, -k)); if (!a.y) { if (k > 60) break; continue; } if (a.p === 0) break; if (a.p >= 40) n++; } return n; }
  function promedio(n) { let s = 0, c = 0; for (let k = 1; k <= n; k++) { const a = avance(mas(TODAY, -k)); if (a.y) { s += a.p; c++; } } return c ? Math.round(s / c) : 0; }
  function ratio() { let e = 0, r = 0; S.items.forEach((x) => { if (x.real && x.dur) { e += x.dur; r += x.real; } }); return e ? r / e : 1; }

  function cargaSemana(l) {                                                   // pruebas ×3, entregas ×2, horas ×0,25
    let ev = 0, en = 0, m = 0; for (let k = 0; k < 7; k++) deDia(mas(l, k)).forEach((x) => { if (x.tipo === 'evaluacion') ev++; else if (esEntrega(x)) en++; if (ocupa(x)) m += x.dur; viajes(x).forEach((v) => { m += v.b - v.a; }); });
    const p = ev * 3 + en * 2 + m / 60 * .25, k = p >= 16 ? 2 : p >= 8 ? 1 : 0;
    return { k, t: `Semana ${['liviana', 'cargada', 'crítica'][k]}: ${pl(ev, 'prueba')}, ${pl(en, 'entrega')} · ${Math.round(m / 60)} h ocupadas` };
  }

  function termo(x) {                                                         // cuánto queda, en días, y su tramo de color
    const r = dif(TODAY, x.f) + ((x.h ? aMin(x.h) : 1439) - ahora()) / 1440; let d = Math.floor(r * 2) / 2; if (dif(TODAY, x.f) === 7) d = Math.min(d, 7);
    const k = r < 1 ? 'hoy' : d <= 1.5 ? 'uno' : d < 3 ? 'dos' : d < 4.5 ? 'tres' : dif(TODAY, x.f) <= 7 ? 'calma' : 'lejos';
    return { r, d, k, c: { calma: '#22c55e', tres: '#f97316', dos: '#ef4444', uno: '#dc2626', hoy: '#ff2e4c', lejos: '#8d8d9b' }[k] };
  }

  /* cuánto estudiar: base de 1 h 45 por día, corregida por la carga, Nessera y la adherencia */
  function recomendar() {
    const N = S.nessera, prox = S.items.filter((x) => esEntrega(x) && x.e !== 'hecho' && dif(TODAY, x.f) >= 0 && dif(TODAY, x.f) <= 7).length, ad = promedio(14), ra = ratio();
    const fc = 1 + Math.min(.3, prox * .05), fs = lim(.5 + (N.sueno - 5) * .22, .4, 1.1), fe = .55 + .15 * N.energia, fa = .85 + .05 * N.animo, fx = 1.15 - .05 * N.estres, fd = .75 + .35 * ad / 100;
    const rec = lim(r15(105 * fc * fs * fe * fa * fx * fd), 30, 180), tope = lim(r15(rec * 1.7), 45, 270);
    const s = (f) => f > 1.03 ? 'sube' : f < .97 ? 'baja' : 'igual';
    return { rec, tope, por: [[s(fc), 'Carga', prox ? `${pl(prox, 'evaluación o entrega', 'evaluaciones y entregas')} en 7 días` : 'sin entregas en 7 días'],
      [s(fs * fe * fa * fx), 'Nessera', `${String(N.sueno).replace('.', ',')} h de sueño, energía ${N.energia}, ánimo ${N.animo}, estrés ${N.estres}`],
      [s(fd), 'Adherencia', `${ad} % en 14 días${Math.abs(ra - 1) > .03 ? `; tardas ${Math.round(Math.abs(ra - 1) * 100)} % ${ra > 1 ? 'más' : 'menos'} de lo previsto` : ''}`]] };
  }

  /* lectura del texto rápido: tipo, ramo, fecha, hora y duración */
  const PAL = { fis: /fisica/, cal: /calculo/, est: /estadist/, prg: /progra/, gru: /grupo/, hue: /huerto/, dis: /diseno|cliente/, per: /personal|gimnasio|doctor|medico|cumple|famil/ };
  function leer(txt) {
    const o = {}; let t = ' ' + txt + ' ', m; const s = () => simple(t), quita = (re) => { const q = simple(t).match(re); if (q) t = t.slice(0, q.index) + ' ' + t.slice(q.index + q[0].length); return q; };
    if ((m = quita(/\s(?:a las\s+)?([01]?\d|2[0-3])[:.]([0-5]\d)(?:\s*(?:hrs?|h))?(?=\s)/)) || (m = quita(/\sa las\s+([01]?\d|2[0-3])(?:\s*(?:hrs?|h))?(?=\s)/))) o.h = `${m[1].padStart(2, '0')}:${m[2] || '00'}`;
    if ((m = quita(/\s(?:(?:por|durante|de)\s+)?(\d)\s*h\s*([0-5]\d)(?=\s)/))) o.dur = +m[1] * 60 + +m[2]; else if ((m = quita(/\s(?:(?:por|durante|de)\s+)?(\d{1,3})\s*min(?:utos)?(?=\s)/))) o.dur = +m[1]; else if ((m = quita(/\s(?:(?:por|durante|de)\s+)?(\d)(?:[.,](\d))?\s*(?:h|horas?)(?=\s)/))) o.dur = Math.round((+m[1] + (+('0.' + (m[2] || 0)))) * 60);
    if (quita(/\spasado manana(?=\s)/)) o.f = mas(TODAY, 2); else if (quita(/\smanana(?=\s)/)) o.f = mas(TODAY, 1); else if (quita(/\shoy(?=\s)/)) o.f = TODAY;
    else if ((m = quita(/\s(?:el\s+)?(\d{1,2})(?:\s+de)?\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*(?=\s)/)) || (m = quita(/\s(?:el\s+)?(\d{1,2})\/(\d{1,2})(?=\s)/))) {
      const me = isNaN(+m[2]) ? MESES.findIndex((x) => x.startsWith(m[2])) : +m[2] - 1, y = +TODAY.slice(0, 4) + (me < mesN(TODAY) ? 1 : 0), dd = +m[1];
      if (me >= 0 && me < 12 && dd > 0 && dd <= new Date(Date.UTC(y, me + 1, 0)).getUTCDate()) o.f = `${y}-${String(me + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    } else if ((m = quita(/\s(?:el\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?=\s)/))) { const w = DIAS.findIndex((x) => simple(x) === m[1]); o.f = mas(TODAY, ((w - dow(TODAY) + 6) % 7) + 1); }
    const q = s();
    o.tipo = /\b(prueba|certamen|examen|control|test|solemne)\b/.test(q) ? 'evaluacion' : /\b(entrega|entregar|informe)\b/.test(q) ? 'entrega' : /\b(clase|reunion|ayudantia|catedra)\b/.test(q) ? 'clase' : /\b(estudi|repas|ejercicios)/.test(q) ? 'estudio' : /\b(cumple|almuerzo|gimnasio|doctor|medico|personal|familia)/.test(q) ? 'personal' : 'tarea';
    for (const k in S.ramos) { const re = PAL[k], nom = simple(S.ramos[k].n); if ((re && re.test(q)) || (nom.length > 3 && q.includes(nom))) { o.ramo = k; break; } }
    o.t = t.replace(/\s+/g, ' ').replace(/\s+(el|a|para|de)\s*$/i, '').trim(); return o;
  }

  /* ================== piezas ================== */
  const figura = (x) => FIGS[x.fig] ? x.fig : FIGT[x.tipo] || 'circulo';
  const conLinea = (x) => !!x.f && !!(S.contorno[dow(x.f)] || (S.contorno[7] && x.f === TODAY));   // los lunes, cada símbolo lleva una línea por fuera
  const linea = (fig) => `<svg class="ln r-${fig}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${TRAZO[fig]}"/></svg>`;
  const forma = (fig, v, ln) => `<span class="axf ${ln ? 'cl' : ''}" style="--a:${v.a};--b:${v.b}"><i class="g-${fig}"></i>${ln ? linea(fig) : ''}</span>`;
  const sim = (x) => forma(figura(x), estilo(x), conLinea(x));
  const CHK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="ck" d="M4 8.3l2.7 2.7L12 5.4"/><path class="md" d="M4.6 8h6.8"/></svg>';
  const MEDIO = '<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
  const POSP = '<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="13" r="7.5"/><path d="M11 9v4l2.5 1.5M16 3h5l-5 5h5"/></svg>';
  const LUNA = '<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  const RELOJ = '<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const ABAJO = '<svg class="i i-s ax-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const check = (x) => `<button class="ax-chk" role="checkbox" aria-checked="${x.e === 'hecho' ? 'true' : x.e === 'parcial' ? 'mixed' : 'false'}" data-ax="marca" data-id="${x.id}" aria-label="${esc(x.t)}: ${{ pend: 'pendiente', hecho: 'hecha', parcial: 'a medias' }[x.e]}">${CHK}</button>`;
  const movible = (x) => x.e !== 'hecho' && (x.tipo === 'tarea' || x.tipo === 'estudio' || x.tipo === 'personal');

  function fila(x, rayos) {
    const meta = [horario(x), !x.h && x.dur ? dura(x.dur) : '', ramo(x).n.split(' · ')[0], x.lugar].filter(Boolean).map(esc).join(' · ');
    return `<div class="ax-fila" data-e="${x.e}">${check(x)}
      <button class="ax-fila-t" data-ax="sel" data-id="${x.id}" >${sim(x)}<span><b>${esc(x.t)}</b><small>${meta}</small></span></button>
      <span class="ax-fila-a">${x.e === 'hecho' ? '' : `<button class="ax-ib" data-ax="estado" data-id="${x.id}" data-v="parcial" aria-label="Dejar a medias: ${esc(x.t)}" title="A medias">${MEDIO}</button>`}${movible(x) ? `<button class="ax-ib" data-ax="posponer" data-id="${x.id}" aria-label="Posponer: ${esc(x.t)}" title="Posponer">${POSP}</button>` : ''}${rayos ? `<button class="ax-ib" data-ax="borra" data-id="${x.id}" aria-label="Borrar: ${esc(x.t)}" title="Borrar">${ic('papelera', 'i-s')}</button>` : ''}</span>
      ${x.esp || x.nota || x.links.length ? `<div class="ax-fila-x">${x.esp ? `<span class="ax-esp">${esc(('Esperando a ' + x.esp).replace(/ a el /, ' al '))}</span>` : ''}${x.nota && x.e !== 'hecho' ? `<p class="ax-nota"><b>En qué quedé:</b> ${esc(x.nota)}</p>` : ''}${x.links.filter((l) => urlOk(l[1])).map(([n, u]) => `<a class="ax-lk" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join('')}</div>` : ''}</div>`;
  }
  const filaViaje = (v) => `<div class="ax-viaje"><i></i><span>${esc(v.t)} · ${dura(v.b - v.a)}</span><time>${aHora(v.a)}</time></div>`;
  const seg = (ax, ops, val, etq) => `<div class="ax-seg" role="group" aria-label="${etq}">${ops.map(([v, t]) => `<button data-ax="${ax}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;

  /* ================== zonas de la pantalla ================== */
  const pasa = (v, x) => { const u = v.ui; return (u.gorro === 'todo' || ramo(x).g === u.gorro) && !u.noTipos.includes(x.tipo) && !u.noRamos.includes(x.ramo); };

  const Z = {};
  Z.cab = (v) => {
    const g = GORROS[v.ui.gorro], pc = v.tipo === 'pc', domingo = dow(TODAY) === 6;
    const libre = `<span class="ax-libre" tabindex="0" data-tip="Lo que queda de hoy sin actividades, traslados ni horarios sagrados">${RELOJ}<span>Libre hoy: <b>${dura(libreHoy())}</b></span></span>`;
    const gorro = `<button class="ax-bt ax-gorro" data-ax="gorro" aria-haspopup="menu">${g[1] ? `<i class="ax-pto" style="--a:${g[1]}"></i>` : ''}<span>${g[0]}</span>${ABAJO}</button>`;
    const planb = '<button class="ax-bt" data-ax="planb">Plan B</button>';
    const cierre = `<button class="ax-ib ax-ib-g" data-ax="cierre" aria-label="Cierre semanal" title="Cierre semanal">${R.icCal ? ic('lista') : ''}</button>`;
    return pc ? `<h2>Agenda</h2>${gorro}${segVista(v)}<span class="ax-esp-f"></span>${domingo ? '<button class="ax-bt" data-ax="cierre">Es domingo: cierra tu semana</button>' : ''}${libre}${planb}${cierre}<button class="ax-ej" data-ax="restaurar" title="Volver a los datos de ejemplo">${ic('giro', 'i-s')}Datos de ejemplo</button>`
      : `${libre}<span class="ax-esp-f"></span>${gorro}${planb}${cierre}`;
  };

  /* ---------- calendario: el mes en fichas y, al tocar una semana, esa semana se abre por horas ----------
     Compacto: cada día muestra dos fichas con su código y el resto en micro-chips · Detallado: cada día muestra todo con nombre y hora.
     Con una semana abierta (v.sem = su lunes; '' = la cerró él) las demás se achican. En Detallado, la abierta lleva nombre, ramo, hora y lugar;
     en el teléfono no caben siete columnas de texto, así que la semana en Detallado es una lista por día.
     Toda forma lleva data-fl: al cambiar de vista o de fecha vuela desde donde estaba (ver volar). */
  /* nombres cortos: se elige la palabra que importa en vez de cortar con puntos suspensivos */
  const VACIAS = /^(ingeniería|diseño|agencia|armado|de|del|la|las|el|los|a|al|en|un|una|y|para|con|por)$/i, CODS = { prueba: 'P', certamen: 'C', control: 'C', tarea: 'T', taller: 'T', entrega: 'E', examen: 'Ex', informe: 'I' };
  const clave = (t) => { const w = String(t || '').split(/\s+/).filter(Boolean), c = w.filter((p) => !VACIAS.test(p)); return c.length ? c : w; };   // un ramo que se llame solo «Diseño» conserva su nombre
  const ramoC = (x) => { const p = x.t.split(' · ')[1], w = clave(p || ramo(x).n)[0] || ''; return w; };
  const breve = (w) => w.length > 9 ? w.slice(0, 6) + '.' : w;
  const codigo = (x) => { const m = x.t.match(/^(\S+)\s+(\d{1,2})\b/), w = x.t.split(/\s+/)[0] || '', c = CODS[simple(w)]; return m && c ? c + m[2] : c === 'Ex' || x.tipo === 'evaluacion' ? c || cap(w.slice(0, 1) || '·') : cap(w.slice(0, 3)); };
  function corto(x, max = 15) {
    const [a, b] = x.t.split(' · '), c = CODS[simple(a.split(/\s+/)[0] || '')];
    if (c && (x.tipo === 'evaluacion' || (esEntrega(x) && /\d/.test(codigo(x))))) return `${codigo(x)} ${ramoC(x)}`; if (b && (x.tipo === 'clase' || x.tipo === 'estudio')) return clave(b).slice(0, 1).join(' ');
    const w = clave(a); if (b) { const r = `${w[0]} ${ramoC(x)}`; return r.length <= max ? r : w[0]; }
    let o = w[0] || a; for (let i = 1; i < w.length && (o + w[i]).length < max; i++) o += ' ' + w[i]; return o;
  }
  const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const tinta = (e) => { const x = [lum(e.a), lum(e.b)], osc = (Math.min(...x) + .05) / .05, cla = 1.05 / (Math.max(...x) + .05); return osc >= cla ? '#000' : '#fff'; };   // el que mejor se lee sobre los dos colores
  const estadoF = (x) => x.e === 'pend' && x.f < TODAY ? 'perdida' : x.e;
  const CABE = { pildora: 5, cuadrado: 4, circulo: 4, rombo: 3, triangulo: 3, estrella: 2, destello: 1 };                    // letras que entran enteras en cada símbolo
  const dentroF = (x) => { const t = x.e === 'hecho' ? '✓' : x.e === 'parcial' ? '½' : esEntrega(x) && x.tipo !== 'clase' ? codigo(x) : x.tipo === 'clase' ? x.h : x.dur && x.tipo !== 'personal' ? `${x.dur}′` : '', n = CABE[figura(x)]; return t.length <= n ? t : x.tipo === 'clase' && n > 1 ? `${+t.slice(0, 2)}h`.slice(0, n > 2 ? 3 : 0) : ''; };
  const ficha = (x, conTexto = 1, fl = 1) => { const e = estilo(x), an = x.e === 'hecho' ? '' : e.an, g = figura(x), t = conTexto ? dentroF(x) : ''; return `<span class="fx fx-${g} ${conLinea(x) ? 'cl' : ''} ${an ? 'an-' + an : ''}" data-e="${estadoF(x)}" ${fl ? `data-fl="${x.id}"` : ''} style="--a:${e.a};--b:${e.b};--t:${tinta(e)}"><i class="g-${g}"></i>${conLinea(x) ? linea(g) : ''}${t ? `<b${t.length > 2 ? ' class="tres"' : ''}>${esc(t)}</b>` : ''}</span>`; };
  const ayuda = (x) => `${x.t}${x.h ? ' · ' + horario(x) : ''}`;
  const vuela = (html, id) => html.replace('<span ', `<span data-fl="${id}" `);

  /* micro-chips: lo que no cabe como ancla, por forma, color y cuenta */
  function chipsDe(v, f, resto, mini) {
    const cu = {}, pc = v.tipo === 'pc'; resto.forEach((x) => (cu[figura(x)] = cu[figura(x)] || []).push(x)); const ks = KF.filter((k) => cu[k]), justo = mini || ks.length > 4, tope = pc && mini && ks.length > 5 ? 4 : 9, mas7 = ks.slice(tope).reduce((s, k) => s + cu[k].length, 0);   // con cinco símbolos, el «1» se da por entendido
    return ks.slice(0, tope).map((k) => { const c = cu[k], q = pc && ks.length > 5 ? 1 : c.length, d = `${vuela(sim(c.find((x) => x.e !== 'hecho') || c[0]), c[0].id)}${pc && !justo || q > 1 ? `<b>${q}</b>` : ''}`; return `<span class="ax-chip${c.every((x) => x.e === 'hecho') ? ' lista' : ''}${justo ? ' justo' : ''}">${d}</span>`; }).join('') + (mas7 ? `<span class="ax-chip justo">+${mas7}</span>` : '');
  }
  const fondoDia = (f, l) => `<button class="ax-dia-b" data-ax="rayos" data-f="${f}" aria-label="${larga(f)}: ${l.length ? pl(l.length, 'actividad', 'actividades') : 'sin actividades'}"${f === TODAY ? ' aria-current="date"' : ''}></button>`;
  const claseDia = (f, mes) => `ax-dia ${f.slice(0, 7) !== mes ? 'fuera' : ''} ${f === TODAY ? 'hoy' : ''} ${f < TODAY ? 'ido' : ''}`;
  /* diez puntitos junto al número: cuánto se hizo ese día */
  const diez = (f) => { const a = avance(f); return f > TODAY || !a.y ? '' : `<span class="ax-diez dz${nivel(a)}" aria-hidden="true">${Array.from({ length: 10 }, (_, k) => `<i${a.p >= (k + 1) * 10 - 5 ? ' class="on"' : ''}></i>`).join('')}</span>`; };
  const numDia = (f) => `<span class="ax-dia-n">${dia(f)}</span>${diez(f)}`;
  /* nombre en dos partes: en clases y estudio manda el ramo («Física», abajo «Clase»); en lo demás, la primera parte */
  const partes = (x) => { const [a, b] = x.t.split(' · '); return b && (x.tipo === 'clase' || x.tipo === 'estudio') ? [cap(clave(b).join(' ') || b), a] : [a, b]; };
  /* renglón del Detallado: nombre, y debajo el ramo y la hora */
  const renglon = (x, larg) => { const [a, b] = partes(x), sub = larg ? [b || ramo(x).n.split(' · ')[0], x.tipo === 'entrega' ? (x.h ? 'vence a esa hora' : '') : x.dur ? dura(x.dur) : '', x.lugar].filter(Boolean).join(' · ') : b;
    return `<button class="ax-re" data-ax="sel" data-id="${x.id}" data-e="${estadoF(x)}" title="${esc(ayuda(x))}">${larg ? `<time>${x.h || ''}</time>` : ''}${ficha(x, x.e === 'hecho' || x.e === 'parcial')}<span><b>${esc(a)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}${larg || !(x.h || x.dur) ? '' : `<small>${horario(x) || dura(x.dur)}</small>`}</span></button>`; };

  /* un día de una semana cerrada · modo: 'fichas', 'mini' (hay otra semana abierta) o 'lista' (Detallado) */
  function celda(v, f, mes, modo) {
    const l = deDia(f).filter((x) => pasa(v, x)).sort(orden), pc = v.tipo === 'pc', mini = modo === 'mini', caja = (h) => `<div class="${claseDia(f, mes)} ${modo}" role="gridcell">${fondoDia(f, l)}${h}</div>`;
    if (modo === 'lista') return caja(`<div class="ax-dia-c">${numDia(f)}</div>${l.length ? `<div class="ax-todas" data-sc="d${f}">${l.map((x) => renglon(x)).join('')}</div>` : ''}${l.reduce((s, x) => { const [a, b] = partes(x); return s + 7 + 14 * (Math.ceil(a.length / 12) + !!b + !!(x.h || x.dur)); }, 0) > 214 ? `<span class="ax-tot">${l.length} en total</span>` : ''}`);
    const n = pc ? 2 : 1, ch = chipsDe(v, f, l.slice(n), mini), chips = ch ? `<div class="ax-chips">${ch}</div>` : '';
    const fs = l.slice(0, n).map((x) => `<${pc ? `button data-ax="sel" data-id="${x.id}" aria-label="${esc(ayuda(x))}"` : 'span'} class="ax-fi" data-e="${estadoF(x)}" title="${esc(ayuda(x))}">${ficha(x)}${pc && !mini ? `<small>${esc(l.length === 1 ? (x.tipo === 'personal' ? corto(x) : ramoC(x)) : breve(x.tipo === 'personal' ? clave(x.t)[0] || '' : ramoC(x)))}</small>` : ''}</${pc ? 'button' : 'span'}>`).join('');
    return caja(`<div class="ax-dia-c">${mini || !pc ? `<span class="ax-dia-n">${dia(f)}</span>` : numDia(f)}${mini && pc ? chips : ''}</div>${fs ? `<div class="ax-fichas">${fs}</div>` : ''}${mini && pc ? '' : chips}`);
  }

  /* la semana abierta: cada día con sus bloques en la hora real; lo que no tiene hora va arriba */
  const HORA = 46;                                                            // alto mínimo de una hora en Detallado, en px; la semana crece si un día trae muchas
  function rango(l0, v) { let a = 8 * 60, b = 21 * 60, mx = 0; for (let k = 0; k < 7; k++) mx = Math.max(mx, deDia(mas(l0, k)).filter((x) => x.h && pasa(v, x)).length); for (let k = 0; k < 7; k++) deDia(mas(l0, k)).forEach((x) => { if (x.h && pasa(v, x)) { a = Math.min(a, aMin(x.h)); b = Math.max(b, aMin(x.h) + (x.tipo === 'entrega' ? 40 : Math.max(40, x.dur))); } }); a = Math.floor(a / 60) * 60; b = Math.min(1440, Math.ceil(b / 60) * 60); return [a, b, Math.max(HORA, Math.ceil(mx * 36 / ((b - a) / 60))), mx]; }
  function textoBloque(x, px) {                                               // solo entra lo que cabe entero en el alto del bloque
    const [a, b] = partes(x), n = Math.floor((px - 5) / 14), largo = Math.ceil(a.length / 13), hora = `<small>${x.tipo === 'entrega' ? 'vence ' + x.h : px > 46 && x.dur ? horario(x) : x.h}</small>`;
    if (n < 2) return `<b>${esc(corto(x))}</b>`; const u = corto(x, 13), t = largo < n ? a : u.length > 13 ? u.slice(0, 11) + '.' : u, q = n - (largo < n ? largo : 1) - 1;
    return `<span><b>${esc(t)}</b>${q > 0 && b ? `<small>${esc(b)}</small>` : ''}${hora}${q > 1 && x.lugar && x.lugar.length < 17 ? `<small>${esc(x.lugar)}</small>` : ''}</span>`;
  }
  function abierto(v, f, mes, [h0, h1, hh], det) {
    const l = deDia(f).filter((x) => pasa(v, x)), con = l.filter((x) => x.h).sort(porHora), sin = l.filter((x) => !x.h).sort(orden), pos = (m) => ((lim(m, h0, h1) - h0) / (h1 - h0) * 100).toFixed(2), pc = v.tipo === 'pc', alto = (h1 - h0) / 60 * hh;
    /* cada bloque parte en su hora; si dos quedan pegados, el segundo baja lo justo para que se lean los dos */
    const MIN = det ? 34 / alto * 100 : Math.min(pc ? 8.4 : 7.4, 100 / (con.length || 1)), bl = con.map((x) => { const y = +pos(aMin(x.h)); return { x, y, h: Math.max(MIN, x.tipo === 'entrega' ? 0 : +pos(aMin(x.h) + (x.dur || 0)) - y) }; });
    const suma = bl.reduce((t, q) => t + q.h, 0), piso = bl.length * MIN; if (suma > 100) bl.forEach((q) => { q.h = MIN + (q.h - MIN) * Math.max(0, 100 - piso) / (suma - piso || 1); });   // si no caben, ceden los largos
    bl.forEach((q, i) => { if (i) q.y = Math.max(q.y, bl[i - 1].y + bl[i - 1].h); }); for (let i = bl.length - 1, tope = 100; i >= 0; i--) { bl[i].y = Math.max(0, Math.min(bl[i].y, tope - bl[i].h)); tope = bl[i].y; }
    const bq = bl.map((q) => { const { x, y, h } = q, e = estilo(x); return `<${pc ? 'button data-ax="sel"' : 'span'} class="ax-bq bq-${figura(x)} ${conLinea(x) ? 'linea' : ''} ${e.an && x.e !== 'hecho' ? 'an-' + e.an : ''}" data-id="${x.id}" data-e="${estadoF(x)}" data-fl="${x.id}" title="${esc(ayuda(x))}" ${pc ? `aria-label="${esc(ayuda(x))}"` : ''} style="--a:${e.a};--b:${e.b};--t:${tinta(e)};top:${y.toFixed(2)}%;height:${h.toFixed(2)}%"><i>${forma(figura(x), { a: 'currentColor', b: 'currentColor' })}</i>${pc ? `${det ? textoBloque(x, h / 100 * alto) : `<b>${esc(corto(x))}</b>`}</button>` : '</span>'}`; }).join('');
    const vi = l.flatMap(viajes).map((w) => `<span class="ax-bv" title="${esc(w.t)} · ${dura(w.b - w.a)}" style="top:${pos(w.a)}%;height:${(pos(w.b) - pos(w.a)).toFixed(2)}%"></span>`).join('');
    const sg = franjas(f).filter((q) => q[1] > h0 && q[0] < h1).map((q) => `<span class="ax-bs" title="${esc(q[2])}" style="top:${pos(q[0])}%;height:${(pos(q[1]) - pos(q[0])).toFixed(2)}%">${det ? `<small>${esc(q[2])}</small>` : ''}</span>`).join('');
    const cab = 4, vis = sin.length > cab ? sin.slice(0, cab - 1) : sin, resto = sin.length - vis.length;
    const sue = pc ? vis.map((x) => `<button class="ax-su" data-ax="sel" data-id="${x.id}" data-e="${estadoF(x)}" title="${esc(ayuda(x))}" aria-label="${esc(ayuda(x))}">${ficha(x, 0)}${det ? `<b>${esc(corto(x, 22))}</b>` : ''}</button>`).join('') + (resto ? `<small>${det ? resto + ' más' : '+' + resto}</small>` : '') : chipsDe(v, f, sin);
    return `<div class="${claseDia(f, mes)} abierto" role="gridcell">${fondoDia(f, l)}<div class="ax-dia-c">${numDia(f)}</div><div class="ax-sueltas">${sue}</div><div class="ax-horas">${sg}${vi}${bq}${f === TODAY ? `<span class="ax-ahora" style="top:${pos(ahora())}%"></span>` : ''}</div></div>`;
  }
  /* teléfono, Detallado: la semana abierta como lista de días, en orden de hora */
  const enDias = (v, l0, mes) => `<div class="ax-dias">${[0, 1, 2, 3, 4, 5, 6].map((k) => { const f = mas(l0, k), l = deDia(f).filter((x) => pasa(v, x)).sort(porHora), n = l.length > 7 ? 6 : l.length;
    return `<div class="${claseDia(f, mes)} fila"><button class="ax-dl-b" data-ax="rayos" data-f="${f}" aria-label="${larga(f)}: ${pl(l.length, 'actividad', 'actividades')}"${f === TODAY ? ' aria-current="date"' : ''}><small>${cap(DC[k])}</small><span class="ax-dia-n">${dia(f)}</span></button><div>${l.slice(0, n).map((x) => renglon(x, 1)).join('') || '<p class="ax-vacio">Libre</p>'}${l.length > n ? `<button class="ax-re mas" data-ax="rayos" data-f="${f}">Ver las otras ${l.length - n}</button>` : ''}</div></div>`; }).join('')}</div>`;

  const LUPA = (k) => `<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.6-4.6M7.8 10.5h5.4${k ? 'M10.5 7.8v5.4' : ''}"/></svg>`;
  function vistaMes(v) {
    const [y, m] = v.mes.split('-').map(Number), i = v.mes + '-01', ini = mas(i, -dow(i)), n = Math.ceil((dow(i) + new Date(Date.UTC(y, m, 0)).getUTCDate()) / 7), pc = v.tipo === 'pc', det = v.ui.modo === 'detallado', S7 = [0, 1, 2, 3, 4, 5, 6];
    const L = Array.from({ length: n }, (_, w) => mas(ini, w * 7)), deHoy = mas(TODAY, -dow(TODAY)), hay = (l) => S7.some((k) => mas(l, k).slice(0, 7) === v.mes && deDia(mas(l, k)).some((x) => pasa(v, x)));
    const ab = L.includes(v.sem) ? v.sem : !pc && det && v.sem !== '' ? (L.includes(deHoy) ? deHoy : L.find(hay) || L[0]) : '';   // el Detallado del teléfono parte con una semana abierta
    const modo = ab ? 'mini' : det && pc ? 'lista' : 'fichas', sem = L.map((l) => { const c = cargaSemana(l), abre = l === ab, dias = abre && det && !pc, r = abre && !dias ? rango(l, v) : null, paso = 60;
      const eje = r ? `<span class="ax-eje" aria-hidden="true">${Array.from({ length: Math.floor((r[1] - r[0]) / paso) + 1 }, (_, k) => `<i style="top:${(k * paso / (r[1] - r[0]) * 100).toFixed(1)}%">${r[0] / 60 + k * paso / 60}</i>`).join('')}</span>` : '';
      const su = r && det ? Math.min(4, Math.max(...S7.map((k) => deDia(mas(l, k)).filter((x) => pasa(v, x) && !x.h).length))) : 0;
      return `<div class="ax-sem ${abre ? 'abierta' : ''} ${dias ? 'dias' : ''}" role="row" data-l="${l}" ${r && det ? `style="--h:${(r[1] - r[0]) / 60 * r[2]}px;--su:${su * 30}px;--hh:${r[2]}px"` : ''}><div class="ax-marg"><button class="ax-carga k${c.k}" data-ax="semana" data-f="${l}" aria-expanded="${abre}" data-tip="${abre ? 'Quitar el zoom' : 'Zoom a esta semana'} · ${c.t}" aria-label="Zoom a la semana del ${larga(l)}. ${c.t}"><i></i><span>${LUPA(!abre)}</span></button>${eje}</div>${dias ? enDias(v, l, v.mes) : S7.map((k) => abre ? abierto(v, mas(l, k), v.mes, r, det) : celda(v, mas(l, k), v.mes, modo)).join('')}</div>`; }).join('');
    const lleno = (l) => { const q = rango(l, v)[3]; return q > 11 ? `${q * 19 + 70}px` : 'var(--fa)'; };
    const tr = L.map((l) => det && (pc ? modo === 'lista' || l === ab : l === ab) ? 'auto' : ab ? (l === ab ? lleno(l) : 'var(--fm)') : 'var(--fc)').join(' ');
    return `<div class="ax-mes" role="grid" aria-label="${cap(MESES[m - 1])} de ${y}" data-modo="${det ? 'detallado' : 'compacto'}" style="grid-template-rows:auto ${tr}"><div class="ax-sem ax-dl" role="row"><span></span>${DL.map((d, k) => `<span role="columnheader" aria-label="${DIAS[k]}">${pc ? cap(DC[k]) : d}</span>`).join('')}</div>${sem}</div>`;
  }

  /* ---------- las cuatro vistas: Año, Mes, Semana y Día, cada una con su propio dibujo ----------
     v.foco = el día que se mira. Al cambiar de vista se conserva; en Mes manda v.mes, que se deriva de él. */
  const VI = [['anio', 'Año'], ['mes', 'Mes'], ['semana', 'Semana'], ['dia', 'Día']], vistaDe = (v) => VI.some((q) => q[0] === v.ui.vista) ? v.ui.vista : 'mes', lunes = (f) => mas(f, -dow(f));
  const mirar = (v, f) => { v.foco = f; v.mes = f.slice(0, 7); };
  const m3 = (f) => MESES[mesN(f)].slice(0, 3);
  const segVista = (v) => seg('vista', VI, vistaDe(v), 'Vista del calendario');
  const enVista = (v, f) => { const q = vistaDe(v); return q === 'semana' ? lunes(v.foco) === lunes(f) : q === 'mes' && v.sem === lunes(f); };

  /* Año: cada día es un punto. Toma el símbolo y el color de lo más importante que tiene, y crece con las horas ocupadas */
  function punto(v, f) {
    const l = deDia(f).filter((x) => pasa(v, x)); if (!l.length) return { c: '', s: '', t: 'sin actividades', l };
    const top = l.slice().sort((a, b) => RANGO[a.tipo] - RANGO[b.tipo] || b.prio - a.prio)[0], h = l.reduce((s, x) => s + (ocupa(x) ? x.dur : x.tipo === 'entrega' ? 60 : x.dur * .6), 0) / 60, e = estilo(top), ev = l.filter((x) => x.tipo === 'evaluacion').length, en = l.filter((x) => x.tipo !== 'evaluacion' && esEntrega(x)).length;
    return { c: conLinea(top) ? 'con cl' : 'con', fig: figura(top), ln: conLinea(top), s: `--a:${e.a};--b:${e.b};--s:${lim(.42 + h * .075, .45, 1).toFixed(2)}`, t: pl(l.length, 'actividad', 'actividades') + (ev ? ', ' + pl(ev, 'prueba') : '') + (en ? ', ' + pl(en, 'entrega') : ''), ev, en, l };
  }
  const V = { mes: vistaMes };
  V.anio = (v) => {
    const y = v.foco.slice(0, 4), pc = v.tipo === 'pc'; let tev = 0, ten = 0;
    const filas = MESES.map((nom, m) => {
      const a = `${y}-${String(m + 1).padStart(2, '0')}`, n = new Date(Date.UTC(+y, m + 1, 0)).getUTCDate(), w = dow(a + '-01'); let ev = 0, en = 0;
      const ds = Array.from({ length: n }, (_, k) => { const f = `${a}-${String(k + 1).padStart(2, '0')}`, p = punto(v, f), cl = `ax-d ${p.c} ${f === TODAY ? 'hoy' : ''} ${dow(f) > 4 ? 'finde' : ''}`; ev += p.ev || 0; en += p.en || 0; return pc ? `<button class="${cl}" tabindex="-1" data-ax="rayos" data-f="${f}" data-tip="${cap(DC[dow(f)])} ${k + 1} ${nom.slice(0, 3)} · ${p.t}" aria-label="${larga(f)}: ${p.t}" style="grid-column:${w + k + 1};${p.s}"><i class="${p.fig ? 'g-' + p.fig : ''}"></i>${p.ln ? linea(p.fig) : ''}</button>` : `<span class="${cl}" style="${k ? '' : `grid-column:${w + 1};`}${p.s}"><i class="${p.fig ? 'g-' + p.fig : ''}"></i>${p.ln ? linea(p.fig) : ''}</span>`; }).join(''); tev += ev; ten += en;
      const res = `${pl(ev, 'prueba')}, ${pl(en, 'entrega')}`, esHoy = a === TODAY.slice(0, 7) ? 'hoy' : '';
      return pc ? `<div class="ax-am ax-entra ${esHoy}"><button class="ax-am-n" data-ax="vista" data-v="mes" data-f="${a}-01" aria-label="Abrir ${nom}: ${res}">${cap(nom)}</button><div class="ax-am-d">${ds}</div><span class="ax-am-r" aria-hidden="true">${ev || ''}</span><span class="ax-am-r" aria-hidden="true">${en || ''}</span></div>`
        : `<button class="ax-mm ax-entra ${esHoy}" data-ax="vista" data-v="mes" data-f="${a}-01" aria-label="Abrir ${nom}: ${res}"><b>${cap(nom)}</b><span class="ax-mm-d">${ds}</span></button>`; }).join('');
    const cab = pc ? `<div class="ax-am ax-am-c" aria-hidden="true"><span></span><div class="ax-am-d">${Array.from({ length: 37 }, (_, k) => `<span class="${k % 7 > 4 ? 'finde' : ''}">${DL[k % 7]}</span>`).join('')}</div><span>Pruebas</span><span>Entregas</span></div>` : '';
    return `<div class="ax-vista ax-anio">${cab}${filas}</div><p class="ax-ley">Cada día lleva el símbolo de lo más importante que tiene. Más grande = más horas.<b>${pl(tev, 'prueba')} y ${pl(ten, 'entrega')} en ${y}</b></p>`;
  };

  /* Semana: siete pistas horizontales. La ficha marca la hora de inicio y la cola de puntitos dura lo que dura la actividad (un puntito = 15 min) */
  const porH = (l) => l.filter((x) => x.h).sort(porHora);
  const listaDia = (v, l) => l.map((x) => renglon(x, 1)).join('') || '<p class="ax-vacio">Libre</p>';
  V.semana = (v) => {
    const l0 = lunes(v.foco), pc = v.tipo === 'pc', h0 = 0, h1 = 1440, madr = [0, 1, 2, 3, 4, 5, 6].some((k) => deDia(mas(l0, k)).some((x) => x.h && aMin(x.h) < 420 && pasa(v, x))) ? 1 : .5, T = 1020 + 420 * madr, pct = (m) => { const q = lim(m, 0, 1440); return (q < 420 ? q * madr : 420 * madr + q - 420) / T * 100; }, ANCHO = pc ? 570 : 276, ALTO = pc ? 34 : 28, c = cargaSemana(l0);
    const eje = Array.from({ length: 24 }, (_, k) => `<i class="${k % 2 ? 'imp' : ''} ${lunes(TODAY) === l0 && Math.floor(ahora() / 60) === k ? 'ya' : ''}" style="left:${pct(k * 60).toFixed(2)}%">${k}</i>`).join('');   // de 0 a 7 las horas van a la mitad de ancho, salvo que haya algo anotado a esa hora
    const pistas = [0, 1, 2, 3, 4, 5, 6].map((k) => {
      const f = mas(l0, k), l = deDia(f).filter((x) => pasa(v, x)), sin = l.filter((x) => !x.h).sort(orden), fin = [], ab = !pc && f === v.foco;
      const ev = porH(l).map((x) => { const a = pct(aMin(x.h)), d = x.tipo === 'entrega' ? 0 : pct(aMin(x.h) + x.dur) - a, t = corto(x), w = Math.max(d / 100 * ANCHO + 10, 26, pc ? t.length * 6.4 + 4 : 0) + 3, der = a / 100 * ANCHO + w > ANCHO, i = a / 100 * ANCHO - (der ? w - 10 : 10); let s = fin.findIndex((q) => q <= i); if (s < 0) s = fin.length; fin[s] = i + w; const e = estilo(x);
        return `<${pc ? `button data-ax="sel" aria-label="${esc(ayuda(x))}"` : 'span'} class="ax-ev ${der ? 'der' : ''}" data-id="${x.id}" data-e="${estadoF(x)}" title="${esc(ayuda(x))}" style="--a:${e.a};--b:${e.b};${der ? `right:${(100 - a).toFixed(2)}%` : `left:${a.toFixed(2)}%`};top:${s * ALTO}px"><span class="ax-ev-f">${ficha(x, x.e === 'hecho' || x.e === 'parcial')}${d ? `<i style="width:calc(${d.toFixed(2)} * 1cqw - 12px)"></i>` : ''}</span>${pc ? `<b>${esc(t)}</b></button>` : '</span>'}`; }).join('');
      const via = l.flatMap(viajes).map((w) => `<span class="ax-ev-v" title="${esc(w.t)} · ${dura(w.b - w.a)}" style="left:${pct(w.a).toFixed(2)}%;width:${(pct(w.b) - pct(w.a)).toFixed(2)}%"></span>`).join(''), sg = franjas(f).filter((q) => q[1] > h0 && q[0] < h1).map((q) => `<span class="ax-bs" title="${esc(q[2])}" style="left:${pct(q[0]).toFixed(2)}%;width:${(pct(q[1]) - pct(q[0])).toFixed(2)}%"></span>`).join('');
      const n = pc ? 4 : 0, vis = sin.length > n ? sin.slice(0, n - 1) : sin, su = pc ? `<div class="ax-pi-s">${vis.map((x) => `<button class="ax-su" data-ax="sel" data-id="${x.id}" title="${esc(ayuda(x))}" aria-label="${esc(ayuda(x))}">${ficha(x, x.e === 'hecho')}</button>`).join('')}${sin.length > vis.length ? `<button class="ax-pi-m" data-ax="rayos" data-f="${f}" aria-label="Ver las ${sin.length - vis.length} que faltan">+${sin.length - vis.length}</button>` : ''}</div>` : '';
      const num = `<small>${cap(DC[k])}</small><span class="ax-dia-n">${dia(f)}</span>`;
      return `<div class="${claseDia(f, f.slice(0, 7))} ax-pi ax-entra ${ab ? 'ab' : ''}" style="--n:${Math.max(1, fin.length)}">${pc ? `<button class="ax-dia-b" data-ax="rayos" data-f="${f}" aria-label="${larga(f)}: ${pl(l.length, 'actividad', 'actividades')}"></button><button class="ax-pi-d" data-ax="vista" data-v="dia" data-f="${f}" aria-label="Ver el ${larga(f)}">${num}${diez(f)}</button>` : `<button class="ax-dia-b" data-ax="pista" data-f="${f}" aria-expanded="${ab}" aria-label="${larga(f)}: ${pl(l.length, 'actividad', 'actividades')}"></button><span class="ax-pi-d">${num}</span>`}<div class="ax-pi-t">${sg}${via}${ev}${f === TODAY ? `<span class="ax-ya" style="left:${pct(ahora()).toFixed(2)}%"></span>` : ''}</div>${su}</div>${ab ? `<div class="ax-pi-l fila" data-sc="pl">${listaDia(v, l.slice().sort(porHora))}<button class="ax-bt" data-ax="vista" data-v="dia" data-f="${f}">Ver el día completo</button></div>` : ''}`; }).join('');
    return `<p class="ax-sem-t"><i class="k${c.k}"></i><span>${c.t}</span><small>Un puntito = ${pc ? 15 : 30} min</small></p><div class="ax-vista ax-pistas" style="--paso:${((pc ? 1500 : 3000) / T).toFixed(3)}cqw;--tr:${(6000 / T).toFixed(3)}cqw;--tn:${(6000 * madr / T).toFixed(3)}cqw;--n7:${(42000 * madr / T).toFixed(3)}cqw"><div class="ax-pi ax-pi-e" aria-hidden="true"><span></span><div class="ax-pi-t">${eje}</div>${pc ? '<small>Sin hora</small>' : ''}</div>${pistas}</div>`;
  };

  /* Día: un reloj de 24 horas hecho de puntitos (uno cada 10 min), con el mediodía arriba. Las fichas van a su hora; a los lados, la lista para marcar */
  V.dia = (v) => {
    const f = v.foco, l = deDia(f).filter((x) => pasa(v, x)), con = porH(l), sin = l.filter((x) => !x.h).sort(orden), xy = (m, r) => { const a = (m - 720) / 1440 * 2 * Math.PI - Math.PI / 2; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; }, pto = (m, r, t) => { const [x, y] = xy(m, r); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${t}"/>`; }, serie = (a, b, r, t) => { let s = ''; for (let m = a + 5; m < b; m += 10) s += pto(m, r, t); return s; };
    const sag = franjas(f), base = Array.from({ length: 144 }, (_, k) => k * 10 + 5), noche = base.filter((m) => sag.some((q) => m >= q[0] && m < q[1])), anillo = [], h2 = [];
    const arcos = con.map((x) => { const a = aMin(x.h), b = Math.min(1440, x.tipo === 'entrega' ? a + 10 : a + Math.max(10, x.dur)); let s = anillo.findIndex((q) => q <= a); if (s < 0) s = anillo.length; anillo[s] = b; return `<g class="ax-arco" data-id="${x.id}" data-e="${estadoF(x)}" fill="${estilo(x).b}">${serie(a, b, 150 - Math.min(s, 2) * 11, 3.3)}</g>`; }).join('');
    /* las fichas se separan lo justo para no taparse, sin perder el orden */
    const paso = Math.min(v.tipo === 'pc' ? 48 : 66, 1300 / (con.length || 1)); con.forEach((x) => h2.push(aMin(x.h))); for (let i = 1; i < h2.length; i++) h2[i] = Math.max(h2[i], h2[i - 1] + paso); for (let i = h2.length - 1, t = 1430; i >= 0; i--) { h2[i] = Math.min(h2[i], t); t = h2[i] - paso; }
    const fs = con.map((x, i) => { const [a, b] = xy(h2[i], 180); return `<button class="ax-rl-f" data-ax="sel" data-id="${x.id}" title="${esc(ayuda(x))}" aria-label="${esc(ayuda(x))}" style="left:${(a / 4).toFixed(2)}%;top:${(b / 4).toFixed(2)}%">${ficha(x, x.tipo !== 'clase' || x.e === 'hecho')}</button>`; }).join('');
    const horas = [0, 3, 6, 9, 12, 15, 18, 21].map((h) => { const [x, y] = xy(h * 60, 112); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${h}</text>`; }).join(''), hoy = f === TODAY, a = avance(f), oc = con.filter(ocupa).reduce((q, x) => { const i = aMin(x.h), j = i + x.dur; q[0] += Math.max(0, j - Math.max(i, q[1])); q[1] = Math.max(q[1], j); return q; }, [0, 0])[0], sig = con.find((x) => x.e !== 'hecho' && (!hoy || aMin(x.h) >= ahora()));
    const centro = `<div class="ax-rl-c"><b>${hoy ? aHora(ahora()) : oc ? dura(oc) : 'Libre'}</b><span>${hoy ? `${a.p} % del día hecho` : oc ? 'ocupadas' : f < TODAY ? 'nada anotado' : 'buen día para adelantar'}</span>${sig && f >= TODAY ? `<small>${hoy ? 'Sigue' : 'Parte con'} ${esc(corto(sig))}<br>a las ${sig.h}</small>` : ''}</div>`;
    const fil = (x) => { const [n, r] = partes(x), s = [horario(x) || (x.dur ? dura(x.dur) : ''), r, x.lugar].filter(Boolean).join(' · '); return `<div class="ax-rf" data-id="${x.id}" data-e="${x.e}">${check(x)}<button data-ax="sel" data-id="${x.id}">${sim(x)}<span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></button></div>`; };
    const col = (t, q, k) => `<section class="ax-rc ax-entra ${k}"><h4>${t}<em>${q.length || ''}</em></h4>${q.map(fil).join('') || '<p class="ax-vacio">Libre</p>'}</section>`;
    const lleno = con.length > 12; return `<div class="ax-vista ax-reloj ${lleno ? 'lleno' : ''}" ${lleno ? `style="--rf:${Math.floor(paso * .46)}px"` : ''}>${col('Mañana', con.filter((x) => aMin(x.h) < 720), 'man')}<div class="ax-rl"><svg viewBox="0 0 400 400" aria-hidden="true"><g class="ax-rl-b">${base.filter((m) => !noche.includes(m)).map((m) => pto(m, 150, 1.5)).join('')}</g><g class="ax-rl-n">${noche.map((m) => pto(m, 150, 1.9)).join('')}</g><g class="ax-rl-v">${l.flatMap(viajes).map((w) => serie(w.a, w.b, 150, 2.2)).join('')}</g>${arcos}<g class="ax-rl-h">${horas}</g>${hoy ? `<g class="ax-rl-y">${pto(ahora(), 132, 4.5)}</g>` : ''}</svg>${fs}${centro}</div>${col('Tarde y noche', con.filter((x) => aMin(x.h) >= 720), 'tar')}
      <section class="ax-rc sin ax-entra"><h4>${sin.length ? `Sin hora<em>${sin.length}</em>` : ''}<button class="ax-bt ax-bt-c" data-ax="crear" data-f="${f}">${ic('mas', 'i-s')}Añadir en este día</button></h4><div>${sin.map(fil).join('')}</div></section></div>`;
  };

  Z.cal = (v) => {
    const q = vistaDe(v), pc = v.tipo === 'pc', f = q === 'mes' ? v.mes + '-01' : v.foco, y = f.slice(0, 4), a = lunes(f), b = mas(a, 6), det = v.ui.modo === 'detallado', filtros = v.ui.noTipos.length + v.ui.noRamos.length;
    const tit = { anio: y, mes: `${cap(MESES[mesN(f)])} <span>${y}</span>`, semana: `${dia(a)}${mesN(a) === mesN(b) ? '' : ' ' + m3(a)} – ${dia(b)} ${pc ? MESES[mesN(b)] : m3(b)} <span>${b.slice(0, 4)}</span>`, dia: pc ? `${cap(DIAS[dow(f)])} ${dia(f)} <span>de ${MESES[mesN(f)]}</span>` : `${cap(DC[dow(f)])} ${dia(f)} ${m3(f)}` }[q], un = VI.find((n) => n[0] === q)[1];
    const nav = `<div class="ax-nav"><b aria-live="polite">${tit}</b><button class="ax-ib" data-ax="mes" data-v="-1" aria-label="${un} anterior">${ic('chevI', 'i-s')}</button><button class="ax-ib" data-ax="mes" data-v="1" aria-label="${un} siguiente">${ic('chevD', 'i-s')}</button><button class="ax-bt ax-bt-c" data-ax="mes" data-v="0">Hoy</button></div>`;
    const filt = `<button class="ax-bt ax-bt-c" data-ax="filtro" aria-haspopup="menu">Filtrar${filtros ? ` <em>${filtros}</em>` : ''}</button>`;
    return `<div class="ax-barra">${nav}<span class="ax-esp-f"></span>${filt}${pc ? (q === 'mes' ? seg('modo', [['compacto', 'Compacto'], ['detallado', 'Detallado']], v.ui.modo, 'Detalle del calendario') : '') + Z.bots(v) : ''}</div>${pc ? '' : `<div class="ax-modo">${segVista(v)}${q === 'mes' ? `<button class="ax-bt" data-ax="modo" data-v="${det ? 'compacto' : 'detallado'}" aria-pressed="${det}">Detalle</button>` : ''}</div>`}${V[q](v)}`;
  };

  /* al cambiar de vista las semanas se corren enteras y cada forma vuela, dentro de su semana, de su lugar anterior al nuevo; las que no estaban crecen.
     Solo se mueve lo que está a la vista y solo con transform y opacity. Si algo cambia a mitad de camino, parte desde donde va. */
  const fotoCal = (el) => { const m = new Map(); el.querySelectorAll('[data-fl]').forEach((q) => { const r = q.getBoundingClientRect(); if (r.width) m.set(q.dataset.fl, r); }); el.querySelectorAll('.ax-sem[data-l]').forEach((q) => m.set(q.dataset.l, { r: q.getBoundingClientRect(), c: q.className })); return m; };
  function volar(v, el, m) {
    if (reducir() || !el.getClientRects().length) return; const k = v.marco.getBoundingClientRect().width / v.marco.offsetWidth || 1, op = { duration: 440, easing: 'cubic-bezier(.22, 1, .36, 1)' }, vista = (el.closest('.pant') || v.marco).getBoundingClientRect(), ve = (r) => r.bottom > vista.top && r.top < vista.bottom, cola = []; let nuevas = 0;
    el.querySelectorAll('.ax-sem[data-l]').forEach((s) => {
      const a = m.get(s.dataset.l), b = s.getBoundingClientRect(), dy = a ? (a.r.top - b.top) / k : 0, cambia = a && a.c !== s.className; if (!ve(b) && !(a && ve(a.r))) return;
      if (Math.abs(dy) > 1.5) cola.push([s, [{ transform: `translateY(${dy.toFixed(1)}px)` }, { transform: 'none' }], op]);
      if (cambia) s.querySelectorAll('.ax-horas, .ax-eje, .ax-dias').forEach((h) => cola.push([h, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }]));
      s.querySelectorAll('[data-fl]').forEach((q) => {
        const r = q.getBoundingClientRect(), p = m.get(q.dataset.fl); if (!r.width || !ve(r) || (p && !cambia && q.closest('.ax-chip'))) return;
        if (!p) { cola.push([q, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...op, duration: 300, delay: Math.min(160, nuevas++ * 4), fill: 'backwards' }]); return; }
        const dx = (p.left + p.width / 2 - r.left - r.width / 2) / k, d = (p.top + p.height / 2 - r.top - r.height / 2) / k - (Math.abs(dy) > 1.5 ? dy : 0), z = lim(Math.min(p.width / r.width, p.height / r.height), .25, 3); if (Math.abs(dx) + Math.abs(d) < 1.5 && Math.abs(z - 1) < .05) return;
        cola.push([q, [{ transform: `translate(${dx.toFixed(1)}px, ${d.toFixed(1)}px) scale(${z.toFixed(3)})` }, { transform: 'none' }], op]);
      });
    });
    if (v.pide === 'vista') el.querySelectorAll('.ax-entra').forEach((q, i) => cola.push([q, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { ...op, duration: 340, delay: i * 14, fill: 'backwards' }]));
    if (!el.querySelector('.ax-sem[data-l]')) el.querySelectorAll('[data-fl]').forEach((q) => {
      const r = q.getBoundingClientRect(), p = m.get(q.dataset.fl); if (!r.width || !ve(r)) return;
      if (!p) { cola.push([q, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...op, duration: 300, delay: Math.min(160, nuevas++ * 6), fill: 'backwards' }]); return; }
      const dx = (p.left + p.width / 2 - r.left - r.width / 2) / k, d = (p.top + p.height / 2 - r.top - r.height / 2) / k, z = lim(Math.min(p.width / r.width, p.height / r.height), .25, 3); if (Math.abs(dx) + Math.abs(d) > 1.5) cola.push([q, [{ transform: `translate(${dx.toFixed(1)}px, ${d.toFixed(1)}px) scale(${z.toFixed(3)})` }, { transform: 'none' }], op]);
    });
    cola.forEach(([q, c, o]) => q.animate(c, o));                             // primero se mide todo y después se anima: una sola medición de pantalla
  }
  Z.bots = (v) => `<button class="ax-bt prim" data-ax="crear" aria-keyshortcuts="Control+K">${ic('mas', 'i-s')}Crear${v.tipo === 'pc' ? '<kbd>Ctrl K</kbd>' : ''}</button><button class="ax-bt" data-ax="estudiar">${RELOJ}Días para estudiar</button>`;

  /* huecos de 25 a 60 min entre dos bloques de lo que queda del día */
  function muertos() {
    const b = []; deDia(TODAY).forEach((x) => { if (ocupa(x)) b.push([aMin(x.h), aMin(x.h) + x.dur]); viajes(x).forEach((w) => b.push([w.a, w.b])); }); franjas(TODAY).forEach((q) => b.push([q[0], q[1]]));
    b.sort((p, q) => p[0] - q[0]); const o = []; let fin = b.length ? b[0][1] : 0;
    b.slice(1).forEach(([i, j]) => { const a = Math.max(fin, ahora()); if (i - a >= 25 && i - a <= 60 && fin > 450) o.push([a, i]); fin = Math.max(fin, j); }); return o;
  }
  /* ---------- panel de al lado: muestra lo que se selecciona con el mouse y no cambia solo.
     v.sel = { id, de } una actividad (de = el día desde donde se llegó) · { f } un día · null = el resumen: % de hoy en puntos, y el mes y el año al lado.
     En el teléfono el resumen va bajo el calendario y el detalle sube como hoja. ---------- */
  const GL = { 0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '01110 10001 00001 00110 00001 10001 01110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100', '%': '11001 11010 00010 00100 01000 01011 10011' };
  /* un número escrito con puntitos; con fondo, los puntitos chicos se encienden de izquierda a derecha según el porcentaje */
  function led(t, cols, filas, p) {
    const n = t.length * 6 - 1, C = cols || n, F = filas || 7, x0 = Math.round((C - n) / 2), y0 = (F - 7) / 2; let h = '';
    for (let x = 0; x < C; x++) { let g = ''; for (let y = 0; y < F; y++) { const q = x - x0, l = q >= 0 && q < n && q % 6 < 5 && y >= y0 && y < y0 + 7 && GL[t[Math.floor(q / 6)]].split(' ')[y - y0][q % 6] === '1'; if (l || cols) g += `<circle cx="${x + .5}" cy="${y + .5}" r="${l ? .41 : .17}"${l ? ' class="l"' : (x + .5) / C * 100 <= p ? ' class="p"' : ''}/>`; } if (g) h += `<g style="--c:${x}">${g}</g>`; }
    return `<svg viewBox="0 0 ${C} ${F}" aria-hidden="true">${h}</svg>`;
  }
  /* barras de puntitos: una por día o por mes; ancho = puntitos por barra */
  function barras(vals, ya, ancho, filas) {
    const cada = Math.max(1, Math.ceil(Math.max(...vals) / (ancho * filas))), W = vals.length * ancho + (ancho > 1 ? vals.length - 1 : 0); let h = '';
    vals.forEach((n, i) => { const q = Math.ceil(n / cada), x0 = i * (ancho + (ancho > 1 ? 1 : 0)); h += `<g class="${i === ya ? 'ya' : i > ya ? 'fut' : ''}">`; for (let k = 0; k < Math.max(1, q); k++) h += `<circle cx="${x0 + k % ancho + .5}" cy="${filas - Math.floor(k / ancho) - .5}" r="${q ? .36 : .14}"/>`; h += '</g>'; });
    return `<svg viewBox="0 0 ${W} ${filas}" aria-hidden="true">${h}</svg>`;
  }
  const cuenta = (pre) => { const l = S.items.filter((x) => x.f.startsWith(pre)); return { n: l.length, he: l.filter((x) => x.e === 'hecho').length, ev: l.filter((x) => x.tipo === 'evaluacion').length, en: l.filter((x) => x.tipo !== 'evaluacion' && esEntrega(x)).length }; };
  function resumen(v) {
    const a = avance(TODAY), xs = String(a.x).replace('.', ','), n = +v.ui.racha, l = deDia(TODAY).slice().sort((p, q) => porHora(p, q) || p.id.localeCompare(q.id)), y = TODAY.slice(0, 4), am = TODAY.slice(0, 7), m = mesN(TODAY), dm = new Date(Date.UTC(+y, m + 1, 0)).getUTCDate();
    const pts = l.length > 14 ? '' : `<div class="ax-pts">${l.map((x) => `<button class="ax-pt" data-e="${x.e}" data-ax="marca" data-id="${x.id}" data-tip="${esc(x.t)}" aria-label="${esc(x.t)}: ${x.e === 'hecho' ? 'hecha' : x.e === 'parcial' ? 'a medias' : 'pendiente'}">${sim(x)}</button>`).join('')}</div>`;
    let h = ''; for (let k = n; k >= 1; k--) { const f = mas(TODAY, -k), q = avance(f); h += `<button class="ax-h n${nivel(q)}" data-ax="rayos" data-f="${f}" data-tip="${cap(DC[dow(f)])} ${dia(f)} ${m3(f)} · ${q.y ? `${String(q.x).replace('.', ',')}/${q.y} (${q.p} %)` : 'sin actividades'}" aria-label="${larga(f)}: ${q.p} %"><i></i></button>`; }
    const bl = (t, c, g, eje) => `<section class="ax-cta"><h4>${t}</h4><div class="ax-cta-n" role="img" aria-label="${pl(c.n, 'actividad', 'actividades')}">${led(String(c.n))}<span>actividades</span></div><div class="ax-cta-b">${g}<div>${eje.map((q) => `<span>${q}</span>`).join('')}</div></div><p><b>${c.he}</b> hechas</p><p><b>${c.ev}</b> pruebas · <b>${c.en}</b> entregas</p></section>`;
    return `<div class="ax-dt gen"><header class="ax-dt-c"><h3>Hoy <span>${larga(TODAY)}</span></h3><button class="ax-bt ax-bt-c" data-ax="rayos" data-f="${TODAY}">Ver mi día</button></header>
      <div class="ax-led" data-p="${a.p}" role="img" aria-label="${a.p} % del día completado">${led(a.p + '%', 35, 11, a.p)}</div><p class="ax-led-t"><b>${xs} de ${a.y}</b> completadas hoy</p>${pts}
      <div class="ax-ctas">${bl(cap(MESES[m]), cuenta(am), barras(Array.from({ length: dm }, (_, k) => deDia(`${am}-${String(k + 1).padStart(2, '0')}`).length), +TODAY.slice(8) - 1, 1, 6), [1, dm])}${bl(y, cuenta(y), barras(Array.from({ length: 12 }, (_, k) => cuenta(`${y}-${String(k + 1).padStart(2, '0')}`).n), m, 2, 6), [...'EFMAMJJASOND'])}</div>
      <div class="ax-hist-c"><p>Racha: <b>${pl(racha(), 'día')}</b> · Promedio: <b>${promedio(n)} %</b></p>${seg('dias', [[14, '14d'], [30, '30d']], n, 'Días de historial')}</div><div class="ax-hist d${n}">${h}</div></div>`;
  }
  /* el día en una línea de 48 puntitos (uno cada media hora), con lo que ocupa cada actividad en su color */
  function banda(f, l) {
    const sg = franjas(f), con = l.filter((x) => x.h).sort(porHora);
    return `<div class="ax-bd" aria-hidden="true"><div>${Array.from({ length: 48 }, (_, k) => { const a = k * 30, x = con.find((q) => { const i = aMin(q.h), j = i + (q.tipo === 'entrega' ? 1 : Math.max(q.dur, 1)); return i < a + 30 && j > a; }), e = x && estilo(x); return `<i ${x ? `class="on" style="--a:${e.a};--b:${e.b}"` : sg.some((q) => a >= q[0] && a < q[1]) ? 'class="sg"' : ''}></i>`; }).join('')}</div><p>${[0, 6, 12, 18, 24].map((h) => `<span>${h}</span>`).join('')}</p></div>`;
  }
  const faltan = (x) => { const d = dif(TODAY, x.f), m = d === 0 && x.h ? aMin(x.h) - ahora() : 0; return d > 1 ? `en ${d} días` : d === 1 ? 'mañana' : d < 0 ? (d === -1 ? 'ayer' : `hace ${-d} días`) : m > 0 ? `en ${dura(m)}` : x.h && ocupa(x) && m + x.dur > 0 ? 'ahora mismo' : 'hoy'; };
  function detX(v, x, de) {
    const e = estilo(x), pc = v.tipo === 'pc', dl = [['Cuándo', `${cap(corta(x.f))}${x.h ? ', ' + horario(x) : ', sin hora'}${corta(x.f).toLowerCase().startsWith(faltan(x)) ? '' : ` <em>${faltan(x)}</em>`}`], ['Duración', x.dur && x.tipo !== 'entrega' ? dura(x.dur) + (x.real ? ` <em>tardaste ${dura(x.real)}</em>` : '') : ''], ['Dónde', esc(x.lugar)], ['Traslado', viajes(x).map((w) => `${esc(w.t)}, ${aHora(w.a)}–${aHora(w.b)}`).join('<br>')], ['Prioridad', ['', 'Baja', 'Media', 'Alta'][x.prio]], ['Espera', x.esp ? esc(('A ' + x.esp).replace(/^A el /, 'Al ')) : ''], ['Quedó en', esc(x.nota)]].filter((q) => q[1]);
    const lk = x.links.filter((q) => urlOk(q[1]));
    return `<div class="ax-dt" style="--a:${e.a};--b:${e.b}"><header class="ax-dt-c ${de ? '' : 'solo'}">${de ? `<button class="ax-bt ax-bt-c" data-ax="rayos" data-f="${de}">${ic('chevI', 'i-s')}${cap(corta(de))}</button>` : ''}<button class="ax-ib" data-ax="suelta" aria-label="Quitar la selección" title="Quitar la selección">${ic('x', 'i-s')}</button></header>
      <div class="ax-dt-h">${ficha(x, 1, 0)}<div><h3>${esc(x.t)}</h3><p>${TIPOS[x.tipo][0]} · ${esc(ramo(x).n)}</p></div></div>${banda(x.f, [x])}
      <dl>${dl.map(([t, q]) => `<div><dt>${t}</dt><dd>${q}</dd></div>`).join('')}</dl>${lk.length ? `<div class="ax-dt-l">${lk.map(([n, u]) => `<a class="ax-lk" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join('')}</div>` : ''}
      <div class="ax-seg" role="group" aria-label="Estado">${[['pend', 'Pendiente'], ['parcial', 'A medias'], ['hecho', 'Hecha']].map(([k, t]) => `<button data-ax="pone" data-id="${x.id}" data-v="${k}" aria-pressed="${x.e === k}">${t}</button>`).join('')}</div>
      <label class="ax-nt"><span><b>Notas</b> <em>se guardan solas</em></span><textarea class="ax-in" data-c="ap" data-id="${x.id}" maxlength="4000" placeholder="Escribe una nota para esta actividad"></textarea></label>
      <footer class="ax-dt-p"><button class="ax-bt" data-ax="edita" data-id="${x.id}">Editar</button>${movible(x) ? `<button class="ax-bt" data-ax="posponer" data-id="${x.id}">Posponer</button>` : ''}<span class="ax-esp-f"></span><button class="ax-bt" data-ax="borra" data-id="${x.id}">Borrar</button></footer></div>`;
  }
  function detF(v, f) {
    const l = deDia(f).filter((x) => pasa(v, x)), a = avance(f), con = [], sin = l.filter((x) => !x.h).sort(orden), us = new Set();
    l.filter((x) => x.h).forEach((x) => { con.push([aMin(x.h), fila(x, true)]); viajes(x).forEach((w) => con.push([w.a, filaViaje(w)])); });
    if (f === TODAY) muertos().forEach(([i, j]) => {
      const c = S.items.filter((x) => x.tipo === 'tarea' && !x.h && !x.esp && x.e !== 'hecho' && x.dur && x.dur <= j - i && !us.has(x.id) && dif(TODAY, x.f) >= 0 && dif(TODAY, x.f) <= 2).sort((p, q) => p.f.localeCompare(q.f) || q.dur - p.dur)[0]; if (c) us.add(c.id);
      con.push([i, `<div class="ax-hueco"><span><b>${dura(j - i)} libres</b> · ${c ? '¿Avanzar un pendiente rápido?' : 'Respira un rato.'}</span>${c ? `<button class="ax-bt ax-bt-c" data-ax="hueco" data-id="${c.id}" data-v="${aHora(c15(i) + c.dur <= j ? c15(i) : i)}">${esc(c.t)} · ${dura(c.dur)}</button>` : ''}</div>`]); });
    return `<div class="ax-dt"><header class="ax-dt-c"><h3>${cap(larga(f))}</h3><button class="ax-ib" data-ax="suelta" aria-label="Quitar la selección" title="Quitar la selección">${ic('x', 'i-s')}</button></header>
      <div class="ax-dt-d">${led(a.p + '%')}<p><b>${pl(l.length, 'actividad', 'actividades')}</b>${l.length ? `<br>${l.filter((x) => x.e === 'hecho').length} hechas` : '<br>Día libre'}</p></div>${banda(f, l)}
      ${con.length ? `<div class="ax-dt-s">${con.sort((p, q) => p[0] - q[0]).map((q) => q[1]).join('')}</div>` : ''}${sin.length ? `<h4>Sin hora <em>${sin.length}</em></h4><div class="ax-dt-s">${sin.map((x) => fila(x, true)).join('')}</div>` : ''}${l.length ? '' : '<p class="ax-vacio">Nada anotado. Buen día para adelantar.</p>'}
      <footer class="ax-dt-p"><button class="ax-bt" data-ax="crear" data-f="${f}">${ic('mas', 'i-s')}Añadir</button>${vistaDe(v) === 'dia' && v.foco === f ? '' : `<button class="ax-bt" data-ax="vista" data-v="dia" data-f="${f}">Ver el día</button>`}${enVista(v, f) ? '' : `<button class="ax-bt" data-ax="semana" data-f="${lunes(f)}" data-m="${f.slice(0, 7)}">Su semana</button>`}</footer></div>`;
  }
  const detalle = (v, s) => { const x = s && s.id && item(s.id); return x ? detX(v, x, s.de) : s && (s.f || s.de) ? detF(v, s.f || s.de) : ''; };
  Z.det = (v) => (v.tipo === 'pc' && detalle(v, v.sel)) || resumen(v);
  /* lo seleccionado queda marcado también en el calendario */
  function marcaSel(v) {
    v.root.querySelectorAll('.sel').forEach((n) => n.classList.remove('sel')); const s = v.sel; if (!s || v.tipo !== 'pc') return;
    v.root.querySelectorAll(s.id ? `[data-z="cal"] [data-ax="sel"][data-id="${s.id}"]` : `[data-z="cal"] [data-ax="rayos"][data-f="${s.f}"]`).forEach((n) => n.classList.add('sel'));
  }
  function elegir(v, s) {
    cerrarTodo(v);
    if (v.tipo === 'pc') { const p = v.sel; v.sel = s && p && p.id === s.id && p.f === s.f ? null : s; const z = v.root.querySelector('[data-z="det"]'); if (poner(z, Z.det(v))) { z.scrollTop = 0; if (!reducir()) z.firstElementChild.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' }); } marcaSel(v); return; }
    v.sel = s; if (s) abrir(v, { clase: 'ficha-d', titulo: 'Detalle', vivo(c) { const h = detalle(v, s); if (h) poner(c.caja, h); else cerrar(v, c); } });
  }

  Z.pie = () => {
    const on = S.sagrados.filter((s) => s.on).length, m = ahora(), ya = franjas(TODAY).find(([a, b]) => m >= a && m < b);
    return `<button class="ax-sag" data-ax="sagrados">${LUNA}<span>Horarios sagrados</span><em class="${on ? 'on' : ''}">${ya ? `No molestar hasta las ${aHora(ya[1])}` : on ? pl(on, 'activo') : 'Configurar'}</em></button>`;
  };

  function tarjeta(x) {
    const t = termo(x), li = x.e === 'hecho', m = Math.max(0, Math.round(t.r * 1440)), hh = Math.floor(Math.abs(t.r) * 24), mm = Math.round(Math.abs(t.r) * 1440) % 60;
    const n = String(t.d).replace('.', ','), hoy = t.k === 'hoy';
    const g = li ? '<b class="ax-t-ok">Entregada</b>' : t.r < 0 ? `<b class="ax-t-n chica">${hh ? hh + ' h ' : ''}${mm} m</b>` : hoy ? `<b class="ax-t-n chica">${Math.floor(m / 60)}<small> h </small>${m % 60}<small> m</small></b>` : `<b class="ax-t-n">${n}<small>${t.d === 1 ? 'día' : 'días'}</small></b>`;
    return `<article class="ax-t k-${li ? 'lista' : t.k}" style="--k:${li ? '#22c55e' : t.c}"><div class="ax-t-s">${hoy && !li ? `<span class="ax-t-v">${t.r < 0 ? 'VENCIÓ HACE' : x.f === TODAY ? 'VENCE HOY' : 'VENCE MAÑANA'}</span>` : `<span>${corta(x.f)}${x.h ? ' · ' + x.h : ''}</span>`}
      <button class="ax-t-c" data-ax="entregar" data-id="${x.id}" aria-pressed="${li}" aria-label="${li ? 'Marcar como pendiente' : 'Marcar como entregada'}: ${esc(x.t)}" title="${li ? 'Volver a pendiente' : 'Marcar como entregada'}">${ic('check', 'i-s')}</button></div>
      ${g}<button class="ax-t-t" data-ax="sel" data-id="${x.id}">${sim(x)}<span title="${esc(x.t)}">${x.t.split(' · ').map((q, i) => `<span>${i ? '&nbsp;· ' : ''}${esc(q)}</span>`).join('')}</span></button><div class="ax-dren"><i style="--v:${li ? 0 : lim(t.r / 7, .015, 1).toFixed(3)}"></i></div></article>`;
  }
  Z.ent = (v) => {
    const l = S.items.filter((x) => esEntrega(x) && x.f >= TODAY && pasa(v, x)).sort((a, b) => termo(a).r - termo(b).r), listas = l.filter((x) => x.e === 'hecho' && dif(TODAY, x.f) <= 7).length;
    const cerca = l.filter((x) => dif(TODAY, x.f) <= 7 && !(v.ui.sinListas && x.e === 'hecho')).sort((a, b) => (a.e === 'hecho') - (b.e === 'hecho')), lejos = l.filter((x) => dif(TODAY, x.f) > 7);
    return `<div class="ax-ent-c"><h3 class="ax-h3">Entregas que vienen <span>próximos 7 días</span></h3><span class="ax-esp-f"></span>${listas ? `<button class="ax-bt ax-bt-c" data-ax="sinlistas" aria-pressed="${v.ui.sinListas}">${v.ui.sinListas ? 'Mostrar' : 'Ocultar'} entregadas</button>` : ''}<button class="ax-bt ax-bt-c" data-ax="lejos" aria-pressed="${v.ui.lejos}">Ver &gt; 7 días${lejos.length ? ` <em>${lejos.length}</em>` : ''}</button></div>
      <div class="ax-tira" data-sc="ent">${cerca.map(tarjeta).join('') || '<p class="ax-vacio">Nada vence en 7 días.</p>'}${v.ui.lejos ? `<span class="ax-corte">Más allá de 7 días</span>${lejos.map(tarjeta).join('') || '<p class="ax-vacio">Nada anotado más adelante.</p>'}` : ''}</div>`;
  };

  /* ================== vistas: una por marco (PC y teléfono) ================== */
  const VISTAS = new Map(); let activa = null;
  const llave = (el) => { const d = el && el.dataset; if (!d) return null; const k = d.ax || d.c; if (!k) return null; return `[data-${d.ax ? 'ax' : 'c'}="${k}"]` + ['id', 'f', 'v'].map((q) => d[q] != null ? `[data-${q}="${CSS.escape(d[q])}"]` : '').join(''); };
  /* notas de una actividad (x.apunte): se guardan al escribir. El texto se pone aparte del HTML para que el panel no se redibuje con cada letra */
  const notas = (el) => el.querySelectorAll('[data-c="ap"]').forEach((t) => { const n = (item(t.dataset.id) || {}).apunte || ''; if (t.value !== n) t.value = n; });
  const enNotas = (t) => !!t && t.dataset != null && t.dataset.c === 'ap';
  document.addEventListener('input', (e) => { if (!enNotas(e.target)) return; const x = item(e.target.dataset.id); if (!x) return; x.apunte = e.target.value; guardar(); VISTAS.forEach((v) => notas(v.marco)); });
  function poner(el, html) {                                                  // cambia una zona sin perder el foco ni lo bajado
    if (!el) return false; if (el._h === html) { notas(el); return false; } const act = document.activeElement, k = el.contains(act) ? llave(act) : null, sc = {};
    el.querySelectorAll('[data-sc]').forEach((e) => { sc[e.dataset.sc] = [e.scrollTop, e.scrollLeft]; });
    el.innerHTML = html; el._h = html; notas(el);
    el.querySelectorAll('[data-sc]').forEach((e) => { const p = sc[e.dataset.sc]; if (p) { e.scrollTop = p[0]; e.scrollLeft = p[1]; } });
    if (k) { const n = el.querySelector(k); if (n) n.focus({ preventScroll: true }); } return true;
  }
  /* al abrir una semana, la pantalla baja o sube lo justo para que se vea */
  function alaVista(z) { const s = z.querySelector('.abierta'), p = z.closest('.pant'); if (!s || !p) return; const k = p.getBoundingClientRect().width / p.offsetWidth || 1, a = s.getBoundingClientRect(), b = p.getBoundingClientRect(), baja = (a.bottom - b.bottom) / k + 16, sube = (a.top - b.top) / k - 28; if (sube < 0) p.scrollTop += sube; else if (baja > 0) p.scrollTop += Math.min(baja, sube); }
  function pintar(v) {
    if (!v.root || !v.root.isConnected && !v.nuevo) return; v.nuevo = false;
    const led0 = v.root.querySelector('.ax-led'), p0 = led0 ? led0.dataset.p : null, est0 = {}; v.root.querySelectorAll('.ax-pt').forEach((b) => { est0[b.dataset.id] = b.dataset.e; });
    v.root.querySelectorAll('[data-z]').forEach((z) => {
      if (z.dataset.z !== 'cal') { poner(z, Z[z.dataset.z](v)); return; } const h = Z.cal(v), cambia = z._h !== h, foto = cambia ? fotoCal(z) : null; poner(z, h);
      if (v.pide === 'semana') alaVista(z); if (foto) volar(v, z, foto); v.pide = '';
    });
    v.capas.forEach((c) => c.vivo && c.vivo()); marcaSel(v); const led1 = v.root.querySelector('.ax-led');
    if (reducir() || !led1) return; if (p0 !== led1.dataset.p) led1.classList.add('sube');
    v.root.querySelectorAll('.ax-pt').forEach((b) => { if (est0[b.dataset.id] && est0[b.dataset.id] !== b.dataset.e && b.dataset.e !== 'pend') b.firstElementChild.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.55)', offset: .4 }, { transform: 'scale(.88)', offset: .7 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); });
  }
  const pintarTodo = () => VISTAS.forEach(pintar);

  /* cambia el estado, guarda, dibuja y ofrece deshacer */
  function mutar(v, fn, msg, extra) {
    const antes = JSON.stringify(S.items) + '\u0000' + JSON.stringify(S.ramos) + '\u0000' + JSON.stringify(S.sagrados); fn(); reindexar(); guardar(); pintarTodo();
    if (msg) avisar(v, msg, { deshacer: () => { const [i, r, s] = antes.split('\u0000'), ap = new Map(S.items.map((x) => [x.id, x.apunte])); S.items = JSON.parse(i); S.items.forEach((x) => { if (ap.has(x.id)) x.apunte = ap.get(x.id); }); S.ramos = JSON.parse(r); S.sagrados = JSON.parse(s); reindexar(); guardar(); pintarTodo(); }, ...extra });
  }
  function avisar(v, msg, { deshacer, tiempo } = {}) {
    let c = v.marco.querySelector(':scope > .ax-avisos'); if (!c) { c = document.createElement('div'); c.className = 'ax-avisos'; c.setAttribute('role', 'status'); v.marco.appendChild(c); }
    c.innerHTML = ''; const a = document.createElement('div'); a.className = 'ax-aviso';
    a.innerHTML = `<span>${esc(msg)}</span>${deshacer ? '<button data-q="des">Deshacer</button>' : ''}${tiempo ? `<span class="ax-tpo"><span>¿Tardaste lo previsto?</span><button data-q="0.75" aria-label="Menos de lo previsto">−</button><button data-q="1">Igual</button><button data-q="1.3" aria-label="Más de lo previsto">+</button></span>` : ''}`;
    let t; const fuera = () => a.remove(), cuenta = () => { clearTimeout(t); t = setTimeout(fuera, tiempo ? 8000 : 5500); };
    a.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b) return; if (b.dataset.q === 'des') { deshacer(); fuera(); return; } const x = item(tiempo); if (x) { x.real = Math.round(x.dur * +b.dataset.q); guardar(); pintarTodo(); } a.querySelector('.ax-tpo').textContent = 'Anotado'; t = setTimeout(fuera, 1400); });
    a.addEventListener('pointerenter', () => clearTimeout(t)); a.addEventListener('pointerleave', cuenta); c.appendChild(a); cuenta();
  }

  /* ================== ventanas: pop (junto a un botón) y modal; en el teléfono todas suben como hoja ================== */
  function abrir(v, { clase = '', titulo, html, ancla, vivo, id = '', foco }) {
    if (ancla && v.capas.length && v.capas[v.capas.length - 1].id === id && id) { cerrar(v); return null; }
    const pop = !!ancla && v.tipo === 'pc', el = document.createElement('div'), vuelve = llave(document.activeElement);
    el.className = `ax-capa ${pop ? 'pop' : 'modal'} ${clase}`; el.dataset.sinTinte = '';
    el.innerHTML = `${pop ? '' : '<div class="ax-velo" data-ax="cierra"></div>'}<div class="ax-caja" role="dialog" ${pop ? '' : 'aria-modal="true"'} aria-label="${esc(titulo)}" tabindex="-1"></div>`;
    const caja = el.lastElementChild, c = { el, caja, pop, id, vuelve, ancla }; c.vivo = vivo ? () => vivo(c) : null;
    v.capas.push(c); v.marco.appendChild(el); if (html) caja.innerHTML = html; if (vivo) vivo(c);
    if (pop) ubicar(v, c, ancla);
    const f = foco && caja.querySelector(foco); (f || caja).focus({ preventScroll: true }); return c;
  }
  function ubicar(v, c, b) {
    const m = v.marco.getBoundingClientRect(), k = m.width / v.marco.offsetWidth || 1, r = b.getBoundingClientRect(), W = v.marco.offsetWidth, H = v.marco.offsetHeight, w = c.caja.offsetWidth, h = c.caja.offsetHeight;
    const x0 = (r.left - m.left) / k, x1 = (r.right - m.left) / k, y0 = (r.top - m.top) / k, y1 = (r.bottom - m.top) / k; let x, y;
    if (c.el.classList.contains('lado')) { x = x1 + 8 + w <= W - 10 ? x1 + 8 : x0 - 8 - w; y = y0; } else { x = x0 + w <= W - 10 ? x0 : x1 - w; y = y1 + 6 + h <= H - 10 ? y1 + 6 : y0 - 6 - h; }
    x = lim(x, 10, W - w - 10); y = lim(y, 10, Math.max(10, H - h - 10)); c.caja.style.left = x + 'px'; c.caja.style.top = y + 'px';
    c.caja.style.transformOrigin = `${Math.round(lim((x0 + x1) / 2 - x, 0, w))}px ${Math.round(lim((y0 + y1) / 2 - y, 0, h))}px`;
  }
  function cerrar(v, c = v.capas[v.capas.length - 1], foco = true) {
    if (!c) return; v.capas = v.capas.filter((q) => q !== c); const dentro = c.el.contains(document.activeElement); c.el.remove();
    if (foco && dentro && c.vuelve) { const n = v.marco.querySelector(c.vuelve); if (n) n.focus({ preventScroll: true }); }
  }
  const cerrarTodo = (v) => { while (v.capas.length) cerrar(v, undefined, false); };
  const cabeza = (t, s = '') => `<header class="ax-cz"><div><h3>${t}</h3>${s ? `<p>${s}</p>` : ''}</div><button class="ax-ib" data-ax="cierra" aria-label="Cerrar">${ic('x', 'i-s')}</button></header>`;

  /* ---- estado de una actividad: pendiente, hecha o a medias (con «En qué quedé») ---- */
  function marcar(v, x, e, nota) {
    const pide = e === 'hecho' && x.dur && (x.tipo === 'tarea' || x.tipo === 'estudio') && !x.real;
    mutar(v, () => { const y = item(x.id); y.e = e; if (nota != null) y.nota = nota; if (e === 'pend') y.real = 0; }, e === 'hecho' ? (esEntrega(x) && x.tipo === 'entrega' ? 'Entregada' : 'Hecha') : e === 'parcial' ? 'Quedó a medias' : 'Pendiente otra vez', pide ? { tiempo: x.id } : {});
  }
  function verEstado(v, x, ancla, sel) {
    const c = abrir(v, { clase: 'chica', titulo: 'Estado', ancla, id: 'estado' + x.id, foco: sel === 'parcial' ? 'input' : '[aria-pressed="true"]', html: `<div class="ax-est3" role="group" aria-label="Estado de ${esc(x.t)}">${[['pend', 'Pendiente'], ['hecho', 'Hecho'], ['parcial', 'A medias']].map(([k, t]) => `<button data-es="${k}" aria-pressed="${(sel || x.e) === k}">${t}</button>`).join('')}</div>
      <form class="ax-qued" ${(sel || x.e) === 'parcial' ? '' : 'hidden'}><label>En qué quedé<input class="ax-in" maxlength="120" value="${esc(x.nota)}" placeholder="Falta revisar el punto 3"></label><button class="ax-bt prim">Guardar a medias</button></form>` });
    if (!c) return; const fm = c.caja.querySelector('form');
    c.caja.addEventListener('click', (e) => { const b = e.target.closest('[data-es]'); if (!b) return; if (b.dataset.es === 'parcial') { c.caja.querySelectorAll('[data-es]').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); fm.hidden = false; fm.querySelector('input').focus(); return; } cerrar(v, c); marcar(v, x, b.dataset.es); });
    fm.addEventListener('submit', (e) => { e.preventDefault(); const t = fm.querySelector('input').value.trim(); cerrar(v, c); marcar(v, x, 'parcial', t); });
  }

  /* ---- Posponer: huecos reales de hoy, mañana y pasado mañana ---- */
  const enHueco = (h) => `${corta(h.f)}, ${h.h}`;
  function posponer(v, x, ancla) {
    const du = x.dur || 30, hs = proponer(du, { sin: [x.id], min: 2 }).filter((h) => !(h.f === x.f && h.h === x.h));
    const c = abrir(v, { clase: 'chica', titulo: 'Posponer', ancla, id: 'pos' + x.id, foco: '[data-k]', html: `<h4>Hueco realista</h4><p class="ax-sub">Espacios libres de ${dura(du)}, sin tocar tus horarios sagrados.</p><div class="ax-menu">${hs.map((h, k) => `<button data-k="${k}"><b>${enHueco(h)}</b><span>hasta las ${aHora(aMin(h.h) + du)}</span></button>`).join('') || '<p class="ax-vacio">No quedan huecos de ese largo en dos semanas.</p>'}</div>` });
    if (c) c.caja.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const h = hs[+b.dataset.k]; cerrar(v, c); mutar(v, () => { const y = item(x.id); y.f = h.f; y.h = h.h; y.dur = du; }, `Movida a ${enHueco(h).toLowerCase()}`); });
  }

  /* ---- Crear y editar ---- */
  function editor(v, x, base = {}) {
    const nuevo = !x, toc = new Set(nuevo ? Object.keys(base) : ['tipo', 'ramo', 'f', 'h', 'dur']);
    const d = x ? JSON.parse(JSON.stringify(x)) : Object.assign({ id: '', t: '', tipo: 'tarea', ramo: v.ui.gorro === 'todo' ? 'cal' : Object.keys(S.ramos).find((k) => S.ramos[k].g === v.ui.gorro) || 'per', f: TODAY, h: '', dur: 30, e: 'pend', nota: '', prio: 2, lugar: '', tras: null, v: { a: GRIS, b: GRIS, an: '' }, links: [], esp: '', hito: false, serie: '', real: 0 }, base);
    let rep = '', ambito = 'act', limpio = d.t, bloq = !!d.esp, borra = false;
    const est = () => d.v || S.ramos[d.ramo].v, esG = () => est().a !== est().b; let grad = esG();
    const DUR = [...new Set([0, 10, 15, 20, 30, 45, 60, 75, 80, 90, 120, 150, 180, 240, d.dur])].sort((a, b) => a - b);
    const campo = (t, h, cl = '') => `<label class="ax-cp ${cl}"><span>${t}</span>${h}</label>`, op = (val, t, sel) => `<option value="${esc(val)}" ${sel ? 'selected' : ''}>${esc(t)}</option>`;
    const ramosOp = () => Object.keys(GORROS).slice(1).map((g) => { const r = Object.keys(S.ramos).filter((k) => S.ramos[k].g === g); return r.length ? `<optgroup label="${GORROS[g][0]}">${r.map((k) => op(k, S.ramos[k].n, k === d.ramo)).join('')}</optgroup>` : ''; }).join('') + op('+', 'Nuevo ramo…');
    const c = abrir(v, { clase: 'ancha', titulo: nuevo ? 'Nueva actividad' : 'Editar actividad', foco: '[data-c="t"]', html: `${cabeza(nuevo ? 'Nueva actividad' : 'Editar actividad')}
      <form class="ax-ed" novalidate><div class="ax-ed-a">
        ${campo('Qué hay que hacer', `<input class="ax-in ax-rap" data-c="t" maxlength="90" autocomplete="off" placeholder="Prueba Física 10:30" value="${esc(d.t)}">`)}<p class="ax-det" aria-live="polite"></p>
        <div class="ax-tipos" role="group" aria-label="Tipo">${KT.map((k) => `<button type="button" data-tp="${k}"><span>${TIPOS[k][0].split(' ')[0]}</span></button>`).join('')}</div>
        <div class="ax-g">${campo('Ramo o sombrero', `<select class="ax-in" data-c="ramo">${ramosOp()}</select>`, 'dos')}${campo('Fecha', `<input class="ax-in" type="date" data-c="f" value="${d.f}">`, 'dos')}
          <div class="ax-nr dos4" hidden>${campo('Nombre del ramo', '<input class="ax-in" data-c="nrn" maxlength="40">')}${campo('Sombrero', `<select class="ax-in" data-c="nrg">${Object.keys(GORROS).slice(1).map((g) => op(g, GORROS[g][0])).join('')}</select>`)}</div>
          ${campo('<span data-hl>Hora</span>', `<input class="ax-in" type="time" data-c="h" value="${d.h}">`)}${campo('Duración', `<select class="ax-in" data-c="dur">${DUR.map((m) => op(m, m ? dura(m) : 'Sin duración', m === d.dur)).join('')}</select>`)}
          ${campo('Estado', `<select class="ax-in" data-c="e">${[['pend', 'Pendiente'], ['hecho', 'Hecho'], ['parcial', 'A medias']].map(([k, t]) => op(k, t, k === d.e)).join('')}</select>`)}${campo('Prioridad', `<select class="ax-in" data-c="prio">${[[3, 'Alta'], [2, 'Media'], [1, 'Baja']].map(([k, t]) => op(k, t, k === d.prio)).join('')}</select>`)}</div>
        <label class="ax-ck"><input type="checkbox" data-c="todo" ${d.h ? '' : 'checked'}><span>Todo el día, sin hora</span></label>
        <details class="ax-mas" ${!nuevo && (d.lugar || d.tras || d.links.length || d.esp || d.nota || d.hito) ? 'open' : ''}><summary>${ABAJO}Lugar, accesos, espera y repetición</summary><div class="ax-mas-c">
          ${campo('Lugar', `<input class="ax-in" data-c="lugar" maxlength="60" value="${esc(d.lugar)}" placeholder="Sala B-204">`)}
          <label class="ax-ck"><input type="checkbox" data-c="tras" ${d.tras ? 'checked' : ''}><span>Agregar traslado automático</span></label>
          <div class="ax-tr" ${d.tras ? '' : 'hidden'}>${campo('Desde', `<input class="ax-in" data-c="tde" value="${esc(d.tras ? d.tras.de : 'Casa')}">`)}${campo('Hasta', `<input class="ax-in" data-c="ta" value="${esc(d.tras ? d.tras.a : 'Campus')}">`)}${campo('Minutos', `<input class="ax-in" type="number" min="5" max="240" step="5" data-c="tmin" value="${d.tras ? d.tras.min : 35}">`)}<label class="ax-ck"><input type="checkbox" data-c="tida" ${!d.tras || d.tras.ida ? 'checked' : ''}><span>Ida</span></label><label class="ax-ck"><input type="checkbox" data-c="tvue" ${!d.tras || d.tras.vuelta ? 'checked' : ''}><span>Vuelta</span></label></div>
          <div class="ax-cp"><span>Accesos directos</span><div class="ax-lks">${Object.keys(ACCESOS).map((k) => `<button type="button" data-lk="${k}" aria-pressed="${d.links.some((l) => l[0] === k)}">${k}</button>`).join('')}</div><input class="ax-in" type="url" data-c="url" aria-label="Otro enlace" placeholder="Otro enlace: https://…" value="${esc((d.links.find((l) => !ACCESOS[l[0]]) || [])[1] || '')}"><p class="ax-err" data-err="url" hidden>El enlace debe empezar con https://</p></div>
          <label class="ax-ck"><input type="checkbox" data-c="bloq" ${bloq ? 'checked' : ''}><span>Bloqueada, esperando a…</span></label><input class="ax-in" data-c="esp" aria-label="A quién esperas" maxlength="50" placeholder="el profesor, un cliente…" value="${esc(d.esp)}" ${bloq ? '' : 'hidden'}>
          ${campo('En qué quedé', `<input class="ax-in" data-c="nota" maxlength="120" value="${esc(d.nota)}">`)}
          <label class="ax-ck"><input type="checkbox" data-c="hito" ${d.hito ? 'checked' : ''}><span>Mostrar en «Entregas que vienen»</span></label>
          ${nuevo ? campo('Repetir', `<select class="ax-in" data-c="rep">${op('', 'No repetir', true)}${op('d', 'Diaria, por 14 días')}${op('s', 'Semanal, por 8 semanas')}</select>`) : ''}</div></details></div>
      <div class="ax-ed-b"><div class="ax-prev"><span>Así se verá</span><div class="ax-dia"><span class="ax-dia-n"></span><div class="ax-anclas"></div></div></div>
        <div class="ax-cp"><span>Símbolo: <b data-fn></b></span><div class="ax-figs" role="group" aria-label="Símbolo">${KF.map((k) => `<button type="button" data-fg="${k}" aria-label="${FIGS[k]}" title="${FIGS[k]}"><span class="fx fx-${k}"><i class="g-${k}"></i></span></button>`).join('')}</div></div>
        <div class="ax-seg" role="group" aria-label="Aplicar el color a">${[['act', 'Solo esta'], ['ramo', 'Todo el ramo']].map(([k, t]) => `<button type="button" data-am="${k}">${t}</button>`).join('')}</div>
        <div class="ax-seg" role="group" aria-label="Relleno"><button type="button" data-gr="0">Sólido</button><button type="button" data-gr="1">Gradiente</button></div>
        <div class="ax-pal" data-p="s">${SOLIDOS.map((q) => `<button type="button" data-col="${q}" style="--a:${q}" aria-label="Color ${q}"></button>`).join('')}<label class="ax-custom" title="Otro color"><input type="color" data-c="ca1" aria-label="Color propio"></label></div><button type="button" class="ax-bt ax-bt-c" data-cr>Usar el color del ramo</button>
        <div class="ax-grs" data-p="g">${GRADS.map(([n, a, b], k) => `<button type="button" data-gd="${k}" style="--a:${a};--b:${b}"><i></i>${n}</button>`).join('')}<label>Color A<input type="color" data-c="ca"></label><label>Color B<input type="color" data-c="cb"></label></div>
        <div class="ax-cp"><span>Animación</span><div class="ax-seg" role="group" aria-label="Animación">${ANIMS.map(([k, t]) => `<button type="button" data-an="${k}">${t}</button>`).join('')}</div></div></div></form>
      <footer class="ax-pf"><span class="ax-borrar">${nuevo ? '' : '<button class="ax-bt" data-bo="una">Borrar</button>'}</span><span class="ax-esp-f"></span><button class="ax-bt" data-ax="cierra">Cancelar</button><button class="ax-bt prim" data-ok>${nuevo ? 'Crear actividad' : 'Guardar cambios'}</button></footer>` });
    const $ = (s) => c.caja.querySelector(s), $$ = (s) => c.caja.querySelectorAll(s), cp = (k) => $(`[data-c="${k}"]`);
    function ver() {
      $$('[data-tp]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tp === d.tipo))); const e = est();
      $('[data-hl]').textContent = d.tipo === 'entrega' ? 'Hora límite' : 'Hora de inicio'; $('.ax-prev .ax-dia-n').textContent = d.f ? dia(d.f) : ''; cp('todo').checked = !d.h;
      const fg = figura(d); $('[data-fn]').textContent = FIGS[fg]; $$('[data-fg]').forEach((b) => { const si = b.dataset.fg === fg; b.setAttribute('aria-pressed', String(si)); b.style.cssText = si ? `--a:${e.a};--b:${e.b}` : ''; }); $('[data-cr]').disabled = !d.v;
      const z = { ...d, id: 'prev', t: limpio || 'Tu actividad', v: e, e: d.e || 'pend' }; $('.ax-prev .ax-anclas').innerHTML = `${ficha(z, 1, 0)}<b>${esc(corto(z))}</b>`;
      $$('[data-am]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.am === ambito))); $$('[data-gr]').forEach((b) => b.setAttribute('aria-pressed', String(!!+b.dataset.gr === grad)));
      $('[data-p="s"]').hidden = grad; $('[data-p="g"]').hidden = !grad; $$('[data-col]').forEach((b) => b.setAttribute('aria-pressed', String(!grad && b.dataset.col === e.a))); $$('[data-gd]').forEach((b) => { const g = GRADS[+b.dataset.gd]; b.setAttribute('aria-pressed', String(g[1] === e.a && g[2] === e.b)); });
      if (nuevo) $('.ax-det').textContent = limpio && d.f ? `Entendí: ${TIPOS[d.tipo][0].toLowerCase()}, ${S.ramos[d.ramo].n}, ${corta(d.f).toLowerCase()}${d.h ? ' a las ' + d.h : ''}. Enter para crear.` : ''; cp('ca').value = cp('ca1').value = e.a; cp('cb').value = e.b; $$('[data-an]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.an === e.an)));
    }
    const pinta = (o) => { const e = { ...est(), ...o }; if (!grad) e.b = e.a; d.v = e; ver(); };
    function detectar() {
      const o = leer(cp('t').value); limpio = nuevo ? o.t : cp('t').value.trim(); if (!nuevo) { ver(); return; }
      ['tipo', 'ramo', 'f', 'h', 'dur'].forEach((k) => { if (toc.has(k)) return; if (o[k]) d[k] = o[k]; else if (k === 'h') d.h = ''; else if (k === 'f') d.f = TODAY; });
      if (!toc.has('dur') && !o.dur) d.dur = { evaluacion: 90, entrega: 0, tarea: 30, clase: 90, estudio: 60, personal: 60 }[d.tipo];
      cp('ramo').value = d.ramo; cp('f').value = d.f; cp('h').value = d.h; if (![...cp('dur').options].some((q) => +q.value === d.dur)) cp('dur').insertAdjacentHTML('beforeend', op(d.dur, dura(d.dur))); cp('dur').value = d.dur;
      ver();
    }
    function guardarEd() {
      const mal = !limpio ? 't' : !d.f ? 'f' : '', nr = cp('ramo').value === '+', url = cp('url').value.trim(); $$('.mal').forEach((q) => q.classList.remove('mal'));
      if (mal) { cp(mal).classList.add('mal'); cp(mal).focus(); $('.ax-det').textContent = mal === 't' ? 'Escribe qué hay que hacer.' : 'Elige una fecha.'; return; }
      if (nr && !cp('nrn').value.trim()) { cp('nrn').classList.add('mal'); cp('nrn').focus(); return; }
      if (url && !urlOk(url)) { $('.ax-mas').open = true; $('[data-err="url"]').hidden = false; cp('url').classList.add('mal'); cp('url').focus(); return; }
      d.fig = figura(d); d.t = limpio; d.lugar = cp('lugar').value.trim(); d.nota = cp('nota').value.trim(); d.esp = cp('bloq').checked ? cp('esp').value.trim() || 'una respuesta' : ''; d.hito = cp('hito').checked;
      d.tras = cp('tras').checked ? { de: cp('tde').value.trim() || 'Casa', a: cp('ta').value.trim() || 'Campus', min: lim(+cp('tmin').value || 35, 5, 240), ida: +cp('tida').checked, vuelta: +cp('tvue').checked } : null;
      d.links = d.links.filter((l) => ACCESOS[l[0]]); if (url) d.links.push([url.replace(/^[a-z]+:\/\/(www\.)?/i, '').split('/')[0].slice(0, 24), url]);
      cerrar(v, c);
      mutar(v, () => {
        if (nr) { const k = 'r' + (++S.sig); S.ramos[k] = { n: cp('nrn').value.trim(), g: cp('nrg').value, v: { ...est() } }; d.ramo = k; d.v = null; }
        else if (ambito === 'ramo' && d.v) { S.ramos[d.ramo].v = d.v; d.v = null; S.items.forEach((q) => { if (q.ramo === d.ramo) q.v = null; }); }
        if (nuevo) { const n = rep === 'd' ? 14 : rep === 's' ? 8 : 1, se = n > 1 ? 'z' + (++S.sig) : ''; for (let k = 0; k < n; k++) S.items.push({ ...JSON.parse(JSON.stringify(d)), id: nuevoId(), f: mas(d.f, k * (rep === 's' ? 7 : 1)), serie: se }); }
        else S.items[S.items.findIndex((q) => q.id === d.id)] = d;
      }, nuevo ? `${rep ? 'Serie creada desde' : 'Creada para'} ${corta(d.f).toLowerCase()}` : 'Cambios guardados');
      if (nuevo) VISTAS.forEach((w) => { const q = vistaDe(w); if (q === 'dia' ? w.foco !== d.f : q === 'semana' ? lunes(w.foco) !== lunes(d.f) : w.mes !== d.f.slice(0, 7)) { mirar(w, d.f); pintar(w); } });
    }
    c.caja.addEventListener('input', (e) => {
      const k = e.target.dataset.c, val = e.target.value; e.target.classList.remove('mal');
      if (k === 't') detectar(); else if (k === 'ramo') { $('.ax-nr').hidden = val !== '+'; if (val === '+') cp('nrn').focus(); else { d.ramo = val; toc.add('ramo'); if (!d.v) grad = esG(); ver(); } }
      else if (k === 'f') { d.f = val; toc.add('f'); ver(); } else if (k === 'h') { d.h = val; toc.add('h'); ver(); } else if (k === 'dur') { d.dur = +val; toc.add('dur'); } else if (k === 'e') d.e = val; else if (k === 'prio') d.prio = +val; else if (k === 'rep') rep = val;
      else if (k === 'todo') { d.h = e.target.checked ? '' : '15:00'; cp('h').value = d.h; toc.add('h'); ver(); } else if (k === 'tras') $('.ax-tr').hidden = !e.target.checked; else if (k === 'bloq') { cp('esp').hidden = !e.target.checked; if (e.target.checked) cp('esp').focus(); }
      else if (k === 'ca1' || k === 'ca') pinta({ a: val }); else if (k === 'cb') pinta({ b: val }); else if (k === 'url') $('[data-err="url"]').hidden = true;
    });
    c.caja.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
      if (q.fg) { d.fig = q.fg; ver(); } else if (q.cr != null) { d.v = null; ambito = 'act'; grad = esG(); ver(); }
      else if (q.tp) { d.tipo = q.tp; toc.add('tipo'); if (!toc.has('dur') && nuevo) detectar(); ver(); } else if (q.am) { ambito = q.am; if (ambito === 'ramo' && !d.v) d.v = { ...est() }; ver(); } else if (q.gr) { grad = !!+q.gr; pinta(grad && est().a === est().b ? { a: GRADS[1][1], b: GRADS[1][2] } : {}); }
      else if (q.col) pinta({ a: q.col }); else if (q.gd) { const g = GRADS[+q.gd]; pinta({ a: g[1], b: g[2] }); } else if (q.an != null) pinta({ an: q.an });
      else if (q.lk) { const on = d.links.some((l) => l[0] === q.lk); d.links = on ? d.links.filter((l) => l[0] !== q.lk) : d.links.concat([[q.lk, ACCESOS[q.lk]]]); b.setAttribute('aria-pressed', String(!on)); }
      else if (q.ok != null) guardarEd();
      else if (q.bo) { if (q.bo === 'una' && d.serie && !borra) { borra = true; $('.ax-borrar').innerHTML = '<button class="ax-bt" data-bo="una">Solo esta</button><button class="ax-bt" data-bo="serie">Esta y las siguientes</button>'; return; } cerrar(v, c); mutar(v, () => { S.items = S.items.filter((z) => q.bo === 'serie' ? !(z.serie === d.serie && z.f >= x.f) : z.id !== d.id); }, 'Borrada'); }
    });
    c.caja.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); guardarEd(); });
    c.caja.querySelector('form').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox])')) { e.preventDefault(); guardarEd(); } });
    if (nuevo) detectar(); else ver();
  }

  /* ---- Días para estudiar ---- */
  function estudiar(v) {
    const w = { mes: TODAY.slice(0, 7), dias: [], ramo: v.ui.gorro === 'todo' ? 'fis' : Object.keys(S.ramos).find((k) => S.ramos[k].g === v.ui.gorro) || 'fis', tema: '' }; let nes = false;
    const c = abrir(v, { clase: 'estu', titulo: 'Días para estudiar', html: `${cabeza('Días para estudiar', 'Marca los días y ajusta cada bloque.')}<div class="ax-es"><div class="ax-es-c"></div><div class="ax-es-l"><div class="ax-g"><label class="ax-cp dos"><span>Ramo</span><select class="ax-in" data-w="ramo">${Object.keys(S.ramos).map((k) => `<option value="${k}" ${k === w.ramo ? 'selected' : ''}>${esc(S.ramos[k].n)}</option>`).join('')}</select></label><label class="ax-cp dos"><span>Tema</span><input class="ax-in" data-w="tema" maxlength="60" placeholder="Unidad 4"></label></div><div class="ax-es-d"></div></div><div class="ax-es-r"><div class="ax-rec" aria-live="polite"></div><div class="ax-nes"></div></div></div><footer class="ax-pf"><span class="ax-sub ax-es-s"></span><span class="ax-esp-f"></span><button class="ax-bt" data-ax="cierra">Cancelar</button><button class="ax-bt prim" data-ok></button></footer>` });
    const $ = (s) => c.caja.querySelector(s);
    const buscar = (f, du) => { const l = libres(f), pre = l.map(([a, b]) => [c15(Math.max(a, 14 * 60)), b]).concat(l.map(([a, b]) => [c15(Math.max(a, 9 * 60)), b])).find(([a, b]) => b - a >= du); return pre ? aHora(pre[0]) : '15:00'; };
    const yaEse = (f) => deDia(f).filter((x) => x.tipo === 'estudio' && x.e !== 'hecho').reduce((s, x) => s + x.dur, 0);
    function cal() {
      const [y, m] = w.mes.split('-').map(Number), i = w.mes + '-01', ini = mas(i, -dow(i)), n = Math.ceil((dow(i) + new Date(Date.UTC(y, m, 0)).getUTCDate()) / 7) * 7;
      poner($('.ax-es-c'), `<div class="ax-nav"><button class="ax-ib" data-mm="-1" aria-label="Mes anterior">${ic('chevI', 'i-s')}</button><b>${cap(MESES[m - 1])} ${y}</b><button class="ax-ib" data-mm="1" aria-label="Mes siguiente">${ic('chevD', 'i-s')}</button></div><div class="ax-mini">${DL.map((q) => `<span>${q}</span>`).join('')}${Array.from({ length: n }, (_, k) => { const f = mas(ini, k), on = w.dias.some((q) => q.f === f), ev = deDia(f).some((x) => esEntrega(x) && x.e !== 'hecho'); return `<button data-dd="${f}" aria-pressed="${on}" class="${f.slice(0, 7) !== w.mes ? 'fuera' : ''} ${f === TODAY ? 'hoy' : ''}" ${f < TODAY ? 'disabled' : ''} aria-label="${larga(f)}${ev ? ', con entrega o prueba' : ''}">${dia(f)}${ev ? '<i></i>' : ''}</button>`; }).join('')}</div><p class="ax-sub">El punto marca un día con prueba o entrega.</p>`);
    }
    function lista() {
      const q = recomendar();
      poner($('.ax-es-d'), w.dias.length ? `${w.dias.length > 1 ? '<button class="ax-bt ax-bt-c" data-igual>Aplicar horario igual a todos</button>' : ''}${w.dias.map((r, k) => { const ch = choque(r.f, r.h, r.dur), so = r.dur + yaEse(r.f) > q.tope; return `<div class="ax-ses"><b>${cap(DC[dow(r.f)])} ${dia(r.f)}</b><input class="ax-in" type="time" data-hh="${k}" value="${r.h}" aria-label="Hora de inicio, ${larga(r.f)}"><span class="ax-step"><button data-du="${k}" data-q="-15" aria-label="Quitar 15 min">−</button><b>${dura(r.dur)}</b><button data-du="${k}" data-q="15" aria-label="Sumar 15 min">+</button></span><button class="ax-ib" data-qui="${r.f}" aria-label="Quitar ${larga(r.f)}">${ic('x', 'i-s')}</button>${ch ? `<p class="ax-amb">Choca con ${esc(ch[2])} (${aHora(ch[0])}–${aHora(ch[1])}).</p>` : ''}${so ? `<p class="ax-amb">Estás sobre tu tope sugerido${yaEse(r.f) ? `, contando ${dura(yaEse(r.f))} que ya tenías` : ''}; considera dividirlo en dos bloques.</p>` : ''}</div>`; }).join('')}` : '<p class="ax-vacio">Toca uno o varios días del calendario. La hora sale de tus huecos libres.</p>');
      const t = w.dias.reduce((s, r) => s + r.dur, 0), b = $('[data-ok]'); b.disabled = !w.dias.length; b.textContent = w.dias.length ? `Crear ${pl(w.dias.length, 'sesión', 'sesiones')}` : 'Crear sesiones'; $('.ax-es-s').textContent = t ? `${dura(t)} en total` : '';
    }
    function rec() {
      const q = recomendar(); w.dias.forEach((r) => { if (!r.m) r.dur = q.rec; });
      poner($('.ax-rec'), `<span>Recomendado</span><b class="ax-rec-n">${dura(q.rec)}</b><span>por día · tope sugerido: máx. ${dura(q.tope)}</span><ul>${q.por.map(([k, t, s]) => `<li data-k="${k}"><i aria-hidden="true">${{ sube: '↑', baja: '↓', igual: '=' }[k]}</i><span><b>${t}</b> ${esc(s)}</span></li>`).join('')}</ul>`);
      const N = S.nessera, fr = (k, t, a, b, s) => `<label><span>${t}<output>${String(N[k]).replace('.', ',')}${k === 'sueno' ? ' h' : '/5'}</output></span><input type="range" data-ne="${k}" min="${a}" max="${b}" step="${s}" value="${N[k]}"></label>`, z = $('.ax-nes');
      if (!z.firstChild || z.dataset.ab !== String(nes)) { z.dataset.ab = String(nes); z.innerHTML = `<button class="ax-ac-b" data-nes aria-expanded="${nes}">${ABAJO}<b>Simular estado de Nessera</b></button>${nes ? `<div class="ax-nes-c">${fr('sueno', 'Sueño', 3, 10, .5)}${fr('energia', 'Energía', 1, 5, 1)}${fr('animo', 'Ánimo', 1, 5, 1)}${fr('estres', 'Estrés', 1, 5, 1)}</div>` : ''}`; }
      lista();
    }
    c.caja.addEventListener('input', (e) => { const q = e.target.dataset;
      if (q.w) w[q.w] = e.target.value; else if (q.ne) { S.nessera[q.ne] = +e.target.value; e.target.parentElement.querySelector('output').textContent = `${e.target.value.replace('.', ',')}${q.ne === 'sueno' ? ' h' : '/5'}`; guardar(); rec(); }
      else if (q.hh != null && e.target.value) w.dias[+q.hh].h = e.target.value; });
    c.caja.addEventListener('change', (e) => { if (e.target.dataset.hh != null) lista(); });
    c.caja.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset, foco = (s) => { const n = $(s); if (n) n.focus({ preventScroll: true }); };
      if (q.mm) { const [y, m] = w.mes.split('-').map(Number), n = new Date(Date.UTC(y, m - 1 + +q.mm, 1)).toISOString().slice(0, 7); if (n >= TODAY.slice(0, 7)) w.mes = n; cal(); foco(`[data-mm="${q.mm}"]`); }
      else if (q.dd) { const i = w.dias.findIndex((r) => r.f === q.dd); if (i >= 0) w.dias.splice(i, 1); else { const du = recomendar().rec; w.dias.push({ f: q.dd, h: buscar(q.dd, du), dur: du }); w.dias.sort((a, z) => a.f.localeCompare(z.f)); } cal(); lista(); foco(`[data-dd="${q.dd}"]`); }
      else if (q.qui) { w.dias = w.dias.filter((r) => r.f !== q.qui); cal(); lista(); } else if (q.igual != null) { const p = w.dias[0]; w.dias.forEach((r) => { r.h = p.h; r.dur = p.dur; r.m = 1; }); lista(); }
      else if (q.du != null) { const r = w.dias[+q.du]; r.dur = lim(r.dur + +q.q, 15, 480); r.m = 1; lista(); foco(`[data-du="${q.du}"][data-q="${q.q}"]`); } else if (q.nes != null) { nes = !nes; rec(); foco('[data-nes]'); }
      else if (q.ok != null && w.dias.length) { const n = w.dias.length; cerrar(v, c); mutar(v, () => w.dias.forEach((r) => S.items.push({ id: nuevoId(), t: `Estudio · ${w.tema.trim() || S.ramos[w.ramo].n}`, tipo: 'estudio', fig: 'triangulo', ramo: w.ramo, f: r.f, h: r.h, dur: r.dur, e: 'pend', nota: '', prio: 2, lugar: '', tras: null, v: { a: GRIS, b: GRIS, an: '' }, links: [], esp: '', hito: false, serie: '', real: 0 })), `${pl(n, 'sesión creada', 'sesiones creadas')}`); } });
    cal(); rec();
  }

  /* ---- mover varias cosas a huecos reales (Plan B y atrasados del cierre) ---- */
  function repartir(l, desde) { const reserva = {}; return l.map((x) => { const du = x.dur || 30, l3 = proponer(du, { desde, hasta: 6, n: 7, sin: [x.id], reserva }), h = l3.find((q) => (reserva[q.f] || []).length < 2) || l3[0]; if (h) (reserva[h.f] = reserva[h.f] || []).push([aMin(h.h), aMin(h.h) + du]); return { x, h, du, si: !!h }; }); }
  const mover = (v, p, msg) => mutar(v, () => p.forEach(({ x, h, du }) => { const y = item(x.id); y.f = h.f; y.h = h.h; y.dur = du; }), msg);
  const filaMover = (p, k) => `<label class="ax-mv"><input type="checkbox" data-mv="${k}" ${p.si ? 'checked' : ''} ${p.h ? '' : 'disabled'}>${sim(p.x)}<span><b>${esc(p.x.t)}</b><small>${p.h ? `${p.x.f === TODAY ? 'Hoy' : corta(p.x.f)}${p.x.h ? ' ' + p.x.h : ''} → <em>${enHueco(p.h)}</em>` : 'Sin hueco en dos semanas'}</small></span></label>`;
  function planB(v) {
    const hoy = deDia(TODAY), p = repartir(hoy.filter((x) => movible(x) && !x.esp).sort(orden), 1), queda = hoy.filter((x) => x.e !== 'hecho' && !p.some((q) => q.x === x));
    const c = abrir(v, { clase: 'media', titulo: 'Plan B', html: `${cabeza('Plan B', 'Pasa lo flexible de hoy a huecos libres de los próximos días.')}<div class="ax-cu">${p.map(filaMover).join('') || '<p class="ax-vacio">Hoy no queda nada flexible que mover.</p>'}${queda.length ? `<p class="ax-sub"><b>No se mueve:</b> ${queda.map((x) => esc(x.t)).join(', ')}.</p>` : ''}</div><footer class="ax-pf"><span class="ax-esp-f"></span><button class="ax-bt" data-ax="cierra">Dejar como está</button><button class="ax-bt prim" data-ok></button></footer>` });
    const ok = c.caja.querySelector('[data-ok]'), cu = () => { const n = p.filter((q) => q.si).length; ok.textContent = n ? `Mover ${pl(n, 'actividad', 'actividades')}` : 'Mover'; ok.disabled = !n; }; cu();
    c.caja.addEventListener('change', (e) => { const k = e.target.dataset.mv; if (k != null) { p[+k].si = e.target.checked; cu(); } });
    ok.addEventListener('click', () => { const q = p.filter((z) => z.si); cerrar(v, c); mover(v, q, `Plan B: ${pl(q.length, 'actividad movida', 'actividades movidas')}`); });
  }
  function cierre(v) {
    abrir(v, { clase: 'media', titulo: 'Cierre semanal', vivo(c) {
      const fs = [6, 5, 4, 3, 2, 1, 0].map((k) => mas(TODAY, -k)), it = fs.flatMap(deDia), he = it.filter((x) => x.e === 'hecho'), at = it.filter((x) => x.f < TODAY && x.e !== 'hecho'), re = he.filter((x) => x.real && x.dur), es = re.reduce((s, x) => s + x.dur, 0), rl = re.reduce((s, x) => s + x.real, 0), veces = {}, lo = he.filter((x) => x.tipo !== 'clase' && x.tipo !== 'personal').sort((a, b) => esEntrega(b) - esEntrega(a) || (b.tipo === 'estudio') - (a.tipo === 'estudio')).filter((x) => (veces[x.t] = (veces[x.t] || 0) + 1) === 1).slice(0, 5);
      const p = repartir(at, 0); c.p = p;
      poner(c.caja, `${cabeza('Cierre semanal', `${corta(fs[0])} al ${dia(TODAY)} de ${MESES[mesN(TODAY)]}`)}<div class="ax-cu" data-sc="ci"><div class="ax-c7">${fs.map((f) => { const a = avance(f); return `<div><span class="ax-h n${nivel(a)}"><i></i></span><b>${a.y ? a.p + ' %' : '—'}</b><small>${cap(DC[dow(f)])} ${dia(f)}</small></div>`; }).join('')}</div>
        <div class="ax-c3"><p><b>${he.length}</b> de ${it.length} actividades cerradas</p><p><b>${es ? dura(rl) : '—'}</b> reales por ${es ? dura(es) : '—'} previstas</p></div>
        <h4>Lo que cerraste</h4><ul class="ax-lo">${lo.map((x) => `<li>${sim(x)}${esc(x.t)}${veces[x.t] > 1 ? ` <em>${veces[x.t]} veces</em>` : ''}</li>`).join('') || '<li>Nada cerrado todavía.</li>'}</ul>
        <h4>Quedó atrasado <em>${at.length}</em></h4>${p.map((q, k) => `<div class="ax-mv">${sim(q.x)}<span><b>${esc(q.x.t)}</b><small>Era el ${DC[dow(q.x.f)]} ${dia(q.x.f)}${q.h ? ` → <em>${enHueco(q.h)}</em>` : ''}</small></span>${q.h ? `<button class="ax-bt ax-bt-c" data-ax="reubica" data-v="${k}">Reubicar</button>` : ''}</div>`).join('') || '<p class="ax-vacio">Nada atrasado.</p>'}</div>
        <footer class="ax-pf"><span class="ax-esp-f"></span><button class="ax-bt" data-ax="cierra">Cerrar</button>${p.some((q) => q.h) ? '<button class="ax-bt prim" data-ax="reubica" data-v="todo">Reubicar todo</button>' : ''}</footer>`);
    } });
  }

  /* ---- Horarios sagrados ---- */
  function sagrados(v, ancla) {
    const c = abrir(v, { clase: 'sagr', titulo: 'Horarios sagrados', ancla, id: 'sagr', vivo(c) {
      poner(c.caja, `${cabeza('Horarios sagrados', 'Los huecos, Plan B y Días para estudiar no los tocan.')}<div class="ax-cu" data-sc="sa">${S.sagrados.map((s, k) => `<div class="ax-sg" data-on="${s.on}"><input class="ax-in" data-s="n" data-k="${k}" data-c="sn${k}" value="${esc(s.n)}" maxlength="30" aria-label="Nombre"><button class="sw" role="switch" aria-checked="${s.on}" data-son="${k}" data-c="so${k}" aria-label="Activar ${esc(s.n)}"><i></i></button><button class="ax-ib" data-sx="${k}" aria-label="Quitar ${esc(s.n)}">${ic('papelera', 'i-s')}</button><div class="ax-sg-h"><input class="ax-in" type="time" data-s="a" data-k="${k}" data-c="sa${k}" value="${s.a}" aria-label="Desde"><span>a</span><input class="ax-in" type="time" data-s="b" data-k="${k}" data-c="sb${k}" value="${s.b}" aria-label="Hasta"><span class="ax-dd">${DL.map((d, w) => `<button data-sd="${k}" data-w="${w}" data-c="sd${k}-${w}" aria-pressed="${!!s.dias[w]}" aria-label="${DIAS[w]}">${d}</button>`).join('')}</span></div></div>`).join('') || '<p class="ax-vacio">Sin franjas protegidas. Se usan tus horas de sueño.</p>'}</div><footer class="ax-pf"><button class="ax-bt" data-smas>${ic('mas', 'i-s')}Añadir franja</button></footer>`);
    } });
    if (!c) return; const listo = () => { guardar(); pintarTodo(); };
    c.caja.addEventListener('change', (e) => { const q = e.target.dataset; if (!q.s) return; const val = e.target.value.trim(); if (val) S.sagrados[+q.k][q.s] = val; listo(); });
    c.caja.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
      if (q.son) { S.sagrados[+q.son].on = !S.sagrados[+q.son].on; listo(); } else if (q.sd) { const s = S.sagrados[+q.sd]; s.dias[+q.w] = s.dias[+q.w] ? 0 : 1; listo(); }
      else if (q.sx) mutar(v, () => S.sagrados.splice(+q.sx, 1), 'Franja quitada'); else if (q.smas != null) { S.sagrados.push({ id: nuevoId(), n: 'Nueva franja', a: '13:00', b: '14:00', on: true, dias: [1, 1, 1, 1, 1, 1, 1] }); listo(); const n = c.caja.querySelectorAll('[data-s="n"]'); n[n.length - 1].select(); } });
  }

  /* ---- menús de la cabecera ---- */
  function gorros(v, b) {
    const c = abrir(v, { clase: 'chica', titulo: 'Sombrero', ancla: b, id: 'gorro', foco: '[aria-pressed="true"]', html: `<div class="ax-menu">${Object.keys(GORROS).map((k) => `<button data-g="${k}" aria-pressed="${v.ui.gorro === k}"><i class="ax-pto" style="--a:${GORROS[k][1] || 'transparent'}"></i><b>${GORROS[k][0]}</b></button>`).join('')}</div>` });
    if (c) c.caja.addEventListener('click', (e) => { const q = e.target.closest('[data-g]'); if (!q) return; v.ui.gorro = q.dataset.g; cerrar(v, c); guardar(); pintar(v); });
  }
  function filtros(v, b) {
    const c = abrir(v, { clase: 'filtros', titulo: 'Filtrar', ancla: b, id: 'filtro', vivo(c) { const u = v.ui; poner(c.caja, `<h4>Tipo</h4><div class="ax-menu dos">${KT.map((k) => `<button data-c="ft${k}" data-ft="${k}" role="checkbox" aria-checked="${!u.noTipos.includes(k)}"><b>${TIPOS[k][1]}</b></button>`).join('')}</div><h4>Ramo</h4><div class="ax-menu dos">${Object.keys(S.ramos).map((k) => `<button data-c="fr${k}" data-fr="${k}" role="checkbox" aria-checked="${!u.noRamos.includes(k)}"><i class="ax-pto" style="--a:${hexOk(S.ramos[k].v.a)}"></i><b>${esc(S.ramos[k].n)}</b></button>`).join('')}</div><h4>Línea alrededor del símbolo</h4><span class="ax-dd ax-lnd">${[...DL, 'Hoy'].map((d, w) => `<button data-c="ln${w}" data-ln="${w}" aria-pressed="${!!S.contorno[w]}" aria-label="${DIAS[w] || 'Hoy'}">${d}</button>`).join('')}</span><footer class="ax-pf"><button class="ax-bt ax-bt-c" data-c="fz" data-fz>Ver todo</button></footer>`); } });
    if (c) c.caja.addEventListener('click', (e) => { const q = e.target.closest('button'); if (!q) return; const alt = (l, k) => l.includes(k) ? l.filter((z) => z !== k) : l.concat(k); if (q.dataset.ft) v.ui.noTipos = alt(v.ui.noTipos, q.dataset.ft); else if (q.dataset.fr) v.ui.noRamos = alt(v.ui.noRamos, q.dataset.fr); else if (q.dataset.ln) { S.contorno[+q.dataset.ln] = S.contorno[+q.dataset.ln] ? 0 : 1; guardar(); pintarTodo(); return; } else if (q.dataset.fz != null) { v.ui.noTipos = []; v.ui.noRamos = []; } guardar(); pintar(v); });
  }
  function restaurar(v) {
    const antes = S, ui = S.ui; S = semilla(); S.ui = ui; completar(); reindexar(); guardar(); VISTAS.forEach((w) => mirar(w, TODAY)); pintarTodo();
    if (v) avisar(v, 'Volvieron los datos de ejemplo', { deshacer: () => { S = antes; reindexar(); guardar(); pintarTodo(); } });
  }

  /* ================== acciones ================== */
  const ACC = {
    cierra: (v) => cerrar(v), gorro: gorros, filtro: filtros, estudiar, cierre, planb: planB, sagrados, restaurar,
    crear: (v, b) => { const f = b.dataset.f; if (f) cerrarTodo(v); editor(v, null, f ? { f } : {}); },
    edita: (v, b) => { const x = item(b.dataset.id); if (x) { cerrarTodo(v); editor(v, x); } },
    borra: (v, b) => mutar(v, () => { S.items = S.items.filter((x) => x.id !== b.dataset.id); }, 'Borrada'),
    mes: (v, b) => {                                                          // flechas y «Hoy»: avanzan lo que se está mirando
      const k = +b.dataset.v, q = vistaDe(v), [y, m] = (q === 'mes' ? v.mes : v.foco).split('-').map(Number);
      mirar(v, !k ? TODAY : q === 'dia' ? mas(v.foco, k) : q === 'semana' ? mas(v.foco, k * 7) : q === 'anio' ? (y + k === +TODAY.slice(0, 4) ? TODAY : `${y + k}-01-01`) : (() => { const a = new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 10); return a.slice(0, 7) === TODAY.slice(0, 7) ? TODAY : a; })());
      v.sem = null; v.pide = 'mes'; pintar(v); },
    vista: (v, b) => { cerrarTodo(v); const de = vistaDe(v); if (b.dataset.f) mirar(v, b.dataset.f.slice(0, 7) === TODAY.slice(0, 7) && b.dataset.v === 'mes' ? TODAY : b.dataset.f); else if (de === 'mes' && v.sem && lunes(v.foco) !== v.sem) mirar(v, v.sem === lunes(TODAY) ? TODAY : v.sem); v.ui.vista = b.dataset.v; v.mes = v.foco.slice(0, 7); v.sem = null; v.pide = 'vista'; guardar(); pintar(v); if (b.dataset.f) { const p = v.root.closest('.pant'), z = v.root.querySelector('.ax-z-cal'); if (p && z) { const k = p.getBoundingClientRect().width / p.offsetWidth || 1, d = (z.getBoundingClientRect().top - p.getBoundingClientRect().top) / k; if (d < 0) p.scrollTop += d - 8; } } },
    pista: (v, b) => { v.foco = b.getAttribute('aria-expanded') === 'true' ? v.foco : b.dataset.f; pintar(v); },
    semana: (v, b) => { cerrarTodo(v); v.sem = b.getAttribute('aria-expanded') === 'true' ? '' : b.dataset.f; if (b.dataset.m) { v.mes = b.dataset.m; v.ui.vista = 'mes'; guardar(); } v.pide = 'semana'; pintar(v); },
    modo: (v, b) => { v.ui.modo = b.dataset.v; if (!v.sem) v.sem = null; v.pide = 'modo'; guardar(); pintar(v); }, dias: (v, b) => { v.ui.racha = +b.dataset.v; guardar(); pintar(v); },
    lejos: (v) => { v.ui.lejos = !v.ui.lejos; guardar(); pintar(v); }, sinlistas: (v) => { v.ui.sinListas = !v.ui.sinListas; guardar(); pintar(v); },
    rayos: (v, b, e) => { if (e.detail === 2 && b.classList.contains('ax-dia-b')) { cerrarTodo(v); editor(v, null, { f: b.dataset.f }); return; } elegir(v, { f: b.dataset.f }); },
    sel: (v, b, e) => { const x = item(b.dataset.id); if (!x) return; if (e.detail === 2) { cerrarTodo(v); editor(v, x); return; } elegir(v, { id: x.id, de: b.closest('.ax-dt') && v.sel ? v.sel.f || v.sel.de : undefined }); },
    suelta: (v) => elegir(v, null),
    pone: (v, b) => { const x = item(b.dataset.id); if (b.dataset.v === 'parcial') verEstado(v, x, b, 'parcial'); else if (x.e !== b.dataset.v) marcar(v, x, b.dataset.v); },
    marca: (v, b) => { const x = item(b.dataset.id); if (!x) return; if (x.e === 'pend') marcar(v, x, 'hecho'); else if (b.classList.contains('ax-pt')) marcar(v, x, x.e === 'hecho' ? 'pend' : 'hecho'); else verEstado(v, x, b); },
    estado: (v, b) => verEstado(v, item(b.dataset.id), b, b.dataset.v), posponer: (v, b) => posponer(v, item(b.dataset.id), b),
    entregar: (v, b) => { const x = item(b.dataset.id); marcar(v, x, x.e === 'hecho' ? 'pend' : 'hecho'); },
    hueco: (v, b) => mutar(v, () => { const x = item(b.dataset.id); x.f = TODAY; x.h = b.dataset.v; }, `Agendada hoy a las ${b.dataset.v}`),
    reubica: (v, b) => { const c = v.capas[v.capas.length - 1], p = (b.dataset.v === 'todo' ? c.p : [c.p[+b.dataset.v]]).filter((q) => q.h); mover(v, p, pl(p.length, 'actividad reubicada', 'actividades reubicadas')); }
  };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ax]'); if (!b) { const z = e.target.closest && e.target.closest('.marco.pc .ax-z-cal'), w = z && VISTAS.get(z.closest('.marco')); if (w && w.sel) elegir(w, null); return; } if (b.disabled) return; const v = VISTAS.get(b.closest('.marco')); if (!v) { if (b.dataset.ax === 'restaurar') restaurar(visible()); return; } activa = v; ACC[b.dataset.ax](v, b, e); });
  document.addEventListener('pointerdown', (e) => VISTAS.forEach((v) => { for (;;) { const c = v.capas[v.capas.length - 1]; if (!c || !c.pop || c.el.contains(e.target) || (c.id && c.ancla && c.ancla.contains(e.target))) break; if (e.target.closest('.ax-avisos')) break; cerrar(v, c, false); } }), true);
  const visible = () => { const l = [...VISTAS.values()].filter((v) => v.root && v.root.isConnected && v.root.getClientRects().length); return l.includes(activa) ? activa : l[0]; };
  document.addEventListener('keydown', (e) => {
    const v = visible(); if (!v) return; const c = v.capas[v.capas.length - 1];
    if (e.key === 'Escape' && enNotas(e.target)) { e.preventDefault(); e.stopPropagation(); e.target.blur(); return; }      // primero se sale de la nota; otro Escape quita la selección
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!c || c.pop) { cerrarTodo(v); editor(v); } return; }
    if (!c) { if (e.key === 'Escape' && v.tipo === 'pc' && v.sel) { e.preventDefault(); elegir(v, null); } return; } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(v); return; }
    if (e.key === 'Tab') { const l = [...c.caja.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea, select, a[href], summary')].filter((q) => q.getClientRects().length); if (!l.length) return; const a = document.activeElement, i = l.indexOf(a); if (e.shiftKey && i <= 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && (i === l.length - 1 || !c.caja.contains(a))) { e.preventDefault(); l[0].focus(); } }
  }, true);

  /* globito de ayuda: semáforo de la semana, historial y puntitos */
  function globo(el) {
    document.querySelectorAll('.ax-globo').forEach((g) => g.remove()); if (!el) return; const marco = el.closest('.marco'); if (!marco) return;
    const g = document.createElement('div'); g.className = 'ax-globo'; g.setAttribute('role', 'tooltip'); g.textContent = el.dataset.tip; marco.appendChild(g);
    const m = marco.getBoundingClientRect(), k = m.width / marco.offsetWidth || 1, r = el.getBoundingClientRect(), y = (r.top - m.top) / k - g.offsetHeight - 6; g.style.left = lim(((r.left + r.right) / 2 - m.left) / k - g.offsetWidth / 2, 8, marco.offsetWidth - g.offsetWidth - 8) + 'px'; g.style.top = (y < 8 ? (r.bottom - m.top) / k + 6 : y) + 'px';
  }
  document.addEventListener('pointerover', (e) => { if (e.target.closest) globo(e.target.closest('[data-tip]')); });
  /* vista Día: pasar por un renglón o una ficha enciende su tramo en el reloj */
  document.addEventListener('pointerover', (e) => { const z = e.target.closest && e.target.closest('.ax-reloj'); if (!z) return; const q = e.target.closest('[data-id]'), id = q ? q.dataset.id : ''; if (z.dataset.ver === id) return; z.dataset.ver = id; z.querySelectorAll('.ax-arco, .ax-rf, .ax-rl-f').forEach((n) => n.classList.toggle('ver', !!id && n.dataset.id === id)); });
  document.addEventListener('focusin', (e) => globo(e.target.matches('[data-tip]:focus-visible') ? e.target : null));

  /* ================== montaje ================== */
  const ESQ = { pc: [['header', 'cab'], ['section', 'cal'], ['aside', 'lado', ['det', 'pie']], ['section', 'ent']], movil: [['header', 'cab'], ['div', 'bots'], ['section', 'cal'], ['section', 'det'], ['div', 'pie'], ['section', 'ent'], ['div', 'ejem']] };
  Z.ejem = () => `<button class="ax-ej" data-ax="restaurar">${ic('giro', 'i-s')}Restaurar datos de ejemplo</button>`;
  function montar(root) {
    const marco = root.closest('.marco'), tipo = marco.classList.contains('pc') ? 'pc' : 'movil'; let v = VISTAS.get(marco);
    if (!v) { v = { marco, tipo, mes: TODAY.slice(0, 7), foco: TODAY, capas: [], sel: null, get ui() { return S.ui[tipo]; } }; VISTAS.set(marco, v); }
    v.root = root; v.nuevo = true; root.dataset.sinTinte = '';
    root.innerHTML = ESQ[tipo].map(([t, k, h], i) => `<${t} class="ax-z ax-z-${k} cas" style="--i:${i}" ${h ? '' : `data-z="${k}"`}>${h ? h.map((q) => `<div class="ax-z-${q}" data-z="${q}"></div>`).join('') : ''}</${t}>`).join(''); pintar(v);
  }
  cargar();
  const entrar = R.alEntrar; R.alEntrar = (raiz) => { entrar(raiz); const m = raiz.closest('.marco'), v = VISTAS.get(m); if (v) cerrarTodo(v); raiz.querySelectorAll('.ax').forEach(montar); };
  setInterval(() => { if (!document.hidden && !enNotas(document.activeElement)) pintarTodo(); }, 30000);             // el reloj de la maqueta avanza: contadores y tiempo libre
  addEventListener('storage', (e) => { if (e.key === CLAVE && e.newValue) { S = null; cargar(); pintarTodo(); } });
  /* para Metis › Resumen: lo que viene hoy con hora (n eventos) y los viajes que quedan */
  const proximos = (n = 2) => deDia(TODAY).filter((x) => x.h && x.e !== 'hecho' && aMin(x.h) > ahora()).sort(porHora).slice(0, n).map((x) => ({ id: x.id, t: x.t, h: x.h, min: aMin(x.h), dur: x.dur, tipo: x.tipo, lugar: x.lugar, color: estilo(x).a, simbolo: sim(x) }));
  const viajesHoy = () => deDia(TODAY).filter((x) => x.e !== 'hecho').flatMap(viajes).filter((v) => v.a > ahora()).sort((a, b) => a.a - b.a).map((v) => ({ a: v.a, b: v.b, t: v.t, de: v.t.split(' → ')[0], hacia: v.t.split(' → ')[1], por: v.x.t }));
  window.AGENDA = { html: () => '<div class="ax"></div>', estado: () => S, leer, recomendar, termo, proponer, proximos, viajesHoy, ahora, TODAY };
})();
