/* Ronda 6: piezas nuevas de las pantallas (inicio, Axioma, Nessera, Othos, Metis, Sistema y GRADIANT).
   Todo número es de EJEMPLO. Las llama pantallas.js como R6.p.<pieza>(); su comportamiento vive en R6.accion
   (clics) y R6.alEntrar (al abrir una pantalla). */
(function () {
  'use strict';
  const R = window.R6, ic = R.ic, ej = R.ej;
  const reducir = () => document.documentElement.dataset.reducir === '1';
  const P = R.p = {};
  const esp = (n) => n.toLocaleString('es-CL');

  /* ================== INICIO (resumen del día, miniatura de Nessera) ================== */
  const DIC = { ini: 1, dias: 31, hoy: 10 };            // diciembre de 2026: el 1 es martes
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RAMOS = { cal: ['Cálculo', 'var(--verde)'], est: ['Estadística', 'var(--cielo)'], prg: ['Programación', 'var(--c-naranjo)'], fis: ['Física', 'var(--c-lila)'], gru: ['Grupo', 'var(--c-rosa)'] };
  const EV = {
    1: [['10:00', 'Cálculo · control', 'cal']], 3: [['15:00', 'Estadística · avance del informe', 'est']], 4: [['20:30', 'Grupo de estudio', 'gru']],
    7: [['08:15', 'Clase · Física', 'fis']], 8: [['18:00', 'Programación · revisar módulo', 'prg']],
    9: [['08:15', 'Clase · Física', 'fis'], ['16:00', 'Estudio · Cálculo', 'cal']],
    10: [['08:15', 'Clase · Física', 'fis'], ['18:00', 'Entrega · Cálculo Tarea 3', 'cal'], ['20:30', 'Grupo de estudio', 'gru']],
    11: [['11:00', 'Estadística · consulta', 'est']], 14: [['08:15', 'Clase · Física', 'fis']], 15: [['18:00', 'Estudio · Estadística', 'est']],
    16: [['16:00', 'Estudio · Programación', 'prg']], 17: [['23:59', 'Programación · Entrega 2', 'prg']], 21: [['09:00', 'Estadística · informe final', 'est']],
    22: [['15:00', 'Repaso · Física', 'fis']], 23: [['12:30', 'Física · examen', 'fis']]
  };
  const celdasMes = (fn) => { let h = ''; for (let k = 0; k < DIC.ini; k++) h += `<span class="cm-v">${30 - DIC.ini + 1 + k}</span>`; for (let d = 1; d <= DIC.dias; d++) h += fn(d); const resto = (7 - ((DIC.ini + DIC.dias) % 7)) % 7; for (let k = 1; k <= resto; k++) h += `<span class="cm-v">${k}</span>`; return h; };
  const SEM = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  /* Resumen del día al estilo «Nox Glaze»: vidrio con la fecha y los recordatorios, y el mes con lo que viene.
     Tocar un día muestra sus dos próximos eventos; si es hoy, desde la hora de la maqueta (9:41). */
  const AHORA = '09:41', DSEM = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const dsem = (d) => DSEM[(DIC.ini + d - 1) % 7];
  const cuando = (d) => d === DIC.hoy ? 'hoy' : d === DIC.hoy + 1 ? 'mañana' : d === DIC.hoy - 1 ? 'ayer' : `${dsem(d).toLowerCase()} ${d}`;
  const RECORD = [['Responder al equipo', 'Hecho a las 9:12', 1], ['Revisar la maqueta', 'Hoy, antes de las 20:00', 0], ['Pagar la luz', 'Vence el lunes 14', 0], ['Llamar a la familia', 'Sin hora', 0]];
  function noxProx(d) {
    const l = [];
    for (let k = d; k <= DIC.dias && l.length < 2; k++) (EV[k] || []).forEach(([h, t]) => { if (l.length < 2 && !(k === DIC.hoy && h < AHORA)) l.push([k, h, t]); });
    if (!l.length) return '<p class="nox-vacio">No queda nada este mes.</p>';
    const [k, h, t] = l[0], s = l[1];
    return (k !== d ? `<p class="nox-vacio">${dsem(d)} ${d} está libre. Lo que sigue:</p>` : '') + `<b class="nox-fe">${dsem(k)} ${k}/12${k === DIC.hoy ? ' · hoy' : ''}</b>
      <div class="nox-ev">${ic('cal', 'i-s')}<span>${esc(t)}</span></div><div class="nox-h">${ic('alarma', 'i-s')}${h} · ${cuando(k)}</div>` +
      (s ? `<hr class="nox-lin"><div class="nox-ev nox-ev2">${ic('cal', 'i-s')}<span><b>${s[2]}</b></span></div><div class="nox-h">${ic('alarma', 'i-s')}${cuando(s[0])} · ${s[1]}</div>` : '');
  }
  R.noxProx = noxProx;
  /* Cerrado al entrar : lo abre el ícono de calendario que va bajo la caja de texto. */
  P.noxBoton = (tipo) => `<button class="nox-abre" data-r6="nox-abre" aria-expanded="false" aria-controls="nox-${tipo}" title="Calendario"
      aria-label="Calendario: ${EV[DIC.hoy].length} eventos hoy">${R.icCal()}<i class="nox-punto" aria-hidden="true"></i></button>`;
  P.nox = (tipo) => `<div class="nox-caja" id="nox-${tipo}" hidden>
    <section class="nox" aria-label="Resumen del día">
      <div class="nox-iz"><b class="nox-f">DIC ${DIC.hoy}</b><span class="nox-m">Jueves</span>
        <span class="nox-c">${ic('cal')}${EV[DIC.hoy].length} eventos</span><span class="nox-c">${ic('lista')}5 tareas</span>
        <b class="nox-rt">Recordatorios ${ej}</b>
        ${RECORD.map(([t, s, h]) => `<button class="nox-r" data-r6="nox-r" aria-pressed="${!!h}"><i class="nox-o">${ic('check', 'nox-ck')}</i><span>${t}<small>${s}</small></span></button>`).join('')}</div>
      <div class="nox-der"><div class="nox-cal" role="group" aria-label="Diciembre de 2026">${SEM.map(s => `<b aria-hidden="true">${s}</b>`).join('')}${celdasMes(d => `<button class="nox-d${d === DIC.hoy ? ' hoy' : ''}${EV[d] ? ' tiene' : ''}" data-r6="nox-dia" data-d="${d}" aria-pressed="${d === DIC.hoy}" aria-label="${dsem(d)} ${d} de diciembre${EV[d] ? `, ${EV[d].length} evento${EV[d].length > 1 ? 's' : ''}` : ''}">${d}</button>`)}</div>
        <div class="nox-prox" aria-live="polite">${noxProx(DIC.hoy)}</div></div>
    </section></div>`;
  /* ================== NESSERA HOY · EL ENJAMBRE (25-dic) ==================
     El número es la carga del día y está hecho de puntos, encendidos hasta donde vas. Al pasar por un dato los puntos vuelan y arman su figura.
     Nada se calcula aquí por su cuenta: Salud y Finanzas dejan un resumen («nessera.resumen.salud» y «nessera.resumen.finanzas») cada vez que guardan,
     y los cuatro hábitos usan las mismas reglas y el mismo guardado de «Racha de Cuerpo» (salud/cuerpo/rituales.js). */
  {
  const NH_REC = 'nessera.recado.salud', NH_MIA = 'nessera.inicio.marcas', NH0 = {   // lo que muestran Salud y Finanzas recién abiertas
    salud: { v: 1, k: '2026-12-18', tr: null, ini: 0, min: 52, hechos: 0, descanso: 0, extra: 8, sueno: '7 h 28', ent: 4, meta: 6, pasos: 9734, metaP: 10000, bpm: 61, bpmH: '17:40', kcal: 1780, metaK: 1800 },
    finanzas: { v: 1, mes: '2026-12', libre: 173000 },
  };
  const nh = { s: NH0.salud, f: NH0.finanzas, rec: null, mias: null, vivos: [], pend: false };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), azar = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const NF = new Intl.NumberFormat('es-CL', { useGrouping: 'always', maximumFractionDigits: 0 }), plata = (v) => `${v < 0 ? '−' : ''}$${NF.format(Math.abs(v))}`;
  const NH_MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const NH_DE = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, nhGuarda = (k, v) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* sin almacenamiento: queda en memoria */ } };
  function nhLeer() {
    const l = (k) => { const o = NH_DE(`nessera.resumen.${k}`); return o && o.v === 1 ? o : NH0[k]; };
    nh.s = l('salud'); nh.f = l('finanzas'); const r = NH_DE(NH_REC); nh.rec = r && r.dias ? r.dias[nh.s.k] || null : null;
  }
  const nhTr = () => (nh.rec ? nh.rec.tr : nh.s.tr), nhEnt = () => nh.s.ent + (nhTr() === 'si') - (nh.s.tr === 'si');
  const nhCarga = () => Rituales.carga(Rituales.e, nh.s.k, nhTr, nh.s.extra), nhListos = () => Rituales.listos(Rituales.e, nh.s.k), nhItems = () => Rituales.e.friccion.items;
  /* qué se marcó desde el inicio (1 Hora Dorada, 3 Filtro): solo eso se puede desmarcar desde aquí */
  const nhMias = () => { const o = NH_DE(NH_MIA) || nh.mias; return o && o.k === nh.s.k ? o : { k: nh.s.k }; }, nhMia = (q, v) => { nh.mias = { ...nhMias(), [q]: v }; nhGuarda(NH_MIA, nh.mias); };
  const nhFirma = (i) => (i === 1 ? 'si' : `si ${Rituales.e.filtro.items.map((x) => x.id + x.estado)}`);   // si después hubo una pausa o una compra, el Filtro ya no es solo del inicio
  /* marcar un hábito desde el inicio. Devuelve cómo deshacerlo, o false si eso ya se anotó en Salud o en Finanzas (minutos, una Brasa, un reloj en marcha, un «no», una pausa): se cambia allá, aquí no se borra */
  function nhMarcar(i) {
    const k = nh.s.k, e = Rituales.e;
    if (i === 0) {
      const hecho = nhTr() === 'si', mio = nh.rec ? hecho : nh.s.ini; if (nhCarga().pilares[0] && !(hecho && mio)) return false;
      nh.rec = hecho === (nh.s.tr !== 'si') ? null : { tr: hecho ? null : 'si' };   // si Salud ya está así, no hace falta el recado
      const d = { ...((NH_DE(NH_REC) || {}).dias || {}) }; if (nh.rec) d[k] = nh.rec; else delete d[k];
      nhGuarda(NH_REC, Object.keys(d).length ? { dias: d } : null); nhPintar();
    } else if (i === 2) {
      const ya = () => Rituales.e.friccion.noches[k] || [], q = nhItems().find((x) => !ya().includes(x.id)); if (!q) return false;
      Rituales.preparar(k, q.id); return () => { if (ya().includes(q.id)) Rituales.preparar(k, q.id); };
    } else {
      const v = (i === 1 ? e.dorada : e.filtro).dias[k]; if ((i === 1 && e.dorada.reloj) || (v && !(v === 'si' && nhMias()[i] === nhFirma(i)))) return false;
      nhMia(i, v ? 0 : nhFirma(i)); (i === 1 ? Rituales.doradaCerrar : Rituales.filtroDia)(k, v ? null : 'si');
    }
    return () => nhMarcar(i);
  }
  const nhReloj = () => { const d = Rituales.e.dorada; return d.reloj ? clamp((Date.now() - d.reloj) / (d.min * 6e4), 0, 1) : null; };   // Hora Dorada en marcha: cuánto lleva, de 0 a 1
  const nhPintar = () => { if (nh.pend) return; nh.pend = true; queueMicrotask(() => { nh.pend = false; nh.vivos.forEach((v) => v.pintar()); }); };
  addEventListener('rituales', () => { [1, 3].forEach((i) => { if (nhMias()[i] && (i === 1 ? Rituales.e.dorada : Rituales.e.filtro).dias[nh.s.k] !== 'si') nhMia(i, 0); }); nhPintar(); });   // lo que se borró en Salud deja de ser del inicio
  setInterval(() => { if (Rituales.e.dorada.reloj && !document.hidden) nhPintar(); }, 15000);   // mientras corre la Hora Dorada, su barra avanza
  addEventListener('storage', (e) => { if (e.key === null || e.key === NH_REC || (e.key || '').startsWith('nessera.resumen.')) { nhLeer(); nhPintar(); } });

  /* dato: clave, nombre, dónde vive (pestaña de Nessera y recuadro), valor y leyenda */
  const NH_D = [
    ['sueno', 'Sueño medio', 0, 'm4', () => nh.s.sueno || '—', () => (nh.s.sueno ? '<b>Promedio</b> de la semana' : '<b>Sin noches</b> anotadas')],
    ['entreno', 'Entrenos', 0, 'm1', () => (nh.s.meta ? `${nhEnt()} de ${nh.s.meta}` : `${nhEnt()}`), () => { const f = nh.s.meta - nhEnt(); return !nh.s.meta ? '<b>Días</b> de esta semana' : f > 0 ? `<b>${f === 1 ? 'Falta 1' : `Faltan ${f}`}</b> esta semana` : '<b>Semana</b> cumplida'; }],
    ['pasos', 'Pasos', 0, 'pas', () => (nh.s.pasos ? NF.format(nh.s.pasos) : '—'), () => (nh.s.pasos ? `<b>${Math.floor(nh.s.pasos / nh.s.metaP * 100)} %</b> de tus ${NF.format(nh.s.metaP)}` : '<b>Sin pasos</b> todavía')],
    ['pulso', 'Pulso', 0, 'm3', () => nh.s.bpm || '—', () => (nh.s.bpm ? `<b>Por minuto</b>, a las ${nh.s.bpmH}` : '<b>Sin medir</b> hoy')],
    ['kcal', 'Calorías', 0, 'm7', () => (nh.s.kcal ? NF.format(nh.s.kcal) : '—'), () => { const d = nh.s.metaK - nh.s.kcal; return !nh.s.kcal ? '<b>Sin comidas</b> anotadas' : d >= 0 ? `<b>Quedan ${NF.format(d)}</b> de hoy` : `<b>${NF.format(-d)}</b> sobre tu meta`; }],
    ['libre', 'Libre', 1, '', () => plata(nh.f.libre), () => `<b>${NH_MES[+nh.f.mes.slice(5) - 1]}</b>, tras lo fijo`],
  ];
  const NH_P = [['Entreno', 'Entreno de hoy', 8, 'por entrenar'], ['Dorada', 'Hora Dorada de hoy', 4, 'por Hora Dorada'], ['Noche', 'Preparar mañana', 3, 'por la noche lista'], ['Filtro', 'Filtro de 48 horas de hoy', 4, 'por el filtro']];
  const NH_FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16.500 7.500M9.500 7h7.500v7.500"/></svg>';
  const NH_DES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5L4.500 9l4 4M5 9h9a5 5 0 0 1 0 10H9"/></svg>';
  P.inicio = () => `
    <section class="nh cas" style="--i:5" aria-label="Nessera hoy">
      <canvas aria-hidden="true"></canvas>
      <header class="nh-c"><button data-nh="ir" aria-label="Abrir Nessera">Nessera hoy ${NH_FL}</button><small>ejemplo</small></header>
      <div class="nh-cu"><div class="nh-f"><p class="nh-cap"></p></div>
        <ul class="nh-d">${NH_D.map(([k, n]) => `<li><button data-nh="${k}"><span>${n}</span><b></b></button></li>`).join('')}</ul></div>
      <div class="nh-p" role="group" aria-label="Lo que carga tu día">${NH_P.map(([c, , s], i) => `<button data-i="${i}">${c}<i>${Array.from({ length: s }, (_, k) => `<u style="--k:${k}"></u>`).join('')}</i></button>`).join('')}</div>
      <p class="nh-voz" aria-live="polite"></p>
    </section>`;

  /* ---------- las figuras: cada una pinta su silueta en w × h y dice hasta dónde va encendida (x e y de 0 a 1 dentro de la figura) ---------- */
  const NH_ZAPA = 'M8 22C10 12 20 10 26 18C34 30 52 30 60 20L74 4C80 0 88 4 90 12C96 38 116 58 142 66C170 72 194 78 196 104L6 104C2 78 12 52 8 22ZM4 114L199 114C200 128 188 136 168 134C150 132 140 138 122 138L20 138C8 138 3 128 4 114Z', NH_CORDON = [[78, 62, 104, 34], [95, 76, 121, 50], [114, 86, 139, 62]];
  const NH_LL = 'M2 -50C10 -30 34 -18 34 12C34 36 18 50 0 50C-18 50 -34 36 -34 14C-34 0 -26 -8 -20 -20C-16 -12 -12 -8 -7 -7C-10 -22 -8 -38 2 -50Z', NH_LL2 = 'M2 6C6 16 14 20 14 31C14 41 8 45 0 45C-8 45 -14 40 -14 31C-14 22 -4 18 2 6Z';
  const quita = (g, f) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
  const disco = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  const NH_PESO = ['...##...', '...##...', '.######.', '########', '##....##', '##......', '#######.', '.#######', '......##', '##....##', '########', '.######.', '...##...', '...##...'];
  const NH_FIG = {
    carga: {
      col: ['#3aa552', '#8be59a'], limpia: 1, on: (x, y, v) => v > 0 && 1 - y <= v / 100 + .001,
      /* cada cifra se mide por su contorno real y se centra sobre la rejilla de puntos: así sale simétrica */
      pinta(g, w, h, p, v) {
        const L = [...String(v)]; g.font = '700 100px "Segoe UI Variable Display","Segoe UI",system-ui,sans-serif'; g.textBaseline = 'alphabetic';
        const M = L.map((c) => { const m = g.measureText(c); return { i: m.actualBoundingBoxLeft, d: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent }; });
        const an = M.map((m) => m.i + m.d), W = an.reduce((s, q) => s + q, 0) + 9 * (L.length - 1), alto = Math.max(...M.map((m) => m.a + m.b)), k = Math.min(w / Math.max(W, 124), h / alto), sy = Math.min(h / alto, k * 1.5), cy = Math.round(h / p) * p / 2; let x = (w - W * k) / 2;
        L.forEach((c, i) => { const m = M[i], cx = Math.round((x + an[i] * k / 2) / (p / 2)) * p / 2; x += (an[i] + 9) * k; g.save(); g.translate(cx, cy); g.scale(k, sy); g.fillText(c, (m.i - m.d) / 2, (m.a - m.b) / 2); if (c === '0' || c === '8') { g.scale(-1, 1); g.fillText(c, (m.i - m.d) / 2, (m.a - m.b) / 2); } g.restore(); });   // el 0 y el 8 se calcan en espejo: salen parejos
      },
    },
    sueno: { col: ['#8f7be8', '#cfc3ff'], on: () => !!nh.s.sueno, pinta(g, w, h, p) { const r = Math.min(w, h) * .47, x = w * .46, y = h * .5; disco(g, x, y, r); g.fill(); quita(g, () => { disco(g, x + r * .52, y - r * .3, r * .86); g.fill(); }); [[.56, -.5, 2], [.9, -.02, 1], [.4, .04, 1]].forEach(([a, b, n]) => { const i = Math.floor((x + r * a) / p), j = Math.floor((y + r * b) / p); g.fillRect((i - n) * p, j * p, (2 * n + 1) * p, p); g.fillRect(i * p, (j - n) * p, p, (2 * n + 1) * p); }); } },
    /* la pesa lleva un disco por entreno de la semana */
    entreno: { col: ['#3aa552', '#8be59a'], on: (x) => { const n = clamp(Math.max(nh.s.meta, nhEnt()), 2, 7), e = nhEnt(); return e > 0 && (e >= n || x < e / n * .74 + (e > Math.ceil(n / 2) ? .24 : 0)); }, pinta(g, w, h) { const n = clamp(Math.max(nh.s.meta, nhEnt()), 2, 7), iz = Math.ceil(n / 2), y = h * .5, al = Math.min(h, w * .86), q = w * .74 / n; for (let i = 0; i < n; i++) { const der = i >= iz, j = der ? n - 1 - i : i, a = al * (.27 + .2 * j / Math.max(1, iz - 1)); g.beginPath(); g.roundRect(q * i + (der ? w * .24 : 0) + w * .01, y - a, q * .78, a * 2, q * .24); g.fill(); } g.fillRect(0, y - 5, w, 10); } },
    pasos: { col: ['#d98a3a', '#ffd79a'], on: (x) => x < nh.s.pasos / nh.s.metaP, limpia: 1, pinta(g, w, h) { const k = Math.min(w / 204, h / 142); g.save(); g.translate((w - 204 * k) / 2, (h - 142 * k) / 2); g.scale(k, k); g.fill(new Path2D(NH_ZAPA)); quita(g, () => { g.lineWidth = 5.4; NH_CORDON.forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }); g.restore(); } },
    pulso: { col: ['#e0607a', '#ffb9c8'], on: () => !!nh.s.bpm, late: () => nh.s.bpm, limpia: 1, pinta(g, w, h, p) { const s = Math.min(w * .44, h * .46), x = Math.round(w * .5 / p) * p, y = h * .48; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI; g.lineTo(x + 16 * Math.sin(a) ** 3 / 17 * s, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 * s); } g.fill(); } },
    kcal: { col: ['#ff7a1a', '#ffd27a'], on: (x, y) => nh.s.kcal > 0 && 1 - y <= nh.s.kcal / nh.s.metaK, limpia: 1, pinta(g, w, h) { const k = Math.min(h * .0098, w * .0108); g.save(); g.translate(w * .5, h * .5); g.scale(k, k); g.fill(new Path2D(NH_LL)); quita(g, () => g.fill(new Path2D(NH_LL2))); g.restore(); } },
    /* el signo $ va dibujado punto por punto (la letra de la tipografía salía rota a este tamaño) */
    libre: { col: ['#5fb0b7', '#d3f2f4'], on: () => nh.f.libre > 0, pinta(g, w, h, p) {
      const n = Math.floor(Math.min(w, h) * .47 / p), cx = Math.round(w / p / 2) * p, cy = Math.round(h / p / 2) * p, G = n > 16; disco(g, cx, cy, n * p); g.fill();
      const f = G ? [0, 0, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 13, 13] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], c = G ? [0, 1, 2, 3, 3, 4, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
      quita(g, () => { g.lineWidth = p * 1.5; disco(g, cx, cy, n * p * .83); g.stroke(); f.forEach((a, j) => c.forEach((b, i) => { if (NH_PESO[a][b] === '#') g.fillRect(cx + (i - c.length / 2) * p, cy + (j - f.length / 2) * p, p, p); })); });
    } },
  };
  const tinte = (c) => (window.Paletas ? window.Paletas.color(c) : c);   // el color elegido para toda la app
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), NH_GRIS = [106, 109, 122], NH_CERO = [122, 125, 138];

  /* ---------- el enjambre: 1.300 puntos con resortes sin rebote a 240 pasos por segundo. Usa el reloj común y se detiene cuando nada se mueve ---------- */
  class Enjambre {
    constructor(el) {
      this.el = el; this.cv = el.querySelector('canvas'); this.f = el.querySelector('.nh-f'); this.g = this.cv.getContext('2d'); this.P = []; this.t = this.ult = 0; this.raton = null; this.fig = 'carga'; this.pct = null;
      R.observar(this.cv); new ResizeObserver(() => { this.medir(); this.formar({ ya: this.P.length > 0 }); }).observe(el);
      const mueve = (e) => { const r = this.cv.getBoundingClientRect(), z = this.w / r.width; this.raton = [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; R.despertar(); }, sale = () => { this.raton = null; this.fuera = true; R.despertar(); };
      this.f.addEventListener('pointerdown', mueve); this.f.addEventListener('pointermove', mueve); ['pointerleave', 'pointerup', 'pointercancel'].forEach((q) => this.f.addEventListener(q, (e) => { if (q !== 'pointerup' || e.pointerType !== 'mouse') sale(); }));
      R.tarea({ activa: () => this.w > 0 && this.pct !== null && (this.mueve || this.raton || this.fuera || this.late > 0) && this.cv.offsetParent !== null && this.cv._vis !== false, paso: (t) => this.paso(t) });
    }
    medir() { const c = this.cv; this.w = c.clientWidth; this.h = c.clientHeight; if (!this.w) return; const px = this.px = Math.max(.5, (window.devicePixelRatio || 1) * c.getBoundingClientRect().width / this.w), r = this.r = Math.min(3, px * Math.ceil(1.5 / px)); c.width = Math.round(this.w * r); c.height = Math.round(this.h * r); this.c = { x: this.f.offsetLeft, y: this.f.offsetTop, w: this.f.offsetWidth, h: this.f.lastElementChild.offsetTop - 5 }; }
    poner(pct, desde) { if (pct === this.pct) return; const sube = this.pct !== null && pct > this.pct; this.pct = pct; if (this.fig === 'carga') this.formar({ desde: sube ? desde : null, orden: 1 }); }
    /* lo que se ve ahora, para llevarlo volando al botón; y al abrir desde el botón, los puntos salen juntos desde abajo */
    foto() { return this.w ? this.P.filter((o) => o.sal <= 0 && this.dentro(o.x, o.y)).map((o) => ({ x: o.x, y: o.y, c: [...o.c], r: o.r })) : []; }
    nace() { if (reducir() || !this.w) return; const { x, y, w, h } = this.c; this.P.forEach((o, i) => { o.x = x + w / 2 + (azar(i, 11) - .5) * w * .5; o.y = y + h - azar(i, 12) * 10; o.vx = o.vy = o.e = 0; o.via = null; o.sal = azar(i, 13) * .14; }); this.mueve = true; R.despertar(); }
    mostrar(k) { const q = k || 'carga'; if (q !== this.fig) { this.fig = q; this.formar({ vuela: true }); } }
    puntos() {
      const F = NH_FIG[this.fig], { x: X, y: Y, w: W, h: H } = this.c, p = Math.round(clamp(W / 44, 3.6, 4.4) * this.px) / this.px, c = document.createElement('canvas'); c.width = Math.ceil(W); c.height = Math.ceil(H); const g = c.getContext('2d', { willReadFrequently: true }); F.pinta(g, W, H, p, this.pct);
      const im = g.getImageData(0, 0, c.width, c.height).data; let L = [], x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
      for (let j = 0; (j + .5) * p < H; j++) for (let i = 0; (i + .5) * p < W; i++) { const x = (i + .5) * p, y = (j + .5) * p; if (im[((y | 0) * c.width + (x | 0)) * 4 + 3] > 120) { L.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      if (F.limpia) for (let k = 0; k < 2; k++) { const id = (x, y) => Math.round(x / p) * 1000 + Math.round(y / p), S = new Set(L.map((q) => id(...q))); L = L.filter(([x, y]) => S.has(id(x + p, y)) + S.has(id(x - p, y)) + S.has(id(x, y + p)) + S.has(id(x, y - p)) > 1); }   // un punto suelto en el borde parece un error
      const a = rgb(tinte(F.col[0])), b = rgb(tinte(F.col[1])), cero = this.fig === 'carga' && !this.pct;
      return L.map(([x, y]) => { const u = (x - x0) / (x1 - x0 || 1), v = (y - y0) / (y1 - y0 || 1), on = F.on(u, v, this.pct), t = clamp(1 - v + (azar(x, y) - .5) * .35, 0, 1); return { x: x + X, y: y + Y, v, on, c: on ? a.map((q, i) => q + (b[i] - q) * t) : cero ? NH_CERO : NH_GRIS, r: p * (on ? .4 : .3) }; });
    }
    formar({ ya, vuela, desde, orden } = {}) {
      if (!this.w || this.pct === null) return; const L = this.puntos(), N = 1300, q0 = reducir(); if (!L.length) return; this.carril = 0;
      this.cx = L.reduce((s, q) => s + q.x, 0) / L.length; this.cy = L.reduce((s, q) => s + q.y, 0) / L.length; this.late = !q0 && NH_FIG[this.fig].late && NH_FIG[this.fig].late() ? 12 : 0; this.t = 0;
      if (!this.P.length) this.P = Array.from({ length: N }, (_, i) => ({ x: this.c.x + this.c.w * azar(i, 1), y: this.c.y + this.c.h * azar(i, 2), vx: 0, vy: 0, c: [...NH_GRIS], r: 0, w: 9 + 7 * azar(i, 3), e: 0, sal: 0, dc: 0 }));
      const mez = L.map((q, i) => [q, azar(i, L.length)]).sort((a, b) => a[1] - b[1]).map((q) => q[0]), luz = desde ? mez.filter((q) => q.on) : [], chispa = rgb(tinte('#96eca6'));
      /* cuando cambia de figura vuelan mezclados; si solo cambia la carga, cada punto busca el lugar libre más cercano */
      const libre = vuela || ya ? null : mez.slice();
      this.P.forEach((o, i) => {
        let q = mez[i % mez.length]; if (libre && i < mez.length) { let m = 1e9, k = 0; for (let j = 0; j < libre.length; j++) { const d = (libre[j].x - o.x) ** 2 + (libre[j].y - o.y) ** 2; if (d < m) { m = d; k = j; } } q = libre[k]; libre[k] = libre[libre.length - 1]; libre.pop(); }
        const era = o.m && o.m.on; o.m = q; o.sal = 0; o.via = null; o.e = vuela && !q0 ? azar(i, 5) * .13 : 0;
        o.dc = orden && !q0 && !!era !== q.on ? (q.on ? (desde ? .5 : 0) + (1 - q.v) * .42 : q.v * .3) : 0;   // se enciende de abajo hacia arriba y se apaga al revés
        if (ya) { o.x = q.x; o.y = q.y; o.vx = o.vy = 0; o.c = [...q.c]; o.r = q.r; }
        else if (vuela && !q0) { const dx = o.x - this.cx, dy = o.y - this.cy, d = Math.hypot(dx, dy) + 8, s = 70 + 130 * azar(i, 6); o.vx = (-dy * .8 + dx * .4) / d * s; o.vy = (dx * .8 + dy * .4) / d * s; }   // se asigna, no se suma: recorrer la lista rápido no los dispara
        /* al marcar un hábito, los puntos que sobran salen sobre su nombre, corren por la línea divisoria y suben al número: nunca pasan por encima de un texto */
        if (luz.length && !q0 && i >= mez.length && i < mez.length + 150) { o.m = luz[i % luz.length]; o.x = desde.x + (azar(i, 7) - .5) * desde.w; o.y = desde.y; o.vx = o.vy = 0; o.via = { x: clamp(o.m.x + (azar(i, 8) - .5) * 30, this.c.x, this.c.x + this.c.w), y: desde.y + (azar(i, 9) - .5) * 3 }; o.c = [...chispa]; o.r = .4; o.w = 13 + 3 * azar(i, 3); o.sal = .15 + azar(i, 10) * .16; o.dc = 0; this.carril = 1.6; this.linea = desde.y; }
      });
      this.mueve = true; R.despertar();
    }
    get cruza() { return this.carril > 0 && this.P.some((o) => o.y > this.c.y + this.c.h + 1); }   // todavía hay puntos subiendo por donde va la leyenda
    /* los puntos solo se ven en su zona; mientras cargan, también en la línea por donde llegan */
    dentro(px, py) { const { x, y, w, h } = this.c, b = y + h; return (px < x + w + 6 && py > y - 5 && py < (this.carril > 0 ? this.linea + 4 : b + 1)) || (this.carril > 0 && Math.abs(py - this.linea) < 5); }
    paso(t) {
      const dt = this.ult && t - this.ult < 120 ? Math.min(.05, (t - this.ult) / 1000) : 1 / 120; this.ult = t; this.t += dt; if (!this.P.length) return;
      const q = reducir(), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, kc = q ? 1 : 1 - Math.exp(-dt * 9), R0 = this.raton, late = this.late > 0, { g, r } = this; let mov = false, esc = 1;
      if (late) { this.late -= dt; const b = this.t * NH_FIG.pulso.late() / 60 % 1; esc = 1 + .105 * Math.exp(-(((b - .1) / .055) ** 2)) + .055 * Math.exp(-(((b - .3) / .06) ** 2)); if (this.late <= 0) { esc = 1; mov = true; } }
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, this.w, this.h); if (this.carril > 0) this.carril -= dt;
      for (const o of this.P) {
        if (o.sal > 0) { o.sal -= dt; mov = true; continue; }
        if (o.e > 0) o.e -= dt; const m = o.m; let x = m.x, y = m.y; if (o.via) { if (Math.abs(o.x - o.via.x) < 10) o.via = null; else { x = o.via.x; y = o.via.y; mov = true; } } if (esc !== 1) { x = this.cx + (x - this.cx) * esc; y = this.cy + (y - this.cy) * esc; }
        if (R0) { const dx = x - R0[0], dy = y - R0[1], d = Math.hypot(dx, dy) || 1; if (d < 30) { const s = (1 - d / 30) ** 2 * 17; x += dx / d * s; y += dy / d * s; } }
        if (q) { o.x = x; o.y = y; o.vx = o.vy = 0; } else { const w = late ? o.w * 2.4 : o.via ? 26 : o.w, s = o.e > 0 ? 0 : w * w, a = 2 * w * (s ? 1 : .3); for (let i = 0; i < n; i++) { o.vx += (s * (x - o.x) - a * o.vx) * h; o.vy += (s * (y - o.y) - a * o.vy) * h; o.x += o.vx * h; o.y += o.vy * h; } }
        if (o.dc > 0 && !q) { o.dc -= dt; mov = true; } else { for (let i = 0; i < 3; i++) o.c[i] += (m.c[i] - o.c[i]) * kc; o.r += (m.r - o.r) * kc; }
        if (Math.abs(x - o.x) + Math.abs(y - o.y) > .05 || Math.abs(m.r - o.r) > .01 || Math.abs(m.c[0] - o.c[0]) > 1) mov = true;
        if (!this.dentro(o.x, o.y)) continue;
        g.fillStyle = `rgb(${o.c[0] | 0},${o.c[1] | 0},${o.c[2] | 0})`; g.beginPath(); g.arc(o.x, o.y, Math.max(.2, o.r), 0, 6.2832); g.fill();
      }
      this.mueve = mov; this.fuera = false;
    }
  }

  /* ---------- la tarjeta ---------- */
  /* cambia un número haciendo rodar solo las cifras distintas */
  function rueda(x, t) {
    const a = x.textContent; if (a === t) return; clearTimeout(x._t); if (!x._v || a.length !== t.length || reducir()) { x._v = 1; x.textContent = t; return; }
    x.innerHTML = [...t].map((c, i) => (c === a[i] ? c : `<i><s>${a[i]}</s><em>${c}</em></i>`)).join(''); x._t = setTimeout(() => { x.textContent = t; }, 420);
  }
  /* ---------- en la conversación, la tarjeta se guarda en un botón al lado del calendario (25-dic). El botón
     muestra la carga del día en puntos: cada cifra mide 3 × 5 y se enciende de abajo hacia arriba, igual que el número grande ---------- */
  const NH_MINI = ['75557', '11111', '71747', '71717', '55711', '74717', '74757', '71111', '75757', '75717'], NH_PM = 3.4;
  function nhMini(pct) {
    const L = []; let x = 0;
    [...String(pct)].forEach((c) => { const w = c === '1' ? 1 : 3; [...NH_MINI[c]].forEach((f, j) => { for (let i = 0; i < w; i++) if (+f >> (w - 1 - i) & 1) L.push({ x: (x + i + .5) * NH_PM, y: (j + .5) * NH_PM, on: pct > 0 && 1 - (j + .5) / 5 <= pct / 100 }); }); x += w + 1; });
    return { w: (x - 1) * NH_PM, h: 5 * NH_PM, L };
  }
  function nhBoton(bo, pct) {
    if (!bo || bo._pct === pct) return; bo._pct = pct; const m = nhMini(pct);
    bo.innerHTML = `<svg viewBox="0 0 ${m.w.toFixed(1)} ${m.h}" width="${m.w.toFixed(1)}" height="${m.h}" aria-hidden="true">${m.L.map((q) => `<circle${q.on ? ' class="on"' : ''} cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="1.35"/>`).join('')}</svg>`;
    bo.setAttribute('aria-label', `Nessera hoy: carga del día, ${pct} de 100`); bo.title = `Nessera hoy · ${pct} de 100`;
  }
  R.nesseraAbre = (caja) => { const el = caja.querySelector('.nh'); if (el) el._en.nace(); };
  R.nesseraFase = (marco, f, cambia, vuela) => {
    const el = marco.querySelector('.nh'), caja = marco.querySelector(':scope > .flota-nh'), bo = marco.querySelector('.bo-nh'); if (!el || !caja || !bo) { cambia(); return; }
    const r = vuela && f === 'curso' && marco.dataset.fase === 'inicio' && !reducir() && el.offsetParent ? el.getBoundingClientRect() : null, pts = r && el._en ? el._en.foto() : null, copia = pts && el.cloneNode(true);
    cambia();
    if (f === 'curso') { if (!caja.contains(el)) caja.append(el); } else if (caja.contains(el)) marco.querySelector('.tarjetas').prepend(el);
    if (copia) nhVuela(marco, el, copia, r, pts, bo);
  };
  /* la tarjeta se encoge hasta el botón con sus puntos adentro: el fondo la acompaña, así ningún punto pasa sobre los mensajes */
  function nhVuela(marco, el, copia, r0, pts, bo) {
    const m = marco.getBoundingClientRect(), z = m.width / (marco.offsetWidth || 1) || 1, caja = (r) => ({ x: (r.left - m.left) / z - marco.clientLeft, y: (r.top - m.top) / z - marco.clientTop, w: r.width / z, h: r.height / z });
    const A = caja(r0), B = caja(bo.getBoundingClientRect()), svg = bo.firstElementChild, I = caja(svg.getBoundingClientRect()), cc = [...svg.children], T = 600, MARGEN = 2;
    if (!B.w || !pts.length) return;
    const X = Math.min(A.x, B.x) - MARGEN, Y = Math.min(A.y, B.y) - MARGEN, W = Math.max(A.x + A.w, B.x + B.w) + MARGEN - X, H = Math.max(A.y + A.h, B.y + B.h) + MARGEN - Y, d = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), color = (c) => { const s = getComputedStyle(c); return [(s.fill.match(/[\d.]+/g) || [120, 120, 130]).slice(0, 3).map(Number), +s.fillOpacity]; };
    cv.className = 'nh-vuela'; cv.setAttribute('aria-hidden', 'true'); cv.width = Math.round(W * d); cv.height = Math.round(H * d); Object.assign(cv.style, { left: `${X}px`, top: `${Y}px`, width: `${W}px`, height: `${H}px` });
    copia.querySelector('canvas').remove(); copia.className = 'nh nh-copia'; copia.setAttribute('aria-hidden', 'true'); copia.inert = true; Object.assign(copia.style, { left: `${A.x}px`, top: `${A.y}px`, width: `${A.w}px`, height: `${A.h}px` });
    const fondo = getComputedStyle(el).backgroundColor, rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16, tc = cc.map(color);
    /* cada punto va a la casilla que le toca por su lugar en el número: el grande se encoge hasta el chico sin desarmarse. Uno por casilla se queda y los demás se funden al llegar */
    const lim = (k) => [Math.min(...pts.map((q) => q[k])), Math.max(...pts.map((q) => q[k]))], [x0, x1] = lim('x'), [y0, y1] = lim('y'), VB = svg.viewBox.baseVal, celda = cc.map((c) => [+c.getAttribute('cx') / VB.width, +c.getAttribute('cy') / VB.height]), dueno = celda.map(() => [9, -1]);
    const va = pts.map((q, i) => { const u = (q.x - x0) / (x1 - x0 || 1), v = (q.y - y0) / (y1 - y0 || 1); let m = 9, k = 0; celda.forEach((c, j) => { const D = Math.hypot((c[0] - u) * VB.width / VB.height, c[1] - v); if (D < m) { m = D; k = j; } if (D < dueno[j][0]) dueno[j] = [D, i]; }); return k; });
    dueno.forEach(([, i], k) => { va[i] = k; }); const queda = new Set(dueno.map((q) => q[1]));
    const L = pts.map((q, i) => { const k = va[i], t = tc[k]; return { a: q.x / A.w, b: q.y / A.h, u: (celda[k][0] * I.w + I.x - B.x) / B.w, v: (celda[k][1] * I.h + I.y - B.y) / B.h, c: q.c, t: t[0], op: t[1], r: q.r, R: queda.has(i) ? 1.35 : 0, e: azar(i, 22) * .08 }; });
    const s3 = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), en = (k, a, b) => clamp((k - a) / (b - a), 0, 1), mix = (a, b, k) => a + (b - a) * k;
    marco.append(cv, copia); bo.classList.add('llega'); copia.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-out', fill: 'forwards' });
    let t0 = 0, fin = false; const acaba = () => { if (fin) return; fin = true; cv.remove(); copia.remove(); bo.classList.remove('llega'); };
    const paso = (t) => {
      if (fin) return; t0 = t0 || t; const k = Math.min(1, (t - t0) / T), e = s3(k), x = mix(A.x, B.x, e) - X, y = mix(A.y, B.y, e) - Y, w = mix(A.w, B.w, e), h = mix(A.h, B.h, e);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      g.globalAlpha = 1 - en(k, .74, 1); g.fillStyle = fondo; g.beginPath(); g.roundRect(x, y, w, h, Math.min(mix(rad, 11, e), h / 2)); g.fill();
      for (const o of L) {
        const q = s3(en(k, o.e, .92 + o.e)), rr = mix(o.r, o.R, en(q, .15, 1)) * (o.R ? 1 : 1 - en(q, .8, 1)); if (rr < .12) continue; const f = en(q, .5, 1);
        g.globalAlpha = mix(1, o.op, f); g.fillStyle = `rgb(${mix(o.c[0], o.t[0], f) | 0},${mix(o.c[1], o.t[1], f) | 0},${mix(o.c[2], o.t[2], f) | 0})`; g.beginPath(); g.arc(x + mix(o.a, o.u, q) * w, y + mix(o.b, o.v, q) * h, rr, 0, 6.2832); g.fill();
      }
      if (k < 1) requestAnimationFrame(paso); else acaba();
    };
    requestAnimationFrame(paso); setTimeout(acaba, T + 400);
  }
  R.nesseraHoy = (el, api) => {
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], en = new Enjambre(el), cap = $('.nh-cap'), voz = $('.nh-voz'), datos = $$('.nh-d button'), pil = $$('.nh-p button'), raya = $('.nh-p'), marco = el.closest('.marco'), bo = marco && marco.querySelector('.bo-nh'); el._en = en;
    let sel = null, pasa = -1, aviso = '', vuelta = null, tAviso = 0, vuelve = 0, entra = 0, desde = null, dedo = false; const dato = (k) => NH_D.find((d) => d[0] === k), RACHA = ['', '', 0, 'fj'];
    const abre = (d) => { const m = el.closest('.marco') || document; api.ir('nessera', d ? d[2] : 0, d ? d[3] : ''); elegir(null); setTimeout(() => { const f = m.querySelector('.salud-if:not(.dormida)'); if (f) f.focus({ preventScroll: true }); }, 60); };
    const nombre = (q) => q.n.replace(/[<&]/g, '');
    const dicePil = (i) => {
      const s = nh.s, e = Rituales.e, L = nhItems(), n = nhListos(), q = L.find((x) => !(e.friccion.noches[s.k] || []).includes(x.id)), r = nhReloj(), f = e.filtro.dias[s.k];
      if (i === 0) return dedo && nhTr() === 'si' && s.extra ? '<b>Extra</b>: comida y pasos' : nhTr() === 'si' ? `<b>${(!nh.rec && s.hechos) || s.min} min</b> hechos hoy` : e.brasa.dias[s.k] ? '<b>Brasa</b> de 2 minutos' : s.descanso ? '<b>Descanso</b> programado' : `<b>Te tocan</b> ${s.min} min`;
      if (i === 1) return r !== null ? `<b>En curso</b>, faltan ${Math.ceil((1 - r) * e.dorada.min)} min` : e.dorada.dias[s.k] === 'no' ? '<b>Hoy no</b> se cumplió' : `<b>${e.dorada.min} min</b> sin redes`;
      if (i === 2) return !q ? '<b>Todo listo</b> para mañana' : q.n.length < 17 ? `Sigue <b>${nombre(q)}</b>` : `<b>${n} de ${L.length}</b> para mañana`;
      return f === 'no' ? '<b>Hoy</b> rompiste una pausa' : '<b>48 h</b> antes de comprar';
    };
    function leyenda() {
      const d = dato(sel), c = nhCarga(), t = aviso ? `<span>${aviso}</span>${vuelta ? `<button data-nh="deshacer" aria-label="Deshacer">${NH_DES}</button>` : ''}` : d ? `<button data-nh="ver"><span>${d[5]()}</span>${NH_FL}</button>` : `<span>${pasa >= 0 ? dicePil(pasa) : `<b>Carga de hoy</b> · ${c.n ? `${c.n} de 4` : 'marca uno'}`}</span>`;
      if (cap._t === t) return; const primera = !cap._t; cap._t = t; cap.innerHTML = t; if (!primera && !reducir() && !cap.classList.contains('ido')) cap.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    const dice = (p) => { const t = `${aviso ? `${aviso.replace(/<[^>]+>/g, '')}. ` : ''}Carga del día: ${p} de 100`; if (voz.textContent !== t) voz.textContent = t; };
    const calla = () => { clearTimeout(tAviso); aviso = ''; vuelta = null; cap.classList.remove('ido'); };
    /* el aviso sale cuando los puntos ya subieron; con el dedo, después explica el hábito (con el mouse eso se ve al pasar) */
    function avisa(t, des, i, sube) {
      calla(); aviso = t; vuelta = des; dice(nhCarga().pct);
      const sale = () => { cap.classList.remove('ido'); leyenda(); tAviso = setTimeout(() => { calla(); if (dedo && i >= 0) { pasa = i; tAviso = setTimeout(() => { pasa = -1; leyenda(); }, 3400); } leyenda(); }, des ? 4200 : 1800); };
      if (sube && !reducir()) { const tope = performance.now() + 1900, espera = () => { if (en.cruza && performance.now() < tope) tAviso = setTimeout(espera, 40); else sale(); }; cap.classList.add('ido'); tAviso = setTimeout(espera, 560); } else sale();
    }
    function elegir(k) { clearTimeout(vuelve); clearTimeout(entra); if (k === sel) return; sel = k; if (k) { calla(); pasa = -1; } datos.forEach((b) => b.classList.toggle('on', b.dataset.nh === k)); en.mostrar(k); leyenda(); }
    const suelta = () => { clearTimeout(vuelve); clearTimeout(entra); vuelve = setTimeout(() => elegir(null), 340); };
    function pintar() {
      const c = nhCarga(), r = nhReloj(), f = [+c.pilares[0], c.pilares[1] ? 1 : (r || 0) * .94, nhListos() / nhItems().length, +c.pilares[3]];
      datos.forEach((b, i) => { const [, n, , , v, l] = NH_D[i], t = String(v()); rueda(b.lastElementChild, t); b.setAttribute('aria-label', `${n}: ${t}. ${l().replace(/<[^>]+>/g, '')}. Abrir en ${NH_D[i][2] ? 'Finanzas' : 'Salud'}`); });
      pil.forEach((b, i) => { b.setAttribute('aria-pressed', c.pilares[i] ? 'true' : f[i] > 0 ? 'mixed' : 'false'); b.setAttribute('aria-label', NH_P[i][1] + (i === 2 ? `: ${nhListos()} de ${nhItems().length}` : '')); [...b.lastElementChild.children].forEach((u, k, L) => u.classList.toggle('on', (k + .5) / L.length < f[i])); });
      dice(c.pct); nhBoton(bo, c.pct);
      if (en.fig === 'carga') en.poner(c.pct, desde); else { en.pct = c.pct; en.formar(); } desde = null; leyenda();
    }
    datos.forEach((b) => {
      const k = b.dataset.nh; b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(vuelve); clearTimeout(entra); entra = setTimeout(() => elegir(k), 85); } }); b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') suelta(); });   // 85 ms: cruzar la lista no cambia seis figuras
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) elegir(k); }); b.addEventListener('blur', (e) => { if (!cap.contains(e.relatedTarget)) suelta(); });
      b.addEventListener('click', (e) => { if (e.pointerType === 'touch' || e.pointerType === 'pen') elegir(sel === k ? null : k); else abre(dato(k)); });   // con el dedo, primero muestra la figura; se abre desde la leyenda
    });
    en.f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && sel) clearTimeout(vuelve); }); en.f.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && sel) suelta(); });   // el mouse alcanza a llegar a la figura y a su flecha
    pil.forEach((b, i) => {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { pasa = i; calla(); leyenda(); } }); b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && pasa === i) { pasa = -1; leyenda(); } });
      b.addEventListener('click', (e) => {
        dedo = e.pointerType === 'touch' || e.pointerType === 'pen'; if (dedo) pasa = -1;
        const a = nhCarga(), n0 = nhListos(), z = b.lastElementChild; elegir(null); calla(); let x = z.offsetWidth / 2; for (let q = z; q && q !== el; q = q.offsetParent) x += q.offsetLeft; desde = { x, y: raya.offsetTop, w: z.offsetWidth };
        const des = nhMarcar(i); if (!des) { desde = null; abre(i ? RACHA : dato('entreno')); return; }
        const c = nhCarga(), d = c.pct - a.pct, n = nhListos(), L = nhItems(), q = L.filter((o) => (Rituales.e.friccion.noches[nh.s.k] || []).includes(o.id)).pop();
        avisa(c.n === 4 ? '<b>Día completo</b>, 4 de 4' : i === 2 && n > n0 && n < L.length ? (nombre(q).length < 16 ? `<b>${nombre(q)}</b> · ${n} de ${L.length}` : `<b>${n} de ${L.length}</b> para mañana`) : d > 0 ? `<b>+${d}</b> ${i || !nh.s.extra ? NH_P[i][3] : el.closest('.movil') ? `con ${nh.s.extra} de extra` : 'con comida y pasos'}` : d < 0 ? `<b>−${-d}</b>, sin marcar` : '<b>Sin marcar</b>',
          () => { des(); avisa('<b>Deshecho</b>', null, -1); b.focus({ preventScroll: true }); }, i, d > 0);
      });
    });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-nh="ir"], [data-nh="ver"], [data-nh="deshacer"]'); if (!b) return; if (b.dataset.nh === 'deshacer') { if (vuelta) vuelta(); } else abre(b.dataset.nh === 'ver' ? dato(sel) : null); });
    document.addEventListener('euclides-paleta', () => en.formar());
    nh.vivos.push({ pintar }); if (nh.vivos.length === 1) { nhLeer(); Rituales.iniciar(nh.s.k); } pintar();
  };
  }
  /* ================== AXIOMA: filtros (E-019), calendario (E-020), rango de días (E-021 y E-022) ================== */
  P.filtros = () => `<div class="filt" data-sel="">
      <span class="filt-t">Ramos</span><span class="filt-chips"></span>
      <div class="filt-w"><button class="filt-b" data-r6="filt-abre" aria-expanded="false">${ic('mas', 'i-s')}Filtro</button>
        <div class="filt-m" hidden><input class="filt-q" placeholder="Buscar o crear un filtro…" aria-label="Buscar ramo"><div class="filt-l"></div></div></div>
      <span class="peq filt-nota">Sin filtro se ven todos los ramos.</span></div>`;
  function pintarFiltros(w) {
    const sel = w.dataset.sel ? w.dataset.sel.split(',') : [], q = (w.querySelector('.filt-q').value || '').trim().toLowerCase();
    w.querySelector('.filt-chips').innerHTML = sel.map(k => `<button class="filt-c" data-r6="filt-quita" data-k="${k}" style="--c:${RAMOS[k][1]}"><i></i>${esc(RAMOS[k][0])}${ic('x', 'i-s')}</button>`).join('');
    const ks = Object.keys(RAMOS).filter(k => RAMOS[k][0].toLowerCase().includes(q));
    w.querySelector('.filt-l').innerHTML = ks.map(k => `<button class="filt-i" data-r6="filt-tog" data-k="${k}" role="menuitemcheckbox" aria-checked="${sel.includes(k)}"><span class="filt-box">${ic('check', 'i-s')}</span><i style="--c:${RAMOS[k][1]}"></i>${esc(RAMOS[k][0])}</button>`).join('') +
      (q && !ks.length ? `<button class="filt-i filt-crea" data-r6="filt-crea">${ic('mas', 'i-s')}Crear el filtro «${esc(w.querySelector('.filt-q').value.trim())}»</button>` : '');
    w.querySelector('.filt-nota').textContent = sel.length ? `Se ven ${sel.length} de ${Object.keys(RAMOS).length} ramos.` : 'Sin filtro se ven todos los ramos.';
    const pant = w.closest('.pant'); if (pant) pant.querySelectorAll('.cm-cal').forEach(c => { c.dataset.filtro = sel.join(','); pintarCal(c); });
  }
  P.calendario = () => `<div class="cm-cal" data-dia="10" data-filtro="">
      <div class="cm-cab"><b>Diciembre 2026</b><span class="cm-cuenta">${Object.values(EV).flat().length}</span><button class="bt-ch" data-r6="cal-hoy">Hoy</button></div>
      <div class="cm">${SEM.map(s => `<b>${s}</b>`).join('')}${celdasMes(d => `<button class="cm-d" data-r6="cal-dia" data-d="${d}"><span>${d}</span><i class="cm-pts"></i></button>`)}</div>
      <div class="cm-ag"><b class="cm-ag-t"></b><ul class="cm-ag-l"></ul>
        <div class="cm-nuevo" hidden><input class="cm-in" placeholder="¿Qué hay?" aria-label="Nuevo evento"><input class="cm-h" value="17:00" aria-label="Hora"><span class="cm-cols">${Object.keys(RAMOS).map((k, i) => `<button class="cm-col" data-r6="cal-col" data-k="${k}" aria-pressed="${i === 0}" aria-label="${RAMOS[k][0]}" style="--c:${RAMOS[k][1]}"></button>`).join('')}</span><button class="bt prim" data-r6="cal-add">Añadir</button></div>
        <button class="cm-mas" data-r6="cal-nuevo">${ic('mas', 'i-s')}Añadir evento</button></div></div>`;
  const evDe = (cal, d) => { const f = cal.dataset.filtro ? cal.dataset.filtro.split(',') : null; return (EV[d] || []).filter(e => !f || f.includes(e[2])); };
  function pintarCal(cal) {
    const dia = +cal.dataset.dia;
    cal.querySelectorAll('.cm-d').forEach(b => {
      const d = +b.dataset.d, es = evDe(cal, d);
      b.classList.toggle('hoy', d === DIC.hoy); b.setAttribute('aria-pressed', String(d === dia));
      b.querySelector('.cm-pts').innerHTML = es.slice(0, 3).map(e => `<u style="--c:${RAMOS[e[2]][1]}"></u>`).join('');
      b.setAttribute('aria-label', `${d} de diciembre: ${es.length ? es.length + ' evento' + (es.length > 1 ? 's' : '') : 'sin eventos'}`);
    });
    const es = evDe(cal, dia), nd = ['martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo', 'lunes'][(dia - 1) % 7];
    cal.querySelector('.cm-ag-t').textContent = `${nd} ${dia} · ${es.length} evento${es.length === 1 ? '' : 's'}`.toUpperCase();
    cal.querySelector('.cm-ag-l').innerHTML = es.length ? es.map(e => `<li><i style="--c:${RAMOS[e[2]][1]}"></i><time>${e[0]}</time><span>${esc(e[1])}</span><small style="--c:${RAMOS[e[2]][1]}">${esc(RAMOS[e[2]][0])}</small></li>`).join('') : '<li class="cm-vacio">Día libre. Buen día para adelantar.</li>';
  }
  P.rango = () => `<div class="rng-w"><p class="peq">Marca los días que quieres proteger para estudiar; MONA no te agenda nada en ellos.</p>
      <button class="bt prim" data-r6="rng-abre">${ic('reloj', 'i-s')}Elegir días</button><span class="rng-res peq">Aún no eliges días.</span>
      <div class="tela" hidden><div class="rng-cab"><b>Días de estudio</b><span class="rng-chip">Elige el primero</span></div>
        <div class="rng-io"><div><small>DESDE</small><b class="rng-a">—</b></div><div><small>HASTA</small><b class="rng-b">—</b></div></div>
        <div class="cm rng-cm">${SEM.map(s => `<b>${s}</b>`).join('')}${celdasMes(d => `<button class="rng-d" data-r6="rng-d" data-d="${d}" ${d < DIC.hoy ? 'disabled' : ''}>${d}</button>`)}</div>
        <div class="rng-pres">${[['Fin de semana', 12, 13], ['3 días', 14, 16], ['1 semana', 14, 20], ['Hasta el examen', 18, 22]].map(([t, a, b]) => `<button class="bt-ch" data-r6="rng-pre" data-a="${a}" data-b="${b}">${t}</button>`).join('')}<button class="bt-ch" data-r6="rng-limpia">Limpiar</button><button class="bt-ch rng-ok" data-r6="rng-ok">Listo</button></div></div></div>`;
  function pintarRango(w) {
    const a = +w.dataset.a || 0, b = +w.dataset.b || 0;
    w.querySelectorAll('.rng-d').forEach(x => { const d = +x.dataset.d; x.classList.toggle('ext', d === a || d === b); x.classList.toggle('en', a && b && d > a && d < b); x.classList.toggle('ini', d === a && b > a); x.classList.toggle('fin', d === b && b > a); });
    w.querySelector('.rng-a').textContent = a ? `${a} dic` : '—'; w.querySelector('.rng-b').textContent = b ? `${b} dic` : '—';
    w.querySelector('.rng-chip').textContent = a && b ? `${b - a + 1} días` : a ? 'Elige el último' : 'Elige el primero';
  }

  /* ================== NESSERA ================== */
  /* racha en una píldora negra que se estira */
  P.racha = () => `<div class="isla-w"><div class="isla"><span class="isla-fuego">${FUEGO}</span><span class="isla-n"><b>12</b><small>días de racha</small></span>
      <span class="isla-sem">${['V', 'S', 'D', 'L', 'M', 'M', 'J'].map((d, k) => `<span><small>${d}</small><i class="${k < 6 ? 'on' : k === 6 ? 'hoy' : ''}"></i></span>`).join('')}</span></div>
      <div class="isla-bts"><button class="btn-ic" data-r6="racha-mas" aria-label="Marcar el hábito de hoy">${ic('mas', 'i-s')}</button><span class="peq">Tu mejor racha: 21 días</span></div></div>`;
  const FUEGO = '<svg viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true"><path style="fill:var(--fuego1)" d="M4 0h1v1h1v1h1v2h1v1h1v4h-1v2h-1v1H2v-1H1V9H0V5h1V4h1V2h1V1h1z"/><path style="fill:var(--fuego2)" d="M4 5h1v1h1v1h1v2H6v1H3V9H2V7h1V6h1z"/></svg>';
  /* pulso del reloj */
  P.pulso = () => `<div class="bpm"><div class="bpm-cab"><span>Promedio del día<b>76 <em>lpm</em></b></span><span class="der">Última lectura<b>hace 2 min</b></span></div>
      <div class="bpm-escala"><i class="bpm-marca" style="--v:.55"></i><span class="bpm-ins" style="--v:.55">${ic('corazon', 'i-s')}89</span></div>
      <div class="bpm-pie"><span>Mínimo <b>54</b> ↓</span><span>Máximo <b>98</b> ↑</span></div>
      <p class="peq">Sin reloj conectado: los números son de ejemplo. Cuando lo conectes, Nessera lo lee cada 5 minutos.</p></div>`;
  /* hábitos del mes en píldoras: logrado, a medias, nada */
  P.habitosMes = () => { const v = [2, 1, 0, 0, 2, 0, 0, 0, 0, 2, 2, 2, 1, 2, 1, 2, 1, 2, 2, 2, 0, 2, 2, 0, 2, 2, 0, 2, 1, 0]; return `<div class="hab-m">${v.map((x, k) => `<i class="h${x}" title="${k + 1} nov: ${['nada', 'a medias', 'logrado'][x]}"></i>`).join('')}</div><div class="hab-ley"><span><i class="h2"></i>Logrado</span><span><i class="h1"></i>A medias</span><span><i class="h0"></i>Nada</span></div><p class="hab-res"><b>${v.filter(x => x === 2).length}</b> días logrados y <b>${v.filter(x => x === 1).length}</b> a medias. La segunda quincena fue mejor: ${v.slice(15).filter(x => x === 2).length} contra ${v.slice(0, 15).filter(x => x === 2).length}.</p>`; };

  /* uso del teléfono: número grande, cifras y barras apiladas por tipo; día, semana o mes */
  const CATS = [['Mensajes', 'var(--verde)'], ['Redes', 'var(--cielo)'], ['Estudio', 'var(--agua)'], ['Otros', 'var(--c-lila)']];
  const DATOS_TEL = (() => {
    const g = (n, s, f) => Array.from({ length: n }, (_, i) => { const r = (k) => (Math.sin(i * 1.7 + k * 2.3 + s) + 1) / 2; return CATS.map((_, k) => Math.max(0, f(i) * (.15 + r(k) * .5))); });
    return {
      dia: { n: '3 h 12 min', t: 'Hoy · jueves 10', labs: Array.from({ length: 24 }, (_, i) => i % 6 === 0 ? `${i}:00` : ''), v: g(24, 1, i => (i < 7 ? .05 : i < 9 ? .5 : i < 13 ? .7 : i < 14 ? .9 : i < 19 ? .55 : i < 23 ? 1 : .3)), ley: ['58 min', '46 min', '52 min', '36 min'], st: [['Desbloqueos', '64'], ['Avisos', '212'], ['Más usada', 'WhatsApp']] },
      semana: { n: '3 h 26 min', t: 'Semana · 4 al 10 dic', labs: ['V', 'S', 'D', 'L', 'M', 'M', 'J'], v: g(7, 3, i => [.8, 1, .9, .6, .7, .65, .62][i]), ley: ['6 h 10', '5 h 02', '5 h 40', '3 h 30'], st: [['Por día', '3 h 26'], ['Desbloqueos', '71/día'], ['Más usada', 'WhatsApp']] },
      mes: { n: '3 h 41 min', t: 'Mes · 11 nov al 10 dic', labs: Array.from({ length: 30 }, (_, i) => i % 7 === 0 ? `${((i + 10) % 30) + 1}` : ''), v: g(30, 5, i => .55 + .45 * Math.abs(Math.sin(i / 3))), ley: ['27 h', '23 h', '24 h', '16 h'], st: [['Por día', '3 h 41'], ['Mejor día', '2 h 05'], ['Más usada', 'WhatsApp']] }
    };
  })();
  P.telefono = () => `<div class="tel" data-v="dia"><div class="tel-cab"><span class="tel-t"></span><div class="seg tel-seg" role="tablist">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, n], i) => `<button role="tab" aria-selected="${i === 0}" data-r6="tel-v" data-v="${k}">${n}</button>`).join('')}</div></div>
      <div class="tel-num"><div><small>Tiempo de pantalla</small><b class="tel-n"></b></div><div class="tel-st"></div></div>
      <div class="tel-graf" role="img" aria-label="Uso del teléfono por tipo de app"><div class="tel-barras"></div><span class="tel-tip" hidden></span></div>
      <div class="tel-ley"></div></div>`;
  function pintarTel(w) {
    const d = DATOS_TEL[w.dataset.v], max = Math.max(...d.v.map(c => c.reduce((s, x) => s + x, 0)));
    w.querySelector('.tel-t').textContent = d.t; w.querySelector('.tel-n').textContent = d.n;
    w.querySelector('.tel-st').innerHTML = d.st.map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('');
    w.querySelector('.tel-barras').style.setProperty('--n', d.v.length);
    w.querySelector('.tel-barras').innerHTML = d.v.map((col, i) => { const tot = col.reduce((s, x) => s + x, 0); return `<div class="tb" data-i="${i}" style="--h:${(tot / max).toFixed(3)};--i:${i}"><span class="tb-p">${col.map((x, k) => `<i style="--f:${(x / tot).toFixed(3)};--c:${CATS[k][1]}"></i>`).join('')}</span><small>${d.labs[i]}</small></div>`; }).join('');
    w.querySelector('.tel-ley').innerHTML = CATS.map(([n, c], k) => `<span><i style="--c:${c}"></i>${n}<b>${d.ley[k]}</b></span>`).join('');
  }

  /* fotos, inspirado en «dust particle deletion»:
     un botón «+» para subir; «Subiendo…» con un arco de colores y destellos, «Procesando…» y la foto que aparece de
     borrosa a nítida; un carrusel tipo Instagram por día, semana o mes; y al borrar, la foto se deshace en polvo. */
  const PAL_F = [['#2b5876', '#f0a860', '#1d3b2a'], ['#6ea6c8', '#f6e7c1', '#2f6b3f'], ['#3d2c5c', '#ff9fb4', '#20193a'], ['#7fd3c9', '#ffffff', '#51bd62'], ['#1c2a44', '#e8d38a', '#36507a'], ['#c46b4a', '#ffd9a0', '#5a3524']];
  function dibujarFoto(c, s) {   // ilustración de ejemplo: cerros, mar o noche según la semilla
    const x = c.getContext('2d'), w = c.width, h = c.height, p = PAL_F[s % PAL_F.length], tipo = Math.floor(s / PAL_F.length) % 3, sx = w * (.25 + (s % 3) * .22);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (tipo === 2) { x.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 60; k++) { const a = Math.abs(Math.sin(s * 91.7 + k * 12.99) * 437.585), b = Math.abs(Math.sin(s * 17.3 + k * 78.23) * 437.585); x.fillRect((a % 1) * w, (b % 1) * h * .5, 1.6, 1.6); } }
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(sx, h * (tipo === 1 ? .42 : .3), w * .08, 0, 7); x.fill();
    if (tipo === 1) {
      const yH = h * .58, gm = x.createLinearGradient(0, yH, 0, h); gm.addColorStop(0, p[2]); gm.addColorStop(1, '#0b1220'); x.fillStyle = gm; x.fillRect(0, yH, w, h - yH);
      x.fillStyle = 'rgba(255,255,255,.32)'; for (let k = 0; k < 12; k++) x.fillRect(sx - w * (.08 - k * .004), yH + 8 + k * 13, w * (.16 - k * .008), 2);
      return;
    }
    [[.62, .55, .5], [.75, .8, .75]].forEach(([y], k) => { x.fillStyle = k ? p[2] : p[2] + 'aa'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 20; i++) x.lineTo(w * i / 20, h * y - Math.sin(i / 3 + s + k) * h * .06 - Math.cos(i / 1.7 + s) * h * .03); x.lineTo(w, h); x.fill(); });
  }

  /* Fotos de ejemplo por día. Diciembre suma 52 en 9 de los 10 días, como el bloque «Este mes»; la semana del 7 al 13 suma 17. */
  const N_OCT = [2, 1, 3, 1, 2, 4, 1, 2, 3, 2, 2, 1, 3, 2, 1, 2, 4, 2, 1, 3, 2, 1, 0, 3, 2, 2, 1, 3, 2, 1, 2];   // 61
  const N_NOV = [3, 4, 2, 5, 3, 0, 4, 2, 3, 5, 4, 2, 3, 4, 3, 2, 4, 3, 2, 3, 1, 3, 3, 4, 2, 5, 3, 1, 3, 2];      // 88
  const N_DIC = [6, 5, 0, 8, 7, 9, 3, 6, 4, 4];                                                                  // 52, hasta hoy
  const MES = { 10: 'octubre', 11: 'noviembre', 12: 'diciembre' }, DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const absD = (m, d) => (m === 10 ? 0 : m === 11 ? 31 : 61) + d - 1;            // días desde el 1 de octubre (jueves)
  const deAbs = (a) => a < 31 ? [10, a + 1] : a < 61 ? [11, a - 30] : [12, a - 60];
  const HOY = absD(12, DIC.hoy), semDe = (a) => Math.floor((a + 3) / 7), cap = (t) => t[0].toUpperCase() + t.slice(1);
  const fecha = (a) => { const [m, d] = deAbs(a); return `${d} de ${MES[m]}`; };
  const rango = (a0, a1) => { const [m0, d0] = deAbs(a0), [m1, d1] = deAbs(a1); return m0 === m1 ? `${d0} al ${d1} de ${MES[m1]}` : `${d0} de ${MES[m0]} al ${d1} de ${MES[m1]}`; };
  let FOTOS = [], NUEVAS = new Set(), sigId = 0;
  const IDX = new Map(), GUSTA = new Set();
  function crearFotos() {
    FOTOS = []; NUEVAS = new Set(); sigId = 0; IDX.clear(); GUSTA.clear();
    const mete = (m, ns) => ns.forEach((n, k) => { for (let j = 0; j < n; j++) { const id = sigId++; FOTOS.push({ id, m, d: k + 1, s: (id * 7 + 3) % 97 }); } });
    mete(10, N_OCT); mete(11, N_NOV); mete(12, N_DIC); FOTOS.reverse();             // la más nueva primero
    FOTOS.filter(f => f.m === 12 && f.d === DIC.hoy).forEach((f, k) => { f.s = k; });   // las 4 de hoy, las ilustraciones de siempre
  }
  const nuevasFotos = () => [0, 1, 2, 3].map(() => { const id = sigId++; return { id, m: 12, d: DIC.hoy, s: (id * 7 + 3) % 97 }; });
  /* cada publicación junta las fotos de un día, una semana (de lunes a domingo) o un mes */
  function grupos(v) {
    const mapa = new Map();
    FOTOS.forEach(f => { const a = absD(f.m, f.d), k = v === 'dia' ? a : v === 'semana' ? semDe(a) : f.m; if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(f); });
    return [...mapa.keys()].sort((p, q) => q - p).slice(0, v === 'mes' ? 3 : v === 'semana' ? 5 : 7).map(k => {
      const fs = mapa.get(k), n = fs.length, nf = `${n} foto${n === 1 ? '' : 's'}`; let t, s;
      if (v === 'dia') { const ds = DIAS[(3 + k) % 7]; if (k === HOY || k === HOY - 1) { t = k === HOY ? 'Hoy' : 'Ayer'; s = `${ds} ${fecha(k)} · ${nf}`; } else { t = cap(ds); s = `${fecha(k)} · ${nf}`; } }
      else if (v === 'semana') { const a0 = k * 7 - 3, a1 = a0 + 6, sh = semDe(HOY); if (k >= sh - 1) { t = k === sh ? 'Esta semana' : 'Semana pasada'; s = `${rango(a0, a1)} · ${nf}`; } else { t = cap(rango(a0, a1)); s = nf; } }
      else { t = cap(MES[k]); s = k === 12 ? `hasta hoy · ${nf}` : nf; }
      return { k: v + k, t, s, fotos: fs };
    });
  }
  const flecha = (d) => `<svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg>`;
  function postHTML(g) {
    const n = g.fotos.length, i = Math.min(IDX.get(g.k) || 0, n - 1), nu = g.fotos.filter(f => NUEVAS.has(f.id)).length;
    return `<article class="post" data-g="${g.k}" data-i="${i}" data-n="${n}">
      <header class="post-cab"><span class="post-av">${ic('cal', 'i-s')}</span><span class="post-tt"><b>${g.t}</b><small>${g.s}</small></span>${nu ? `<span class="post-nueva">${nu} nueva${nu === 1 ? '' : 's'}</span>` : ''}</header>
      <div class="post-img" tabindex="0" role="group" aria-roledescription="carrusel" aria-label="Fotos de ${g.t.toLowerCase()}. Usa las flechas del teclado para pasar.">
        <div class="post-pista" style="--i:${i}">${g.fotos.map((f, j) => `<figure class="car-f" data-id="${f.id}" data-s="${f.s}" role="img" aria-label="Foto de ejemplo ${j + 1} de ${n}"></figure>`).join('')}</div>
        <span class="post-cont" aria-hidden="true">${i + 1}/${n}</span>
        <button class="car-fl car-iz" data-r6="fot-ant" aria-label="Foto anterior">${flecha(0)}</button><button class="car-fl car-de" data-r6="fot-sig" aria-label="Foto siguiente">${flecha(1)}</button>
        <div class="post-acc"><button data-r6="fot-gusta" aria-pressed="false" aria-label="Me gusta">${ic('corazon', 'i-s')}</button><button aria-label="Descargar">${ic('bajar', 'i-s')}</button><button class="post-borra" data-r6="fot-borra" aria-label="Borrar esta foto">${ic('papelera', 'i-s')}</button></div>
      </div>
      <div class="post-pts" aria-hidden="true"></div>
    </article>`;
  }
  /* dibuja solo la foto que se ve y sus vecinas; puntos como los de Instagram: hasta 5, los de la orilla más chicos */
  function asegurar(p) {
    const n = +p.dataset.n, i = Math.min(+p.dataset.i, n - 1), fs = p.querySelectorAll('.car-f');
    for (let j = Math.max(0, i - 1); j <= Math.min(n - 1, i + 1); j++) { const f = fs[j]; if (!f.firstChild) { const c = document.createElement('canvas'); c.width = 360; c.height = 450; dibujarFoto(c, +f.dataset.s); f.append(c); } }
    p.querySelector('.post-pista').style.setProperty('--i', i);
    p.querySelector('.post-cont').textContent = `${i + 1}/${n}`;
    p.classList.toggle('al-inicio', i === 0); p.classList.toggle('al-fin', i === n - 1);
    const ini = Math.max(0, Math.min(i - 2, n - 5)), fin = Math.min(n, ini + 5); let h = '';
    for (let j = ini; j < fin; j++) h += `<i class="${j === i ? 'on' : ''}${(j === ini && ini > 0) || (j === fin - 1 && fin < n) ? ' chico' : ''}"></i>`;
    p.querySelector('.post-pts').innerHTML = n > 1 ? h : '';
    p.querySelector('[data-r6="fot-gusta"]').setAttribute('aria-pressed', String(GUSTA.has(+fs[i].dataset.id)));
  }
  function moverPost(p, d) { if (!p || p.dataset.borra) return; const n = +p.dataset.n, i = Math.max(0, Math.min(n - 1, +p.dataset.i + d)); if (i === +p.dataset.i) return; p.dataset.i = i; IDX.set(p.dataset.g, i); asegurar(p); }
  function gusta(b) { const p = b.closest('.post'), id = +p.querySelectorAll('.car-f')[+p.dataset.i].dataset.id; if (GUSTA.has(id)) GUSTA.delete(id); else GUSTA.add(id); b.setAttribute('aria-pressed', String(GUSTA.has(id))); }
  const RT = { dia: ['Por día', 'Cada publicación junta las fotos de un día.'], semana: ['Por semana', 'Cada publicación junta las fotos de una semana, de lunes a domingo.'], mes: ['Por mes', 'Cada publicación junta las fotos de un mes.'] };
  function esteMes(w) { const m = w.closest('.malla'), b = m && [...m.querySelectorAll('.bl')].find(x => (x.querySelector('h3') || {}).textContent === 'Este mes'), n = b && b.querySelector('.num b'); if (n) { const c = FOTOS.filter(f => f.m === 12).length; n.dataset.cuenta = c; n.textContent = c; } }
  function pintarFotos(w) {
    const v = w.dataset.v, feed = w.querySelector('.fot-feed');
    w.querySelector('.fot-ct').textContent = RT[v][0]; w.querySelector('.fot-cs').textContent = RT[v][1];
    feed.innerHTML = grupos(v).map(postHTML).join('') || '<p class="peq fot-vacio">No quedan fotos. Súbelas con el botón «+».</p>';
    feed.querySelectorAll('.post').forEach(asegurar); feed.scrollLeft = 0;
  }
  P.fotos = () => `<div class="fot" data-v="dia" data-e="vacio">
      <div class="fot-zona">
        <canvas class="sube-cv" aria-hidden="true"></canvas>
        <figure class="sube-res" aria-hidden="true"><canvas class="sr-n" width="360" height="450"></canvas><canvas class="sr-b" width="360" height="450"></canvas></figure>
        <div class="sube-in">
          <div class="sube-boton"><div class="fot-pila" aria-hidden="true"><span class="fp fp1"><small>JPG</small></span><span class="fp fp2"></span><span class="fp fp3"><small>4,1 MB</small></span></div>
            <button class="sube-mas" data-r6="fot-subir" aria-label="Subir fotos">${ic('mas')}</button></div>
          <b class="fot-zt">Subir fotos</b><p class="peq fot-zs">O suéltalas aquí. Se ordenan solas por día.</p>
        </div>
        <div class="sube-fin"><span><b>4 fotos subidas</b><small>Ya están en «Hoy».</small></span><button class="sube-otra" data-r6="fot-subir">${ic('mas', 'i-s')}Subir más</button></div>
        <p class="voz-sr sube-vivo" aria-live="polite"></p>
      </div>
      <div class="fot-car"><div class="fot-cab"><span class="fot-ti"><b class="fot-ct">Por día</b><small class="fot-cs"></small></span><div class="seg fot-seg" role="tablist">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, n], i) => `<button role="tab" aria-selected="${i === 0}" data-r6="fot-v" data-v="${k}">${n}</button>`).join('')}</div></div>
        <div class="fot-feed"></div></div></div>`;

  /* subir: «Subiendo…» con el arco de colores (los de --voz-arco) y destellos, «Procesando…» con el fondo oscuro, y la foto se aclara */
  const T_SUBE = 2400, T_PROC = 1500, T_REV = 1300;
  function arcoColores() { const cs = getComputedStyle(document.documentElement).getPropertyValue('--voz-arco').trim().split(/[\s,]+/).filter(s => /^#[0-9a-f]{6}$/i.test(s)); return cs.length > 1 ? cs : ['#51bd62', '#3fa2ff', '#e35bd6', '#ff9d3d']; }
  function dibujarSube(cv, S, t, e, p, fase) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, d = S.d, er = e - T_SUBE - T_PROC;
    const base = Math.min(1, e / 350);
    const aur = fase === 'sube' ? Math.min(1, e / 700) : fase === 'procesa' ? Math.max(.06, 1 - (e - T_SUBE) / 700) : Math.max(0, .06 - er / 600);
    const ui = fase === 'revela' ? Math.max(0, 1 - er / 380) : Math.max(0, Math.min(1, (e - 180) / 300)), chis = fase === 'revela' ? Math.max(0, 1 - er / 700) : Math.min(1, e / 500);
    x.clearRect(0, 0, W, H); x.globalAlpha = base; x.fillStyle = '#101014'; x.fillRect(0, 0, W, H);
    if (aur > .005) {   // arco de colores: anillos que nacen abajo a la izquierda y se mueven despacio
      const cx = -.3 * W + Math.sin(t * .00042) * W * .07, cy = 1.16 * H + Math.cos(t * .00035) * H * .05, R0 = Math.hypot(W, H) * (.8 + .03 * Math.sin(t * .0007));
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, R0); g.addColorStop(0, 'rgba(16,16,20,0)'); g.addColorStop(.36, 'rgba(16,16,20,0)');
      S.arco.forEach((c, k) => g.addColorStop(.42 + k * (.5 / Math.max(1, S.arco.length - 1)), c)); g.addColorStop(1, 'rgba(16,16,20,0)');
      x.globalAlpha = aur * base * .82; x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = aur * .3;
      const g2 = x.createRadialGradient(W * .8, H * .15, 0, W * .8, H * .15, W * .9); g2.addColorStop(0, S.arco[4] || S.arco[0]); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
    }
    x.fillStyle = '#fff';
    for (const q of S.pts) {   // destellos que titilan
      const a = chis * base * (.2 + .8 * Math.max(0, Math.sin(t * q.v + q.f))); if (a < .03) continue;
      const px = q.x * W, py = q.y * H, s = (q.big ? 2.2 : 1.2) * d; x.globalAlpha = a; x.fillRect(px - s / 2, py - s / 2, s, s);
      if (q.big) { x.globalAlpha = a * .45; x.fillRect(px - 3 * s, py - s / 4, 6 * s, s / 2); x.fillRect(px - s / 4, py - 3 * s, s / 2, 6 * s); }
    }
    if (ui > .01) {
      const cx = W / 2, cy = H * .46, r = 30 * d, ly = cy + r + 28 * d;
      const v = x.createRadialGradient(cx, cy + 24 * d, 0, cx, cy + 24 * d, 120 * d); v.addColorStop(0, 'rgba(10,10,14,.55)'); v.addColorStop(1, 'rgba(10,10,14,0)');   // sombra para que el texto se lea sobre los colores
      x.globalAlpha = ui; x.fillStyle = v; x.fillRect(cx - 130 * d, cy - 110 * d, 260 * d, 260 * d);
      x.lineWidth = 2.6 * d; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.max(.001, p) * Math.PI * 2); x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${15 * d}px ${S.fam}`; x.fillText(`${Math.round(p * 100)}%`, cx, cy + d);
      const et = fase === 'sube' ? 'Subiendo…' : 'Procesando…'; x.font = `500 ${14 * d}px ${S.fam}`;
      x.fillStyle = 'rgba(255,255,255,.62)'; x.fillText(et, cx, ly);
      const tw = x.measureText(et).width, gx = cx - tw / 2 - 40 * d + ((t * .12 * d) % (tw + 80 * d));   // brillo que recorre la palabra
      const lg = x.createLinearGradient(gx - 34 * d, 0, gx + 34 * d, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = lg; x.fillText(et, cx, ly);
      x.font = `400 ${12 * d}px ${S.fam}`; x.fillStyle = 'rgba(255,255,255,.62)';
      x.fillText(fase !== 'sube' ? 'Las ordeno por día' : `${Math.min(16.4, p / .62 * 16.4).toFixed(1).replace('.', ',')} de 16,4 MB · 4 fotos`, cx, ly + 22 * d);
    }
    x.globalAlpha = 1;
  }
  function prepSube(w) {
    const cv = w.querySelector('.sube-cv'), r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d));
    const pts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: .002 + Math.random() * .004, f: Math.random() * 6.28, big: Math.random() < .12 }));
    return { cv, d, pts, fam: getComputedStyle(w).fontFamily, arco: arcoColores() };
  }
  function subirFotos(w) {
    if (w._subiendo) return; w._subiendo = 1;
    const vivo = w.querySelector('.sube-vivo'), nuevas = nuevasFotos();
    const n = w.querySelector('.sr-n'), b = w.querySelector('.sr-b'), bx = b.getContext('2d');   // la foto nueva, nítida y borrosa
    dibujarFoto(n, nuevas[0].s); bx.clearRect(0, 0, 360, 450); bx.filter = 'blur(16px)'; bx.drawImage(n, -24, -30, 408, 510); bx.filter = 'none';
    const fin = () => {
      FOTOS = nuevas.concat(FOTOS); NUEVAS = new Set(nuevas.map(f => f.id)); ['dia' + HOY, 'semana' + semDe(HOY), 'mes12'].forEach(k => IDX.set(k, 0));
      w.dataset.e = 'listo'; w._subiendo = 0; vivo.textContent = 'Listo: 4 fotos subidas. Ya están en Hoy.';
      pintarFotos(w); esteMes(w); const p = w.querySelector('.post'); if (p && !reducir()) { p.classList.add('recien'); setTimeout(() => p.classList.remove('recien'), 2400); }
    };
    if (reducir()) { fin(); return; }
    w.dataset.e = 'suelta'; vivo.textContent = 'Subiendo 4 fotos.';
    setTimeout(() => {
      w.dataset.e = 'sube'; const S = prepSube(w), t0 = performance.now(); let acabado = false, aviso = -1;
      R.tarea({ activa: () => !acabado && S.cv.isConnected && S.cv.offsetParent !== null, fin: () => acabado || !S.cv.isConnected, paso: (t) => {
        const e = t - t0, u = Math.min(1, e / T_SUBE); let p, fase;
        if (e < T_SUBE) { fase = 'sube'; p = .62 * Math.min(1, Math.max(0, u + .025 * Math.sin(u * Math.PI * 6))); }
        else if (e < T_SUBE + T_PROC) { const k = (e - T_SUBE) / T_PROC; fase = 'procesa'; p = .62 + .38 * (1 - (1 - k) * (1 - k)); }
        else { fase = 'revela'; p = 1; }
        if (w.dataset.e !== fase) w.dataset.e = fase;
        const q = Math.floor(p * 4); if (q !== aviso && fase !== 'revela') { aviso = q; vivo.textContent = `${fase === 'procesa' ? 'Procesando' : 'Subiendo'}: ${Math.round(p * 100)} %`; }
        dibujarSube(S.cv, S, t, e, p, fase);
        if (e > T_SUBE + T_PROC + T_REV) { acabado = true; fin(); }
      } });
    }, 520);
  }
  /* para las capturas: &fotest=sube|procesa|listo deja la tarjeta quieta en ese momento */
  function fotoFija(w, f) {
    if (f === 'listo') { const r = document.documentElement.dataset.reducir; document.documentElement.dataset.reducir = '1'; subirFotos(w); document.documentElement.dataset.reducir = r; return; }
    if (f !== 'sube' && f !== 'procesa') return;
    w.dataset.e = f; const cv = w.querySelector('.sube-cv');
    if (!cv.getBoundingClientRect().width) { if ((w._espera = (w._espera || 0) + 1) < 40) setTimeout(() => fotoFija(w, f), 100); return; }   // todavía sin tamaño: esperar
    const S = prepSube(w), e = f === 'sube' ? 1450 : T_SUBE + 950, p = f === 'sube' ? .37 : .9;
    S.pts.forEach((q, k) => { q.f = k * 1.7; }); dibujarSube(S.cv, S, 2600, e, p, f);
  }
  function iniciarFotos(w) {
    const qv = new URLSearchParams(location.search).get('fotvista'), v0 = RT[qv] ? qv : 'dia';   // &fotvista=semana|mes, para las capturas
    crearFotos(); w.dataset.v = v0; w.dataset.e = 'vacio'; w._subiendo = 0;
    w.querySelectorAll('[data-r6="fot-v"]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.v === v0)));
    pintarFotos(w);
    const f = new URLSearchParams(location.search).get('fotest'); if (f) fotoFija(w, f);
    if (w._ini) return; w._ini = 1;
    let x0 = null, im = null;   // deslizar con el dedo o el mouse, como en Instagram
    w.addEventListener('pointerdown', (e) => { const m = e.target.closest('.post-img'); if (!m || e.target.closest('button')) return; x0 = e.clientX; im = m; });
    w.addEventListener('pointerup', (e) => { if (im && x0 !== null && Math.abs(e.clientX - x0) > 40) moverPost(im.closest('.post'), e.clientX < x0 ? 1 : -1); x0 = null; im = null; });
    w.addEventListener('keydown', (e) => { const m = e.target.closest('.post-img'); if (m && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); moverPost(m.closest('.post'), e.key === 'ArrowRight' ? 1 : -1); } });
    const z = w.querySelector('.fot-zona');   // arrastrar fotos encima: la pila se abre
    z.addEventListener('dragover', (e) => { e.preventDefault(); if (!w._subiendo) w.dataset.arrastra = '1'; });
    z.addEventListener('dragleave', () => { delete w.dataset.arrastra; });
    z.addEventListener('drop', (e) => { e.preventDefault(); delete w.dataset.arrastra; subirFotos(w); });
  }

  /* polvo, como la referencia: la foto se deshace de izquierda a derecha en granos finos que se aclaran,
     suben y se van a la derecha mientras se apagan. Se dibuja en una capa encima, para que el polvo salga de la foto. */
  function polvo(cv, listo) {
    if (reducir()) { listo(); return; }
    const host = cv.closest('.malla') || cv.closest('.fot'), rh = host.getBoundingClientRect(), rc = cv.getBoundingClientRect(), E = cv.width / rc.width;
    const mL = Math.max(0, Math.min(40, rc.left - rh.left)), mT = Math.max(0, Math.min(180, rc.top - rh.top)), mR = Math.max(0, Math.min(300, rh.right - rc.right)), mB = Math.max(0, Math.min(30, rh.bottom - rc.bottom));
    const ov = document.createElement('canvas'), W = Math.round((rc.width + mL + mR) * E), H = Math.round((rc.height + mT + mB) * E);
    ov.width = W; ov.height = H; ov.className = 'polvo-cv'; ov.setAttribute('aria-hidden', 'true');
    Object.assign(ov.style, { left: `${rc.left - rh.left - mL}px`, top: `${rc.top - rh.top - mT}px`, width: `${rc.width + mL + mR}px`, height: `${rc.height + mT + mB}px` });
    const pos0 = host.style.position; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.append(ov);
    const cw = cv.width, ch = cv.height, src = cv.getContext('2d').getImageData(0, 0, cw, ch).data, ox = mL * E, oy = mT * E, rad = 14 * E, G = 2;
    const N = Math.ceil(cw / G) * Math.ceil(ch / G), X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), DL = new Float32Array(N), VI = new Float32Array(N), FS = new Float32Array(N), C = new Uint32Array(N);
    let n = 0;
    for (let y = 0; y < ch; y += G) for (let x = 0; x < cw; x += G) {
      const dx = Math.max(rad - x, 0, x - (cw - rad)), dy = Math.max(rad - y, 0, y - (ch - rad)); if (dx * dx + dy * dy > rad * rad) continue;   // esquinas redondeadas
      const i = (y * cw + x) * 4; X[n] = x + ox; Y[n] = y + oy; C[n] = src[i] | (src[i + 1] << 8) | (src[i + 2] << 16);
      DL[n] = 800 * (x / cw) + 150 * (y / ch) + Math.random() * 260;                       // el frente avanza de izquierda a derecha
      VX[n] = (.05 + Math.random() * .17) * E; VY[n] = -(.02 + Math.random() * .11) * E; VI[n] = 550 + Math.random() * 550; FS[n] = Math.random() * 6.28; n++;
    }
    const x2 = ov.getContext('2d'), img = x2.createImageData(W, H), buf = new Uint32Array(img.data.buffer), t0 = performance.now();
    const pon = (px, py, col) => { if (px >= 0 && py >= 0 && px < W && py < H) buf[py * W + px] = col; };
    cv.style.opacity = '0'; let acabado = false, avisado = false;
    R.tarea({ activa: () => !acabado, fin: () => acabado, paso: (t) => {
      const e = t - t0; buf.fill(0); let vivos = 0;
      for (let k = 0; k < n; k++) {
        const age = e - DL[k], c = C[k];
        if (age < 0) {   // todavía es foto; justo antes de soltarse, el grano tiembla
          const j = age > -140 ? ((Math.random() * 3) | 0) - 1 : 0, px = (X[k] + j) | 0, py = Y[k] | 0, col = (c | 0xff000000) >>> 0;
          pon(px, py, col); pon(px + 1, py, col); pon(px, py + 1, col); pon(px + 1, py + 1, col); vivos++; continue;
        }
        if (age > VI[k]) continue; vivos++;
        const u = age / VI[k], a = ((1 - u * u) * 255) | 0, bl = Math.min(1, age / 160) * .8, r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        const col = (((r + (255 - r) * bl) | 0) | (((g + (255 - g) * bl) | 0) << 8) | (((b + (255 - b) * bl) | 0) << 16) | (a << 24)) >>> 0;
        const px = (X[k] + VX[k] * age + .00006 * E * age * age + Math.sin(FS[k] + age * .006) * 3 * E) | 0, py = (Y[k] + VY[k] * age - .00005 * E * age * age) | 0;
        pon(px, py, col); if (age < 220) { pon(px + 1, py, col); pon(px, py + 1, col); }
      }
      x2.putImageData(img, 0, 0);
      if (!avisado && e > 1450) { avisado = true; listo(); }
      if (!vivos || e > 2600) { acabado = true; ov.remove(); host.style.position = pos0; if (!avisado) listo(); }
    } });
  }
  function borrarFoto(p, b) {
    if (!p || p.dataset.borra) return; const i = +p.dataset.i, f = p.querySelectorAll('.car-f')[i], cv = f && f.querySelector('canvas'); if (!cv) return;
    p.dataset.borra = '1'; b.disabled = true;
    polvo(cv, () => {
      const id = +f.dataset.id, w = p.closest('.fot'), n = +p.dataset.n - 1;
      FOTOS = FOTOS.filter(x => x.id !== id); NUEVAS.delete(id); GUSTA.delete(id); esteMes(w); IDX.set(p.dataset.g, Math.min(i, Math.max(0, n - 1)));
      if (!n) { pintarFotos(w); return; }   // la publicación quedó vacía: se va
      f.remove(); p.dataset.n = n; p.dataset.i = Math.min(i, n - 1); delete p.dataset.borra; b.disabled = false;
      const g = grupos(w.dataset.v).find(x => x.k === p.dataset.g); if (g) p.querySelector('.post-tt small').textContent = g.s;
      const nu = p.querySelector('.post-nueva'), k = g ? g.fotos.filter(x => NUEVAS.has(x.id)).length : 0; if (nu) { if (k) nu.textContent = `${k} nueva${k === 1 ? '' : 's'}`; else nu.remove(); }
      asegurar(p); const nf = p.querySelectorAll('.car-f')[+p.dataset.i]; if (nf && !reducir()) nf.classList.add('entra-f');
    });
  }

  /* finanzas: anillo del mes que se hincha al pasar el mouse y cifra que rueda dígito a dígito */
  const GASTO = [['Comida', 70034, 'var(--verde)'], ['Transporte', 44232, 'var(--cielo)'], ['Estudio', 38703, 'var(--agua)'], ['Otros', 31331, 'var(--c-lila)']];
  P.volta = () => {
    const tot = GASTO.reduce((s, g) => s + g[1], 0); let a0 = -90, arcos = '';
    GASTO.forEach(([n, v, c], k) => {
      const a1 = a0 + v / tot * 360, r = 80, ri = 54, gap = 1.6, p = (a, rr) => [100 + rr * Math.cos((a) * Math.PI / 180), 100 + rr * Math.sin((a) * Math.PI / 180)].map(z => z.toFixed(2)).join(' ');
      const s = a0 + gap, e = a1 - gap, gr = e - s > 180 ? 1 : 0;
      arcos += `<path class="vt-s" data-r6="vt" data-k="${k}" tabindex="0" style="--c:${c}" d="M${p(s, r)}A${r} ${r} 0 ${gr} 1 ${p(e, r)}L${p(e, ri)}A${ri} ${ri} 0 ${gr} 0 ${p(s, ri)}Z" aria-label="${n}: $ ${esp(v)}"/>`; a0 = a1;
    });
    return `<div class="volta"><svg viewBox="0 0 200 200" class="vt-svg" role="img" aria-label="En qué se fue el gasto del mes">${arcos}</svg>
      <div class="vt-c"><small class="vt-l">Gastado en diciembre</small><b class="vt-n monto">${rueda('$ ' + esp(tot))}</b></div>
      <ul class="vt-ley">${GASTO.map(([n, v, c], k) => `<li data-k="${k}"><i style="--c:${c}"></i>${n}<b>${Math.round(v / tot * 100)} %</b></li>`).join('')}</ul></div>`;
  };
  function rueda(txt) { return [...txt].map(ch => /\d/.test(ch) ? `<span class="dg"><span style="--d:${ch}">${'0123456789'.split('').map(x => `<i>${x}</i>`).join('')}</span></span>` : `<span class="dg-s">${ch}</span>`).join(''); }
  function ponerRueda(el, txt) {
    const dgs = el.querySelectorAll('.dg'), nums = [...txt].filter(ch => /\d/.test(ch));
    if (dgs.length !== nums.length) { el.innerHTML = rueda(txt); return; }
    let k = 0; el.querySelectorAll('.dg, .dg-s').forEach(n => { if (n.classList.contains('dg')) n.firstChild.style.setProperty('--d', nums[k++]); });
  }

  /* ================== OTHOS ================== */
  /* subir un archivo o PDF y elegir de qué tamaño se ve en Othos (inspirado en «Fluid illumination»):
     panel que brilla desde el borde (azul, lila y un filo claro) y cambia de forma entre ancha, chica, alta y grande; la
     rueda de puntos se desliza a su nuevo lugar y el texto se apaga mientras cambia. El archivo es de ejemplo. */
  P.subir = () => `<div class="sub" data-f="ancha"><div class="sub-cont"><div class="sub-luz"><span class="sub-l1"></span><span class="sub-l2"></span>
        <span class="sub-c"><span class="sub-anillo" aria-hidden="true"><span class="sub-dots"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span>
          <span class="sub-tx" aria-live="polite"><b class="sub-t">${ic('pdf', 'i-s')}Informe Programación E2.pdf</b><small class="sub-s">2,4 MB · listo para subir</small></span></span></div></div>
      <div class="sub-ctrl"><span class="peq">Tamaño en Othos</span><div class="seg sub-seg" role="radiogroup" aria-label="Tamaño en Othos">${[['ancha', 'Ancha'], ['chica', 'Chica'], ['alta', 'Alta'], ['grande', 'Grande']].map(([k, n], i) => `<button role="radio" aria-checked="${i === 0}" aria-selected="${i === 0}" data-r6="sub-f" data-v="${k}">${n}</button>`).join('')}</div><button class="bt prim" data-r6="sub-ir">${ic('subirN', 'i-s')}Subir</button></div></div>`;
  /* borrar un proyecto manteniendo apretado */
  P.borrar = () => `<div class="hold-w"><div class="hold-cab"><span class="hold-ic">${ic('papelera', 'i-s')}</span><div><b>Borrar un proyecto</b><p class="peq">Borra «Agencia web (ejemplo)», sus 2 páginas y 14 archivos. No se puede deshacer.</p></div></div>
      <div class="hold-p"><span class="hold-sig">${ic('carpeta', 'i-s')}</span><span>Agencia web (ejemplo)</span><small>2 páginas · 14 archivos</small></div>
      <button class="hold" data-r6-hold="1"><span class="hold-segs">${'<i></i>'.repeat(26)}</span><span class="hold-t">Mantén apretado para borrar</span></button>
      <p class="peq hold-nota">Es una maqueta: no se borra nada de verdad.</p></div>`;
  /* año en un acordeón con perfil de montaña que se estira */
  const ANIO = [['Salud', [.5, .55, .6, .48, .7, .72, .65, .8, .75, .82, .78, .85], 'var(--verde)', '82', 'puntaje medio', 'Mejor mes: noviembre (85). Dormiste 7 h o más en 4 de cada 5 noches.'],
    ['Finanzas', [.4, .45, .5, .42, .55, .6, .52, .7, .62, .68, .74, .71], 'var(--cielo)', '$ 412.000', 'ahorrado en el año', 'Gasto medio: $ 221.000 al mes. El mes más caro fue octubre.'],
    ['Proyectos', [.2, .3, .35, .5, .45, .6, .7, .66, .8, .85, .9, .88], 'var(--agua)', '7', 'proyectos activos', 'Huerto y Euclides concentran el 70 % de las horas.'],
    ['Universidad', [.6, .65, .7, .6, .75, .5, .55, .7, .78, .8, .86, .9], 'var(--c-lila)', '5,5', 'promedio general', 'Semestre actual: 6 ramos. Faltan 2 exámenes y 1 informe final.']];
  P.anio = () => `<div class="anio" data-sel="0"><svg class="anio-svg" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
      ${ANIO.map(([n, v, c], k) => { const pts = v.map((y, i) => `${(i / 11 * 100).toFixed(1)},${(190 - y * 170).toFixed(1)}`); return `<g class="anio-g" data-k="${k}" style="--c:${c}"><path class="anio-a" d="M0,200 L${pts.join(' L')} L100,200Z"/><path class="anio-l" d="M${pts.join(' L')}"/></g>`; }).join('')}</svg>
      <div class="anio-cols">${ANIO.map(([n, , c, num, sub, txt], k) => `<button class="anio-c" data-r6="anio" data-k="${k}" style="--c:${c}" aria-pressed="${k === 0}"><span class="anio-n">${n}</span><b class="anio-num">${num}</b><small>${sub}</small><span class="anio-txt">${txt}</span></button>`).join('')}</div>
      <div class="anio-meses">${['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map(m => `<span>${m}</span>`).join('')}</div></div>`;
  function pintarAnio(w) {
    const sel = +w.dataset.sel, ancho = (k) => k === sel ? 55 : 15; let x = 0;
    w.querySelectorAll('.anio-g').forEach(g => { const k = +g.dataset.k, a = ancho(k); g.style.transform = `translateX(${x * 10}px) scaleX(${a / 10})`; g.classList.toggle('sel', k === sel); x += a; });
    w.querySelector('.anio-cols').style.gridTemplateColumns = ANIO.map((_, k) => ancho(k) + 'fr').join(' ');
    w.querySelectorAll('.anio-c').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === sel)));
    const xs = ANIO.slice(0, sel).reduce((s, _, k) => s + ancho(k), 0); w.querySelector('.anio-meses').style.cssText = `left:${xs}%;width:55%`;
  }
  /* reunión del equipo: horas libres de cada uno y una manilla para elegir la hora */
  const GENTE = [['Tú', [[9, 10], [14, 16], [18, 22]], 'var(--verde)'], ['Equipo · riego', [[8, 12], [17, 21]], 'var(--cielo)'], ['Equipo · tierra', [[10, 13], [16, 20]], 'var(--c-naranjo)'], ['Equipo · aportes', [[12, 15], [18, 22]], 'var(--c-lila)']];
  P.reunion = () => `<div class="reu" data-h="11"><div class="reu-g">${GENTE.map(([n, l, c]) => `<div class="reu-f" style="--c:${c}"><span class="reu-n">${n}</span><span class="reu-h">${Array.from({ length: 15 }, (_, i) => { const h = 8 + i, lib = l.some(([a, b]) => h >= a && h < b); return `<i class="${lib ? 'lib' : ''}" data-r6="reu-h" data-h="${h}"></i>`; }).join('')}</span><b class="reu-e"></b></div>`).join('')}
      <span class="reu-man" aria-hidden="true"></span></div><div class="reu-eje"><span></span>${Array.from({ length: 15 }, (_, i) => `<small>${i % 2 ? '' : 8 + i}</small>`).join('')}<span></span></div>
      <div class="reu-pie"><span class="reu-res"></span><button class="bt prim" data-r6="reu-mejor">Buscar la mejor hora</button></div></div>`;
  function pintarReu(w) {
    const h = +w.dataset.h; let n = 0;
    w.querySelectorAll('.reu-f').forEach((f, k) => { const lib = GENTE[k][1].some(([a, b]) => h >= a && h < b); if (lib) n++; f.querySelector('.reu-e').textContent = lib ? `${h}:00` : 'ocupado'; f.classList.toggle('ocup', !lib); });
    w.querySelector('.reu-man').style.setProperty('--h', h - 8);
    const r = w.querySelector('.reu-res'); r.textContent = n === 4 ? `A las ${h}:00 pueden los 4` : `A las ${h}:00 pueden ${n} de 4`; r.classList.toggle('todos', n === 4);
  }

  /* ================== METIS: todos los chats en una bandeja ================== */
  const MSJ = [['wsp', 'Grupo Huerto', '¿Mañana a qué hora nos juntamos?', '10:42', 'Mañana a las 19:00 en la sala de siempre. Llevo el precio del riego.'], ['ig', '@tienda.ejemplo', 'Te etiquetó en una historia', '09:15', '¡Gracias por la etiqueta! Quedó muy bien el video.'],
    ['mail', 'Profesor Física', 'Corrección de la prueba 2', '08:30', 'Hola profe, gracias por la corrección. ¿Podría revisar el punto 3b de la pauta?'], ['x', '@cuenta.ejemplo', 'Respondió a tu post', 'ayer', 'Buen punto. Lo que más me sirvió fue el ejemplo del final.'], ['wsp', 'Familia', '¿Confirmamos las fechas del viaje?', 'ayer', 'Sí, les confirmo esta noche.']];
  const CANI = { wsp: '<path d="M4 5h16v11H9l-5 4z"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', x: '<circle cx="12" cy="12" r="3"/><path d="M15 12v1.5a2.5 2.5 0 0 0 5 0V12a8 8 0 1 0-3.2 6.4"/>' };
  const CAN = { wsp: ['WhatsApp', 'var(--verde)'], ig: ['Instagram', 'var(--c-rosa)'], mail: ['Correo', 'var(--cielo)'], x: ['X', 'var(--txt)'] };
  P.bandeja = () => `<div class="band" data-m="0"><div class="band-l">${MSJ.map(([c, n, s, h], k) => `<button class="band-i" data-r6="band-i" data-k="${k}" aria-pressed="${k === 0}"><span class="band-c" style="--c:${CAN[c][1]}" title="${CAN[c][0]}"><svg class="i i-s" viewBox="0 0 24 24" aria-hidden="true">${CANI[c]}</svg></span><span class="fl-t"><b>${n}</b><small>${s}</small></span><time>${h}</time></button>`).join('')}</div>
      <div class="comp"><div class="comp-cab"><span class="comp-can"></span><span class="comp-para"></span></div><div class="comp-hilo"></div><textarea class="comp-tx" rows="3" aria-label="Respuesta"></textarea>
        <div class="comp-adj"><canvas width="150" height="110" data-s="1"></canvas><canvas width="150" height="110" data-s="3"></canvas></div>
        <div class="comp-pie"><button class="btn-ic" aria-label="Adjuntar">${ic('mas', 'i-s')}</button><span class="comp-cola">Cola · ahora</span><button class="bt prim comp-env" data-r6="band-env">Enviar con tu Sí</button></div>
        <div class="comp-carga" hidden><span class="px-carga">${'<i></i>'.repeat(16)}</span><b>Enviando…</b></div></div></div>`;
  function pintarBand(w) {
    const k = +w.dataset.m, m = MSJ[k], c = CAN[m[0]];
    w.querySelectorAll('.band-i').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k)));
    w.querySelector('.comp-can').innerHTML = `<i style="--c:${c[1]}"></i>${c[0]}`; w.querySelector('.comp-para').textContent = `Para: ${m[1]}`; w.querySelector('.comp-tx').value = m[4];
    w.querySelector('.comp-hilo').innerHTML = `<p class="hilo-m"><small>${m[1]} · ${m[3]}</small>${m[2]}</p><span class="hilo-r">Metis redactó la respuesta de abajo. Cámbiala si quieres; no sale sin tu Sí.</span>`;
    w.querySelector('.comp-adj').hidden = !(m[0] === 'ig' || m[0] === 'x');
  }

  /* ================== SISTEMA: Madonna revisa el servidor y el disco ================== */
  const CARP = [['MONA/SISTEMA', 22, -1], ['OTHOS/HUERTO', 30, -1], ['Descargas', 14, 9], ['UNIVERSIDAD', 26, -1], ['.cache', 18, -1]];
  P.madonna = () => `<div class="mad" data-e="lista"><div class="mad-cab"><span class="mad-ic">${ic('foco', 'i-s')}</span><div><b class="mad-t">Madonna · antivirus del servidor</b><small class="mad-s">Revisa los archivos nuevos cada noche</small></div><span class="mad-r"><b class="mad-tiempo">0,0 s</b><small class="mad-c">0 revisados</small></span></div>
      <div class="mad-g"><small>Archivos por segundo</small><svg viewBox="0 0 300 60" preserveAspectRatio="none"><polyline class="mad-ln" points="0,58"/></svg></div>
      <div class="mad-l">${CARP.map(([n, s]) => `<div class="mad-f"><span>${n}</span><span class="seg-b">${'<i></i>'.repeat(s)}</span><b></b></div>`).join('')}</div>
      <div class="mad-pie"><span class="mad-res peq">Lista para revisar.</span><button class="bt" data-r6="mad-ir">Revisar ahora</button></div></div>`;
  function correrMadonna(w) {
    if (w._iv) return; const t0 = performance.now(), D = reducir() ? 0 : 5200, ln = w.querySelector('.mad-ln'); let pts = [], k = 0;
    w.dataset.e = 'corre'; w.querySelector('.mad-res').textContent = 'Revisando…';
    const paso = () => {
      const p = D ? Math.min(1, (performance.now() - t0) / D) : 1;
      w.querySelector('.mad-tiempo').textContent = `${((performance.now() - t0) / 1000).toFixed(1).replace('.', ',')} s`;
      w.querySelector('.mad-c').textContent = `${esp(Math.round(p * 1204))} revisados`;
      w.querySelectorAll('.mad-f').forEach((f, i) => { const [, s, mal] = CARP[i], hasta = Math.round(s * Math.min(1, p * 1.25 - i * .05)); f.querySelectorAll('.seg-b i').forEach((x, j) => x.className = j < hasta ? (j === mal ? 'mal' : 'ok') : ''); f.querySelector('b').textContent = hasta >= s ? (mal >= 0 ? '1 sospechoso' : 'limpio') : `${Math.max(0, hasta)}/${s}`; });
      if (D) { k++; pts.push(`${(k * 3) % 300},${(58 - (18 + 22 * Math.abs(Math.sin(k / 4)) + 10 * Math.random())).toFixed(0)}`); if (k * 3 > 300) pts = pts.slice(-100).map((q, i) => `${i * 3},${q.split(',')[1]}`); ln.setAttribute('points', pts.join(' ')); }
      if (p >= 1) { clearInterval(w._iv); w._iv = null; w.dataset.e = 'listo'; w.querySelector('.mad-res').innerHTML = `<b class="mad-mal">1 archivo en cuarentena</b> · Descargas/instalador.exe`; w.querySelector('[data-r6="mad-ir"]').textContent = 'Revisar otra vez'; }
    };
    if (!D) { paso(); ln.setAttribute('points', Array.from({ length: 100 }, (_, i) => `${i * 3},${(58 - (18 + 22 * Math.abs(Math.sin(i / 4)))).toFixed(0)}`).join(' ')); return; }
    w._iv = setInterval(paso, 90);
  }
  P.disco = () => `<div class="disco"><div class="disco-n"><b>61</b><small>% usado</small></div>${R.puntos(61, 96, 'disco-pts')}<p class="peq">290 de 476 GB. Lo que más ocupa: copias de respaldo (120 GB) y modelos (88 GB).</p></div>`;

  /* ================== GRADIANT: curvas de nivel de su entrenamiento ================== */
  P.gradiant = () => `<h4>Cómo va su entrenamiento ${ej}</h4><svg class="grad" viewBox="0 0 300 170" aria-label="Curvas de nivel del error">
      ${Array.from({ length: 11 }, (_, k) => { const r = 1 - k / 11, rx = 120 * r + 8, ry = 34 * r + 3, cy = 140 - k * 9; return `<ellipse class="gr-l ${k === 10 ? 'top' : ''}" cx="${150 + Math.sin(k) * 4}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`; }).join('')}
      <line class="gr-m" x1="150" y1="40" x2="150" y2="8"/><text class="gr-t" x="150" y="6" text-anchor="middle">error 0,23</text></svg><p>Cada anillo es un nivel de error; mientras más baja la montaña, mejor aprende. Se actualiza en cada época.</p>`;

  /* ================== COMPORTAMIENTO ================== */
  R.accion = (a, b, marco, e) => {
    const w = (s) => b.closest(s);
    if (a === 'nox-r') b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    else if (a === 'nox-abre') {
      // en el inicio del chat se abre en su lugar, bajo la caja; en la conversación y en las demás vistas, como ventana junto al botón
      if (!b.closest('.pie-caja') || marco.dataset.fase === 'curso' || marco.dataset.vista !== 'chat') { marco._noxPop(b); return; }
      const caja = marco.querySelector('#' + b.getAttribute('aria-controls')), abre = caja.hidden;
      b.setAttribute('aria-expanded', String(abre));
      if (abre) {
        caja.hidden = false; caja.classList.remove('cierra');
        if (!reducir()) { caja.classList.remove('abre'); void caja.offsetWidth; caja.classList.add('abre'); }
        // que se vea entero: baja lo justo dentro del inicio
        const c = caja.closest('.cuerpo'), r = caja.getBoundingClientRect(), rc = c.getBoundingClientRect(), falta = Math.min(r.bottom - rc.bottom + 16, r.top - rc.top - 12);   // en el teléfono no cabe entero: que quede arriba
        if (falta > 0) c.scrollBy({ top: falta, behavior: reducir() ? 'auto' : 'smooth' });
      } else if (reducir()) caja.hidden = true;
      else { caja.classList.remove('abre'); caja.classList.add('cierra'); setTimeout(() => { if (caja.classList.contains('cierra')) { caja.hidden = true; caja.classList.remove('cierra'); } }, 200); }
    }
    else if (a === 'nh-abre') marco._nhPop(e);
    else if (a === 'nox-dia') {
      const n = w('.nox'), p = n.querySelector('.nox-prox');
      n.querySelectorAll('.nox-d').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      p.innerHTML = noxProx(+b.dataset.d);
      if (!reducir()) { p.classList.remove('nox-in'); void p.offsetWidth; p.classList.add('nox-in'); }
    }
    else if (a === 'filt-abre') { const m = b.nextElementSibling; m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) { pintarFiltros(w('.filt')); m.querySelector('input').focus(); } }
    else if (a === 'filt-tog' || a === 'filt-quita') { const f = w('.filt'), s = f.dataset.sel ? f.dataset.sel.split(',') : [], k = b.dataset.k; f.dataset.sel = (s.includes(k) ? s.filter(x => x !== k) : [...s, k]).join(','); pintarFiltros(f); }
    else if (a === 'filt-crea') { const f = w('.filt'), n = f.querySelector('.filt-q').value.trim(), k = 'x' + Object.keys(RAMOS).length; RAMOS[k] = [n, ['var(--c-rosa)', 'var(--agua)', 'var(--c-naranjo)'][Object.keys(RAMOS).length % 3]]; f.querySelector('.filt-q').value = ''; f.dataset.sel = [...(f.dataset.sel ? f.dataset.sel.split(',') : []), k].join(','); pintarFiltros(f); }
    else if (a === 'cal-dia') { const c = w('.cm-cal'); c.dataset.dia = b.dataset.d; pintarCal(c); }
    else if (a === 'cal-hoy') { const c = w('.cm-cal'); c.dataset.dia = DIC.hoy; pintarCal(c); }
    else if (a === 'cal-nuevo') { const c = w('.cm-cal'); c.querySelector('.cm-nuevo').hidden = false; b.hidden = true; c.querySelector('.cm-in').focus(); }
    else if (a === 'cal-col') w('.cm-cols').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    else if (a === 'cal-add') { const c = w('.cm-cal'), t = c.querySelector('.cm-in').value.trim() || 'Evento nuevo', h = c.querySelector('.cm-h').value || '17:00', k = (c.querySelector('.cm-col[aria-pressed="true"]') || {}).dataset?.k || 'cal', d = +c.dataset.dia; (EV[d] = EV[d] || []).push([h, t, k]); EV[d].sort((x, y) => x[0].localeCompare(y[0])); c.querySelector('.cm-in').value = ''; c.querySelector('.cm-nuevo').hidden = true; c.querySelector('.cm-mas').hidden = false; c.querySelector('.cm-cuenta').textContent = Object.values(EV).flat().length; pintarCal(c); }
    else if (a === 'rng-abre') { const t = w('.rng-w').querySelector('.tela'); t.hidden = !t.hidden; if (!t.hidden) { t.classList.remove('cae'); void t.offsetWidth; t.classList.add('cae'); pintarRango(w('.rng-w')); } }
    else if (a === 'rng-d') { const r = w('.rng-w'), d = +b.dataset.d, A = +r.dataset.a || 0, B = +r.dataset.b || 0; if (!A || B) { r.dataset.a = d; r.dataset.b = ''; } else if (d < A) { r.dataset.b = A; r.dataset.a = d; } else r.dataset.b = d; pintarRango(r); }
    else if (a === 'rng-pre') { const r = w('.rng-w'); r.dataset.a = b.dataset.a; r.dataset.b = b.dataset.b; pintarRango(r); }
    else if (a === 'rng-limpia') { const r = w('.rng-w'); r.dataset.a = ''; r.dataset.b = ''; pintarRango(r); }
    else if (a === 'rng-ok') { const r = w('.rng-w'), A = +r.dataset.a, B = +r.dataset.b || A; r.querySelector('.tela').hidden = true; r.querySelector('.rng-res').textContent = A ? `Protegidos del ${A} al ${B} de diciembre (${B - A + 1} días).` : 'Aún no eliges días.'; }
    else if (a === 'racha-mas') { const i = w('.isla-w'); const hoy = i.querySelector('.isla-sem .hoy'); if (hoy) { hoy.className = 'on'; i.querySelector('.isla-n b').textContent = '13'; i.querySelector('.isla').classList.remove('late'); void i.offsetWidth; i.querySelector('.isla').classList.add('late'); b.disabled = true; } }
    else if (a === 'tel-v') { const t = w('.tel'); t.dataset.v = b.dataset.v; t.querySelectorAll('[data-r6="tel-v"]').forEach(x => x.setAttribute('aria-selected', String(x === b))); pintarTel(t); }
    else if (a === 'fot-v') { const f = w('.fot'); f.dataset.v = b.dataset.v; f.querySelectorAll('[data-r6="fot-v"]').forEach(x => x.setAttribute('aria-selected', String(x === b))); pintarFotos(f); }
    else if (a === 'fot-sig' || a === 'fot-ant') moverPost(b.closest('.post'), a === 'fot-sig' ? 1 : -1);
    else if (a === 'fot-borra') borrarFoto(b.closest('.post'), b);
    else if (a === 'fot-gusta') gusta(b);
    else if (a === 'fot-subir') subirFotos(w('.fot'));
    else if (a === 'sub-f') { const s = w('.sub'); flip(s, b.dataset.v); s.querySelectorAll('[data-r6="sub-f"]').forEach(x => { x.setAttribute('aria-selected', String(x === b)); x.setAttribute('aria-checked', String(x === b)); }); if (s.dataset.e === 'listo') s.querySelector('.sub-s').textContent = `Listo: se verá ${s.dataset.f} en Othos`; }
    else if (a === 'sub-ir') { const s = w('.sub'); if (s.dataset.e === 'sube') return; s.dataset.e = 'sube'; s.querySelector('.sub-s').textContent = 'Subiendo…'; setTimeout(() => { s.dataset.e = 'listo'; s.querySelector('.sub-s').textContent = `Listo: se verá ${s.dataset.f} en Othos`; }, reducir() ? 0 : 2200); }
    else if (a === 'anio') { const an = w('.anio'); an.dataset.sel = b.dataset.k; pintarAnio(an); }
    else if (a === 'reu-h') { const r = w('.reu'); r.dataset.h = b.dataset.h; pintarReu(r); }
    else if (a === 'reu-mejor') { const r = w('.reu'); let best = 8, bn = -1; for (let h = 8; h < 23; h++) { const n = GENTE.filter(g => g[1].some(([x, y]) => h >= x && h < y)).length; if (n > bn) { bn = n; best = h; } } r.dataset.h = best; pintarReu(r); }
    else if (a === 'band-i') { const bd = w('.band'); bd.dataset.m = b.dataset.k; pintarBand(bd); }
    else if (a === 'band-env') { const c = w('.comp'), cg = c.querySelector('.comp-carga'); cg.hidden = false; cg.querySelector('b').textContent = 'Enviando…'; c.dataset.e = 'envia'; setTimeout(() => { c.dataset.e = 'ok'; cg.querySelector('b').textContent = 'Enviado'; setTimeout(() => { cg.hidden = true; c.dataset.e = ''; c.querySelector('.comp-tx').value = ''; }, reducir() ? 0 : 1300); }, reducir() ? 0 : 1600); }
    else if (a === 'mad-ir') correrMadonna(w('.mad'));
    else if (a === 'vt') vtSel(w('.volta'), +b.dataset.k);
  };
  function vtSel(v, k) { const tot = GASTO.reduce((s, g) => s + g[1], 0); v.querySelectorAll('.vt-s').forEach(p => p.classList.toggle('on', +p.dataset.k === k)); v.querySelectorAll('.vt-ley li').forEach(l => l.classList.toggle('on', +l.dataset.k === k)); v.querySelector('.vt-l').textContent = k < 0 ? 'Gastado en diciembre' : GASTO[k][0]; ponerRueda(v.querySelector('.vt-n'), '$ ' + esp(k < 0 ? tot : GASTO[k][1])); }
  /* cambio de forma sin animar el tamaño: se calcula la diferencia y se anima solo transform (técnica FLIP) */
  function flip(s, f) {
    const el = s.querySelector('.sub-luz'), an = el.querySelector('.sub-anillo'), tx = el.querySelector('.sub-tx');
    [el, an, tx].forEach(x => x.getAnimations && x.getAnimations().forEach(k => { if (!(window.CSSAnimation && k instanceof CSSAnimation)) k.cancel(); }));
    const a = el.getBoundingClientRect(), aa = an.getBoundingClientRect(); s.dataset.f = f;
    const z = el.getBoundingClientRect(), za = an.getBoundingClientRect();
    if (reducir() || !el.animate || !a.width) return;
    const sx = a.width / z.width, sy = a.height / z.height, cz = [z.left + z.width / 2, z.top + z.height / 2];
    const dx = a.left + a.width / 2 - cz[0], dy = a.top + a.height / 2 - cz[1];
    const ca = [aa.left + aa.width / 2, aa.top + aa.height / 2], cn = [za.left + za.width / 2, za.top + za.height / 2], rel = [cn[0] - cz[0], cn[1] - cz[1]];
    const suave = (p) => 1 - Math.pow(1 - p, 3), N = 18, kp = [], ka = [];
    for (let k = 0; k <= N; k++) {
      const p = suave(k / N), Sx = sx + (1 - sx) * p, Sy = sy + (1 - sy) * p, Dx = dx * (1 - p), Dy = dy * (1 - p);
      kp.push({ offset: k / N, transform: `translate(${Dx}px, ${Dy}px) scale(${Sx}, ${Sy})` });
      // la rueda va en línea recta de su lugar viejo al nuevo, sin estirarse: se le resta lo que el panel la deforma
      const wx = ca[0] + (cn[0] - ca[0]) * p, wy = ca[1] + (cn[1] - ca[1]) * p;
      ka.push({ offset: k / N, transform: `translate(${(wx - cz[0] - Dx) / Sx - rel[0]}px, ${(wy - cz[1] - Dy) / Sy - rel[1]}px) scale(${1 / Sx}, ${1 / Sy})` });
    }
    el.animate(kp, { duration: 560 }); an.animate(ka, { duration: 560 });
    tx.animate([{ opacity: 0 }, { opacity: 0, offset: .62 }], { duration: 560 });   // el texto se apaga mientras cambia la forma
  }
  /* mantener apretado para borrar */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-r6-hold]'); if (!b || b.dataset.hecho === '1') return;
    const segs = b.querySelectorAll('.hold-segs i'), t = b.querySelector('.hold-t'), D = 1600, t0 = performance.now(); let p = 0, vivo = true;
    b.setPointerCapture && b.setPointerCapture(e.pointerId); b.classList.add('aprieta');
    const pinta = () => { segs.forEach((s, k) => s.classList.toggle('on', k < Math.round(p * segs.length))); };
    const tic = () => {
      if (!vivo) return; p = Math.min(1, (performance.now() - t0) / D); pinta();
      t.textContent = p < 1 ? `Borrando en ${((1 - p) * D / 1000).toFixed(1).replace('.', ',')} s` : '';
      if (p >= 1) { vivo = false; b.dataset.hecho = '1'; b.classList.remove('aprieta'); b.classList.add('hecho'); t.innerHTML = `${ic('check', 'i-s')} Proyecto borrado (ejemplo)`; setTimeout(() => { b.dataset.hecho = '0'; b.classList.remove('hecho'); segs.forEach(s => s.classList.remove('on')); t.textContent = 'Mantén apretado para borrar'; }, 2600); return; }
      requestAnimationFrame(tic);
    };
    const suelta = () => {
      if (!vivo) return; vivo = false; b.classList.remove('aprieta'); const p0 = p, t1 = performance.now();
      (function baja() { const q = Math.max(0, p0 - (performance.now() - t1) / 400); p = q; pinta(); if (q > 0 && b.dataset.hecho !== '1') requestAnimationFrame(baja); else t.textContent = 'Mantén apretado para borrar'; })();
    };
    b.addEventListener('pointerup', suelta, { once: true }); b.addEventListener('pointercancel', suelta, { once: true }); b.addEventListener('pointerleave', suelta, { once: true });
    requestAnimationFrame(tic);
  });
  document.addEventListener('keydown', (e) => { const b = e.target.closest && e.target.closest('[data-r6-hold]'); if (b && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); const up = () => { b.dispatchEvent(new PointerEvent('pointerup')); }; e.target.addEventListener('keyup', up, { once: true }); } });
  /* filtros: escribir busca */
  document.addEventListener('input', (e) => { const f = e.target.closest('.filt'); if (f && e.target.classList.contains('filt-q')) pintarFiltros(f); });
  /* hover en el anillo de gastos y en las barras del teléfono */
  document.addEventListener('pointerover', (e) => {
    const s = e.target.closest('.vt-s, .vt-ley li'); const v = e.target.closest('.volta'); if (v) vtSel(v, s ? +s.dataset.k : -1);
    const tb = e.target.closest('.tb'), tel = e.target.closest('.tel');
    if (tel) { const tip = tel.querySelector('.tel-tip'); if (!tb) { tip.hidden = true; return; } const d = DATOS_TEL[tel.dataset.v], col = d.v[+tb.dataset.i], tot = col.reduce((a, x) => a + x, 0), f = { dia: 60, semana: 300, mes: 300 }[tel.dataset.v]; tip.hidden = false; tip.innerHTML = `<b>${d.labs[+tb.dataset.i] || (tel.dataset.v === 'dia' ? tb.dataset.i + ':00' : 'Día ' + (+tb.dataset.i + 1))}</b>${CATS.map(([n, c], k) => `<span><i style="--c:${c}"></i>${n} ${Math.round(col[k] / tot * 100)} %</span>`).join('')}`; tip.style.setProperty('--x', (tb.offsetLeft + tb.offsetWidth / 2) + 'px'); void f; }
  });
  document.addEventListener('focusin', (e) => { const s = e.target.closest('.vt-s'); if (s) vtSel(s.closest('.volta'), +s.dataset.k); });

  /* al abrir una pantalla: dibujar lo que va en canvas y arrancar lo que corre una sola vez */
  R.alEntrar = (raiz) => {
    raiz.querySelectorAll('.filt').forEach(pintarFiltros);
    raiz.querySelectorAll('.cm-cal').forEach(pintarCal);
    raiz.querySelectorAll('.tel').forEach(pintarTel);
    raiz.querySelectorAll('.fot').forEach(iniciarFotos);
    raiz.querySelectorAll('.anio').forEach(pintarAnio);
    raiz.querySelectorAll('.reu').forEach(pintarReu);
    raiz.querySelectorAll('.band').forEach(b => { pintarBand(b); b.querySelectorAll('canvas[data-s]').forEach(c => dibujarFoto(c, +c.dataset.s)); });
    raiz.querySelectorAll('.mad').forEach(m => setTimeout(() => correrMadonna(m), 500));
  };
})();
