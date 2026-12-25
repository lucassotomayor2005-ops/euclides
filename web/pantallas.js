/* Pantallas de ejemplo de los 5 grupos de Euclides (menos el chat de MONA, que vive en app.js).
   Todo número es de EJEMPLO. */
(function () {
  'use strict';
  const DESTINOS = [
    { id: 'axioma', n: 'Axioma', icono: 'axioma', tabs: ['Agenda', 'Notas', 'Correos', 'Sócrates'], sub: 'Tu vida académica y el tiempo real que te queda' },
    { id: 'nessera', n: 'Nessera', icono: 'nessera', tabs: ['Salud', 'Finanzas'], sub: 'Cuerpo, mente, hábitos, teléfono, fotos y finanzas' },
    { id: 'mona', n: 'MONA', icono: 'chat', tabs: ['Chat', 'Agentes', 'Mapa vivo', 'Conexiones', 'Sistema'], sub: 'La orquestadora y sus agentes' },
    { id: 'othos', n: 'Othos', icono: 'othos', tabs: ['Proyectos', 'Huerto', 'Para revisar', 'Año'], sub: 'Tus proyectos, fechas, hitos y riesgos' },
    { id: 'metis', n: 'Metis', icono: 'metis', tabs: ['Estado', 'Conexiones', 'Bandeja', 'Mensajes'], sub: 'Busca cada hora los datos del mundo exterior' },
    { id: 'ajustes', n: 'Ajustes', icono: 'ajustes', tabs: [], sub: 'Preferencias' }
  ];
  const EST = { vivo: 'En vivo', parcial: 'Parcial', diseno: 'Solo diseño', falla: 'Con falla' };
  const COLG = { g1: '#b9a7ff', g2: '#7aa7ff', g3: '#f0a860', g4: '#4cc38a', g5: '#ff9fb4', g6: '#d6d6e0' };
  let _i = 0;
  const R6 = window.R6, P = R6.p;

  /* ---------- piezas ---------- */
  const chip = (k, t) => `<b class="est est-${k}"><i></i>${t}</b>`;
  const cab = (t, s, nota) => { _i = 0; return `<header class="cab cas" style="--i:0"><div><h2>${t}</h2><p>${s}</p></div><span class="ej-g">${nota || 'Datos de ejemplo'}</span></header>`; };
  const bl = (c, t, html, cl = '') => `<section class="bl cas ${cl}" style="--c:${c};--i:${++_i}">${t ? `<h3>${t}</h3>` : ''}${html}</section>`;
  const malla = (...b) => `<div class="malla">${b.join('')}</div>`;
  const barra = (v, cl = '') => `<div class="barra-u ${cl}"><i style="--v:${v}"></i></div>`;
  const cif = (n, u, etq, v, pie, cl = '') => {
    const cuenta = typeof n === 'number' && Number.isInteger(n);
    return `<div class="cif ${cl}"><div class="num"><b ${cuenta ? `data-cuenta="${n}"` : ''}>${n}</b><small>${u}</small></div><span>${etq}</span>${v != null ? barra(v) : ''}${pie ? `<em>${pie}</em>` : ''}</div>`;
  };
  const fl = (h, t, s, x = '') => `<div class="fl">${h ? `<time>${h}</time>` : ''}<span class="fl-t">${t}${s ? `<small>${s}</small>` : ''}</span>${x}</div>`;
  const barras = (rows) => `<ul class="barras">${rows.map(([n, v, t]) => `<li><span>${n}</span>${barra(v)}<b>${t}</b></li>`).join('')}</ul>`;
  const cols = (vals, labs, hoy, tips) => `<div class="cols ${tips ? 'con-tip' : ''}"><span class="guias" aria-hidden="true"><u></u><u></u><u></u></span>${vals.map((v, k) => `<div class="${hoy === k ? 'hoy' : ''}" ${tips ? `tabindex="0" aria-label="${labs[k]}: ${tips[k]}"` : ''}><i style="--v:${v}"></i><span>${labs[k]}</span>${tips ? `<b class="col-tip">${tips[k]}</b>` : ''}</div>`).join('')}</div>`;
  const p7 = (a) => `<span class="p7">${a.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>`;
  const btn = (t, cl = '') => `<button class="bt ${cl}">${t}</button>`;
  const aviso = (t, k = 'falla') => `<div class="aviso aviso-${k}"><i></i><span>${t}</span></div>`;

  /* avatar de píxeles: dibujo simétrico generado con el nombre (original, sin IA) */
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function avatar(nombre, g, px = 4) {
    const N = 7, h = hash(nombre), col = COLG[g] || '#ccc'; let r = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < 4; x++) {
      const on = ((h >> ((y * 4 + x) % 30)) & 1) || (x === 3 && y > 0 && y < 6) || (y === 6 && x === 3);
      if (!on) continue;
      r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      if (x < 3) r += `<rect x="${N - 1 - x}" y="${y}" width="1" height="1"/>`;
    }
    return `<svg class="av-px" viewBox="0 0 ${N} ${N}" width="${N * px}" height="${N * px}" shape-rendering="crispEdges" fill="${col}" aria-hidden="true">${r}<g fill="#10101a"><rect x="2" y="2" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/></g></svg>`;
  }

  /* ================== AXIOMA ================== */
  function axiomaAgenda() {
    return cab('Agenda', 'Lo que vence y lo que viene, ordenado por urgencia.') + malla(
      bl(4, 'Próxima entrega', cif('Hoy', '', 'Cálculo · Tarea 3', .95, 'vence a las 18:00')),
      bl(4, 'Semana del semestre', cif(15, ' de 18', 'semanas', .83, 'quedan 3 semanas')),
      bl(4, 'Tiempo libre hoy', cif('5 h 40', '', 'después de clases y entregas', .42, 'sin contar el sueño')),
      bl(7, 'Calendario', P.filtros() + P.calendario(), 'fila2'),
      bl(5, 'Hoy',
        fl('08:15', 'Clase · Física', 'Sala B-204', chip('ok', 'Listo')) +
        fl('15:00', 'Estudiar · Cálculo', 'Bloque de 90 min', '') +
        fl('18:00', 'Entrega · Cálculo Tarea 3', 'Informe en LaTeX', chip('urg', 'Vence hoy')) +
        fl('20:30', 'Grupo de estudio', 'Falta aprobar el aviso', chip('pend', 'Falta tu Sí')) +
        fl('22:00', 'Revisar correos', 'MONA los ordena antes', '')),
      bl(5, 'Días para estudiar', P.rango()),
      bl(7, 'Entregas que vienen',
        fl('Hoy', 'Cálculo · Tarea 3', 'Informe en LaTeX', chip('urg', 'Vence hoy')) +
        fl('Jue 17', 'Programación · Entrega 2', 'Módulo de búsqueda', chip('pend', '8 días')) +
        fl('Vie 18', 'Huerto · Propuesta', 'Entrega del equipo', chip('info', '9 días')) +
        fl('Mié 23', 'Física · Examen', '', chip('info', '14 días'))),
      bl(5, 'Horas de estudio por ramo', barras([['Cálculo', .9, '9 h'], ['Estadística', .6, '6 h'], ['Programación', .45, '4 h'], ['Física', .35, '3 h']]))
    );
  }
  function axiomaNotas() {
    const c = [['Física', '5,6', .77, 'Examen · 23 dic'], ['Cálculo II', '5,2', .65, 'Tarea 3 · hoy'], ['Estadística', '6,1', .85, 'Informe final · 21 dic'],
      ['Programación', '5,5', .75, 'Entrega 2 · 17 dic'], ['Planificación', '5,6', .77, 'Control 2 · enero'], ['Historia del Arte', '6,0', .83, 'Ensayo entregado']];
    return cab('Notas', 'Cómo vas en cada ramo y qué viene.') + malla(
      ...c.map(([n, v, b, p]) => bl(4, n, cif(v, '', 'promedio actual', b, p))),
      bl(7, 'Promedio general por mes', cols([.6, .66, .7, .72, .78], ['Ago', 'Sep', 'Oct', 'Nov', 'Dic'], 4)),
      bl(5, 'Qué nota necesito', cif('4,3', '', 'en el examen de Física para aprobar con 4,0', .55, 'cálculo de ejemplo'))
    );
  }
  function axiomaCorreos() {
    const m = [['Profesor Física', 'Corrección de la prueba 2', 'hace 20 min', chip('pend', 'Falta tu Sí')], ['Grupo de estudio', 'Lista de entregas P3', 'hace 2 h', chip('ok', 'Ayla respondió')],
      ['Aula virtual', 'Nueva calificación en Cálculo', 'hace 3 h', chip('info', 'Informativo')], ['Equipo Huerto', 'Reunión del jueves', 'ayer', chip('pend', 'Falta tu Sí')], ['Biblioteca', 'Préstamo por vencer', 'ayer', chip('info', 'Informativo')]];
    return cab('Correos', 'Ayla los filtra; nada sale sin tu Sí.') + malla(
      bl(7, 'Bandeja', m.map(([a, s, h, x], k) => `<div class="fl ${k === 0 ? 'sel' : ''}"><span class="fl-t"><b>${a}</b><small>${s}</small></span><time class="der">${h}</time>${x}</div>`).join('')),
      bl(5, 'Borrador de MONA', `<p class="cita">«Hola profe, gracias por la corrección. ¿Podría revisar el punto 3b de la pauta? Creo que hay una diferencia de aritmética.»</p>` + `<div class="fila-bt">${btn('Enviar con tu Sí', 'prim')}${btn('Editar')}${btn('Descartar')}</div><p class="peq">No sale hasta que digas que sí.</p>`),
      bl(4, 'Filtrados esta semana', cif(126, '', 'correos leídos por Ayla', .8, '110 informativos y 16 con acción')),
      bl(4, 'Borradores listos', cif(4, '', 'esperan tu Sí', .4, 'ninguno se envía solo')),
      bl(4, 'Tiempo ahorrado', cif('2 h 10', '', 'esta semana', .55, 'estimación de ejemplo'))
    );
  }
  function axiomaSocrates() {
    const barrasMic = Array.from({ length: 24 }, (_, k) => 10 + ((k * 37) % 23)).map(h => `<i style="--v:${h / 36}"></i>`).join('');
    return cab('Sócrates', 'Conversa por voz y hace de profe en clase.', 'Estados de ejemplo') + malla(
      bl(8, '', `<div class="lamp-w" data-s="espera"><div class="lampara"><b class="lamp-t">ESPERA</b></div><div class="mic">${barrasMic}</div>
        <div class="seg seg-s" role="tablist" aria-label="Estado de Sócrates (simulado)">${['espera', 'escuchando', 'hablando', 'silenciado', 'error'].map(s => `<button role="tab" aria-selected="${s === 'espera'}" data-acc="sstate" data-v="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div>
        <p class="peq">Los botones simulan los 5 estados; con el micrófono real, la barra seguirá el sonido.</p></div>`, 'bl-lamp'),
      bl(4, 'Cuadernos', ['Física', 'Cálculo II', 'Estadística', 'Programación'].map((n, k) => fl('', n, ['12 clases', '10 clases', '9 clases', '8 clases'][k], '')).join('') + `<div class="fila-bt">${btn('Abrir pizarra')}${btn('Grabar clase')}</div>`),
      bl(7, 'Últimas clases',
        fl('Mar', 'Física · clase 12', 'Resumen y 6 preguntas', chip('ok', 'Lista')) +
        fl('Lun', 'Cálculo · clase 10', 'Resumen y 4 preguntas', chip('ok', 'Lista')) +
        fl('Vie', 'Estadística · clase 9', 'Falta el audio', chip('pend', 'Sin audio'))),
      bl(5, 'Preguntas de práctica', cif(18, '', 'preguntas para repasar', .45, '6 acertadas esta semana'))
    );
  }

  /* ================== NESSERA ================== */
  function nesseraSalud() {
    const q = (document.documentElement.dataset.reducir === '1' ? '&reducir=1' : '') + `&tema=${document.documentElement.dataset.tema === 'dia' ? 'dia' : 'noche'}`;
    return `<iframe class="salud-if" src="salud/index.html?embed=1${q}" title="Nessera · Salud: pestañas Cuerpo y Mente"></iframe>`;
  }
  /* «Reducir movimiento» y el modo día/noche de la maqueta también llegan al tablero de Salud */
  const aSalud = (m) => document.querySelectorAll('.salud-if').forEach((f) => f.contentWindow && f.contentWindow.postMessage(m, location.origin === 'null' ? '*' : location.origin));
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.attributeName === 'data-reducir') aSalud({ salud: 'reducir', si: document.documentElement.dataset.reducir === '1' });
    if (m.attributeName === 'data-tema') aSalud({ salud: 'tema', t: document.documentElement.dataset.tema === 'dia' ? 'dia' : 'noche' });
  })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-reducir', 'data-tema'] });
  /* si se cambia el modo desde adentro de Salud, la maqueta entera lo sigue */
  addEventListener('message', (e) => {
    const f = [...document.querySelectorAll('.salud-if')].find((x) => x.contentWindow === e.source);
    if (!f || !e.data || e.data.salud !== 'tema' || (e.data.t !== 'dia' && e.data.t !== 'noche')) return;
    if (document.documentElement.dataset.tema !== e.data.t && window.R6 && R6.ponerTema) R6.ponerTema(e.data.t);
  });
  /* Finanzas es su propio tablero (finanzas/index.html), hermano de Salud; usa el mismo puente (clase salud-if) para el tema, «Reducir movimiento» y el velo */
  function nesseraFinanzas() {
    const q = (document.documentElement.dataset.reducir === '1' ? '&reducir=1' : '') + `&tema=${document.documentElement.dataset.tema === 'dia' ? 'dia' : 'noche'}`;
    return `<iframe class="salud-if finanzas-if" src="finanzas/index.html?embed=1${q}" title="Nessera · Finanzas: capital, registrar, bancos, deuda, recurrentes y metas"></iframe>`;
  }
  /* ================== MONA ================== */
  function monaAgentes() {
    const ag = window.AGENTES || [], gr = window.GRUPOS_AGENTES || [];
    const hist = ag.map(a => `<button class="hist" data-acc="agente" data-id="${a.id}" aria-label="${a.n}: ${EST[a.e]}"><span class="anillo est-${a.e}">${avatar(a.n, a.g, 5)}</span><span>${a.n}</span></button>`).join('');
    const grupos = gr.map((g, k) => bl(4, g.n, ag.filter(a => a.g === g.id).map(a => `<button class="fl fl-ag" data-acc="agente" data-id="${a.id}">${avatar(a.n, a.g, 3)}<span class="fl-t"><b>${a.n}</b><small>${a.corto}</small></span>${chip(a.e, EST[a.e])}</button>`).join('')));
    return cab('Agentes', 'Toca uno para ver qué hace y cómo está.', 'Estados de ejemplo') + `<div class="hist-fila cas" style="--i:1">${hist}</div>` + malla(...grupos) + `<aside class="ag-det" hidden></aside>`;
  }
  function agenteDetalle(id) {
    const a = (window.AGENTES || []).find(x => x.id === id); if (!a) return '';
    return `<div class="ag-cab"><span class="anillo est-${a.e}">${avatar(a.n, a.g, 6)}</span><div><h3>${a.n}</h3>${chip(a.e, EST[a.e])}</div><button class="btn-ic" data-acc="cerrar-ag" aria-label="Cerrar">✕</button></div>
      <p class="ag-corto">${a.corto}</p><h4>Cómo se entiende</h4><p>${a.ejemplo}</p><h4>Qué hace</h4><p>${a.rol}</p>${a.id === 'gradiant' ? P.gradiant() : ''}
      <div class="fila-bt">${btn('Ajustes del agente')}${btn('Ver su actividad')}</div>`;
  }
  function monaMapa() {
    const ag = window.AGENTES || [], gr = window.GRUPOS_AGENTES || [];
    const CX = 600, CY = 330, RX = 290, RY = 160; let lineas = '', pills = '', nodos = '';
    gr.forEach((g, k) => {
      const ang = (-90 + k * 60) * Math.PI / 180, gx = CX + RX * Math.cos(ang), gy = CY + RY * Math.sin(ang);
      const miembros = ag.filter(a => a.g === g.id && a.id !== 'mona'), n = miembros.length, w = g.n.length * 8.6 + 24, col = COLG[g.id];
      lineas += `<line x1="${CX}" y1="${CY}" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}" class="ln-g"/>`;
      pills += `<g><rect x="${(gx - w / 2).toFixed(1)}" y="${(gy - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" class="pill-f"/><rect x="${(gx - w / 2).toFixed(1)}" y="${(gy - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-opacity=".55"/><text x="${gx.toFixed(1)}" y="${(gy + 4).toFixed(1)}" class="t-g" text-anchor="middle" fill="${col}">${g.n.toUpperCase()}</text></g>`;
      miembros.forEach((a, j) => {
        const off = (j - (n - 1) / 2) * (n > 3 ? .55 : .7), rr = 105 + (j % 2) * 34;
        const nx = gx + rr * 1.3 * Math.cos(ang + off), ny = gy + rr * .78 * Math.sin(ang + off);
        lineas += `<line x1="${gx.toFixed(1)}" y1="${gy.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" class="ln-n"/>`;
        nodos += `<g class="nd est-${a.e}" data-acc="agente" data-id="${a.id}" tabindex="0" role="button" aria-label="${a.n}: ${EST[a.e]}"><circle class="hit" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="16"/><circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="9"/><text x="${nx.toFixed(1)}" y="${(ny + 25).toFixed(1)}" text-anchor="middle">${a.n}</text></g>`;
      });
    });
    const svg = `<svg class="mapa" viewBox="0 30 1200 610" role="img" aria-label="Mapa de los agentes agrupados"><g>${lineas}</g><g class="centro-m"><circle class="pulso" cx="${CX}" cy="${CY}" r="30"/><circle cx="${CX}" cy="${CY}" r="30" class="c-m"/><text x="${CX}" y="${CY + 4}" text-anchor="middle" class="t-m">MONA</text></g>${pills}${nodos}</svg>`;
    return cab('Mapa vivo', 'Quién está conectado con quién; el color es el estado.', 'Estados de ejemplo') +
      malla(bl(12, '', svg + `<div class="leyenda-m">${Object.keys(EST).map(k => chip(k, EST[k])).join('')}</div>`, 'bl-mapa')) + `<aside class="ag-det" hidden></aside>`;
  }
  function monaConexiones() {
    const c = [['WhatsApp', 'responde con Claude Haiku primero', 'hace 2 min', chip('vivo', 'En vivo')], ['Voz web', 'Sócrates', 'hace 1 h', chip('vivo', 'En vivo')], ['Euclides', 'esta app', 'ahora', chip('vivo', 'En vivo')], ['Avisos ntfy', 'al teléfono', 'hace 40 min', chip('vivo', 'En vivo')]];
    return cab('Conexiones', 'Las puertas por donde hablas con MONA y ella contigo.') + malla(
      bl(8, 'Canales', c.map(([n, s, h, x]) => `<div class="fl"><span class="fl-t"><b>${n}</b><small>${s}</small></span><time class="der">último mensaje ${h}</time>${x}</div>`).join('')),
      bl(4, 'Mensajes atendidos hoy', cif(38, '', 'entre los 4 canales', .6, 'mira los atendidos, no solo «activo»')),
      bl(7, 'Mensajes por canal esta semana', barras([['WhatsApp', .8, '142'], ['Euclides', .55, '98'], ['Voz web', .3, '54'], ['Avisos ntfy', .2, '36']])),
      bl(5, 'Última falla', aviso('WhatsApp estuvo caído dos horas; ya está arreglado (ejemplo).', 'info'))
    );
  }
  function monaSistema() {
    return cab('Sistema', 'El servidor, el relevo de modelos y el freno de gasto.') + malla(
      bl(4, 'El servidor', `<div class="srv-g"><i class="latido"></i><b>En línea</b></div><p class="peq">Corre las 24 horas. Tess vigila que viva y si estás presente.</p><div class="fila-bt">${btn('Ver registro')}</div>`),
      bl(8, 'Relevo de modelos', `<div class="cadena"><div class="paso on"><b>Claude</b><small>responde ahora</small></div><i></i><div class="paso"><b>Antigravity</b><small>si Claude falla</small></div><i></i><div class="paso"><b>Respaldo</b><small>último recurso</small></div></div><p class="peq">Cada respuesta dice qué motor la dio.</p>`),
      bl(7, 'Madonna', P.madonna(), 'fila2'),
      bl(5, 'Freno de gasto', cif(12, ' %', 'del tope mensual', .12, 'aviso a los 20 %, corte a los 40 %')),
      bl(5, 'Disco del servidor', P.disco()),
      bl(7, 'Modelos usados hoy', barras([['Claude', .72, '72 %'], ['Antigravity', .2, '20 %'], ['Respaldo', .08, '8 %']])),
      bl(5, 'Esta pantalla', `<div class="fl"><span class="fl-t">Modo día<small>Fondo claro, mismo verde</small></span>${R6.botonTema()}</div><div class="fl"><span class="fl-t">Reducir movimiento<small>Apaga las animaciones</small></span><button class="sw" role="switch" aria-checked="false" aria-label="Reducir movimiento" data-acc="reducir"><i></i></button></div><div class="fl"><span class="fl-t">Versión<small>Maqueta de Euclides · tema Base</small></span></div>`),
      bl(12, 'Registro de hoy', fl('09:41', 'Mensaje atendido', 'WhatsApp · Claude', '') + fl('09:12', 'Relevo a Antigravity', 'Claude tardó más de lo normal', '') + fl('08:00', 'Resumen de la mañana', 'Enviado por ntfy', ''))
    );
  }

  /* ================== OTHOS ================== */
  function othosProyectos() {
    const p = [['Huerto', .62, 'Reunión del equipo · jueves', chip('pend', 'Riesgo medio')], ['Euclides', .38, 'Pantalla MONA aprobada', chip('ok', 'En camino')], ['Agencia web (ejemplo)', .5, 'Segunda página publicada', chip('ok', 'En camino')], ['Viaje de febrero', .8, 'Reservar alojamiento', chip('urg', 'Vence pronto')]];
    return cab('Proyectos', 'Avance, próximo hito y riesgo de cada uno.') + malla(
      ...p.map(([n, v, h, x]) => bl(6, n, `<div class="fila-b">${cif(Math.round(v * 100), ' %', 'de avance', v, h)}${x}</div>`)),
      bl(7, 'Esta semana',
        fl('Ayer', 'Euclides · Revisar la maqueta recorrible', '', chip('ok', 'Listo')) +
        fl('Hoy', 'Huerto · Definir el precio del riego', '', chip('pend', 'En curso')) +
        fl('Vie', 'Agencia · Texto de la portada', '', chip('info', 'Por empezar')) +
        fl('Sáb', 'Viaje · Comprar pasajes', '', chip('urg', 'Vence pronto'))),
      bl(5, 'Riesgos abiertos', cif(3, '', 'sin resolver', .3, 'uno de ellos con fecha límite')),
      bl(7, 'Subir un archivo', P.subir()),
      bl(5, 'Borrar un proyecto', P.borrar())
    );
  }
  function othosHuerto() {
    return cab('Huerto', 'Resumen semanal del Secretario del equipo.') + malla(
      bl(4, 'Días al próximo hito', cif(9, ' días', 'Entrega de la propuesta', .55, 'viernes 18 de diciembre')),
      bl(4, 'Tareas del equipo', cif(7, ' de 12', 'terminadas esta semana', .58, '5 siguen abiertas')),
      bl(4, 'Canteros', cif(5, ' de 8', 'plantados', .62, 'faltan los de tomate')),
      bl(7, 'Hitos', fl('Hecho', 'Presupuesto del huerto', '', chip('ok', 'Listo')) + fl('Hecho', 'Prueba de suelo', '', chip('ok', 'Listo')) + fl('Jueves', 'Reunión del equipo', 'Definir el precio del riego', chip('pend', 'Próximo')) + fl('18 dic', 'Entrega de la propuesta', '', '')),
      bl(5, 'Riesgos', aviso('El precio del riego no cuadra todavía.', 'pend') + aviso('Las semillas de tomate llegan el lunes.', 'info')),
      bl(6, 'Avance por línea', barras([['Tierra', .7, '70 %'], ['Riego', .4, '40 %'], ['Semillas', .25, '25 %'], ['Aportes', .55, '55 %']])),
      bl(6, 'Nota del Secretario', `<p class="cita">«El precio del riego sigue sin cuadrar. Propongo cotizar en dos ferreterías antes del jueves.»</p><div class="fila-bt">${btn('Aprobar con tu Sí', 'prim')}${btn('Pedir otra opción')}</div>`),
      bl(12, 'Hora para la reunión del jueves', P.reunion())
    );
  }
  function othosRevisar() {
    const l = [['Informe de Programación · Entrega 2', 'Hecho por MONA, falta tu lectura'], ['Cartel del huerto', 'Versión 3 lista'], ['Carta de presentación', 'Falta la firma'], ['Página de la agencia', 'Texto de la portada']];
    return cab('Para revisar', 'Lo que los agentes terminaron y espera tu mirada.') + malla(
      bl(12, 'En espera', l.map(([a, b], k) => `<div class="fl"><span class="fl-t"><b>${a}</b><small>${b}</small></span>${btn('Revisar', k === 0 ? 'prim' : '')}</div>`).join('')),
      bl(6, 'Revisadas esta semana', cif(7, '', 'entregas que aprobaste', .7, '2 con cambios')),
      bl(6, 'Tiempo medio de revisión', cif('1 h 20', '', 'desde que quedan listas', .4, 'ejemplo'))
    );
  }

  function othosAnio() {
    return cab('Año', 'Tu 2026 en cuatro montañas. Toca una para abrirla.') + malla(
      bl(12, '', P.anio()),
      bl(6, 'Lo mejor del año', fl('Nov', 'Mejor mes de sueño', '7 h 25 en promedio', '') + fl('Oct', 'Presupuesto del huerto', 'aprobado por el grupo', '') + fl('Sep', 'Racha más larga', '21 días seguidos', '')),
      bl(6, 'Lo que queda', fl('Dic', 'Exámenes de Física y Estadística', 'quedan 2', chip('pend', 'Pronto')) + fl('Dic', 'Propuesta de Huerto', 'viernes 18', chip('info', '9 días')) + fl('Ene', 'App de Euclides en el teléfono', 'falta el .apk', ''))
    );
  }

  /* ================== METIS ================== */
  function metisEstado() {
    const r = [['Gmail', .9, 'hace 12 min', 'ok'], ['Google Calendar', .85, 'hace 12 min', 'ok'], ['Aula virtual', .3, 'hace 5 h', 'falla'], ['Notion', .88, 'hace 12 min', 'ok'], ['Google Drive', .8, 'hace 14 min', 'ok'], ['GitHub', .86, 'hace 12 min', 'ok']];
    return cab('Estado', 'Metis va a buscar los datos cada hora.', 'Datos de ejemplo') + malla(
      bl(4, 'Conexiones', cif(24, '', 'en total', null, '12 son las principales')),
      bl(4, 'Con datos al día', cif(10, ' de 12', 'principales', .83, 'la última vuelta fue hace 12 min')),
      bl(4, 'Con falla', cif(2, '', 'sin datos nuevos', .17, 'según el último informe', 'falla')),
      bl(12, 'Camiones de hoy', r.map(([n, v, h, e]) => `<div class="carril"><span class="c-n">${n}</span><div class="via"><span class="cam ${e}" style="--v:${v}"><svg viewBox="0 0 12 7" width="36" height="21" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h8v5H0zM8 2h3v3H8z"/><circle cx="2.5" cy="6" r="1"/><circle cx="9" cy="6" r="1"/></svg></span></div><span class="c-h">${h}</span>${chip(e === 'ok' ? 'vivo' : 'falla', e === 'ok' ? 'Al día' : 'Sin datos')}</div>`).join(''))
    );
  }
  function metisConexiones() {
    const c = [['Gmail', 'Correos'], ['Google Calendar', 'Agenda'], ['Google Drive', 'Archivos'], ['Notion', 'Páginas'], ['GitHub', 'Repositorios'], ['cuaderno de IA', 'Cuadernos'], ['Aula virtual', 'Notas y avisos'], ['Canva', 'Diseños'], ['Obsidian', 'Bóveda'], ['ntfy', 'Avisos'], ['OneDrive', 'Documentos'], ['Spotify', 'Música']];
    return cab('Conexiones', 'Las 12 principales; las otras 12 no se muestran aquí.', 'Datos de ejemplo') + malla(
      bl(12, '', c.map(([n, s], k) => `<div class="fl"><span class="fl-t"><b>${n}</b><small>${s}</small></span><time class="der">${k === 6 ? 'hace 5 h' : 'hace 12 min'}</time>${chip(k === 6 || k === 11 ? 'falla' : 'vivo', k === 6 || k === 11 ? 'Sin datos' : 'Al día')}</div>`).join(''), 'dos-col'),
      bl(12, 'Vueltas de hoy', cols([.9, .9, .9, .9, .9, .5, .9, .9, .5, .9, .9, .9], ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'], 4) + `<p class="peq">Cada columna es una vuelta por hora; las bajas son vueltas con fallas.</p>`)
    );
  }

  function metisBandeja() {
    return cab('Bandeja', 'Todos tus chats en un lugar. Metis redacta; nada sale sin tu Sí.') + malla(
      bl(12, '', P.bandeja()),
      bl(4, 'Sin responder', cif(5, '', 'entre los 4 canales', .5, '2 de ellos son grupos')),
      bl(4, 'Borradores listos', cif(3, '', 'esperan tu Sí', .3, 'ninguno sale solo')),
      bl(4, 'Canales', cif(4, '', 'WhatsApp, Instagram, correo y X', 1, 'X necesita tu cuenta'))
,
      bl(7, 'Respuestas por día', cols([.4, .7, .5, .9, .3, .2, .1], ['L', 'M', 'M', 'J', 'V', 'S', 'D'], 3, ['4', '7', '5', '9', '3', '2', '1'])),
      bl(5, 'Reglas de Metis', fl('', 'Nada sale sin tu Sí', 'en los 4 canales', chip('ok', 'Siempre')) + fl('', 'Grupos', 'solo si te nombran', '') + fl('', 'Profesores', 'borrador formal, con saludo y firma', ''))
    );
  }

  /* ================== AJUSTES ================== */
  function ajustes() {
    const f = (n, s, acc, on) => `<div class="fl"><span class="fl-t">${n}<small>${s}</small></span><button class="sw" role="switch" aria-checked="${!!on}" aria-label="${n}" ${acc ? `data-acc="${acc}"` : 'data-acc="sw"'}><i></i></button></div>`;
    const ag = (window.AGENTES || []).slice(0, 8).map(a => f(a.n, a.corto, 'sw', a.e !== 'diseno')).join('');
    return cab('Ajustes', 'Cómo se ve y cómo se comporta Euclides.', 'Maqueta') + malla(
      bl(6, 'Apariencia', f('Reducir movimiento', 'Apaga las animaciones', 'reducir', false) + f('Modo discreto', 'Oculta las cifras de Finanzas', 'sw', false) + `<div class="fl"><span class="fl-t">Modo día<small>Fondo claro, mismo verde</small></span>${R6.botonTema()}</div>`),
      bl(6, 'Avisos', f('Campana «Requiere tu Sí»', 'Con número en la barra', 'sw', true) + f('Avisos al teléfono (ntfy)', 'Solo lo urgente', 'sw', true) + f('Resumen de la mañana', 'A las 8:00', 'sw', false)),
      bl(12, 'Un ajuste por agente', `<div class="dos-col">${ag}</div><p class="peq">Se muestran 8 de los 21 agentes. Cada uno tendrá encendido, permisos y límite de gasto.</p>`)
    );
  }

  function metisMensajes() {
    const l = [['Mika · resumen de hoy', '3 chats leídos, 1 consulta lista', chip('ok', 'Lista')], ['Grupo Huerto', '14 mensajes nuevos', chip('info', 'Leído')], ['Grupo de Cálculo', 'Pregunta sobre la Tarea 3', chip('pend', 'Falta tu Sí')], ['Familia', 'Viaje de febrero: fechas', chip('pend', 'Falta tu Sí')]];
    return cab('Mensajes', 'Mika lee tus chats y prepara las consultas.') + malla(
      bl(5, 'Chats', l.map(([a, b, x], k) => `<div class="fl ${k === 2 ? 'sel' : ''}"><span class="fl-t"><b>${a}</b><small>${b}</small></span>${x}</div>`).join('')),
      bl(7, 'Consulta preparada', `<p class="cita">«Tus compañeros preguntan si la Tarea 3 se entrega en LaTeX o en Word. El profesor dijo LaTeX en la clase 11.»</p><div class="fila-bt">${btn('Responder con tu Sí', 'prim')}${btn('Ignorar')}</div><p class="peq">Mika no responde por ti.</p>`),
      bl(4, 'Chats leídos hoy', cif(9, '', 'por Mika', .7, '3 con consulta')),
      bl(4, 'Consultas listas', cif(3, '', 'esperan tu Sí', .3, 'ninguna sale sola')),
      bl(4, 'Ruido ignorado', cif(14, '', 'mensajes de grupos silenciados', .9, 'no te los muestra'))
    );
  }

  const MAPA = {
    axioma: [axiomaAgenda, axiomaNotas, axiomaCorreos, axiomaSocrates],
    nessera: [nesseraSalud, nesseraFinanzas],
    mona: [null, monaAgentes, monaMapa, monaConexiones, monaSistema],
    othos: [othosProyectos, othosHuerto, othosRevisar, othosAnio],
    metis: [metisEstado, metisConexiones, metisBandeja, metisMensajes],
    ajustes: [ajustes]
  };
  window.PANTALLAS = {
    destinos: DESTINOS,
    render(dest, tab) { const f = (MAPA[dest] || [])[tab]; return f ? f() : ''; },
    agenteDetalle
  };
})();
