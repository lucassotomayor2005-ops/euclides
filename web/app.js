/* Maqueta recorrible de Euclides (tema «Base», nombre provisorio): riel de 5 grupos, chat de MONA y pantallas de ejemplo.
   Todo dato es de EJEMPLO. index.html define window.FAMILIA; pantallas.js define window.PANTALLAS. */
(function () {
  'use strict';
  const F = window.FAMILIA;
  const Q = new URLSearchParams(location.search);
  const SOLO = Q.get('solo');                       // 'pc' | 'movil' | null (vista doble)
  const ESTADO = Q.get('estado') || 'inicio';       // 'inicio' | 'texto' | 'curso'
  const ABRIR = (Q.get('abrir') || '').split(',').filter(Boolean); // mas, modelo, campana, hoja, cajon
  const IR = Q.get('ir') || 'mona', TI = +(Q.get('t') || 0), AG = Q.get('ag');
  const TAB = Q.get('tab') || 'panel';              // 'panel' | 'memoria'
  const MODELO = Q.get('modelo') || 'claude';       // 'claude' | 'anti'
  const FIN = Q.get('fin') === '1';                 // estado final, sin animación (para las imágenes)
  const R6 = window.R6;                             // ronda 6: orbe de MONA, día/noche, plan, voz… (r6-base.js)
  const PLAN = Q.get('plan'), VOZ = Q.get('voz') === '1', PILA = Q.get('pila') === '1', FOCO = Q.get('foco') === '1', FONDO = Q.get('fondo'), ESF = Q.get('esfuerzo');
  if (FIN) document.documentElement.dataset.reducir = '1';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.dataset.reducir = '1';

  /* ---------- íconos ---------- */
  const I = {
    // íconos propios del proyecto (24 × 24, trazo de 1,5)
    lateral: '<g stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 4v16"/></g>',
    lateralD: '<g stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M14.5 4v16"/></g>',
    buscarN: '<g stroke-width="1.5"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></g>',
    asa: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',   // seis puntos para arrastrar (hecho a mano)
    mas: '<path d="M12 5v14M5 12h14"/>',
    mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11v1a6 6 0 0 0 12 0v-1M12 18v3"/>',
    onda: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    enviar: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    parar: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
    campana: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',
    buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    artifact: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    proyecto: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    plugin: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    memoria: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    telefono: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    abajo: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    clip: '<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
    codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
    axioma: '<path d="M3 9l9-5 9 5-9 5zM7 12v5c0 1 2.5 2.5 5 2.5s5-1.5 5-2.5v-5"/>',
    nessera: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    othos: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    metis: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7.5 7.5l3.5 9M16.5 7.5L13 16.5M8 6h8"/>',
    ajustes: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };
  const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

  /* ---------- mascotas en píxeles (originales, hechas de cuadraditos) ---------- */
  const MAPAS = {
    mona: `
.....aaaa.....
....aaaaaa....
....oooooo....
..oobbbbbboo..
.obbbbbbbbbbo.
.obbhhbbbbbbo.
obbbbbbbbbbbbo
obbeebbbbeebbo
obbeebbbbeebbo
obpbbbbbbbbpbo
.obbbbooobbbo.
.obbbbbbbbbbo.
..oobbbbbboo..
....oooooo....`,
    claude: `
..............
...oooooooo...
..oaaaaaaaao..
..oaaaaaaaao..
.ooaeeaaeeaoo.
.oaaeeaaeeaao.
.ooaaaaaaaaoo.
..oaaaaaaaao..
..oaaaaaaaao..
...oo.oo.oo...
...oo.oo.oo...`,
    gemini: `
.....11.....
.....11.....
....1111....
....1111....
..11111111..
111111111111
222222222222
..22222222..
....2222....
....2222....
.....22.....
.....22.....`,
    anti: `
...oooooo...
..obbbbbbo..
.obvvvvvvbo.
.obvvvvvvbo.
.obbbbbbbbo.
..obbbbbbo..
...oobboo...
....o..o....`
  };
  function sprite(clave, px, cls = '') {
    const filas = MAPAS[clave].trim().split('\n').map(r => r.trim());
    const w = Math.max(...filas.map(r => r.length)), h = filas.length, pal = F.paletas[clave];
    let cuerpo = '', ojos = '';
    filas.forEach((r, y) => [...r.padEnd(w, '.')].forEach((c, x) => {
      if (c === '.' || !pal[c]) return;
      const rect = `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
      if (c === 'e') ojos += rect; else cuerpo += rect;
    }));
    return `<svg class="sprite sp-${clave} ${cls}" viewBox="0 0 ${w} ${h}" width="${w * px}" height="${h * px}" shape-rendering="crispEdges" aria-hidden="true"><g>${cuerpo}</g><g class="ojos">${ojos}</g></svg>`;
  }
  const mascotaModelo = (px) => `<span class="mm mm-claude">${sprite('claude', px)}</span><span class="mm mm-anti">${sprite('anti', px)}${sprite('gemini', Math.max(2, px - 1))}</span>`;

  /* ---------- datos de EJEMPLO ---------- */
  const PD = window.PANTALLAS;
  const CHATS = {
    carpetas: [
      ['Euclides', [['Maqueta de Euclides', 1], ['Chat de MONA con relevo'], ['Vincular la app al servidor']]],
      ['Huerto', [['Cartel del huerto'], ['Presupuesto del huerto']]],
      ['Universidad', [['Física · guía P3'], ['Cálculo · Tarea 3']]],
      ['Sistema MONA', [['Revisar las skills'], ['Memoria y GitHub'], ['Agentes del servidor']]],
      ['Familia', [['Viaje de febrero']]]
    ],
    pc: [
      ['mi-proyecto', [['Maqueta de Euclides', 1], ['Chat de MONA con relevo'], ['Vincular la app al servidor']]],
      ['HUERTO', [['Cartel del huerto']]],
      ['Estudios', [['Física · guía P3'], ['Cálculo · Tarea 3']]]
    ]
  };
  const NAV_IZQ = [['artifact', 'Artifacts', 8], ['proyecto', 'Proyectos', 5], ['plugin', 'Plugins', 12], ['reloj', 'Programadas', 4], ['buscarN', 'Buscar', null]];
  const ORDEN_K = 'euclides.navIzq';   // el orden que el usuario deja arrastrando se guarda en el navegador
  function navOrdenado() {
    let o = null; try { o = JSON.parse(localStorage.getItem(ORDEN_K) || 'null'); } catch (e) { o = null; }
    if (!Array.isArray(o)) return NAV_IZQ;
    const pos = (k) => { const i = o.indexOf(k); return i < 0 ? 99 : i; };
    return NAV_IZQ.slice().sort((a, b) => pos(a[0]) - pos(b[0]));
  }
  const MODELOS = {
    claude: ['Fable 5.2', 'Opus 5.5', 'Sonnet 5.5', 'Haiku 5.5'],
    anti: ['Gemini Pro', 'Gemini Flash']
  };
  const VENCE = [['18:00', 'Entrega · Cálculo Tarea 3'], ['20:30', 'Grupo de estudio'], ['Hoy', 'Responder al equipo']];
  const AGENTES = [['Sócrates', 1], ['Metis', 1], ['Ayla', 1], ['Sagaheim', 1], ['Argos', 0], ['Mika', 0]];
  const REQUIERE = ['Correo al profe de Física', 'Permiso: Metis quiere editar Euclides', 'Publicar la web de Euclides'];
  const CONECTORES = [['Gmail', '2 usos'], ['Google Calendar', '1 uso'], ['Google Drive', '4 usos'], ['Notion', 'sin uso']];
  const MEM_TI = ['Te gusta empezar temprano', 'Prefieres explicaciones con ejemplos', 'Cada cambio de diseño se decide primero en maquetas'];
  const MEM_AHORA = ['Pantalla MONA: 3 maquetas en curso', 'Euclides: app lista en PC, falta el .apk', 'Skill de informes: creada, sin probar'];
const MEM_NOTAS = [['Hoy', 'Tres estilos para la pantalla MONA'], ['Hoy', 'El pixel art vale en las apps'], ['Ayer', 'Explicar cada término nuevo']];

  const sw = (on, etq) => `<button class="sw" role="switch" aria-checked="${on}" aria-label="${etq}" data-acc="sw"><i></i></button>`;
  const ej = '<em class="ej">ejemplo</em>';

  /* ---------- piezas ---------- */
  function listaChats(modo) {
    return CHATS[modo].map(([grupo, items]) => `
      <div class="grupo"><div class="grupo-t">${ic('carpeta', 'i-s')}<span>${grupo}</span><b>${items.length}</b></div>
      ${items.map(([t, act]) => `<button class="chat-i" ${act ? 'aria-current="true"' : ''}><span>${t}</span></button>`).join('')}</div>`).join('');
  }
  function izqHTML() {
    return `
    <div class="izq-sup">
      <button class="btn-nuevo cas" style="--i:0">${ic('mas')}<span>Nuevo chat</span></button>
      <button class="btn-ic btn-min" data-acc="izq" aria-expanded="true" aria-label="Minimizar el panel de chats" title="Minimizar el panel">${ic('lateral')}</button>
    </div>
    <div class="izq-nav" role="list" aria-label="Accesos: se ordenan arrastrando los puntos o con las flechas">
      ${navOrdenado().map(([n, t, c], i) => `<div class="nav-f" role="listitem" data-k="${n}">
        <button class="nav-i cas" style="--i:${i + 1}" ${n === 'buscarN' ? 'data-acc="buscar"' : ''}>${ic(n)}<span>${t}</span>${c == null ? '' : `<b>${c}</b>`}</button>
        ${n === 'buscarN' ? '<input class="nav-q" type="search" placeholder="Buscar chats…" aria-label="Buscar chats" hidden>' : ''}
        <button class="nav-asa" aria-label="Mover ${t} (flechas arriba y abajo)" title="Arrastra para moverlo">${ic('asa')}</button></div>`).join('')}
      <p class="solo-lector izq-aviso" aria-live="polite"></p>
    </div>
    <div class="izq-chats">
      <div class="seg" role="tablist" aria-label="Organizar chats">
        <button role="tab" aria-selected="true" data-acc="org" data-v="carpetas">Mis carpetas</button>
        <button role="tab" aria-selected="false" data-acc="org" data-v="pc">Carpeta del PC</button>
      </div>
      <div class="lista" data-lista="carpetas">${listaChats('carpetas')}</div>
      <div class="lista" data-lista="pc" hidden>${listaChats('pc')}</div>
    </div>
    <div class="izq-pie">
      <div class="mascota-modelo">${mascotaModelo(F.px.pie)}</div>
      <div class="pie-t"><strong class="pie-n"></strong><span class="pie-e"></span></div>
    </div>`;
  }
  function barraHTML() {
    return `
    <header class="barra">
      <div class="barra-iz"><button class="btn-ic btn-izq" data-acc="izq" aria-expanded="false" aria-label="Mostrar el panel de chats" title="Mostrar el panel">${ic('lateral')}</button><strong class="barra-t"></strong><nav class="tabs-mona" aria-label="Secciones"></nav></div>
      <div class="barra-der">
        <span class="pildora" title="Servidor en línea"><i class="latido"></i><span class="pil-t">Servidor en línea</span></span>
        ${R6.botoneraHTML('barra', 'pc')}
        ${R6.botonTema()}
        <kbd>Ctrl K</kbd>
        <button class="btn-ic btn-der" data-acc="der" aria-expanded="false" aria-label="Mostrar el panel del chat" title="Mostrar el panel">${ic('lateralD')}</button>
      </div>
    </header>`;
  }
  function compositorHTML(tipo) {
    return `
    <div class="compositor">
      <div class="caja">
        ${R6.bordeArco()}${R6.vozCajaHTML()}
        <div class="caja-sup">${R6.orbeBarra()}<textarea rows="${tipo === 'pc' ? 2 : 1}" placeholder="Escríbele a MONA… (/ para comandos)" aria-label="Mensaje para MONA"></textarea>${R6.vozTxtHTML()}</div>
        <div class="fila">
          <div class="fila-i">
            <button class="btn-ic btn-mas" data-acc="mas" aria-label="Más: archivos, carpeta, plugins, skills y comandos" aria-expanded="false">${ic('mas')}</button>
            <div class="menu-mas">${R6.atajosHTML()}</div>
          </div>
          <div class="fila-d">
            <div class="modelo-w">
              <button class="chip-modelo" data-acc="modelo" aria-expanded="false" aria-label="Elegir modelo y esfuerzo"><span class="mm-mini">${mascotaModelo(2)}</span><span class="m-n"></span><span class="m-esf"></span>${ic('abajo', 'i-s')}</button>
              <div class="menu menu-modelo" hidden>
                <div class="seg mod-seg" role="tablist" aria-label="Con qué trabaja MONA"><button role="tab" aria-selected="true" data-acc="prov" data-v="claude">Claude</button><button role="tab" aria-selected="false" data-acc="prov" data-v="anti">Antigravity</button></div>
                <div class="mod-l" data-prov="claude" role="tabpanel">${MODELOS.claude.map((m, i) => `<button class="menu-i" data-acc="elegir" data-m="claude" data-n="${m}" ${i === 0 ? 'aria-current="true"' : ''}><span>${m}</span>${i === 0 ? ic('check', 'i-s') : ''}</button>`).join('')}</div>
                <div class="mod-l" data-prov="anti" role="tabpanel" hidden><div class="menu-t">Lista de ejemplo</div>${MODELOS.anti.map(m => `<button class="menu-i" data-acc="elegir" data-m="anti" data-n="${m}"><span>${m}</span></button>`).join('')}</div>
                ${R6.esfuerzoHTML(2)}
              </div>
            </div>
            <button class="btn-ic btn-mic" data-acc="mic" aria-label="Grabar mensaje de voz">${ic('mic')}</button>
            <button class="btn-hablar" data-acc="hablar" aria-pressed="false" aria-label="Hablar con MONA">${ic('onda', 'i-onda')}${R6.ic('x', 'i-fin')}<span>Hablar</span></button>
            ${R6.enviarHTML()}
            <button class="btn-par" data-acc="parar" aria-label="Parar">${ic('parar')}</button>
          </div>
        </div>
      </div>
      <div class="pie-caja"><span class="etq">${ic('carpeta', 'i-s')}<span>mi-proyecto</span></span>${R6.botoneraHTML('chat', tipo)}</div>
    </div>`;
  }
  function saludoHTML() {
    return `
    <div class="saludo">
      <h1 class="cas" style="--i:0">¿Qué hacemos hoy?</h1>
      <p class="cas" style="--i:1">Escríbele a MONA, o elige algo de abajo.</p>
    </div>`;
  }
  function tarjetasHTML() {
    return `
    <div class="tarjetas t-r6">
      ${R6.p.inicio()}
      <section class="tarj cas" style="--i:6">
        <h2>Agentes y servidor ${ej}</h2>
        <div class="srv"><i class="latido"></i><strong>Servidor en línea</strong><small>4 activos · 2 en pausa</small></div>
        <div class="ags">${AGENTES.map(([n, a]) => `<span class="ag ${a ? 'on' : ''}"><i></i>${n}</span>`).join('')}</div>
      </section>
    </div>`;
  }
  function convHTML() {
    return `
    <div class="conv" aria-live="polite">
      <div class="msg msg-u cas" style="--i:0"><p>Lleva las referencias del catálogo a la maqueta y deja el inicio más limpio.</p></div>
      <div class="msg msg-m cas" style="--i:1">
        <div class="av">${R6.orbe(32)}</div>
        <div class="msg-c">
          <ul class="pasos">
            <li class="hecho">${ic('check', 'i-s')}Leí el catálogo de entradas</li>
            <li class="hecho">${ic('check', 'i-s')}Miré tus 35 referencias</li>
            <li class="activo"><i class="giro"></i>Armando un plan…</li>
          </ul>
          <p class="resp-fin">Este es el plan. Aprueba o salta cada paso y después ejecútalo.</p>
          ${R6.planHTML()}
        </div>
      </div>
    </div>`;
  }
  function panelHTML(tipo) {
    const usoClaude = `
      <div class="uso uso-claude">
        <div class="uso-c">
          <div class="num"><b data-cuenta="38">38</b><small>%</small></div><span>queda en 5 horas</span>
          ${R6.puntos(38, 40, 'uso-pts uso-a')}<em>reinicia en 2 h 10 min</em>
        </div>
        <div class="uso-c">
          <div class="num"><b data-cuenta="71">71</b><small>%</small></div><span>queda en la semana</span>
          ${R6.puntos(71, 40, 'uso-pts uso-b')}<em>reinicia el lunes</em>
        </div>
      </div>`;
    const usoAnti = `
      <div class="uso uso-anti">
        <div class="uso-c"><div class="num"><b>—</b></div><span>5 horas</span><div class="barra-u vacia"><i></i></div><em>por confirmar</em></div>
        <div class="uso-c"><div class="num"><b>—</b></div><span>semana</span><div class="barra-u vacia"><i></i></div><em>por confirmar</em></div>
      </div>`;
    return `
    <div class="der-tabs" role="tablist">
      <button role="tab" aria-selected="true" data-acc="tab" data-v="panel">${ic('panel', 'i-s')}Panel</button>
      <button role="tab" aria-selected="false" data-acc="tab" data-v="memoria">${ic('memoria', 'i-s')}Memoria</button>
    </div>
    <div class="der-cont tc-panel">
      <section class="bloque cas" style="--i:0"><h3>Uso · <span class="u-n">Claude</span> ${ej}</h3>${usoClaude}${usoAnti}</section>
      <section class="bloque cas" style="--i:1">
        <div class="fila-b"><div><h3>Remote control</h3><p class="peq">Seguir desde el teléfono, con el PC y la app abiertos</p></div>${sw(true, 'Remote control')}</div>
        <p class="peq nota-anti">Antigravity: por confirmar si lo permite</p>
      </section>
      ${R6.contextoHTML()}
      <section class="bloque cas" style="--i:3">
        <h3>Conectores en este chat ${ej}</h3>
        <ul class="conect">${CONECTORES.map(([c, n]) => `<li><i></i>${c}<small>${n}</small></li>`).join('')}</ul>
      </section>
    </div>
    <div class="der-cont tc-memoria" hidden>
      <section class="bloque"><h3>Lo que recuerda MONA de ti ${ej}</h3><ul class="mem">${MEM_TI.map(t => `<li>${t}</li>`).join('')}</ul></section>
      <section class="bloque"><h3>Lo que hacemos ahora ${ej}</h3><ul class="mem mem-ahora">${MEM_AHORA.map(t => `<li>${ic('check', 'i-s')}${t}</li>`).join('')}</ul></section>
      <section class="bloque"><h3>Guardado en este chat ${ej}</h3><ul class="notas">${MEM_NOTAS.map(([d, t]) => `<li><time>${d}</time><span>${t}</span></li>`).join('')}</ul></section>
      <button class="btn-fantasma">${ic('memoria', 'i-s')}Ver todo lo que recuerda</button>
    </div>`;
  }
  const cuerpoHTML = (tipo) => `
    <div class="cuerpo">
      ${saludoHTML()}
      ${convHTML()}
      ${compositorHTML(tipo)}
      ${R6.p.nox(tipo)}
      ${tarjetasHTML()}
    </div>`;

  function pcHTML() {
    return `
    <div class="fondo" aria-hidden="true"></div>
    <nav class="riel" aria-label="Destinos de Euclides">
      <span class="ind-liq" aria-hidden="true"></span>
      ${PD.destinos.filter(d => d.id !== 'ajustes').map(d => `<button class="riel-b" data-acc="ir" data-d="${d.id}">${ic(d.icono)}<span>${d.n}</span></button>`).join('')}
      <span class="riel-sep"></span>
      <button class="riel-b" data-acc="ir" data-d="ajustes">${ic('ajustes')}<span>Ajustes</span></button>
    </nav>
    <aside class="izq" aria-label="Chats">${izqHTML()}</aside>
    <main class="centro">${barraHTML()}<div class="vista vista-chat">${cuerpoHTML('pc')}</div><div class="vista vista-otra"><div class="pant"></div></div></main>
    <aside class="der" aria-label="Panel del chat"><button class="btn-ic btn-min" data-acc="der" aria-expanded="true" aria-label="Minimizar el panel del chat" title="Minimizar el panel">${ic('lateralD')}</button>${panelHTML('pc')}</aside>`;
  }
  function movilHTML() {
    return `
    <div class="fondo" aria-hidden="true"></div>
    <div class="estado-tel"><span>9:41</span><button class="foco-pild" data-r6="foco-ver" aria-label="Ver el hiperfoco">${R6.ic('reloj', 'i-s')}<b>24:29</b></button><span></span></div>
    <header class="m-barra">
      <button class="btn-ic" data-acc="cajon" aria-label="Chats">${ic('menu')}</button>
      <div class="m-tit"><strong class="m-dest">MONA</strong><span class="m-mod"><span class="mm-mini">${mascotaModelo(2)}</span><b class="m-n"></b></span><span class="m-sub"></span><button class="m-selt" data-acc="selt" aria-haspopup="true" aria-expanded="false" hidden><span></span>${ic('abajo', 'i-s')}</button></div>
      ${R6.botoneraHTML('barra', 'movil')}
      <button class="btn-ic" data-acc="hoja" aria-label="Panel del chat: uso, memoria, remote control">${ic('panel')}</button>
      <button class="btn-ic btn-ajustes" data-acc="ir" data-d="ajustes" aria-label="Ajustes">${ic('ajustes')}</button>
    </header>
    <nav class="m-chips" aria-label="Secciones"></nav>
    <main class="centro"><div class="vista vista-chat">${cuerpoHTML('movil')}</div><div class="vista vista-otra"><div class="pant"></div></div></main>
    <nav class="m-nav" aria-label="Destinos de Euclides">
      <span class="ind-liq" aria-hidden="true"></span>
      ${PD.destinos.filter(d => d.id !== 'ajustes').map(d => `<button data-acc="ir" data-d="${d.id}">${ic(d.icono)}<span>${d.n}</span></button>`).join('')}
    </nav>
    <div class="velo" data-acc="cerrar"></div>
    <aside class="cajon izq" aria-label="Chats">${izqHTML()}
      <div class="cajon-pie"><label class="cajon-f">${R6.botonTema()}<span>Modo día</span></label></div></aside>
    <aside class="hoja der" aria-label="Panel del chat"><i class="asa"></i>${panelHTML('movil')}</aside>`;
  }

  /* ---------- comportamiento de cada marco ---------- */
  function cuenta(el) {
    const v = +el.dataset.cuenta;
    if (document.documentElement.dataset.reducir === '1') { el.textContent = v; return; }
    const t0 = performance.now(), dur = 900;
    (function paso(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(v * e);
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }
  function iniciar(marco, tipo) {
    marco.innerHTML = tipo === 'pc' ? pcHTML() : movilHTML();
    const $ = (s) => marco.querySelector(s), $$ = (s) => [...marco.querySelectorAll(s)];
    const ta = $('textarea');
    let timer = null;

    const set = (k, v) => { marco.dataset[k] = v; };
    const nombreModelo = () => marco.dataset.modelo === 'claude' ? `Claude · ${marco.dataset.nm}` : `Antigravity · ${marco.dataset.nm}`;
    function refrescarModelo() {
      const anti = marco.dataset.modelo === 'anti';
      $$('.m-n').forEach(e => { e.textContent = anti ? marco.dataset.nm : marco.dataset.nm; });
      $$('.pie-n').forEach(e => { e.textContent = nombreModelo(); });
      $$('.u-n').forEach(e => { e.textContent = anti ? 'Antigravity' : 'Claude'; });
      const trabaja = marco.dataset.trabajando === '1';
      $$('.pie-e').forEach(e => { e.textContent = trabaja ? (anti ? 'Antigravity y Gemini trabajando…' : 'Claude trabajando…') : 'Listo'; });
      $$('.m-esf').forEach(e => { e.textContent = R6.NIVELES[+(marco.dataset.esf || 2)]; });
    }
    function verProv(v) { $$('[data-acc="prov"]').forEach(x => x.setAttribute('aria-selected', String(x.dataset.v === v))); $$('.mod-l').forEach(l => { l.hidden = l.dataset.prov !== v; }); }
    /* «+» (inspirado en «One-tap menu bypass»): el botón se invierte y gira a ×, todo se desenfoca menos la caja, y salen cuatro mosaicos */
    function verMas(on, teclado) {
      set('mas', on ? '1' : '0'); $$('.btn-mas').forEach(x => x.setAttribute('aria-expanded', String(on)));
      $$('.menu-mas .atajo').forEach((x, i) => { x.tabIndex = on && !i ? 0 : -1; });
      if (on && teclado) setTimeout(() => { const t = $('.menu-mas .atajo'); if (t) { $$('.menu-mas .atajo').forEach((x, i) => { x.tabIndex = i ? -1 : 0; }); t.focus({ preventScroll: true }); } }, 80);
    }
    function cerrarMenus(salvo) {
      if (marco.dataset.mas === '1') verMas(false);
      $$('.menu').forEach(m => { if (m !== salvo) m.hidden = true; });
      $$('[data-acc="mas"],[data-acc="modelo"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    }
    function alternar(menu, boton) {
      const abrir = menu.hidden; cerrarMenus(menu); menu.hidden = !abrir;
      if (boton) boton.setAttribute('aria-expanded', String(abrir));
    }
    function pintarTabs() {
      const d = PD.destinos.find(x => x.id === marco.dataset.destino), ti = +marco.dataset.ti;
      const html = d.tabs.map((t, i) => `<button data-acc="stab" data-i="${i}" ${i === ti ? 'aria-current="page"' : ''}>${t}</button>`).join('');
      $$('.tabs-mona, .m-chips').forEach(n => { n.innerHTML = html; });
      $$('.m-chips').forEach(n => { n.hidden = !d.tabs.length; const a = n.querySelector('[aria-current="page"]'); if (a) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; });
      $$('.barra-t, .m-dest').forEach(n => { n.textContent = d.n; });
      $$('.m-sub').forEach(n => { n.textContent = d.tabs[ti] || d.sub; });
      // Nessera en el teléfono: la sección se elige con «Salud ▾» junto al título, en vez de la fila de botones 
      $$('.m-selt').forEach(b => { b.hidden = d.id !== 'nessera'; b.firstElementChild.textContent = d.tabs[ti] || ''; b.setAttribute('aria-label', `Sección: ${d.tabs[ti] || ''}. Cambiar de sección`); b.setAttribute('aria-expanded', 'false'); });
    }
    function ir(dest, ti = 0, donde = '') {   // donde = recuadro de Salud que se quiere ver al entrar
      set('destino', dest); set('ti', String(ti)); set('selt', '0');
      const esChat = dest === 'mona' && ti === 0;
      set('vista', esChat ? 'chat' : 'otra');
      $$('[data-acc="ir"]').forEach(b => { if (b.dataset.d === dest) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      pintarTabs(); cerrarMenus(); set('cajon', '0'); set('hoja', '0'); set('pila', '0'); if (api.cerrarFlotas) api.cerrarFlotas();
      const vo = $('.vista-otra'), oldDet = vo.querySelector(':scope > .ag-det'); if (oldDet) oldDet.remove();
      if (!esChat) {
        const pant = vo.querySelector('.pant'), html = PD.render(dest, ti, donde), tablero = html.startsWith('<iframe class="salud-if');
        pant.innerHTML = tablero ? '' : html; pant.scrollTop = 0; pant.hidden = tablero; verTablero(vo, tablero ? html : '', donde);
        const det = pant.querySelector('.ag-det'); if (det) vo.appendChild(det);
        vo.querySelectorAll('[data-cuenta]').forEach(cuenta);
        R6.alEntrar(pant);
        setTimeout(() => vo.querySelectorAll('.bl-mapa').forEach(b => { b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2; }), 60);   // el mapa abre centrado en MONA
      } else { verTablero(vo, ''); if (marco.reiniciar) marco.reiniciar(); }
      requestAnimationFrame(() => R6.moverIndicador(marco));
    }
    /* Salud y Finanzas se arman una sola vez: al salir quedan fuera de la vista y en pausa; al volver, aparecen al tiro.
       No se mueven de sitio en la página, porque mover un iframe lo vuelve a cargar. */
    function verTablero(vo, html, donde) {
      const t = document.createElement('template'); t.innerHTML = html; const nuevo = t.content.firstElementChild;
      const clase = nuevo ? (nuevo.classList.contains('finanzas-if') ? 'finanzas' : 'salud') : '';
      let ya = null;
      vo.querySelectorAll(':scope > .salud-if').forEach((f) => {
        const si = f.dataset.tablero === clase, dormia = f.classList.contains('dormida');
        if (si) ya = f;
        if (si === !dormia) return;
        f.classList.toggle('dormida', !si); f.inert = !si;
        if (!si) { set('veloSalud', '0'); f.contentWindow.postMessage({ salud: 'cerrar' }, location.origin === 'null' ? '*' : location.origin); }
        f.contentWindow.postMessage({ salud: 'dormir', si: !si }, location.origin === 'null' ? '*' : location.origin);
      });
      if (ya) { if (donde) ya.contentWindow.postMessage({ salud: 'ver', id: donde }, location.origin === 'null' ? '*' : location.origin); }
      else if (nuevo) { nuevo.dataset.tablero = clase; vo.appendChild(nuevo); }
    }
    function abrirAgente(id) {
      const det = $('.vista-otra > .ag-det'); if (!det) return;
      det.innerHTML = PD.agenteDetalle(id); det.hidden = false; det.style.animation = 'none'; void det.offsetWidth; det.style.animation = '';
    }
    function fase(f, vuela) { R6.nesseraFase(marco, f, () => set('fase', f), vuela); }
    function trabajando(on) { set('trabajando', on ? '1' : '0'); set('piensa', on ? '1' : '0'); refrescarModelo(); R6.despertar(); }
    const api = { refrescar: refrescarModelo, trabajando, verMas, ir };
    R6.iniciar(marco, tipo, api);
    function pasoFinal(listo) {                     // el tercer paso: «Armando un plan…» → «Armé un plan de 5 pasos»
      const li = $('.pasos li:last-child'); if (!li) return;
      li.className = listo ? 'hecho' : 'activo';
      li.innerHTML = listo ? `${ic('check', 'i-s')}Armé un plan de 5 pasos` : '<i class="giro"></i>Armando un plan…';
    }
    function enviar() {
      const txt = ta.value.trim();
      fase('curso', true); marco.classList.remove('tiene-texto');
      const u = $('.msg-u p'); if (u && txt) u.textContent = txt;
      ta.value = ''; clearTimeout(timer);
      api.planProponer(); pasoFinal(false); $('.conv').dataset.parado = '0'; $('.conv').dataset.fin = '0';
      trabajando(true);
      timer = setTimeout(() => { trabajando(false); pasoFinal(true); $('.conv').dataset.fin = '1'; }, document.documentElement.dataset.reducir === '1' ? 0 : 2600);
    }
    function parar() {
      clearTimeout(timer); api.planParar(); trabajando(false); pasoFinal(true); $('.conv').dataset.fin = '1'; $('.conv').dataset.parado = '1';
    }
    // lo que pide Salud desde adentro (teléfono): abrir el calendario junto al engranaje o ir a los ajustes de Euclides
    addEventListener('message', (e) => {
      const f = $('.salud-if:not(.dormida)'); if (!f || e.source !== f.contentWindow || !e.data) return;
      if (e.data.salud === 'calendario' && marco._noxPop) marco._noxPop($('.m-barra .btn-ajustes') || $('.btn-ajustes'));
      else if (e.data.salud === 'ir' && e.data.d === 'ajustes') ir('ajustes', 0);
      else if (e.data.salud === 'velo') set('veloSalud', e.data.si ? '1' : '0');   // hoja o panel abierto en Salud: la cabecera y la barra de abajo también se oscurecen
    });
    marco.addEventListener('keydown', (e) => { if (e.key === 'Escape' && marco.dataset.selt === '1') { set('selt', '0'); const t = $('.m-selt'); if (t) { t.setAttribute('aria-expanded', 'false'); t.focus(); } } });
    marco.addEventListener('click', (e) => {   // tocar el velo de afuera cierra la hoja o el panel de Salud
      if (marco.dataset.veloSalud !== '1' || !e.target.closest('.m-barra, .m-nav, .m-estado')) return;
      e.preventDefault(); e.stopPropagation();
      const f = $('.salud-if:not(.dormida)'); if (f && f.contentWindow) f.contentWindow.postMessage({ salud: 'cerrar' }, location.origin === 'null' ? '*' : location.origin);
    }, true);
    marco.addEventListener('click', (e) => {
      const b = e.target.closest('[data-acc]');
      if (!b) { if (!e.target.closest('.menu')) cerrarMenus(); if (!e.target.closest('.pila')) set('pila', '0'); return; }
      const a = b.dataset.acc;
      if (a !== 'selt' && marco.dataset.selt === '1') { set('selt', '0'); $$('.m-selt').forEach(x => x.setAttribute('aria-expanded', 'false')); }
      if (a === 'selt') { const on = marco.dataset.selt !== '1', ch = $('.m-chips'); set('selt', on ? '1' : '0'); b.setAttribute('aria-expanded', String(on)); if (on && ch) { const h = $('.m-barra'); ch.style.top = (h.offsetTop + h.offsetHeight + 2) + 'px'; const c = ch.querySelector('[aria-current]') || ch.querySelector('button'); if (c) c.focus(); } return; }
      // Nessera · Salud en el teléfono: el engranaje abre los ajustes de Salud (tema, fondo, calendario); desde ahí se llega a los de Euclides
      if (a === 'ir' && b.classList.contains('btn-ajustes') && marco.classList.contains('movil') && marco.dataset.destino === 'nessera' && marco.dataset.ti === '0') {
        const f = $('.salud-if:not(.dormida)'); if (f && f.contentWindow) { f.contentWindow.postMessage({ salud: 'ajustes' }, location.origin === 'null' ? '*' : location.origin); return; }
      }
      if (a !== 'campana' && !b.closest('.pila')) set('pila', '0');
      if (a === 'mas') { const on = marco.dataset.mas !== '1'; cerrarMenus(); verMas(on, !e.detail); }   // con teclado, el foco pasa al primer mosaico
      else if (a === 'modelo') { alternar($('.menu-modelo'), b); verProv(marco.dataset.modelo === 'anti' ? 'anti' : 'claude'); if (api.esfPinta) api.esfPinta(); }
      else if (a === 'prov') verProv(b.dataset.v);
      else if (a === 'campana') {
        cerrarMenus(); const abre = !(marco.dataset.pila === '1' && b.getAttribute('aria-expanded') === 'true');
        $$('[data-acc="campana"]').forEach(x => x.setAttribute('aria-expanded', String(abre && x === b)));
        set('pila', abre ? '1' : '0'); if (abre) R6.anclar($(':scope > .pila'), b, marco);   // la lista de avisos se abre junto a la campana tocada
      }
      else if (a === 'elegir') {
        set('modelo', b.dataset.m); set('nm', b.dataset.n);
        $$('[data-acc="elegir"]').forEach(x => { x.removeAttribute('aria-current'); const c = x.querySelector('svg'); if (c) c.remove(); });
        b.setAttribute('aria-current', 'true'); b.insertAdjacentHTML('beforeend', ic('check', 'i-s'));
        refrescarModelo(); cerrarMenus();
      }
      else if (a === 'enviar') enviar();
      else if (a === 'parar') parar();
      else if (a === 'hablar') api.vozOn(marco.dataset.voz !== '1');
      else if (a === 'mic') { if (marco.dataset.voz === '1') api.vozMute(); }   // en modo hablar, el micrófono silencia
      else if (a === 'tab') {
        $$('[data-acc="tab"]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
        set('tab', b.dataset.v);
        $$('.tc-panel').forEach(x => x.hidden = b.dataset.v !== 'panel');
        $$('.tc-memoria').forEach(x => x.hidden = b.dataset.v !== 'memoria');
      }
      else if (a === 'org') {
        $$('[data-acc="org"]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
        $$('.lista').forEach(l => l.hidden = l.dataset.lista !== b.dataset.v);
      }
      else if (a === 'sw') b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true'));
      else if (a === 'ir') ir(b.dataset.d, 0);
      else if (a === 'stab') ir(marco.dataset.destino, +b.dataset.i);
      else if (a === 'agente') abrirAgente(b.dataset.id);
      else if (a === 'cerrar-ag') { const d = $('.vista-otra > .ag-det'); if (d) d.hidden = true; }
      else if (a === 'sstate') {
        const w = b.closest('.lamp-w'); w.dataset.s = b.dataset.v; w.querySelector('.lamp-t').textContent = b.dataset.v.toUpperCase();
        w.querySelectorAll('[data-acc="sstate"]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      }
      else if (a === 'discreto') { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); set('discreto', on ? '1' : '0'); }
      else if (a === 'reducir') { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); document.documentElement.dataset.reducir = on ? '1' : '0'; }
      else if (a === 'izq' || a === 'der') verLado(a, marco.dataset[a] === '0');
      else if (a === 'buscar') abrirBusca(b.closest('.nav-f'));
      else if (a === 'cajon') { set('cajon', marco.dataset.cajon === '1' ? '0' : '1'); }
      else if (a === 'hoja') { const ab = marco.dataset.hoja !== '1'; set('hoja', ab ? '1' : '0'); if (ab && api.escanear) setTimeout(api.escanear, 300); }  // al abrir el panel en el teléfono, el contexto se vuelve a medir
      else if (a === 'cerrar') { set('cajon', '0'); set('hoja', '0'); }
    });
    marco.addEventListener('keydown', (e) => {   // «+» abierto: Esc lo cierra y las flechas van de un mosaico a otro
      if (marco.dataset.mas !== '1') return;
      if (e.key === 'Escape') { verMas(false); $('.btn-mas').focus(); return; }
      const t = e.target.closest && e.target.closest('.atajo'); if (!t || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const l = $$('.menu-mas .atajo'), i = l.indexOf(t), n = l[(i + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length];
      l.forEach(x => { x.tabIndex = x === n ? 0 : -1; }); n.focus(); e.preventDefault();
    });
    marco.addEventListener('keydown', (e) => { const n = e.target.closest && e.target.closest('.nd'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    /* ---------- panel izquierdo : minimizar, «Buscar» en la lista y accesos que se reordenan ---------- */
    const quietoMov = () => document.documentElement.dataset.reducir === '1';
    const escala = () => (marco.getBoundingClientRect().width / marco.offsetWidth) || 1;   // el marco puede ir achicado en la página
    const SUAVE = 'cubic-bezier(.2, .8, .2, 1)';
    function verLado(lado, abrir) {   // 'izq' (chats) o 'der' (Panel y Memoria); solo en el PC: el centro se desliza a su nuevo lugar (FLIP, solo transform)
      if (tipo !== 'pc') return;
      const panel = $(':scope > .' + lado), fuera = `translateX(${lado === 'izq' ? -24 : 24}px)`;
      const objs = $$('.barra-iz, .barra-der, .vista-chat .cuerpo'), antes = objs.map(e => e.getBoundingClientRect().left);
      const desde = document.activeElement;
      set(lado, abrir ? '1' : '0');
      $$(`[data-acc="${lado}"]`).forEach(x => x.setAttribute('aria-expanded', String(abrir)));
      if (!quietoMov()) {
        const k = escala();
        objs.forEach((e, i) => { const dx = (antes[i] - e.getBoundingClientRect().left) / k; if (Math.abs(dx) > .5) e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 340, easing: SUAVE }); });
        panel.animate(abrir ? [{ opacity: 0, transform: fuera }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 1, transform: 'none', visibility: 'visible' }, { opacity: 0, transform: fuera, visibility: 'visible' }], { duration: abrir ? 300 : 200, easing: SUAVE });
      }
      if (desde && desde.dataset && desde.dataset.acc === lado) (abrir ? panel : $('.barra')).querySelector(`[data-acc="${lado}"]`).focus();   // el foco sigue al botón que queda a la vista
    }
    const sinTilde = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function filtrar(txt) {           // «Buscar»: deja a la vista solo los chats que dicen lo escrito
      const t = sinTilde(txt.trim());
      $$('.izq-chats .lista').forEach(lista => {
        let total = 0;
        lista.querySelectorAll('.grupo').forEach(g => {
          let n = 0; g.querySelectorAll('.chat-i').forEach(c => { const ok = !t || sinTilde(c.textContent).includes(t); c.style.display = ok ? '' : 'none'; if (ok) n++; });
          g.style.display = n ? '' : 'none'; total += n;
        });
        let sin = lista.querySelector('.nav-sin');
        if (!sin) { sin = document.createElement('p'); sin.className = 'nav-sin'; lista.appendChild(sin); }
        sin.textContent = t && !total ? `Ningún chat dice «${txt.trim()}»` : ''; sin.hidden = !(t && !total);
      });
    }
    function abrirBusca(f) { const q = f.querySelector('.nav-q'); f.dataset.busca = '1'; q.hidden = false; q.focus(); }
    function cerrarBusca(f, volver) { const q = f.querySelector('.nav-q'); q.value = ''; filtrar(''); f.dataset.busca = '0'; q.hidden = true; if (volver) f.querySelector('.nav-i').focus(); }
    $$('.nav-q').forEach(q => {
      const f = q.closest('.nav-f');
      q.addEventListener('input', () => filtrar(q.value));
      q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarBusca(f, true); } });
      q.addEventListener('blur', () => { if (!q.value.trim()) cerrarBusca(f, false); });
    });
    function guardarOrden(nav) { try { localStorage.setItem(ORDEN_K, JSON.stringify([...nav.querySelectorAll(':scope > .nav-f')].map(f => f.dataset.k))); } catch (e) { /* sin guardado: el orden vale hasta recargar */ } }
    function anunciar(f, nav) { const l = [...nav.querySelectorAll(':scope > .nav-f')]; nav.querySelector('.izq-aviso').textContent = `${f.querySelector('.nav-i span').textContent}: lugar ${l.indexOf(f) + 1} de ${l.length}`; }
    function voltear(l, antes) { if (quietoMov()) return; const k = escala(); l.forEach((x, i) => { const dy = (antes[i] - x.getBoundingClientRect().top) / k; if (Math.abs(dy) > .5) x.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 220, easing: SUAVE }); }); }
    marco.addEventListener('keydown', (e) => {   // con el foco en los puntos: flechas arriba y abajo mueven el acceso
      const asa = e.target.closest && e.target.closest('.nav-asa'); if (!asa || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const f = asa.closest('.nav-f'), nav = f.parentElement, sib = e.key === 'ArrowUp' ? f.previousElementSibling : f.nextElementSibling;
      if (!sib || !sib.classList.contains('nav-f')) return;
      const l = [...nav.querySelectorAll(':scope > .nav-f')], antes = l.map(x => x.getBoundingClientRect().top);
      if (e.key === 'ArrowUp') nav.insertBefore(f, sib); else nav.insertBefore(sib, f);
      voltear(l, antes); asa.focus(); guardarOrden(nav); anunciar(f, nav);
    });
    marco.addEventListener('pointerdown', (e) => {   // arrastrar de los puntos: la fila sigue al dedo o al mouse y las otras le abren lugar
      const asa = e.target.closest && e.target.closest('.nav-asa'); if (!asa || e.button > 0) return;
      e.preventDefault();
      const f = asa.closest('.nav-f'), nav = f.parentElement, l = [...nav.querySelectorAll(':scope > .nav-f')], i0 = l.indexOf(f);
      const k = escala(), h = f.offsetHeight, y0 = e.clientY; let destino = i0, dy = 0;
      try { asa.setPointerCapture(e.pointerId); } catch (er) { /* sin captura: igual se escucha en la ventana */ }
      nav.classList.add('ordenando'); f.classList.add('arrastra');
      const mover = (ev) => {
        dy = Math.max(-i0 * h, Math.min((l.length - 1 - i0) * h, (ev.clientY - y0) / k));
        f.style.transform = `translateY(${dy}px)`;
        destino = Math.max(0, Math.min(l.length - 1, i0 + Math.round(dy / h)));
        l.forEach((x, i) => { if (x === f) return; const s = i > i0 && i <= destino ? -h : (i < i0 && i >= destino ? h : 0); x.style.transform = s ? `translateY(${s}px)` : ''; });
      };
      const soltar = () => {
        removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
        nav.classList.remove('ordenando'); l.forEach(x => { x.style.transform = ''; });   // sin transición: el DOM queda donde ya se veía
        const otros = l.filter(x => x !== f); nav.insertBefore(f, otros[destino] || nav.querySelector('.izq-aviso'));
        f.classList.remove('arrastra');
        const resto = dy - (destino - i0) * h;
        if (Math.abs(resto) > .5 && !quietoMov()) f.animate([{ transform: `translateY(${resto}px)` }, { transform: 'none' }], { duration: 180, easing: SUAVE });
        if (destino !== i0) { guardarOrden(nav); anunciar(f, nav); }
      };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    });

    ta.addEventListener('input', () => marco.classList.toggle('tiene-texto', ta.value.trim().length > 0));
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && ta.value.trim()) { e.preventDefault(); if (marco.dataset.trabajando !== '1') enviar(); } });

    // estado inicial
    set('modelo', MODELO); set('nm', MODELOS[MODELO][0]); set('trabajando', '0'); set('fase', 'inicio'); set('tab', 'panel'); set('voz', '0'); set('cajon', '0'); set('hoja', '0'); set('discreto', '0');
    ir(IR, TI, Q.get('donde') || ''); if (AG) abrirAgente(AG);
    if (MODELO === 'anti') $$('[data-acc="elegir"]').forEach(x => { if (x.dataset.m === 'anti' && x.dataset.n === MODELOS.anti[0]) x.click(); });
    if (ESTADO === 'texto') { ta.value = 'Ahora hazme lo mismo para el teléfono'; marco.classList.add('tiene-texto'); }
    if (ESTADO === 'curso') { fase('curso'); trabajando(true); pasoFinal(false); }
    if (PLAN) { fase('curso'); pasoFinal(true); $('.conv').dataset.fin = '1'; api.planEstado(PLAN); }
    if (ESF) $$(`[data-r6="esf"][data-n="${ESF}"]`).slice(0, 1).forEach(x => x.click());
    if (FONDO) $$(`[data-r6="fondo"][data-v="${FONDO}"]`).slice(0, 1).forEach(x => x.click());
    if (Q.get('subf')) $$(`[data-r6="sub-f"][data-v="${Q.get('subf')}"]`).slice(0, 1).forEach(x => x.click());   // tamaño del panel de subir (capturas)
    if (TAB === 'memoria') $$('[data-acc="tab"]').find(x => x.dataset.v === 'memoria').click();
    if (ABRIR.includes('mas')) verMas(true);
    if (ABRIR.includes('modelo')) { $('.menu-modelo').hidden = false; $('.chip-modelo').setAttribute('aria-expanded', 'true'); }
    // botones de la botonera: en el chat, el de bajo la caja; en las demás vistas, el de la barra (al montar aún no tienen tamaño)
    const deBotonera = (sel) => $((marco.dataset.vista === 'chat' ? '.pie-caja ' : '.botonera[data-lugar="barra"] ') + sel);
    const abrirLuego = (fn) => setTimeout(fn, 120);   // se abren cuando la maqueta ya está dibujada, para ubicarlas junto al botón
    if (ABRIR.includes('campana') || PILA) abrirLuego(() => deBotonera('[data-acc="campana"]').click());
    if (ABRIR.includes('fondos')) abrirLuego(() => deBotonera('[data-r6="fondos-abre"]').click());
    if (ABRIR.includes('hoja')) set('hoja', '1');
    if (ABRIR.includes('calendario')) { $('.nox-caja').hidden = false; $('.nox-abre').setAttribute('aria-expanded', 'true'); }
    if (ABRIR.includes('cajon')) set('cajon', '1');
    ['izq', 'der'].forEach(l => { set(l, '1'); if (Q.get(l) === '0') verLado(l, false); });   // capturas: panel izquierdo o derecho minimizado
    if (Q.get('buscar')) { const f = $('.nav-f[data-k="buscarN"]'); if (f) { abrirBusca(f); f.querySelector('.nav-q').value = Q.get('buscar'); filtrar(Q.get('buscar')); } }
    if (FOCO || Q.get('foco') === 'resumen') abrirLuego(() => { deBotonera('[data-r6="foco"]').click(); if (Q.get('foco') === 'resumen') $('[data-r6="foco-tab"][data-v="resumen"]').click(); });
    if (VOZ) api.vozOn(true);
    refrescarModelo();
    $$('[data-cuenta]').forEach(cuenta);
    setTimeout(api.escanear, 400);
    const BAJAR = +(Q.get('bajar') || 0);         // solo para las capturas: baja la pantalla N píxeles
    if (BAJAR) requestAnimationFrame(() => $$('.pant, .conv-scroll, .centro-scroll, .cuerpo').forEach(p => { p.scrollTop = BAJAR; }));
    marco.reiniciar = () => {                       // vuelve a mostrar la entrada en cascada
      $$('.cas').forEach(e => { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
      $$('[data-cuenta]').forEach(cuenta);
      $$('.barra-u i, .pts i').forEach(e => { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
      if (api.escanear) api.escanear();
    };
    return marco;
  }

  /* ---------- montaje ---------- */
  // Sin `solo` en la dirección la maqueta es para probarla: en un teléfono de verdad muestra el teléfono a pantalla completa;
  // en el computador, la vista de PC, la de teléfono o las dos, ajustadas a la ventana. Con `solo` queda a tamaño fijo (capturas y clips).
  const encajar = (m, minW, minH, ancho, alto) => {   // el marco llena el hueco; si no cabe lo mínimo cómodo, se encoge entero
    const z = Math.min(1, ancho / minW, alto / minH);
    m.style.zoom = z; m.style.width = Math.floor(ancho / z) + 'px'; m.style.height = Math.floor(alto / z) + 'px';
  };
  function montar() {
    document.title = 'Euclides · maqueta recorrible';
    document.body.dataset.familia = F.clave;
    const esc = document.createElement('div'); esc.className = 'escenario';
    const telefono = !SOLO && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
    const uno = SOLO || (telefono ? 'movil' : null);
    const marcos = [];
    if (uno !== 'movil') { const m = document.createElement('div'); m.className = 'marco pc'; esc.appendChild(m); marcos.push(iniciar(m, 'pc')); }
    if (uno !== 'pc') { const m = document.createElement('div'); m.className = 'marco movil'; esc.appendChild(m); marcos.push(iniciar(m, 'movil')); }
    if (uno) {
      // las clases van antes de poner el marco: si entra con 390 px, un teléfono más angosto agranda la página y corta los lados
      document.body.classList.add('solo');
      if (telefono) document.body.classList.add('en-telefono');   // el tamaño lo pone el CSS
      document.body.appendChild(esc);
      return;
    }
    const [pc, movil] = marcos;
    const barra = document.createElement('div'); barra.className = 'prev-barra';
    barra.innerHTML = `
      <strong>Euclides · maqueta para probar</strong>
      <span class="prev-sep"></span>
      <button data-ver="pc">PC</button><button data-ver="movil">Teléfono</button><button data-ver="ambos">Los dos</button>
      <span class="prev-sep"></span>
      <button data-p="re">Ver la entrada otra vez</button>
      <label><input type="checkbox" data-p="red"> Reducir movimiento</label>
      <button data-ax="restaurar" title="Vuelve a cargar los datos de ejemplo de Axioma › Agenda">Datos de ejemplo</button>`;
    document.body.classList.add('probar');
    document.body.prepend(barra); document.body.appendChild(esc);
    const ajustar = () => {
      const v = esc.dataset.ver, ancho = innerWidth, alto = innerHeight - barra.offsetHeight;
      pc.style.zoom = pc.style.width = pc.style.height = movil.style.zoom = esc.style.zoom = '';
      if (v === 'pc') encajar(pc, 1280, 800, ancho, alto);
      else if (v === 'movil') movil.style.zoom = Math.min(1, (alto - 32) / 844, (ancho - 32) / 390);
      else esc.style.zoom = Math.min(1, ancho / 1896, alto / 932);
    };
    const ver = (v) => {
      esc.dataset.ver = v; barra.querySelectorAll('[data-ver]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ver === v))); ajustar();
      marcos.forEach(m => { m.querySelectorAll('.ind-liq').forEach(i => { i._v = null; }); R6.moverIndicador(m); });   // lo medido con la vista oculta se vuelve a medir
    };
    barra.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ver) ver(b.dataset.ver); else if (b.dataset.p === 're') marcos.forEach(m => m.reiniciar()); });
    barra.addEventListener('change', (e) => { if (e.target.dataset.p === 'red') document.documentElement.dataset.reducir = e.target.checked ? '1' : '0'; });
    if (document.documentElement.dataset.reducir === '1') barra.querySelector('[data-p="red"]').checked = true;
    ver('pc'); addEventListener('resize', ajustar);
  }
  document.addEventListener('DOMContentLoaded', montar);
})();
