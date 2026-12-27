/* Ronda 6 (10-dic-2026): piezas comunes y del chat de MONA.
   Orbe de puntos de MONA (quieto en reposo, gira cuando piensa), botón día/noche, indicador líquido
   del riel, pila de avisos, hiperfoco, modo hablar, barra del chat, menú de atajos, esfuerzo, plan de MONA, contexto,
   uso en puntos y fondos del chat. Todo dato es de EJEMPLO. Se usa desde app.js y pantallas.js como window.R6. */
(function () {
  'use strict';
  const R = window.R6 = {};
  const Q = new URLSearchParams(location.search);
  const temaC = () => (document.documentElement.dataset.tema || 'noche') + (document.documentElement.dataset.paleta ? '·' + document.documentElement.dataset.paleta : '');   // modo y color elegido: si uno cambia, los lienzos releen sus colores
  const reducir = () => document.documentElement.dataset.reducir === '1';
  const ej = '<em class="ej">ejemplo</em>';
  R.ej = ej;

  /* ---------- íconos propios ---------- */
  const I = {
    mas: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12l5 5 9-10"/>',
    flecha: '<path d="M12 19V5M6 11l6-6 6 6"/>', mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11v1a6 6 0 0 0 12 0v-1M12 18v3"/>',
    clip: '<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    plugin: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>', codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
    foco: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    reloj: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9"/>',
    rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', pausa: '<path d="M4 12h3l2-5 4 10 2-5h5"/>',
    teclado: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
    buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', archivo: '<path d="M7 3h7l5 5v13H7zM14 3v5h5"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    lapiz: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>', enviar: '<path d="M4 12l16-8-6 16-3-7z"/>',
    corazon: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    giro: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>', bajar: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
    papelera: '<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/>', subir: '<path d="M12 20V8M6 13l6-6 6 6M5 4h14"/>',
    // íconos propios del proyecto (24 × 24, trazo de 1,5)
    cal: '<g stroke-width="1.5"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/></g>',
    calRelleno: '<rect class="cal-relleno" x="4" y="5.5" width="16" height="14.5" rx="2.5" fill="currentColor" stroke="none"/>',
    lista: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
    alarma: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.8M4.5 5.5l2.5-2M19.5 5.5l-2.5-2"/>',
    // íconos propios del proyecto (24 × 24, trazo de 1,5)
    img: '<g stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17.5l5-4 3.5 2.5 4-4 4 4"/></g>',
    campanaN: '<g stroke-width="1.5"><path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM10 20.5h4"/></g>',
    diana: '<g stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></g>',
    arena: '<g stroke-width="1.5"><path d="M7 4h10M7 20h10M8 4v3.5l4 4.5 4-4.5V4M8 20v-3.5l4-4.5 4 4.5V20"/></g>',
    adjunto: '<g stroke-width="1.5"><path d="M19 11l-7.5 7.5a4 4 0 0 1-5.7-5.7L13.5 5a2.7 2.7 0 0 1 3.8 3.8l-7.4 7.4a1.3 1.3 0 0 1-1.9-1.9L15 7.5"/></g>',
    carpetaA: '<g stroke-width="1.5"><path d="M4 18V6.5h5.5l2 2H18V11M4 18.5l3-7.5h14l-3 7.5z"/></g>',
    paquete: '<g stroke-width="1.5"><path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.5 7.7L12 12l7.5-4.3M12 12v8.5"/></g>',
    comando: '<g stroke-width="1.5"><path d="M5 7l5 5-5 5M12.5 17.5H19"/></g>',
    ayuda: '<g stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.7a2.4 2.4 0 1 1 3.4 2.2c-.7.3-1.1.8-1.1 1.6"/><circle cx="12" cy="16.4" r=".9" fill="currentColor" stroke="none"/></g>',
    ajusteN: '<g stroke-width="1.5"><path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2"/><circle cx="9" cy="16.5" r="2"/></g>',
    rayoN: '<g stroke-width="1.5"><path d="M13 3.5L5.5 13.5H11l-1 7 7.5-10H12z"/></g>',
    cafe: '<g stroke-width="1.5"><path d="M5 9.5h11V15a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.5a2.3 2.3 0 0 1 0 4.6H16M8.5 4v2.5M12.5 4v2.5"/></g>',
    chispas: '<g stroke-width="1.5"><path d="M10 5l1.6 4.4L16 11l-4.4 1.6L10 17l-1.6-4.4L4 11l4.4-1.6zM17.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></g>',
    chevI: '<g stroke-width="1.5"><path d="M14.5 6l-6 6 6 6"/></g>',
    chevD: '<g stroke-width="1.5"><path d="M9.5 6l6 6-6 6"/></g>',
    subirN: '<g stroke-width="1.5"><path d="M12 16V4.5M7 9.5l5-5 5 5M5 19.5h14"/></g>',
    pdf: '<g stroke-width="1.5"><path d="M6 3.5h8l4.5 4.5v12.5H6zM14 3.5V8h4.5M9 13h6M9 16.5h4"/></g>',
    cerrarN: '<g stroke-width="1.5"><path d="M6 6L18 18"/><path d="M18 6L6 18"/></g>',
    imgRelleno: '<rect class="img-relleno" x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" stroke="none"/>'
  };
  R.ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  R.icImg = (c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I.imgRelleno}${I.img}</svg>`;
  R.icCal = (c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I.calRelleno}${I.cal}</svg>`;   // con la capa de relleno
  const ic = R.ic;

  /* ================== BUCLE DE ANIMACIÓN ÚNICO ==================
     Un solo requestAnimationFrame para todo lo que se dibuja en canvas (orbes, onda de voz, polvo, gráfico de Madonna).
     Cada tarea dice si está activa; si ninguna lo está, el bucle se detiene. Lo que no se ve no se dibuja. */
  const TAREAS = new Set(); let corriendo = false;
  const visible = (el) => el && el.offsetParent !== null && el._vis !== false;
  const io = new IntersectionObserver(es => es.forEach(e => { e.target._vis = e.isIntersecting; if (e.isIntersecting) R.despertar(); }));
  R.observar = (el) => { if (el && !el._obs) { el._obs = 1; io.observe(el); } };
  R.tarea = (t) => { TAREAS.add(t); R.despertar(); return t; };
  R.despertar = () => { if (!corriendo) { corriendo = true; requestAnimationFrame(bucle); } };
  function bucle(t) {
    let alguna = false;
    if (!document.hidden) TAREAS.forEach(k => { let a = false; try { a = k.activa(); } catch (e) { a = false; } if (a) { alguna = true; k.paso(t); } if (k.fin && k.fin()) TAREAS.delete(k); });
    if (alguna) requestAnimationFrame(bucle); else corriendo = false;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) R.despertar(); });

  /* ---------- orbe de puntos: representa a MONA en los mensajes y la voz; quieto en reposo, gira al pensar y ondula al escuchar ---------- */
  R.orbe = (px) => `<span class="orbe-m" style="--px:${px}px"><canvas class="orbe" width="${px * 2}" height="${px * 2}" aria-hidden="true"></canvas></span>`;
  const PTS = (() => { const n = 260, p = [], g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i; p.push([Math.cos(th) * r, y, Math.sin(th) * r]); } return p; })();
  function dibujarOrbe(c, t, modo) {
    const x = c.getContext('2d'), w = c.width, h = c.height, rad = w * .4;
    x.clearRect(0, 0, w, h); x.fillStyle = getComputedStyle(c).color;
    const a = t * .0007, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(.4), st = Math.sin(.4);
    for (const [px, py, pz] of PTS) {
      const X = px * ca + pz * sa, Z0 = -px * sa + pz * ca, Y = py * ct - Z0 * st, Z = py * st + Z0 * ct;
      const k = modo === 'escuchando' ? 1 + .07 * Math.sin(py * 8 - t * .007) : (modo === 'error' ? 1 : 1 + .02 * Math.sin(t * .003));
      const d = (Z + 1) / 2, s = Math.max(1, (.45 + d) * w / 46);
      x.globalAlpha = .12 + .88 * d * d; x.fillRect(w / 2 + X * rad * k - s / 2, h / 2 + Y * rad * k - s / 2, s, s);
    }
    x.globalAlpha = 1;
  }
  const modoOrbe = (c) => { const d = c.closest('[data-piensa]'); return d ? d.dataset.piensa : '0'; };
  R.tarea({
    activa: () => !reducir() && [...document.querySelectorAll('.orbe-m canvas')].some(c => modoOrbe(c) !== '0' && modoOrbe(c) !== 'hablando' && visible(c)),
    paso: (t) => document.querySelectorAll('.orbe-m canvas').forEach(c => { const m = modoOrbe(c); if (m !== '0' && m !== 'hablando' && visible(c)) dibujarOrbe(c, t, m === '1' ? 'pensando' : m); })
  });
  R.orbeQuieto = (c) => dibujarOrbe(c, 900, 'pensando');
  new MutationObserver(() => document.querySelectorAll('.orbe-m canvas').forEach(R.orbeQuieto)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });   // toma el color del tema nuevo

  /* ================== BOTÓN DÍA / NOCHE ==================
     Un cuadrado que se desliza; el sol y la luna son de cuadraditos que se deshacen y se rearman. */
  function iconoPx(tipo) {
    const on = (x, y) => tipo === 'sol'
      ? ((x - 5) ** 2 + (y - 5) ** 2 <= 5) || [[5, 0], [5, 10], [0, 5], [10, 5], [2, 2], [8, 2], [2, 8], [8, 8], [5, 1], [5, 9], [1, 5], [9, 5]].some(([a, b]) => a === x && b === y)
      : (((x - 5) ** 2 + (y - 5.5) ** 2 <= 17) && !((x - 7.3) ** 2 + (y - 3.6) ** 2 <= 13)) || (x === 9 && y === 8) || (x === 8 && y === 1);
    let r = '', k = 0;
    for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) if (on(x, y)) {
      const dx = ((k * 37) % 13) - 6, dy = ((k * 53) % 11) - 5; k++;
      r += `<rect x="${x}" y="${y}" width="1" height="1" style="--dx:${dx}px;--dy:${dy}px;--de:${(k * 17) % 160}ms"/>`;
    }
    return `<svg class="tema-ic tema-${tipo}" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  R.botonTema = (cl = '') => `<button class="tema-b ${cl}" data-r6="tema" role="switch" aria-checked="${document.documentElement.dataset.tema === 'dia'}" aria-label="Modo día"><span class="tema-k">${iconoPx('sol')}${iconoPx('luna')}</span></button>`;
  function ponerTema(t) {
    document.documentElement.dataset.tema = t;
    document.querySelectorAll('.tema-b').forEach(b => { b.setAttribute('aria-checked', String(t === 'dia')); b.setAttribute('aria-label', t === 'dia' ? 'Modo día (activo)' : 'Modo día'); });
    try { localStorage.setItem('euclides-tema', t); } catch (e) { /* sin almacenamiento */ }
    R.despertar();
  }
  R.ponerTema = ponerTema;

  /* ================== INDICADOR LÍQUIDO DEL RIEL ==================
     La pastilla del botón activo corre hasta el nuevo y se estira en el camino, como una gota. */
  R.moverIndicador = (marco) => {
    [['.riel', '.riel-b[aria-current="page"]', 'y'], ['.m-nav', 'button[aria-current="page"]', 'x']].forEach(([sc, sb, eje]) => {
      const cont = marco.querySelector(sc); if (!cont) return;
      const ind = cont.querySelector('.ind-liq'), b = cont.querySelector(sb); if (!ind) return;
      if (!b) { ind.style.opacity = '0'; return; }
      const v = eje === 'y' ? b.offsetTop : b.offsetLeft, tam = eje === 'y' ? b.offsetHeight : b.offsetWidth;
      const fin = eje === 'y' ? `translateY(${v}px)` : `translateX(${v}px)`;
      ind.style[eje === 'y' ? 'height' : 'width'] = tam + 'px';
      const antes = ind._v;
      ind.style.opacity = '1'; ind.style.transform = fin; ind._v = v;
      if (antes == null || antes === v || reducir() || !ind.animate) return;
      const medio = (antes + v) / 2, est = 1 + Math.min(.9, Math.abs(v - antes) / (tam * 3.2));
      const T = (p, s) => eje === 'y' ? `translateY(${p}px) scaleY(${s})` : `translateX(${p}px) scaleX(${s})`;
      ind.animate([{ transform: T(antes, 1) }, { transform: T(medio, est), offset: .45 }, { transform: T(v, .92), offset: .8 }, { transform: T(v, 1) }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  };

  /* ================== PILA DE AVISOS ==================
     Los avisos se apilan asomándose; al pasar el mouse se abren en lista; se descartan deslizándolos o con la ×. */
  const AVISOS = [['Correo al profe de Física', 'Borrador listo · falta tu Sí', 'Revisar', 'mensajes:c2'], ['Metis quiere editar Euclides', 'Permiso para cambiar archivos', 'Revisar'], ['Publicar la web de Euclides', 'Netlify · necesita tu Sí', 'Revisar']];
  R.pilaHTML = () => `<div class="pila" role="region" aria-label="Requiere tu Sí">
      <div class="pila-t"><b>Requiere tu Sí</b>${ej}<button class="pila-todo" data-r6="pila-todo">Ver en lista</button></div>
      <div class="pila-l">${AVISOS.map(([t, s, b, d], n) => `<div class="tst" style="--n:${n}"><span class="tst-i">${ic('check', 'i-s')}</span><span class="tst-t"><b>${t}</b><small>${s}</small></span><button class="tst-b" ${d ? `data-r6="tst-abre" data-d="${d}"` : ''}>${b}</button><button class="tst-x" data-r6="tst-x" aria-label="Descartar">${ic('x', 'i-s')}</button></div>`).join('')}</div>
      <p class="pila-vacia">Nada pendiente. MONA te avisa si algo necesita tu Sí.</p></div>`;
  function reordenarPila(pila) {
    const ts = [...pila.querySelectorAll('.tst:not(.fuera)')];
    ts.forEach((t, n) => t.style.setProperty('--n', n));
    pila.closest('.marco').querySelectorAll('.btn-campana .insignia').forEach(b => { b.textContent = ts.length; b.hidden = !ts.length; });
    pila.closest('.marco').querySelectorAll('.btn-campana').forEach(b => b.setAttribute('aria-label', `Requiere tu Sí: ${ts.length}`));
    pila.dataset.vacia = ts.length ? '0' : '1';
    pila.style.setProperty('--cuantos', Math.max(1, ts.length));
  }
  function descartar(t) {
    t.classList.add('fuera'); const pila = t.closest('.pila');
    setTimeout(() => { t.remove(); reordenarPila(pila); }, reducir() ? 0 : 260); reordenarPila(pila);
  }
  function deslizables(marco) {
    marco.addEventListener('pointerdown', (e) => {
      const t = e.target.closest('.tst'); if (!t || e.target.closest('button')) return;
      const x0 = e.clientX; let dx = 0; t.setPointerCapture(e.pointerId); t.classList.add('arrastre');
      const mov = (ev) => { dx = ev.clientX - x0; t.style.setProperty('--dx', dx + 'px'); };
      const sube = () => { t.removeEventListener('pointermove', mov); t.classList.remove('arrastre'); if (Math.abs(dx) > 90) descartar(t); else t.style.setProperty('--dx', '0px'); };
      t.addEventListener('pointermove', mov); t.addEventListener('pointerup', sube, { once: true }); t.addEventListener('pointercancel', sube, { once: true });
    });
  }

  /* ================== HIPERFOCO (inspirado en «Look Away») ==================
     Vidrio translúcido que deja ver el fondo: «Ahora» (reloj de arena, cuenta con dígitos que ruedan, pausar o alargar, foco
     de ahora y próxima pausa) y «Resumen» (medidor de medio círculo con dos anillos: foco y pausas). Cifras de EJEMPLO. */
  const DIA_F = { hoy: ['Puntaje de hoy', 87, 80, '52 de 60', '4 de 5', '4 h 11 min', '43 min', 'Vas parejo entre foco y pausas. Sigue así.'],
    ayer: ['Puntaje de ayer', 64, 40, '38 de 60', '2 de 5', '3 h 02 min', '1 h 10 min', 'Saltaste pausas: hoy toma las cortas.'] };
  const digitos = (txt) => [...txt].map(ch => /\d/.test(ch) ? `<span class="dg" style="--d:${ch}"><span class="dg-c">${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>` : `<span class="dg-p">${ch}</span>`).join('');
  R.ponerDigitos = (el, txt) => { const ds = el.querySelectorAll('.dg'), n = txt.replace(/\D/g, ''); if (ds.length !== n.length) { el.innerHTML = digitos(txt); return; } ds.forEach((d, k) => { if (d.style.getPropertyValue('--d') !== n[k]) d.style.setProperty('--d', n[k]); }); };
  const medidor = (d) => `<svg class="gauge-s" viewBox="0 0 160 92" aria-hidden="true">
      ${Array.from({ length: 25 }, (_, k) => { const a = Math.PI * (1 - k / 24), c = Math.cos(a), s2 = Math.sin(a); return `<line class="g-tic" x1="${(80 + c * 73).toFixed(1)}" y1="${(84 - s2 * 73).toFixed(1)}" x2="${(80 + c * 77).toFixed(1)}" y2="${(84 - s2 * 77).toFixed(1)}"/>`; }).join('')}
      <path d="M16 84a64 64 0 0 1 128 0" class="g-fondo g-a"/><path d="M16 84a64 64 0 0 1 128 0" class="g-val g-a" pathLength="100" style="--v:${d[1]}"/>
      <path d="M28 84a52 52 0 0 1 104 0" class="g-fondo g-b"/><path d="M28 84a52 52 0 0 1 104 0" class="g-val g-b" pathLength="100" style="--v:${d[2]}"/></svg>`;
  const resumenFoco = (k) => { const d = DIA_F[k]; return `<div class="foco-dia"><button class="foco-flecha" data-r6="foco-dia" data-v="ayer" aria-label="Día anterior" ${k === 'ayer' ? 'disabled' : ''}>${ic('chevI', 'i-s')}</button><b>${d[0]}</b><button class="foco-flecha" data-r6="foco-dia" data-v="hoy" aria-label="Día siguiente" ${k === 'hoy' ? 'disabled' : ''}>${ic('chevD', 'i-s')}</button></div>
      <div class="gauge">${medidor(d)}<b class="gauge-n">${d[1]}</b><span class="gauge-s2">de 100 ${ej}</span></div>
      <p class="foco-msg">${d[7]}</p>
      <div class="foco-f"><i class="foco-ic am">${ic('rayoN', 'i-s')}</i><span>Puntaje de foco</span><b>${d[3]}</b></div>
      <div class="foco-lista"><span><i class="pt am"></i>Foco total</span><b>${d[5]}</b><span><i class="pt am"></i>Tramo más largo</span><b>${d[6]}</b><span><i class="pt li"></i>Pausas tomadas</span><b>${d[4]}</b></div>`; };
  R.focoHTML = () => `<div class="foco-w" role="dialog" aria-label="Hiperfoco">
      <div class="foco-cab"><span></span><div class="seg foco-seg" role="tablist"><button role="tab" aria-selected="true" data-r6="foco-tab" data-v="ahora">Ahora</button><button role="tab" aria-selected="false" data-r6="foco-tab" data-v="resumen">Resumen</button></div><button class="btn-ic foco-x" data-r6="foco-cerrar" aria-label="Cerrar el hiperfoco">${ic('cerrarN', 'i-s')}</button></div>
      <div class="foco-ahora" data-v="ahora">${ic('arena', 'foco-arena')}<span class="foco-l">La pausa empieza en</span><b class="foco-cuenta" aria-hidden="true">${digitos('24:29')}</b><span class="voz-sr foco-sr">24:29</span>
        <div class="foco-bts"><button class="foco-b prim" data-r6="foco-pausa">Pausar ahora</button><button class="foco-b" data-r6="foco-mas" data-m="1">+1 min</button><button class="foco-b" data-r6="foco-mas" data-m="5">+5 min</button></div>
        <div class="foco-f"><i class="foco-ic am">${ic('rayoN', 'i-s')}</i><span>Foco de ahora</span><b class="foco-ya">5 min</b></div>
        <div class="foco-f"><i class="foco-ic li">${ic('cafe', 'i-s')}</i><span>Próxima pausa</span><b>Corta · 1 min</b></div>
        <button class="foco-fin" data-r6="foco-fin">Terminar el hiperfoco</button></div>
      <div class="foco-res" data-v="resumen" hidden>${resumenFoco('hoy')}</div>
    </div>`;
  R.resumenFoco = resumenFoco;

  /* ================== BOTONERA FIJA  ==================
     Calendario, fondo, hiperfoco y campana. Se ven en todas las vistas: en el
     chat de MONA, bajo la caja de texto (donde ya estaba el calendario); en las demás, en la barra de arriba. */
  R.botoneraHTML = (lugar, tipo) => `<div class="botonera" data-lugar="${lugar}" role="toolbar" aria-label="${lugar === 'chat' ? 'Nessera hoy, calendario' : 'Calendario'}, fondo, hiperfoco y avisos">
      ${lugar === 'chat' ? '<button class="bo-nh" data-r6="nh-abre" aria-haspopup="dialog" aria-expanded="false" aria-label="Nessera hoy" title="Nessera hoy"></button>' : ''}
      ${R.p.noxBoton(lugar === 'barra' ? tipo + '-pop' : tipo)}
      <button class="bo-fondo" data-r6="fondos-abre" aria-expanded="false" aria-label="Fondo del chat" title="Fondo del chat">${R.icImg()}</button>
      <button class="bo-foco btn-foco" data-r6="foco" aria-pressed="false" aria-expanded="false" aria-label="Hiperfoco" title="Hiperfoco">${ic('diana')}<b class="bo-t">24:29</b></button>
      <button class="bo-campana btn-campana" data-acc="campana" aria-label="Requiere tu Sí: 3" title="Requiere tu Sí">${ic('campanaN')}<b class="insignia">3</b></button>
    </div>`;
  /* ventanas que se abren desde un botón (calendario fuera del inicio, fondos fuera del chat, hiperfoco, avisos): junto al
     botón, abajo si caben y si no arriba, sin salirse del marco. En el teléfono van de lado a lado. */
  R.anclar = (el, b, marco) => {
    if (!el || !b) return;
    const m = marco.getBoundingClientRect(), esc = m.width / (marco.offsetWidth || 1) || 1, r = b.getBoundingClientRect();
    const W = marco.offsetWidth, Hm = marco.offsetHeight, bx = (r.left - m.left) / esc, by = (r.top - m.top) / esc, bw = r.width / esc, bh = r.height / esc;
    const movil = marco.classList.contains('movil');
    el.style.right = 'auto'; el.style.bottom = 'auto'; if (movil) el.style.width = (W - 20) + 'px';
    const w = el.offsetWidth, h = el.offsetHeight, abajo = by + bh + 8 + h <= Hm - 10 || by - 8 - h < 10;
    const izq = movil ? 10 : Math.max(10, Math.min(W - w - 10, bx + bw - w));
    el.style.left = izq + 'px'; el.style.top = Math.max(10, abajo ? by + bh + 8 : by - 8 - h) + 'px';
    el.dataset.arriba = abajo ? '0' : '1';
    el.style.transformOrigin = `${Math.round(bx + bw / 2 - izq)}px ${abajo ? '0' : '100%'}`;
  };
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* ================== MODO HABLAR ==================
     En el chat, la voz vive en la caja de texto: una onda de cuadraditos de colores en su borde de abajo .
     Fuera del chat queda una pestaña chica flotante, para seguir hablando en otra pantalla. */
  R.vozHTML = () => `<div class="voz-flota" data-piensa="escuchando" role="dialog" aria-label="Hablando con MONA">
        <div class="vf-sup">${R.orbe(36)}<div class="vf-t"><b>Hablando con MONA</b><span class="vf-e">Escuchando…</span></div><span class="vf-reloj">00:00</span></div>
        <canvas class="onda-px" width="560" height="70" aria-hidden="true"></canvas>
        <div class="vf-bts"><button class="btn-ic" data-r6="voz-mute" aria-pressed="false" aria-label="Silenciar el micrófono">${ic('mic')}</button><button class="btn-ic" data-r6="voz-min" aria-label="Achicar la pestaña">${ic('teclado')}</button><span class="vf-nota">No se cierra al cambiar de pantalla</span><button class="vf-fin" data-r6="voz-fin" aria-label="Terminar la conversación">${ic('x')}</button></div>
      </div>`;
  /* onda de puntos de colores: columnas de puntos cuya altura sigue un sonido simulado */
  const COLS = ['#51bd62', '#9dd5da', '#6ea6c8', '#b9a7ff', '#51bd62'];
  function mezcla(u) { const n = COLS.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; const a = COLS[i], b = COLS[i + 1]; const h = (s, k) => parseInt(s.slice(k, k + 2), 16); return `rgb(${[1, 3, 5].map(k => Math.round(h(a, k) + (h(b, k) - h(a, k)) * f)).join(',')})`; }
  function dibujarOnda(c, t, modo, silencio) {
    const x = c.getContext('2d'), w = c.width, h = c.height, paso = Math.max(6, Math.round(w / 90)), tam = paso * .55;
    x.clearRect(0, 0, w, h);
    const amp = silencio ? .05 : modo === 'hablando' ? 1 : modo === 'pensando' ? .25 : .7;
    for (let cx = 0, i = 0; cx < w; cx += paso, i++) {
      const u = cx / w, env = Math.exp(-((u - .5) ** 2) / .07);
      const n = .45 + .3 * Math.sin(i * .55 + t * .006) + .25 * Math.sin(i * 1.7 - t * .011);
      const alto = Math.max(1, Math.round(env * n * amp * (h / paso)));
      x.fillStyle = mezcla(u);
      for (let k = 0; k < alto; k++) { x.globalAlpha = 1 - k / (alto + 2) * .8; x.fillRect(cx, h - (k + 1) * paso, tam, tam); }
    }
    x.globalAlpha = 1;
  }
  R.tarea({
    activa: () => !reducir() && [...document.querySelectorAll('.onda-px')].some(c => visible(c)),
    paso: (t) => document.querySelectorAll('.onda-px').forEach(c => { if (!visible(c)) return; const p = c.closest('[data-piensa]'); dibujarOnda(c, t, p ? p.dataset.piensa : 'escuchando', p && p.dataset.mute === '1'); })
  });
  R.ondaQuieta = (c) => dibujarOnda(c, 1200, 'hablando', false);

  /* ---------- onda de puntos en la caja del chat  ----------
     Inspirado en «audio-reactive voice visualizer»: al tocar Hablar salen rayitas de colores del botón y se
     arma un cerro de cuadraditos en el borde de abajo de la caja, que sigue la voz (simulada) y el puntero; al pensar,
     una franja corre de lado a lado y sube por las esquinas; al terminar, los puntos vuelven al botón. Un solo canvas en
     el bucle único; con «Reducir movimiento» queda quieto. Las frases que se oyen son de EJEMPLO. */
  R.vozCajaHTML = () => `<div class="voz-clip" aria-hidden="true"><canvas class="voz-px"></canvas></div>`;
  R.vozTxtHTML = () => `<div class="voz-txt" aria-hidden="true"><span class="vzt-v"><span class="vzt-l"></span></span>${ej}</div><span class="voz-sr" aria-live="polite"></span>`;
  const FRASES_VOZ = [
    ['Recuérdame revisar la maqueta antes de las 20:00', 'Listo: te aviso a las 19:30.'],
    ['¿Qué me queda para hoy?', 'La entrega de Cálculo a las 18:00 y la reunión del grupo de estudio a las 20:30.']
  ];
  const hashPx = (a, b, c) => { let v = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1442695041); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  function paletaVoz() {
    const h = (s) => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16));
    const cs = getComputedStyle(document.documentElement).getPropertyValue('--voz-arco').trim().split(/[\s,]+/).filter(s => /^#[0-9a-f]{6}$/i.test(s)).map(h);
    if (cs.length < 2) cs.push([81, 189, 98], [111, 166, 200]);
    const n = cs.length, lut = [];
    for (let i = 0; i < 96; i++) { const u = i / 96 * n, a = Math.floor(u), b = (a + 1) % n, f = u - a; lut.push(`rgb(${[0, 1, 2].map(k => Math.round(cs[a][k] + (cs[b][k] - cs[a][k]) * f)).join(',')})`); }
    return lut;
  }
  function ondaCaja(marco) {
    const PASO = 4, TAM = 2.6, FIJO = Q.get('vozest');          // vozest=escuchando|pensando|hablando: estado fijo para las capturas
    const S = { on: false, sal: 0, ini: 0, est: 'escuchando', mute: false, alt: [], chis: [], rayos: [], ptr: null, cen: .5, lut: null, tema: '', w: 0, h: 0, d: 1, c: null, x: null, ult: 0 };
    const $ = (s) => marco.querySelector(s);
    const col = (u) => S.lut[((Math.floor(u * 96) % 96) + 96) % 96];
    let gT = [], fi = 0;
    function medir() {
      const c = $('.voz-px'); if (!c) return false;
      const r = c.getBoundingClientRect(); if (!r.width || !r.height) return false;
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (S.c !== c || S.w !== r.width || S.h !== r.height || S.d !== d) { S.c = c; S.w = r.width; S.h = r.height; S.d = d; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); S.x = c.getContext('2d'); }
      S.x.setTransform(d, 0, 0, d, 0, 0);
      const t = temaC(); if (t !== S.tema || !S.lut) { S.tema = t; S.lut = paletaVoz(); }
      return true;
    }
    function boton() {                                          // centro del botón Hablar, medido en el canvas
      const b = $('.caja .btn-hablar'); if (!b || !S.c) return [S.w - 30, S.h - 24];
      const rb = b.getBoundingClientRect(), rc = S.c.getBoundingClientRect(); return [rb.left + rb.width / 2 - rc.left, rb.top + rb.height / 2 - rc.top];
    }
    // voz simulada: sílabas que suben y bajan, con pausas cortas
    const voz = (t) => { const s = Math.max(0, Math.sin(t * .0047)) * (.55 + .45 * Math.sin(t * .0131 + 1)) + .25 * Math.max(0, Math.sin(t * .0089 + 2)); return Math.min(1, (Math.sin(t * .0009) > -.55 ? 1 : .2) * (.28 + s)); };
    function metas(tt, n, R) {                                  // alto (en filas) que busca cada columna
      const m = new Array(n), a = Math.min(1, Math.max(0, (tt - 200) / 480)), e = a * a * (3 - 2 * a);
      if (S.mute) { m.fill(.7 * e); return m; }
      if (S.est === 'pensando') {
        const p = .5 - .5 * Math.cos(tt * .0026), sube = Math.max(0, 1 - Math.min(p, 1 - p) / .12);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1), lado = (u < .5) === (p < .5);
          m[i] = e * (1.1 + R * .5 * Math.exp(-((u - p) ** 2) / .008) + (lado ? R * .75 * sube * Math.max(0, 1 - Math.min(u, 1 - u) / .045) : 0));
        }
        return m;
      }
      const habla = S.est === 'hablando';
      const v = S.fijo ? .85 : habla ? .5 + .5 * Math.abs(Math.sin(tt * .0061) * Math.sin(tt * .0023 + .5)) : voz(tt);
      S.cen = S.fijo ? .5 : S.cen + ((S.ptr != null && !habla ? S.ptr : .5 + .15 * Math.sin(tt * .0006)) - S.cen) * .06;
      const sg = habla ? .05 : .03 + .01 * Math.sin(tt * .001);
      for (let i = 0; i < n; i++) { const u = i / (n - 1); m[i] = e * (.8 + R * .92 * v * Math.exp(-((u - S.cen) ** 2) / sg) * (.78 + .22 * Math.sin(i * .7 + tt * .012))); }
      return m;
    }
    function dibujar(t, quieto) {
      const x = S.x, w = S.w, h = S.h, n = Math.floor(w / PASO), R = Math.min(Math.floor((h - 2) / PASO), h > 70 ? 11 : 9);
      const dt = Math.min(50, S.ult ? t - S.ult : 16.7); S.ult = t;
      x.clearRect(0, 0, w, h);
      if (S.alt.length !== n) S.alt = new Array(n).fill(0);
      const m = S.on ? metas(t - S.ini, n, R) : null, k1 = quieto ? 1 : 1 - Math.pow(S.on ? .8 : .84, dt / 16.7);
      let pico = 0, ip = 0;
      for (let i = 0; i < n; i++) { S.alt[i] += ((m ? m[i] : 0) - S.alt[i]) * k1; if (S.alt[i] > pico) { pico = S.alt[i]; ip = i; } }
      const f = quieto ? 0 : Math.floor(t / 110), giro = quieto ? 0 : (t / 9000) % 1, noche = !S.tema.startsWith('dia');
      if (noche && pico > 2) {                                   // halo suave bajo el cerro (solo de noche)
        const cx = ip * PASO, r = Math.min(w * .3, 30 + pico * PASO * 2.4), g = x.createRadialGradient(cx, h, 0, cx, h, r);
        g.addColorStop(0, col(ip / n * .8 + giro).replace('rgb(', 'rgba(').replace(')', ',.26)')); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.globalAlpha = 1; x.fillStyle = g; x.fillRect(cx - r, h - r, 2 * r, r);
      }
      for (let i = 0; i < n; i++) {
        const H = S.alt[i]; if (H < .05) continue;
        const u = i / n, filas = Math.min(R + 1, Math.ceil(H));
        for (let k = 0; k < filas; k++) {
          const dens = k === 0 ? .55 + .45 * Math.min(1, Math.max(0, (H - 1) / 2)) : .92 - .4 * k / Math.max(1, H);
          if (hashPx(i, k, f) > Math.min(1, H - k) * dens) continue;
          x.globalAlpha = .95 - .55 * k / Math.max(2, H);
          x.fillStyle = col(u * .8 + giro + k * .012);
          x.fillRect(i * PASO + .7, h - (k + 1) * PASO, TAM, TAM);
        }
      }
      if (quieto) { x.globalAlpha = 1; return; }
      // chispas que suben desde la punta del cerro (más si el puntero está encima, como en la referencia)
      if (S.on && !S.mute && S.est !== 'pensando' && pico > 3 && S.chis.length < 46 && Math.random() < (S.ptr != null ? .6 : .28) * Math.min(1, pico / R)) {
        const i = Math.max(0, Math.min(n - 1, Math.round(ip + (Math.random() - .5) * 12)));
        S.chis.push({ x: i * PASO, y: h - S.alt[i] * PASO, vx: (Math.random() - .5) * .35, vy: -(.35 + Math.random() * .9), v: 1, u: i / n });
      }
      S.chis = S.chis.filter(p => (p.v -= dt / 760) > 0);
      S.chis.forEach(p => { const s = dt / 16.7; p.x += p.vx * s; p.y += p.vy * s; x.globalAlpha = p.v * .9; x.fillStyle = col(p.u * .8 + giro); x.fillRect(Math.round(p.x / PASO) * PASO + .7, h - Math.round((h - p.y) / PASO) * PASO, TAM, TAM); });
      // rayitas: salen del botón al empezar y vuelven a él al terminar
      S.rayos = S.rayos.filter(r => (r.v -= dt / r.dur) > 0);
      x.lineWidth = 1.2; x.lineCap = 'round';
      S.rayos.forEach(r => {
        const s = dt / 16.7, fr = Math.pow(.9, s);
        if (r.vuelve) { r.vx = (r.vx + (r.tx - r.x) * .012 * s) * fr; r.vy = (r.vy + (r.ty - r.y) * .012 * s) * fr; }
        else { r.vy = (r.vy + (r.ty - r.y) * .02 * s) * fr; r.vx *= Math.pow(.985, s); }
        r.x += r.vx * s; r.y += r.vy * s;
        const c = col(r.u + giro); x.globalAlpha = Math.min(1, r.v * 1.8) * .9; x.strokeStyle = c;
        x.beginPath(); x.moveTo(r.x - r.vx * 3.2, r.y - r.vy * 3.2); x.lineTo(r.x, r.y); x.stroke();
        x.fillStyle = c; x.fillRect(r.x - 1.1, r.y - 1.1, 2.2, 2.2);
      });
      x.globalAlpha = 1;
    }
    // onda quieta («Reducir movimiento» o capturas): se redibuja si la caja cambia de tamaño o de tema
    const quieto = () => { if (S.on && medir()) { S.alt = []; S.fijo = true; dibujar(S.ini + 4000, true); S.fijo = false; } };
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { ajustar(); if (reducir()) quieto(); }); requestAnimationFrame(() => ['.voz-px', '.vzt-v'].forEach(k => { const e = $(k); if (e) ro.observe(e); })); }
    R.tarea({
      activa: () => {
        if (reducir()) { if (S.on && S.tema && S.tema !== temaC()) quieto(); return false; }
        if (!S.on && S.sal && performance.now() - S.sal > 760) { if (S.x) S.x.clearRect(0, 0, S.w, S.h); S.sal = 0; S.alt = []; S.chis = []; S.rayos = []; }
        return (S.on || S.sal > 0) && visible($('.voz-px'));
      },
      paso: (t) => { if (medir()) dibujar(t); }
    });
    // el cerro sigue al puntero mientras está sobre la caja (en el teléfono no hay puntero)
    marco.addEventListener('pointermove', (e) => {
      if (!S.on || !S.c || e.pointerType === 'touch') return;
      if (!(e.target.closest && e.target.closest('.caja'))) { S.ptr = null; return; }
      const r = S.c.getBoundingClientRect(); S.ptr = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    });
    marco.addEventListener('pointerleave', () => { S.ptr = null; });
    // texto de la caja: lo que se oye, «Pensando…» y la respuesta, como subtítulos de una línea
    const sr = (s) => { const e = $('.voz-sr'); if (e) e.textContent = s; };
    function ajustar() { const v = $('.vzt-v'), l = $('.vzt-l'); if (!v || !l) return; const d = Math.max(0, l.scrollWidth - v.clientWidth); l.style.transform = d ? `translateX(${-d}px)` : ''; v.classList.toggle('corrido', d > 0); }
    function texto(html, cl = '') { const l = $('.vzt-l'); if (!l) return; l.className = 'vzt-l ' + cl; l.innerHTML = html; ajustar(); }
    function palabra(w, cl = '') { const l = $('.vzt-l'); if (!l) return; l.insertAdjacentHTML('beforeend', `<span class="vzt-w ${cl}">${w}</span>`); ajustar(); }
    function estado(s) {
      S.est = s; marco.dataset.vozest = s;
      const p = $('.voz-flota'); if (p) { p.dataset.piensa = s; p.querySelectorAll('.vf-e').forEach(e => { e.textContent = { escuchando: 'Escuchando…', pensando: 'Pensando…', hablando: 'Hablando…' }[s]; }); }
      R.despertar();
    }
    const g = (ms, fn) => gT.push(setTimeout(fn, ms));
    function guion() {
      gT.forEach(clearTimeout); gT = [];
      if (!S.on) return;
      if (S.mute) { estado('escuchando'); texto('Micrófono en silencio', 'vzt-ph'); sr('Micrófono en silencio'); return; }
      const [dice, resp] = FRASES_VOZ[fi % FRASES_VOZ.length];
      if (FIJO) {
        estado(FIJO);
        if (FIJO === 'pensando') texto('Pensando…', 'vzt-ph vzt-pulso');
        else if (FIJO === 'hablando') { texto('<b class="vzt-q">MONA</b>'); resp.split(' ').forEach(w => palabra(w, 'vzt-r')); }
        else { texto(''); dice.split(' ').forEach(w => palabra(w)); }
        return;
      }
      fi++;
      estado('escuchando'); texto('Escuchando…', 'vzt-ph'); sr('Escuchando');
      const ws = dice.split(' '), rs = resp.split(' '); let t = 1000;
      ws.forEach((w, i) => g(t + i * 380, () => { if (i === 0) texto(''); palabra(w); }));
      t += ws.length * 380 + 700;
      g(t, () => { estado('pensando'); texto('Pensando…', 'vzt-ph vzt-pulso'); sr('Pensando'); });
      t += 2300;
      g(t, () => { estado('hablando'); texto('<b class="vzt-q">MONA</b>'); sr('MONA: ' + resp); });
      rs.forEach((w, i) => g(t + 250 + i * 230, () => palabra(w, 'vzt-r')));
      g(t + 250 + rs.length * 230 + 1600, guion);
    }
    return {
      entrar() {
        S.on = true; S.sal = 0; S.ini = performance.now(); S.ult = 0; S.chis = []; S.rayos = []; S.ptr = null; S.cen = .5; S.mute = false;
        const listo = medir();
        if (FIJO) S.ini -= 4000;
        else if (listo && !reducir()) {
          const [bx, by] = boton();
          for (let k = 0; k < 28; k++) S.rayos.push({ x: bx + (Math.random() - .5) * 8, y: by + (Math.random() - .5) * 8, vx: -(3 + Math.random() * 11), vy: (Math.random() - .25) * 2.4, ty: S.h - 3 - Math.random() * 14, u: Math.random(), v: 1, dur: 520 + Math.random() * 400 });
        }
        guion();
        if (reducir()) quieto(); else R.despertar();
      },
      salir() {
        if (!S.on) return; S.on = false; gT.forEach(clearTimeout); gT = [];
        if (reducir() || !medir()) { if (S.x) S.x.clearRect(0, 0, S.w, S.h); S.alt = []; return; }
        S.sal = performance.now(); const [bx, by] = boton(), n = S.alt.length;
        for (let k = 0; k < 30 && n; k++) { const i = Math.floor(Math.random() * n); if (S.alt[i] < .5) continue; S.rayos.push({ x: i * PASO, y: S.h - Math.random() * S.alt[i] * PASO, vx: (Math.random() - .5) * 2, vy: -Math.random() * 1.5, tx: bx, ty: by, vuelve: true, u: i / n, v: 1, dur: 420 + Math.random() * 260 }); }
        R.despertar();
      },
      mute(on) { if (S.mute === on) return; S.mute = on; if (S.on) guion(); }
    };
  }

  /* ================== BARRA DEL CHAT ==================
     orbe que se vuelve puntos al enviar; botón enviar de metal líquido; el + abre cuatro atajos;
     esfuerzo de razonamiento con un cerebro que se desliza; borde arcoíris mientras MONA trabaja. */
  R.orbeBarra = () => `<span class="orbe-pb" aria-hidden="true"><i></i><b></b><b></b><b></b><b></b></span>`;
  R.atajosHTML = () => `<div class="mas-fila" role="menu" aria-label="Agregar al chat">
      ${[['adjunto', 'Subir', 'archivos'], ['carpetaA', 'Carpeta', 'de trabajo'], ['paquete', 'Plugins', 'instalados (12)'], ['comando', 'Skills', 'y comandos']].map(([i, a, b], k) => `<button class="atajo" role="menuitem" tabindex="-1" style="--k:${k}">${ic(i)}<span>${a}<br>${b}</span></button>`).join('')}</div>`;
  R.enviarHTML = () => `<button class="btn-env metal" data-acc="enviar" aria-label="Enviar"><span class="metal-aro" aria-hidden="true"><i></i></span><span class="metal-c">${ic('flecha')}</span></button>`;
  R.bordeArco = () => `<div class="borde-arco" aria-hidden="true"><i></i></div>`;
  const NIVELES = ['Bajo', 'Medio', 'Alto', 'Extra', 'Máximo'];
  const CEREBRO = ['.XXX.XXX.', 'XX.XXX.XX', 'X.XX.XX.X', 'XXX.X.XXX', 'X.XX.XX.X', 'XX.XXX.XX', '.XXX.XXX.'];
  const cerebro = () => `<svg viewBox="0 0 9 7" shape-rendering="crispEdges" aria-hidden="true">${CEREBRO.map((f, y) => [...f].map((c, x) => c === 'X' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`;
  R.esfuerzoHTML = (n = 2) => `<div class="esf" data-n="${n}">
      <div class="esf-cab"><span>Esfuerzo</span><b class="esf-n">${NIVELES[n]}</b>
        <span class="esf-ay" tabindex="0" role="button" aria-describedby="esf-tip">${ic('ayuda', 'i-s')}<span class="esf-tip" id="esf-tip" role="tooltip">Más esfuerzo: piensa más antes de responder y gasta más uso.</span></span></div>
      <div class="esf-lim"><span>Más rápido</span><span>Más inteligente</span></div>
      <div class="esf-pista" role="radiogroup" aria-label="Esfuerzo de razonamiento">
        <span class="esf-riel" aria-hidden="true"><span class="esf-llena"></span></span>
        <canvas class="esf-cv" aria-hidden="true"></canvas>
        <span class="esf-rec" aria-hidden="true"><i></i><small>Recomendado</small></span>
        ${NIVELES.map((t, k) => `<button role="radio" aria-checked="${k === n}" tabindex="${k === n ? 0 : -1}" aria-label="${t}${k === 2 ? ' (recomendado)' : ''}" data-r6="esf" data-n="${k}" style="--k:${k}"><i></i></button>`).join('')}
        <span class="esf-cer" aria-hidden="true">${cerebro()}</span></div></div>`;
  R.NIVELES = NIVELES;

  /* ================== PLAN DE MONA ==================
     MONA propone un plan; cada paso se aprueba o se salta. Al ejecutarlo, la tarjeta pasa a ser el panel de
     «tests visualised» (rehecho el 11-dic): título que cambia letra a letra, reloj, gráfico en vivo de acciones
     terminadas por segundo, una barra de segmentos por paso (un segmento = una acción), fallas en rojo, «Arreglando…»
     con su detalle y la repetición. El registro queda detrás del botón «Registro». Cifras de ejemplo. */
  const PASOS = [
    ['buscar', 'Revisar las 35 referencias', 'Sacar fotogramas de cada video y anotar qué se mueve, cuánto dura y en qué orden.', 'Lectura', 'Fotogramas de 32 videos', 1900],
    ['lapiz', 'Limpiar el inicio', 'Dejar solo el saludo, la caja de texto y las tarjetas.', 'Diseño', 'Inicio listo', 1400],
    ['codigo', 'Construir la ronda 6', 'Llevar las referencias a la maqueta: chat, inicio, Nessera, Othos, Metis.', 'Código', '14 piezas nuevas', 2600],
    ['rayo', 'Medir y capturar', 'Fotogramas por segundo, contraste y capturas de PC y teléfono.', 'Medición', '60 fps · AA', 1500],
    ['enviar', 'Subir a GitHub', 'Commit y push al repositorio mona.', 'Git', 'Pide tu Sí', 900]
  ];
  // por paso: acciones (segmentos), segundos que dura, de qué paso depende y desde qué avance de ese paso parte.
  // «Subir a GitHub» va siempre al final, cuando ya se arregló lo que falló.
  const ACC = [35, 12, 40, 26, 6], DUR = [2.4, 1.7, 3.6, 3.4, .8];
  const DEP = [[[], 0], [[], .15], [[0, 1], 1], [[2], .4]];
  const FALLAS = { 3: [2, 5] };   // «Medir y capturar»: 2 textos bajo el contraste AA (ejemplo)
  const RES = ['Fotogramas de 32 videos', 'Inicio listo', '14 piezas nuevas', '60 fps · AA', 'push a mona'];
  R.planHTML = () => `<div class="plan" data-e="decidir">
      <div class="plan-cab"><b>Plan de MONA</b><span class="plan-np">5 pasos</span><span class="plan-est">0 de 5 decididos</span></div>
      <div class="plx">
        <div class="plx-cab">
          <span class="plx-ic">${ic('rayo', 'i-s')}</span>
          <div class="plx-tt"><b class="plx-titulo"><span class="voz-sr" aria-live="polite"></span><span class="plx-letras" aria-hidden="true"></span></b>
            <small>MONA · ronda 6 · <code class="plx-cmd">mona plan --ronda 6</code></small></div>
          <div class="plx-der"><b class="plx-reloj">0,0 s</b><small class="plx-cuenta"></small></div>
        </div>
        <div class="plx-graf">
          <div class="plx-gcab"><span>Acciones terminadas por segundo</span><span class="plx-tasa"></span></div>
          <div class="plx-lienzo"><canvas aria-hidden="true"></canvas>
            <div class="plx-arr" data-ok="0"><b>${ic('lapiz', 'i-s pa-a')}${ic('check', 'i-s pa-b')}<span class="plx-arr-t">Arreglando el contraste</span></b><small>ronda6.css <span class="mas">+6</span> <span class="menos">−2</span></small></div></div>
          <div class="plx-gpie"><span class="plx-pasada"></span><span class="plx-rep"></span></div>
        </div>
      </div>
      <ol class="plan-l">${PASOS.map(([i, t, d, tag], k) => `<li class="pp" data-k="${k}" data-s="plan">
          <div class="pp-f"><span class="pp-ic">${ic(i, 'i-s')}<i class="pp-giro"></i>${ic('check', 'i-s pp-ok')}</span><span class="pp-t">${t}</span><span class="pp-tiempo"></span><b class="pp-chip">Planeado</b></div>
          <div class="pp-det"><p>${d}</p><span class="pp-tag">${tag}</span><div class="pp-bts"><button class="pp-si" data-r6="pp-si">${ic('check', 'i-s')}Aprobar</button><button class="pp-no" data-r6="pp-no">${ic('x', 'i-s')}Saltar</button></div></div>
          <div class="pp-r"><span class="pp-n">${t}</span><span class="pp-seg" aria-hidden="true">${'<i></i>'.repeat(ACC[k])}</span><span class="pp-res"></span></div></li>`).join('')}</ol>
      <pre class="plan-log" aria-label="Registro"></pre>
      <div class="plan-pie"><span class="plan-cuenta">0 aprobados</span><button class="bt" data-r6="pp-todo">Aprobar todo</button><button class="bt prim plan-run" data-r6="pp-run" disabled>Ejecutar plan</button></div>
    </div>`;
  R.PASOS = PASOS;

  /* ================== CONTEXTO: bloques de partículas por tipo y contador en vivo ================== */
  /* contexto del chat (inspirado en «storage scanner»): las categorías son las de /context
     de Claude Code; las cifras son de ejemplo. c = color de --voz-arco (0 verde, 1 turquesa, 2 azul, 3 violeta, 4 magenta, 6 naranjo) */
  const CTX = [
    { n: 'Sistema', v: 2, c: 2, ic: 'rayo', d: 'instrucciones base de Claude Code', r: ['instrucciones del sistema'] },
    { n: 'Herramientas', v: 6, c: 3, ic: 'lapiz', d: 'leer, escribir, buscar y ejecutar', r: ['Read · Edit · Write', 'Bash · Grep · Glob'] },
    { n: 'Conectores', v: 9, c: 4, ic: 'web', d: 'Gmail, Calendar, Drive y Notion', r: ['gmail', 'google-calendar', 'google-drive', 'notion'] },
    { n: 'Memoria', v: 4, c: 1, ic: 'archivo', d: 'CLAUDE.md y la memoria de MONA', r: ['~/.claude/CLAUDE.md', 'proyecto/CLAUDE.md', 'memory/MEMORY.md'] },
    { n: 'Skills', v: 2, c: 6, ic: 'lista', d: 'las skills que puede usar', r: ['skills/diseno/SKILL.md', 'skills/redaccion/SKILL.md'] },
    { n: 'Mensajes', v: 23, c: 0, ic: 'enviar', d: 'lo que hablamos en este chat, con los archivos leídos', r: null },
  ];
  const CTX_MSJ = 42, CTX_QUEDA = 5;   // mensajes del chat de ejemplo; lo que ocupan después de resumirlos
  R.contextoHTML = () => `<section class="bloque ctx-b cas" style="--i:2">
      <div class="fila-b ctx-cab"><h3>Contexto ${ej}</h3><button class="ctx-re" data-r6="ctx-medir" aria-label="Volver a medir el contexto">${R.ic('giro', 'i-s')}<span>Medir</span></button></div>
      <p class="ctx-num"><b><span class="ctx-n">0</span> %</b><span>usado de la memoria del chat</span></p>
      <p class="ctx-estado"></p>
      <div class="ctx-lienzo"><canvas class="ctx-px" aria-hidden="true"></canvas></div>
      <ul class="ctx-ley">${CTX.map((c, k) => `<li data-k="${k}" tabindex="0" style="--c: var(--ctx-c${k}, var(--txt3))">${R.ic(c.ic, 'i-s')}<span>${c.n}</span><b class="ctx-v">0 %</b></li>`).join('')}</ul>
      <div class="ctx-pie" data-e="busca"><span class="ctx-giro" aria-hidden="true"></span><span class="ctx-ok" aria-hidden="true">${R.ic('check', 'i-s')}</span><i class="ctx-mi" aria-hidden="true"></i><p class="ctx-tip">Buscando qué se puede liberar…</p><button class="bt ctx-bt" data-r6="compactar" hidden>Resumir</button></div></section>`;
  R.CTX = CTX;

  /* barra de bloques de partículas: mide de izquierda a derecha con un frente encendido; al pasar el puntero se ilumina una
     categoría; al resumir, el bloque de los mensajes se deshace en chispas que suben (un canvas en el bucle único) */
  function escanerCtx(marco) {
    const $ = (s) => marco.querySelector(s);
    const card = $('.ctx-b'), cv = $('.ctx-px');
    if (!card || !cv) return { escanear() {}, resumir() {} };
    const n = $('.ctx-n'), est = $('.ctx-estado'), pie = $('.ctx-pie'), tip = $('.ctx-tip'), bt = $('.ctx-bt');
    const vals = [...card.querySelectorAll('.ctx-v')], lis = [...card.querySelectorAll('.ctx-ley li')];
    const PASO = 4, TAM = 2.4, AIRE = 34, OX = 2, MIDE = 2600, RESUME = 1700;
    const S = { v: CTX.map(c => c.v), p: 1, t0: 0, fase: 'quieto', calor: 0, hl: -1, hv: CTX.map(() => 0), dm: CTX.map(() => 0),
      chis: [], res: null, finAnt: 0, ult: 0, w: 0, h: 0, d: 0, cols: 0, filas: 0, x: null, tema: '', pal: [] };
    const tot = () => Math.round(S.v.reduce((a, b) => a + b, 0));
    const suave = (k) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    function paleta() {
      const cs = getComputedStyle(document.documentElement).getPropertyValue('--voz-arco').trim().split(/[\s,]+/).filter(s => /^#[0-9a-f]{6}$/i.test(s));
      S.pal = CTX.map((c, k) => { const hx = cs[c.c] || '#51bd62'; card.style.setProperty(`--ctx-c${k}`, hx); return [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)); });
      S.tema = temaC();
    }
    function medir() {
      const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false;
      const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height);
      if (w !== S.w || h !== S.h || d !== S.d || !S.x) {
        S.w = w; S.h = h; S.d = d; cv.width = w * d; cv.height = h * d; S.x = cv.getContext('2d'); S.x.setTransform(d, 0, 0, d, 0, 0);
        S.cols = Math.floor((w - OX * 2) / PASO); S.filas = Math.floor((h - AIRE - 4) / PASO);
      }
      if (!S.pal.length || S.tema !== temaC()) paleta();
      return true;
    }
    const segs = () => { let c0 = 0; return S.v.map((v, k) => { const m = Math.max(2, Math.round(v / 100 * S.cols)); const s = { k, c0, c1: c0 + m }; c0 += m; return s; }); };
    const caja = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };

    function dibujar() {
      if (!medir()) return;
      const x = S.x, oy = AIRE + 2, cols = S.cols, filas = S.filas, sg = segs(), noche = !S.tema.startsWith('dia');
      const base = noche ? '255,255,255' : '9,23,11', usados = sg[sg.length - 1].c1, frente = S.p * usados;
      x.clearRect(0, 0, S.w, S.h);
      // la caja vacía: puntos tenues donde todavía no hay nada
      x.fillStyle = `rgba(${base},${noche ? .03 : .035})`; caja(x, OX - 1, oy - 2, cols * PASO + 2, filas * PASO + 3, 6); x.fill();
      x.fillStyle = `rgba(${base},${noche ? .09 : .12})`;
      for (let c = Math.ceil(Math.min(frente, usados)); c < cols; c++) for (let f = 0; f < filas; f++) x.fillRect(OX + c * PASO + 1.3, oy + f * PASO + 1.3, 1.4, 1.4);
      sg.forEach(s => {
        const fin = Math.min(s.c1, frente); if (fin <= s.c0) return;
        const col = S.pal[s.k], hv = S.hv[s.k], ap = 1 - .68 * S.dm[s.k], x0 = OX + s.c0 * PASO, x1 = OX + fin * PASO;
        x.fillStyle = `rgba(${col},${(.07 + .12 * hv) * ap})`; caja(x, x0 + .5, oy - 1.5, Math.max(2, x1 - x0 - 1), filas * PASO + 2, 4); x.fill();
        x.strokeStyle = `rgba(${col},${(.5 + .5 * hv) * ap})`; x.lineWidth = 1; x.stroke();
        for (let c = s.c0; c < fin; c++) {
          const calor = S.p < 1 ? Math.max(0, 1 - (frente - c) / 8) : S.calor * Math.max(0, 1 - (usados - c) / 10);
          const dens = .5 + .38 * hv + .5 * calor, m = noche ? calor * .8 : calor * .35;
          const rgb = col.map(v => Math.round(v + (255 - v) * m)).join(',');
          for (let f = 0; f < filas; f++) {
            if (hashPx(c, f, s.k + 3) > dens) continue;
            const a = Math.min(1, ((noche ? .32 : .55) + (noche ? .68 : .45) * hashPx(f, c, 11)) * (.75 + .25 * hv) + calor * .4) * ap;
            x.fillStyle = `rgba(${rgb},${a})`;
            x.fillRect(OX + c * PASO + (PASO - TAM) / 2, oy + f * PASO + (PASO - TAM) / 2, TAM, TAM);
          }
        }
      });
      // brillo en el frente mientras mide
      if (S.p < 1 && frente > 0) {
        const s = sg.find(q => frente <= q.c1) || sg[sg.length - 1], col = S.pal[s.k], fx = OX + frente * PASO;
        const g = x.createRadialGradient(fx, oy + filas * PASO / 2, 0, fx, oy + filas * PASO / 2, 26);
        g.addColorStop(0, noche ? `rgba(255,255,255,.55)` : `rgba(${col},.45)`); g.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = g; x.fillRect(fx - 26, oy - 4, 52, filas * PASO + 8);
      }
      // chispas
      S.chis.forEach(p => { const k = p.t / p.max; x.fillStyle = `rgba(${p.rgb},${(1 - k) * .95})`; const z = 3.2 * (1 - .5 * k); x.fillRect(p.x - z / 2, p.y - z / 2, z, z); });
    }

    function estadoReposo() {
      if (S.res && S.res.listo) { est.innerHTML = `<span class="ctx-e1 ctx-libre">${R.ic('check', 'i-s')}Liberé ${S.res.de - CTX_QUEDA} %.</span><span class="ctx-d">Queda ${100 - tot()} % libre.</span>`; return; }
      const top = S.v.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(q => CTX[q[1]].n);
      est.innerHTML = `<span class="ctx-d">Lo que más ocupa: ${top[0]} y ${top[1]}.</span>`;
    }
    function estadoHl() {
      if (S.fase === 'mide' || S.fase === 'resume') return;
      if (S.hl < 0) { estadoReposo(); return; }
      const c = CTX[S.hl];
      est.innerHTML = `<span class="ctx-e1" style="color: var(--ctx-c${S.hl})">${R.ic(c.ic, 'i-s')}<span>${c.n}</span></span><b>${Math.round(S.v[S.hl])} %</b><span class="ctx-d">${esc(c.d)}</span>`;
    }
    function ruta(e1, r) { est.innerHTML = `<span class="ctx-e1">${e1}</span><code class="ctx-ruta">${esc(r)}</code>`; }
    function pintarCifras(frente) {
      const sg = segs();
      sg.forEach(s => { const fr = frente === undefined ? 1 : Math.max(0, Math.min(1, (frente - s.c0) / (s.c1 - s.c0))); vals[s.k].textContent = `${Math.round(S.v[s.k] * fr)} %`; });
      n.textContent = frente === undefined ? tot() : Math.round(S.v.reduce((a, v, k) => a + v * Math.max(0, Math.min(1, (frente - sg[k].c0) / (sg[k].c1 - sg[k].c0))), 0));
    }
    function piePone(e) {
      pie.dataset.e = e;
      if (e === 'busca') { tip.textContent = 'Buscando qué se puede liberar…'; bt.hidden = true; }
      else if (e === 'resume') { tip.textContent = 'Resumiendo la conversación…'; bt.hidden = true; }
      else if (e === 'sug') { tip.textContent = `Los mensajes ocupan ${Math.round(S.v[5])} %. Se pueden resumir.`; bt.hidden = false; bt.disabled = false; }
      else { tip.textContent = 'No hay nada más que convenga liberar ahora.'; bt.hidden = true; }
    }
    function cerrarMedida() { S.p = 1; pintarCifras(); piePone(S.res && S.res.listo ? 'listo' : 'sug'); estadoHl(); }

    function escanear() {
      S.v = CTX.map(c => c.v); S.res = null; S.chis = []; S.finAnt = 0; piePone('busca');
      if (reducir()) { S.fase = 'quieto'; S.calor = 0; cerrarMedida(); quieto(); return; }
      S.p = 0; S.t0 = performance.now(); S.fase = 'mide'; S.calor = 1; pintarCifras(0); ruta('Midiendo', CTX[0].r[0]); R.despertar();
    }
    function resumir(b) {
      if (S.fase === 'mide' || S.res || (b && b.disabled)) return;
      if (b) b.disabled = true;
      S.res = { de: Math.round(S.v[5]), t0: performance.now(), listo: false }; S.finAnt = segs()[5].c1;
      if (reducir()) { S.v[5] = CTX_QUEDA; terminar(); quieto(); return; }
      S.fase = 'resume'; piePone('resume'); R.despertar();
    }
    function terminar() { S.res.listo = true; S.v[5] = CTX_QUEDA; S.fase = S.fase === 'resume' ? 'asienta' : 'quieto'; pintarCifras(); piePone('listo'); estadoHl(); }

    function paso(t) {
      const dt = Math.min(.05, S.ult ? (t - S.ult) / 1000 : .016); S.ult = t;
      if (S.fase === 'mide') {
        const k = Math.min(1, (t - S.t0) / MIDE); S.p = suave(k);
        const sg = segs(), usados = sg[sg.length - 1].c1, fr = S.p * usados, s = sg.find(q => fr < q.c1) || sg[sg.length - 1];
        const u = Math.max(0, Math.min(.999, (fr - s.c0) / (s.c1 - s.c0))), c = CTX[s.k];
        ruta('Midiendo', c.r ? c.r[Math.floor(u * c.r.length)] : `mensaje ${Math.max(1, Math.ceil(u * CTX_MSJ))} de ${CTX_MSJ}`);
        pintarCifras(fr);
        if (k >= 1) { S.fase = 'asienta'; S.t0 = t; cerrarMedida(); }
      } else if (S.fase === 'asienta') {
        S.calor = Math.max(0, 1 - (t - S.t0) / 650); if (S.calor === 0) S.fase = 'quieto';
      } else if (S.fase === 'resume') {
        const k = Math.min(1, (t - S.res.t0) / RESUME); S.v[5] = S.res.de + (CTX_QUEDA - S.res.de) * suave(k);
        const fin = segs()[5].c1, oy = AIRE + 2;
        for (let c = fin; c < S.finAnt; c++) for (let f = 0; f < S.filas; f++) {
          if (hashPx(c, f, 8) > .85) continue;
          const col = S.pal[5], h1 = hashPx(f, c, 21), h2 = hashPx(c, f, 33);
          S.chis.push({ x: OX + c * PASO + PASO / 2, y: oy + f * PASO + PASO / 2, vx: (h1 - .5) * 46, vy: -40 - h2 * 110, t: 0, max: .55 + h1 * .7,
            rgb: col.map(v => Math.round(v + (255 - v) * .35 * h2)).join(',') });
        }
        S.finAnt = Math.min(S.finAnt, fin);
        ruta('Resumiendo', `mensajes 1 a ${Math.max(1, Math.round(k * (CTX_MSJ - 6)))}`);
        pintarCifras();
        if (k >= 1) { S.t0 = t; terminar(); }
      }
      S.chis.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 60 * dt; p.vx *= .985; });
      S.chis = S.chis.filter(p => p.t < p.max);
      const e = 1 - Math.exp(-dt * 14);
      S.hv = S.hv.map((v, k) => v + ((S.hl === k ? 1 : 0) - v) * e);
      S.dm = S.dm.map((v, k) => v + ((S.hl >= 0 && S.hl !== k ? 1 : 0) - v) * e);
      dibujar();
    }
    const quieto = () => { S.calor = 0; S.hv = S.hv.map((v, k) => S.hl === k ? 1 : 0); S.dm = S.dm.map((v, k) => S.hl >= 0 && S.hl !== k ? 1 : 0); dibujar(); };
    const enCalma = () => S.hv.every((v, k) => Math.abs(v - (S.hl === k ? 1 : 0)) < .01) && S.dm.every((v, k) => Math.abs(v - (S.hl >= 0 && S.hl !== k ? 1 : 0)) < .01);
    let ultimo = false;
    R.tarea({
      activa: () => {
        if (reducir()) { if (S.tema && S.tema !== temaC()) quieto(); return false; }
        const a = (S.fase !== 'quieto' || S.chis.length > 0 || !enCalma()) && visible(cv);
        if (!a && ultimo) { S.ult = 0; quieto(); }       // último cuadro limpio, sin calor
        if (!a && !ultimo && S.tema && S.tema !== temaC()) quieto();
        ultimo = a; return a;
      },
      paso
    });

    function marcar(k) {
      if (S.hl === k) return; S.hl = k;
      lis.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('apaga', k >= 0 && i !== k); });
      estadoHl();
      if (reducir()) quieto(); else R.despertar();
    }
    cv.addEventListener('pointermove', (e) => {
      if (S.fase === 'mide') return;
      const r = cv.getBoundingClientRect(), c = Math.floor((e.clientX - r.left - OX) / PASO), y = e.clientY - r.top;
      const s = y >= AIRE - 2 ? segs().find(q => c >= q.c0 && c < q.c1) : null; marcar(s ? s.k : -1);
    });
    cv.addEventListener('pointerleave', () => marcar(-1));
    lis.forEach((li, k) => {
      li.addEventListener('pointerenter', () => { if (S.fase !== 'mide') marcar(k); });
      li.addEventListener('pointerleave', () => marcar(-1));
      li.addEventListener('focus', () => { if (S.fase !== 'mide') marcar(k); });
      li.addEventListener('blur', () => marcar(-1));
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (S.fase === 'quieto' && !S.chis.length) quieto(); }).observe(cv);
    S.p = 0; pintarCifras(0); ruta('Midiendo', CTX[0].r[0]);
    return { escanear, resumir };
  }

  /* ================== USO EN PUNTOS ================== */
  R.puntos = (pct, n = 50, cl = '') => `<div class="pts ${cl}" style="--n:${n}" role="img" aria-label="${pct} %">${Array.from({ length: n }, (_, k) => `<i class="${k < Math.round(pct / 100 * n) ? 'on' : ''}" style="--k:${k}"></i>`).join('')}</div>`;

  /* Fondos del chat: viven en fondos.js (papeles tapiz de caracteres que se mueven). */

  /* ================== OLA DE PÍXELES EN BOTONES ================== */
  function ola(b) {
    if (reducir()) return; b.classList.remove('ola'); void b.offsetWidth; b.classList.add('ola');
    setTimeout(() => b.classList.remove('ola'), 900);
  }
  R.ola = ola;

  /* ================== INICIO DE CADA MARCO ================== */
  R.iniciar = (marco, tipo, api) => {
    const $ = (s) => marco.querySelector(s), $$ = (s) => [...marco.querySelectorAll(s)];
    // pila y hiperfoco
    marco.insertAdjacentHTML('beforeend', R.pilaHTML());   // avisos: en el PC y en el teléfono se abren junto a la campana
    marco.insertAdjacentHTML('beforeend', '<div class="mas-velo" aria-hidden="true"></div>');   // el «+» desenfoca todo menos la caja de texto
    const centroM = marco.querySelector(':scope > .centro'); if (centroM) centroM.insertAdjacentHTML('afterbegin', '<div class="mas-velo mas-velo-c" aria-hidden="true"></div>');
    marco.insertAdjacentHTML('beforeend', R.focoHTML() + R.vozHTML(tipo) + `<div class="flota flota-nox" data-abierto="0">${R.p.nox(tipo + '-pop').replace(' hidden>', '>')}</div><div class="flota flota-nh" data-abierto="0" role="dialog" aria-label="Nessera hoy"></div>` + R.fondos.panelHTML());
    $$('.pila').forEach(reordenarPila);
    deslizables(marco);
    $$('.onda-px, .orbe, .voz-px, .ctx-px').forEach(R.observar);
    $$('.orbe').forEach(R.orbeQuieto);

    // barra de arriba del PC: si las pestañas no caben (hiperfoco encendido, pantalla angosta), se aprieta por pasos :
    // 1 = pestañas más juntas, 2 = «Servidor en línea» queda como punto, 3 = las pestañas se deslizan. Nunca se montan.
    const barra = $('.barra'), barraIz = $('.barra-iz');
    const caberBarra = () => { if (!barra || !barraIz) return; for (const n of [0, 1, 2, 3]) { barra.dataset.apretada = String(n); if (barraIz.scrollWidth <= barraIz.clientWidth + 1) break; } };
    if (barra && barraIz) {
      let pend = 0;
      if (window.ResizeObserver) { const roB = new ResizeObserver(() => { if (!pend) pend = setTimeout(() => { pend = 0; caberBarra(); }); }); roB.observe(barra); }  // ventana que cambia de ancho
      const tabsB = $('.tabs-mona'); if (tabsB) new MutationObserver(caberBarra).observe(tabsB, { childList: true });  // otra sección, otras pestañas
      caberBarra();
    }

    // hiperfoco
    let quedan = 24 * 60 + 29, ya = 5 * 60, tic = null;
    const pintarFoco = () => { const t = mmss(quedan); $$('.foco-cuenta').forEach(e => R.ponerDigitos(e, t)); $$('.foco-sr, .bo-t, .foco-pild b').forEach(e => { e.textContent = t; }); $$('.foco-ya').forEach(e => e.textContent = `${Math.floor(ya / 60)} min`); };
    const focoOn = (on) => {
      marco.dataset.foco = on ? '1' : '0'; clearInterval(tic);
      $$('.btn-foco').forEach(b => b.setAttribute('aria-pressed', String(on)));
      if (on && !/[?&]fin=1/.test(location.search)) tic = setInterval(() => { if (document.hidden) return; quedan = Math.max(0, quedan - 1); ya++; pintarFoco(); }, 1000);   // con «Reducir movimiento» cuenta igual; solo las capturas (fin=1) lo dejan quieto
      pintarFoco(); caberBarra();
    };
    /* la ventana del hiperfoco se abre junto al botón que la llamó (abajo de la barra, o arriba de la botonera del chat) */
    const focoW = $(':scope > .foco-w');
    const verFoco = (on, b) => {
      marco.dataset.focow = on ? '1' : '0';
      $$('[data-r6="foco"]').forEach(x => x.setAttribute('aria-expanded', String(on && x === b)));
      if (on) R.anclar(focoW, b || $('.botonera [data-r6="foco"]'), marco);
    };
    /* ---------- fondos: el motor y su panel ---------- */
    const FD = R.fondos.iniciar(marco), fdp = $(':scope > .fdp');
    if (FD) FD.poner('base');
    const verFondos = (on, b) => {
      $$('[data-r6="fondos-abre"]').forEach(x => x.setAttribute('aria-expanded', String(on && x === b)));
      if (!on) { fdp.dataset.abierto = '0'; if (fdp.parentElement !== marco) marco.appendChild(fdp); return; }
      const caja = marco.dataset.vista === 'chat' ? $('.caja') : null;
      if (caja) caja.insertBefore(fdp, caja.querySelector('.caja-sup'));   // en el chat: arriba de la caja de texto, como la referencia
      else marco.appendChild(fdp);
      fdp.dataset.lugar = caja ? 'chat' : 'flota';
      fdp.querySelectorAll('.fdp-cv').forEach(c => FD.mini(c, c.closest('[data-v]').dataset.v));
      fdp.dataset.abierto = '1';
      if (!caja) R.anclar(fdp, b, marco);
      const sel = fdp.querySelector('[aria-checked="true"]'); if (sel) sel.focus({ preventScroll: true });
    };
    /* ---------- esfuerzo: se arrastra el cerebro (salta al nivel más cercano), teclas y chispas en «Máximo» ---------- */
    $$('.esf-pista').forEach(p => {
      const nivelEn = (x) => { const r = p.getBoundingClientRect(); return Math.max(0, Math.min(4, Math.round((x - r.left) / r.width * 4))); };
      const elegir = (n) => { const b = p.querySelector(`[data-r6="esf"][data-n="${n}"]`); if (b && b.getAttribute('aria-checked') !== 'true') b.click(); return b; };
      let arrastra = false;
      p.addEventListener('pointerdown', (e) => { arrastra = true; p.setPointerCapture(e.pointerId); p.closest('.esf').dataset.arrastra = '1'; elegir(nivelEn(e.clientX)); e.preventDefault(); });
      p.addEventListener('pointermove', (e) => { if (arrastra) elegir(nivelEn(e.clientX)); });
      const suelta = () => { arrastra = false; delete p.closest('.esf').dataset.arrastra; const b = p.querySelector('[aria-checked="true"]'); if (b) b.focus({ preventScroll: true }); };
      p.addEventListener('pointerup', suelta); p.addEventListener('pointercancel', suelta);
      p.addEventListener('keydown', (e) => {
        const n = +p.closest('.esf').dataset.n, m = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 0, End: 4 }[e.key];
        if (m === undefined) return; e.preventDefault(); const b = elegir(Math.max(0, Math.min(4, m))); if (b) b.focus();
      });
      p.addEventListener('click', (e) => { if (e.detail) e.stopPropagation(); }, true);   // el clic del arrastre ya eligió: no lo repite
    });
    const esfCv = $('.esf-cv');
    if (esfCv) {
      const cx = esfCv.getContext('2d'), esf = esfCv.closest('.esf'), cs = getComputedStyle(esf);
      let COL = [], colT = '', ult = 0;
      const pinta = (t) => {
        if (colT !== temaC()) { colT = temaC(); COL = ['--c-lila', '--c-rosa', '--cielo', '--luna', '--k-info'].map(v => cs.getPropertyValue(v).trim() || '#b9a7ff'); }
        const dpr = Math.min(window.devicePixelRatio || 1, 2), w = esfCv.clientWidth, h = esfCv.clientHeight;
        if (esfCv.width !== Math.round(w * dpr)) { esfCv.width = Math.round(w * dpr); esfCv.height = Math.round(h * dpr); }
        cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
        if (esf.dataset.n !== '4') return;
        // relleno de píxeles que titilan (lila, rosa y celeste) a lo largo de toda la pista
        for (let x = 16; x < w - 18; x += 4) for (let y = 23; y < 37; y += 4) {   // la pista va de x 14 a w−14 y de y 21 a 39
          const f = ((x * 73 + y * 151) % 997) / 997, a = Math.max(0, Math.sin(t * 2.4 + f * 40)) ** 3;
          if (a < .06) continue; cx.globalAlpha = a * .95; cx.fillStyle = COL[(x * 7 + y * 3) % 4]; cx.fillRect(x, y, 3, 3);
        }
        // destellos alrededor del cerebro, al final de la pista
        const bx = w - 32, by = 30;
        for (let k = 0; k < 8; k++) {
          const an = k / 8 * 6.283 + t * .5, pul = .5 + .5 * Math.sin(t * 3 + k * 1.7), r1 = 19 + pul * 2, r2 = r1 + 4 + pul * 4;
          cx.globalAlpha = .35 + .5 * pul; cx.strokeStyle = COL[k % 2 ? 4 : 0]; cx.lineWidth = 1.6;
          cx.beginPath(); cx.moveTo(bx + Math.cos(an) * r1, by + Math.sin(an) * r1); cx.lineTo(bx + Math.cos(an) * r2, by + Math.sin(an) * r2); cx.stroke();
        }
        cx.globalAlpha = 1;
      };
      R.tarea({ activa: () => esf.dataset.n === '4' && !reducir() && esfCv.offsetParent !== null && esfCv._vis !== false,
        paso: (now) => { if (now - ult < 40) return; ult = now; pinta(now / 1000); }, fin: () => pinta(reducir() ? 1 : performance.now() / 1000) });
      R.observar(esfCv);
      api.esfPinta = () => pinta(performance.now() / 1000);
    }
    /* calendario fuera del inicio del chat: la misma tarjeta, como ventana junto al botón */
    const noxF = $(':scope > .flota-nox');
    const verNox = (on, b) => {
      noxF.dataset.abierto = on ? '1' : '0';
      $$('.botonera .nox-abre').forEach(x => { if (x !== b || !on) x.setAttribute('aria-expanded', String(on && x === b)); });
      if (on) { b.setAttribute('aria-expanded', 'true'); R.anclar(noxF, b, marco); }
    };
    marco._noxPop = (b) => verNox(noxF.dataset.abierto !== '1' || b.getAttribute('aria-expanded') !== 'true', b);
    /* «Nessera hoy» en la conversación: la misma tarjeta del inicio, como ventana junto a su botón (25-dic) */
    const nhF = $(':scope > .flota-nh'), nhB = $('.bo-nh');
    const verNh = (on) => { if ((nhF.dataset.abierto === '1') === on) return; nhF.dataset.abierto = on ? '1' : '0'; nhB.setAttribute('aria-expanded', String(on)); if (on) { R.anclar(nhF, nhB, marco); R.nesseraAbre(nhF); } };
    marco._nhPop = (e) => { const on = nhF.dataset.abierto !== '1'; verNh(on); if (on && e && e.detail === 0) nhF.querySelector('button').focus({ preventScroll: true }); };   // con el teclado, el foco entra a la tarjeta
    const cerrarFlotas = () => { verFoco(false); verFondos(false); verNox(false); verNh(false); };
    api.cerrarFlotas = cerrarFlotas;
    // se cierran al tocar afuera o con Esc
    marco.addEventListener('pointerdown', (e) => {
      const t = e.target;
      if (marco.dataset.focow === '1' && !t.closest('.foco-w, [data-r6="foco"], [data-r6="foco-ver"]')) verFoco(false);
      if (fdp.dataset.abierto === '1' && !t.closest('.fdp, [data-r6="fondos-abre"]')) verFondos(false);
      if (noxF.dataset.abierto === '1' && !t.closest('.flota-nox, .nox-abre')) verNox(false);
      if (nhF.dataset.abierto === '1' && !t.closest('.flota-nh, .bo-nh')) verNh(false);
    });
    marco.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (fdp.dataset.abierto === '1') { const b = $('[data-r6="fondos-abre"][aria-expanded="true"]'); verFondos(false); if (b) b.focus(); }
        else if (marco.dataset.focow === '1') { const b = $('[data-r6="foco"][aria-expanded="true"]'); verFoco(false); if (b) b.focus(); }
        else if (noxF.dataset.abierto === '1') verNox(false);
        else if (nhF.dataset.abierto === '1') { verNh(false); nhB.focus(); }
        return;
      }
      const f = e.target.closest && e.target.closest('.fdp-b');   // flechas entre las miniaturas
      if (f && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const l = [...fdp.querySelectorAll('.fdp-b')], i = l.indexOf(f), n = l[(i + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length];
        l.forEach(x => x.tabIndex = x === n ? 0 : -1); n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); e.preventDefault();
      }
    });
    // voz: en el chat vive en la caja de texto; fuera del chat, la pestaña flotante
    const OC = ondaCaja(marco);
    let vozT = null, vozS = 0;
    const vozMute = (on) => {
      OC.mute(on); marco.dataset.vozmute = on ? '1' : '0';
      const p = $('.voz-flota'); if (p) p.dataset.mute = on ? '1' : '0';
      $$('[data-r6="voz-mute"]').forEach(b => b.setAttribute('aria-pressed', String(on)));
      const mic = $('.caja .btn-mic');
      if (mic && marco.dataset.voz === '1') { mic.setAttribute('aria-pressed', String(on)); mic.setAttribute('aria-label', on ? 'Activar el micrófono' : 'Silenciar el micrófono'); }
    };
    const vozOn = (on) => {
      clearInterval(vozT);
      $$('[data-acc="hablar"]').forEach(b => { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Terminar la conversación con MONA' : 'Hablar con MONA'); });
      const mic = $('.caja .btn-mic');
      if (!on) {
        OC.salir(); vozMute(false); marco.dataset.voz = '0'; marco.dataset.vozmin = '0';
        if (mic) { mic.removeAttribute('aria-pressed'); mic.setAttribute('aria-label', 'Grabar mensaje de voz'); }
        return;
      }
      marco.dataset.voz = '1'; vozS = 0; $$('.vf-reloj').forEach(e => { e.textContent = '00:00'; });
      if (mic) { mic.setAttribute('aria-pressed', 'false'); mic.setAttribute('aria-label', 'Silenciar el micrófono'); }
      OC.entrar();
      if (reducir()) $$('.onda-px').forEach(R.ondaQuieta);
      else vozT = setInterval(() => { if (document.hidden) return; vozS++; $$('.vf-reloj').forEach(e => { e.textContent = mmss(vozS); }); }, 1000);
    };
    api.vozOn = vozOn; api.vozMute = () => vozMute(marco.dataset.vozmute !== '1');

    marco.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r6]'); if (!b) return;
      const a = b.dataset.r6;
      if (a === 'tema') ponerTema(document.documentElement.dataset.tema === 'dia' ? 'noche' : 'dia');
      else if (a === 'pila-todo') { const p = b.closest('.pila'); p.classList.toggle('abierta'); b.textContent = p.classList.contains('abierta') ? 'Apilar' : 'Ver en lista'; }
      else if (a === 'tst-x') descartar(b.closest('.tst'));
      else if (a === 'tst-abre') api.ir('metis', 0, b.dataset.d);   // el aviso lleva a su mensaje en Metis
      else if (a === 'foco') {      // apagado: lo enciende y muestra la ventana; encendido: solo abre o cierra la ventana
        if (marco.dataset.foco !== '1') { focoOn(true); verFoco(true, b); }
        else verFoco(!(marco.dataset.focow === '1' && b.getAttribute('aria-expanded') === 'true'), b);
      }
      else if (a === 'foco-cerrar') verFoco(false);
      else if (a === 'foco-fin') { focoOn(false); verFoco(false); }
      else if (a === 'foco-ver') verFoco(marco.dataset.focow !== '1', b);
      else if (a === 'foco-tab') {
        $$('[data-r6="foco-tab"]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
        const v = b.dataset.v; ['ahora', 'res'].forEach(k => { const el = $('.foco-' + k); el.hidden = (k === 'ahora') !== (v === 'ahora'); if (!el.hidden && !reducir()) { el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } });
        if (marco.dataset.focow === '1') R.anclar(focoW, $('[data-r6="foco"][aria-expanded="true"]') || $('[data-r6="foco-ver"]'), marco);
      }
      else if (a === 'foco-dia') { const r2 = $('.foco-res'); r2.innerHTML = R.resumenFoco(b.dataset.v); r2.querySelector('.foco-flecha:not([disabled])').focus(); }
      else if (a === 'fondos-abre') verFondos(!(fdp.dataset.abierto === '1' && b.getAttribute('aria-expanded') === 'true'), b);
      else if (a === 'foco-mas') { quedan += 60 * +b.dataset.m; pintarFoco(); }
      else if (a === 'foco-pausa') { quedan = 60; pintarFoco(); ola(b); }
      else if (a === 'voz-fin') vozOn(false);
      else if (a === 'voz-min') { marco.dataset.vozmin = marco.dataset.vozmin === '1' ? '0' : '1'; }
      else if (a === 'voz-mute') api.vozMute();
      else if (a === 'esf') {
        const n = +b.dataset.n; $$('.esf').forEach(w => {
          const cambia = +w.dataset.n !== n; w.dataset.n = n;
          const t = w.querySelector('.esf-n'); t.textContent = NIVELES[n];
          if (cambia && !reducir()) { t.classList.remove('cambia'); void t.offsetWidth; t.classList.add('cambia'); }   // el nombre del nivel se cambia con un fundido
          w.querySelectorAll('[data-r6="esf"]').forEach(x => { const on = +x.dataset.n === n; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
        });
        marco.dataset.esf = n; api.refrescar(); R.despertar();
      }
      else if (a === 'fondo') { $$('[data-r6="fondo"]').forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); if (FD) FD.poner(b.dataset.v); }
      else if (a === 'compactar') EC.resumir(b);
      else if (a === 'ctx-medir') EC.escanear();
      else if (a === 'pp-si' || a === 'pp-no') decidir(b.closest('.pp'), a === 'pp-si' ? 'ok' : 'salta');
      else if (a === 'pp-todo') $$('.pp[data-s="plan"]').forEach(p => decidir(p, 'ok'));
      else if (a === 'pp-run') correrPlan();
      else if (a === 'pp-otra') { reiniciarPlan(); }
      else if (a === 'pp-log') { const pl = b.closest('.plan'), on = pl.dataset.log !== '1'; pl.dataset.log = on ? '1' : '0'; b.setAttribute('aria-expanded', String(on)); if (on) pl.querySelector('.plan-log').scrollTop = 1e6; }
      else if (R.accion) R.accion(a, b, marco, e);
    });
    $$('.nh').forEach((n) => R.nesseraHoy(n, api));   // Nessera hoy, en el inicio del chat
    // ola de píxeles en los botones principales de las pantallas
    marco.addEventListener('click', (e) => { const b = e.target.closest('.pant .bt.prim:not([data-r6])'); if (b) ola(b); });

    /* ---------- contexto: escáner de partículas ---------- */
    const EC = escanerCtx(marco);
    api.escanear = EC.escanear;

    /* ---------- plan ---------- */
    let PL = null;   // la corrida: { S (calendario armado al ejecutar), t0, tFijo, parado, tPar, fin }
    function contarPlan() {
      const pl = $('.plan'); if (!pl) return;
      const ok = $$('.pp[data-s="ok"]').length, dec = $$('.pp:not([data-s="plan"])').length;
      pl.querySelector('.plan-est').textContent = `${dec} de 5 decididos`; pl.querySelector('.plan-cuenta').textContent = `${ok} aprobado${ok === 1 ? '' : 's'}`;
      pl.querySelector('.plan-run').disabled = !ok;
      const sig = $('.pp[data-s="plan"]'); $$('.pp').forEach(p => p.classList.toggle('abierto', p === sig));
    }
    function decidir(p, s) {
      if (!p || p.closest('.plan').dataset.e !== 'decidir') return;
      p.dataset.s = s; p.querySelector('.pp-chip').textContent = s === 'ok' ? 'Aprobado' : 'Saltado';
      contarPlan();
    }
    const fmt = (s) => `${s.toFixed(1).replace('.', ',')} s`;
    function azar(sem) { let a = sem >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    // cuándo termina cada acción de un paso: repartidas en su duración, con algo de azar (fijo, para que se repita igual)
    // (esperas al azar entre una y otra, como llegan de verdad: a ratos varias juntas, a ratos ninguna)
    function tiempos(r, ini, dur, n) { const g = []; let s = 0; for (let i = 0; i <= n; i++) { const v = -Math.log(1 - r() * .999); g.push(v); s += v; } const ts = []; let a = 0; for (let i = 0; i < n; i++) { a += g[i]; ts.push(ini + dur * a / s); } return ts; }
    // calendario completo de la corrida: todo lo que se ve después sale de aquí y del segundo t
    function armar(aprob) {
      const r = azar(214), si = k => aprob.includes(k), P = [], ini = [];
      for (const k of [0, 1, 2, 3]) {
        if (!si(k)) continue;
        const [deps, f] = DEP[k], ds = deps.filter(si);
        ini[k] = ds.length ? Math.max(...ds.map(d => ini[d] + DUR[d] * f)) : (deps.length ? 0 : f);
        P.push({ k, ini: ini[k], fin: ini[k] + DUR[k], ts: tiempos(r, ini[k], DUR[k], ACC[k]), mal: FALLAS[k] || [] });
      }
      const T1 = P.length ? Math.max(...P.map(p => p.fin)) : 0;
      const fallas = P.flatMap(p => p.mal.map(j => ({ p, j, t: p.ts[j] }))), hay = fallas.length > 0;
      const Tf0 = T1 + (hay ? .35 : 0), Tf1 = Tf0 + (hay ? 2.2 : 0), Tr1 = Tf1 + (hay ? .9 : 0);
      fallas.forEach((f, n) => { f.tr = Tf1 + .3 + n * .22; });
      let push = null;
      if (si(4)) { const a = Tr1 + (P.length ? .2 : 0); push = { k: 4, ini: a, fin: a + DUR[4], ts: tiempos(r, a, DUR[4], ACC[4]), mal: [] }; P.push(push); }
      const Tfin = push ? push.fin : Tr1;
      // gráfico: acciones terminadas por segundo, en tramos de 0,12 s (la pasada) y de 0,1 s (la repetición y el push)
      const BW = .12, nb = Math.max(1, Math.ceil(T1 / BW)), tasa = new Array(nb).fill(0);
      P.forEach(p => { if (p !== push) p.ts.forEach(t => { tasa[Math.min(nb - 1, Math.floor(t / BW))] += 1 / BW; }); });
      const suave = tasa.map((v, i) => (tasa[i - 1] ?? v) * .2 + v * .6 + (tasa[i + 1] ?? v) * .2);
      const post = [], B2 = .1;
      if (Tfin > Tf1) {
        for (let i = 0; i <= Math.ceil((Tfin - Tf1) / B2); i++) post.push(0);
        fallas.forEach(f => { post[Math.floor((f.tr - Tf1) / B2)] += 1 / B2; });
        if (push) push.ts.forEach(t => { post[Math.min(post.length - 1, Math.floor((t - Tf1) / B2))] += 1 / B2; });
      }
      const picoRun = Math.max(0, ...suave), pico = Math.max(10, picoRun, ...post) * 1.1;
      const S = { aprob, P, push, T1, Tf0, Tf1, Tr1, Tfin, fallas, hay, BW, B2, suave, post, picoRun, pico, nRun: P.filter(p => p !== push).reduce((s, p) => s + p.ts.length, 0) };
      const e = [[-1, '$ mona plan --ronda 6']];
      P.forEach(p => {
        const n = PASOS[p.k][1]; e.push([p.ini, `→ ${n}…`]);
        e.push([p.fin, p.mal.length ? `✗ ${n} · ${p.mal.length} de ${ACC[p.k]} fallaron: textos bajo el contraste AA` : `✓ ${n} · ${RES[p.k]} · ${fmt(p.fin - p.ini)}`]);
      });
      if (hay) { e.push([Tf0, '✎ Arreglando el contraste en ronda6.css (+6 −2)']); e.push([Tf1, `↻ Repitiendo ${fallas.length} acciones`]); e.push([Tr1, `✓ ${fallas.length} de ${fallas.length} pasaron · ${fmt(Tr1 - Tf1)}`]); }
      e.push([Tfin, `listo · ${fmt(Tfin)}`]);
      S.eventos = e.sort((a, b) => a[0] - b[0]);
      return S;
    }
    const fase = (S, t) => t < S.Tf0 ? 'corre' : (S.hay && t < S.Tf1) ? 'arregla' : (S.hay && t < S.Tr1) ? 'repite' : (S.push && t < S.push.fin) ? 'sube' : 'listo';
    const TIT = { corre: () => 'Ejecutando el plan', arregla: S => `Arreglando ${S.fallas.length} fallas`, repite: S => `Repitiendo ${S.fallas.length} acciones`, sube: () => 'Subiendo a GitHub', listo: () => 'Plan listo', parado: () => 'Detenido por ti' };
    const ICF = { corre: 'rayo', arregla: 'lapiz', repite: 'giro', sube: 'subir', listo: 'check', parado: 'pausa' };
    const CMD = { corre: 'mona plan --ronda 6', arregla: 'mona arreglar contraste', repite: 'mona medir --repetir 2', sube: 'git push', listo: 'mona plan --ronda 6', parado: 'mona plan --ronda 6' };
    // el título cambia letra a letra, como en la referencia: las de antes suben y se van, las nuevas entran desde abajo
    function titulo(pl, txt) {
      const sr = pl.querySelector('.plx-titulo .voz-sr'), le = pl.querySelector('.plx-letras');
      const letras = (s, c) => [...s].map((ch, i) => `<span${c ? ` class="${c}"` : ''} style="--i:${i}">${ch}</span>`).join('');
      sr.textContent = txt; clearTimeout(le._t);
      if (reducir() || !le.childElementCount) { le.innerHTML = letras(txt, ''); return; }
      [...le.children].forEach((s, i) => { s.className = 'ls'; s.style.setProperty('--i', i); });
      le._t = setTimeout(() => { le.innerHTML = letras(txt, 'le'); }, 190);
    }
    function grafico(pl, S, t) {
      const cv = pl.querySelector('.plx-lienzo canvas'); if (!cv) return;
      // el tamaño se lee con un observador, no en cada cuadro: así el dibujo no obliga al navegador a recalcular la página
      if (!cv._ro) { cv._ro = new ResizeObserver(([e]) => { cv._w = e.contentRect.width; cv._h = e.contentRect.height; if (PL) grafico(pl, PL.S, tAhora()); }); cv._ro.observe(cv); }
      const W = cv._w, H = cv._h, d = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      const g = cv.getContext('2d'), tema = temaC();
      if (pl._tema !== tema) { const cs = getComputedStyle(pl); pl._tema = tema; pl._col = { lin: cs.getPropertyValue('--txt').trim(), ok: cs.getPropertyValue('--acc').trim(), mal: cs.getPropertyValue('--peligro').trim() }; pl._pat = null; }
      const C = pl._col;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      if (!pl._pat) { const pc = document.createElement('canvas'); pc.width = pc.height = 3; const q = pc.getContext('2d'); q.fillStyle = C.lin; q.fillRect(0, 0, 1, 1); pl._pat = g.createPattern(pc, 'repeat'); }
      const arriba = 9, abajo = H - 5, y = v => abajo - (abajo - arriba) * Math.min(1, v / S.pico);
      const hayPost = S.Tfin > S.Tf1, xR = (hayPost ? .9 : .985) * W, x = tt => xR * tt / Math.max(.001, S.T1);
      // fila de puntos de fondo: el «después» que falta por llenar
      g.globalAlpha = .18; g.fillStyle = pl._pat; g.fillRect(0, abajo - 1, W, 2); g.globalAlpha = 1;
      const marca = (X, col) => { X = Math.round(X) + .5; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(X, abajo); g.lineTo(X, arriba); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(X, arriba, 2, 0, 7); g.fill(); };
      const linea = (pts, col) => {
        if (pts.length < 2) return;
        g.beginPath(); g.moveTo(pts[0][0], abajo); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(pts[pts.length - 1][0], abajo); g.closePath();
        g.globalAlpha = .34; g.fillStyle = pl._pat; g.fill(); g.globalAlpha = 1;
        g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = col; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
      };
      // la pasada: hasta el segundo t
      const hasta = Math.min(t, S.T1), nb = S.suave.length, pts = [[0, y(S.suave[0] * .3)]];
      for (let i = 0; i < nb; i++) { const tc = (i + .5) * S.BW; if (tc > hasta) break; pts.push([x(tc), y(S.suave[i])]); }
      pts.push([x(hasta), y(S.suave[Math.min(nb - 1, Math.floor(hasta / S.BW))])]);
      linea(pts, C.lin);
      S.fallas.forEach(f => { if (f.t <= t) marca(x(f.t), C.mal); });
      // la repetición (verde) y el push, a la derecha
      if (hayPost && t >= S.Tf1) {
        const a = .93 * W, b = .985 * W, x2 = tt => a + (b - a) * (tt - S.Tf1) / (S.Tfin - S.Tf1);
        const hasta2 = Math.min(t, S.Tfin), p2 = [[a, abajo]];
        S.post.forEach((v, i) => { const tc = S.Tf1 + (i + .5) * S.B2; if (tc <= hasta2) p2.push([x2(tc), y(v)]); });
        p2.push([x2(hasta2), abajo]);
        linea(p2, S.hay ? C.ok : C.lin);
        S.fallas.forEach(f => { if (f.tr <= t) marca(x2(f.tr), C.ok); });
      }
    }
    function pintar(t, parado) {
      const pl = $('.plan'); if (!pl || !PL) return; const S = PL.S;
      t = Math.max(0, Math.min(t, S.Tfin));
      const f = parado ? 'parado' : fase(S, t), C = pl._c || (pl._c = {});
      const pon = (k, v, hacer) => { if (C[k] !== v) { C[k] = v; hacer(v); } };
      pon('f', f, v => {
        pl.dataset.f = v; titulo(pl, TIT[v](S));
        pl.querySelector('.plx-ic').innerHTML = ic(ICF[v], 'i-s'); pl.querySelector('.plx-cmd').textContent = CMD[v];
        marco.dataset.plan = v === 'listo' || v === 'parado' ? '' : 'corre';
      });
      pon('arr', S.hay && t >= S.Tf0 ? '1' : '0', v => { pl.dataset.arr = v; });
      pon('arrok', S.hay && t >= S.Tr1 ? '1' : '0', v => { pl.querySelector('.plx-arr').dataset.ok = v; pl.querySelector('.plx-arr-t').textContent = v === '1' ? 'Contraste arreglado' : 'Arreglando el contraste'; });
      let hechas = 0, fallan = 0, listos = 0, nAcc = 0;
      pl.querySelectorAll('.pp').forEach(li => {
        const k = +li.dataset.k, p = S.P.find(q => q.k === k);
        let r = 'salta', res = 'Saltado', c = 0, mal = [], era = [];
        if (p) {
          while (c < p.ts.length && p.ts[c] <= t) c++;
          S.fallas.forEach(x => { if (x.p === p && x.t <= t) (x.tr <= t ? era : mal).push(x.j); });
          hechas += c - mal.length; fallan += mal.length; if (p !== S.push) nAcc += c;
          r = c === 0 ? 'espera' : c < p.ts.length ? 'corre' : mal.length ? 'falla' : 'hecho';
          if (parado && (r === 'corre' || r === 'espera')) r = 'parado';
          res = r === 'hecho' ? fmt(p.fin - p.ini) : r === 'falla' ? `${mal.length} ${mal.length === 1 ? 'falló' : 'fallaron'}` : r === 'parado' ? 'Detenido' : '';
          if (r === 'hecho') listos++;
        }
        const firma = `${r}|${c}|${mal}|${era}`;
        if (li._firma === firma) return; li._firma = firma;
        li.dataset.r = r;
        const rs = li.querySelector('.pp-res'); rs.textContent = res; rs.classList.toggle('mal', r === 'falla');
        li.querySelectorAll('.pp-seg i').forEach((s, j) => { const cl = j >= c ? '' : mal.includes(j) ? 'mal' : era.includes(j) ? 'ok era' : 'ok'; if (s.className !== cl) s.className = cl; });
      });
      const total = S.P.length, salt = 5 - total;
      pon('reloj', fmt(t), v => { pl.querySelector('.plx-reloj').textContent = v; });
      pon('cuenta', `${hechas}|${fallan}`, () => { pl.querySelector('.plx-cuenta').innerHTML = `${hechas} hechas · <span class="${fallan ? 'mal' : ''}">${fallan} ${fallan === 1 ? 'falló' : 'fallaron'}</span>`; });
      const ib = Math.min(S.suave.length - 1, Math.floor(Math.min(t, S.T1) / S.BW));
      pon('tasa', f === 'corre' && t < S.T1 ? `${Math.round(S.suave[ib])}/s` : `máx. ${Math.round(S.picoRun)}/s`, v => { pl.querySelector('.plx-tasa').textContent = v; });
      pon('pasada', t < S.T1 && f === 'corre' ? `${nAcc} acciones · ${fmt(t)}` : `Pasada 1 · ${S.nRun} acciones · ${fmt(S.T1)}`, v => { pl.querySelector('.plx-pasada').textContent = v; });
      pon('rep', S.hay && t >= S.Tf1 ? `Repetición · ${fmt(Math.min(t, S.Tr1) - S.Tf1)}` : '', v => { pl.querySelector('.plx-rep').textContent = v; });
      const reg = () => `<button class="bt plan-vlog" data-r6="pp-log" aria-expanded="${pl.dataset.log === '1'}">${ic('lista', 'i-s')}Registro</button>`;
      const pie = f === 'corre' ? `Ejecutando · ${listos} de ${total} paso${total === 1 ? '' : 's'} listo${listos === 1 ? '' : 's'}`
        : f === 'arregla' || f === 'repite' ? 'Arreglando lo que falló en «Medir y capturar»'
        : f === 'sube' ? 'Subiendo a GitHub, con tu Sí de este plan'
        : f === 'parado' ? 'Detenido. Nada quedó a medias sin avisarte.'
        : `${total} paso${total === 1 ? '' : 's'} hecho${total === 1 ? '' : 's'}${salt ? `, ${salt} saltado${salt === 1 ? '' : 's'}` : ''} · ${fmt(S.Tfin)}`;
      pon('pie', pie, v => {
        const fin = f === 'listo' || f === 'parado';
        pl.querySelector('.plan-pie').innerHTML = `<span class="plan-cuenta">${f === 'listo' ? ic('check', 'i-s') : ''}${v}</span>${reg()}${fin ? `<button class="bt" data-r6="pp-otra">${ic('giro', 'i-s')}Plan nuevo</button>` : ''}`;
      });
      const nEv = S.eventos.filter(e => e[0] <= t).length;
      pon('log', `${nEv}|${parado ? 1 : 0}`, () => { const l = pl.querySelector('.plan-log'); l.textContent = S.eventos.slice(0, nEv).map(e => e[1]).join('\n') + (parado ? '\n■ detenido por ti' : ''); l.scrollTop = 1e6; });
      grafico(pl, S, t);
    }
    const tAhora = () => !PL ? 0 : PL.parado ? PL.tPar : PL.tFijo != null ? Math.min(PL.tFijo, PL.S.Tfin) : Math.min((performance.now() - PL.t0) / 1000, PL.S.Tfin);
    function terminar(yo) {
      if (PL !== yo || yo.fin) return; yo.fin = true; pintar(yo.S.Tfin);
      api.trabajando(false); marco.querySelector('.conv').dataset.fin = '1';
    }
    function correrPlan(tFijo) {
      const pl = $('.plan'); if (!pl) return;
      $$('.pp[data-s="plan"]').forEach(p => { p.dataset.s = 'salta'; p.querySelector('.pp-chip').textContent = 'Saltado'; });
      $$('.pp').forEach(p => { p.classList.remove('abierto'); p._firma = ''; });
      const aprob = $$('.pp[data-s="ok"]').map(p => +p.dataset.k);
      const yo = PL = { S: armar(aprob), t0: performance.now(), tFijo, parado: false, fin: false };
      pl.dataset.e = 'corre'; pl.dataset.log = '0'; pl._c = {}; R.observar(pl);
      if (tFijo != null) {   // para las imágenes: la corrida quieta en el segundo pedido
        const t = Math.min(tFijo, yo.S.Tfin); pintar(t);
        if (t >= yo.S.Tfin) { yo.fin = true; api.trabajando(false); marco.dataset.plan = ''; } else api.trabajando(true);
        return;
      }
      api.trabajando(true); pintar(0);
      yo.reloj = setTimeout(() => terminar(yo), yo.S.Tfin * 1000 + 40);   // termina aunque la tarjeta no se vea
      R.tarea({ activa: () => PL === yo && !yo.fin && !yo.parado && visible(pl), paso: () => pintar(tAhora()), fin: () => PL !== yo || yo.fin || yo.parado });
    }
    function reiniciarPlan() {
      if (PL) clearTimeout(PL.reloj); PL = null; marco.dataset.plan = '';
      const c = $('.msg-c .plan'); if (c) c.outerHTML = R.planHTML();
      contarPlan();
    }
    // si cambia el tema con el plan quieto, se vuelve a dibujar el gráfico con los colores nuevos (el tamaño lo vigila un ResizeObserver)
    new MutationObserver(() => { const pl = $('.plan'); if (PL && pl) { pl._tema = null; grafico(pl, PL.S, tAhora()); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema', 'data-paleta'] });
    api.planParar = () => {
      if (!PL || PL.fin || PL.parado || PL.tFijo != null) return;
      PL.tPar = tAhora(); PL.parado = true; clearTimeout(PL.reloj); pintar(PL.tPar, true);
    };
    api.planProponer = () => { reiniciarPlan(); };
    api.planEstado = (e) => {   // para las imágenes: decidir | corriendo | arreglando | listo
      reiniciarPlan();
      if (e === 'decidir') { decidir($('.pp[data-k="0"]'), 'ok'); decidir($('.pp[data-k="1"]'), 'ok'); return; }
      [0, 1, 2, 3].forEach(k => decidir($(`.pp[data-k="${k}"]`), 'ok')); decidir($('.pp[data-k="4"]'), 'salta');
      const t = { corriendo: 5.3, arreglando: 8.7, repitiendo: 10.35 }[e];
      if (t != null) { correrPlan(t); marco.querySelector('.conv').dataset.fin = '0'; }
      else if (e === 'listo') correrPlan(1e9);
    };
    contarPlan();
  };

  /* contador suave de un número a otro */
  function cuentaA(el, a, b, dur) {
    if (reducir()) { el.textContent = b; return; }
    const t0 = performance.now(); (function p(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(a + (b - a) * e); if (k < 1) requestAnimationFrame(p); })(t0);
  }
  R.cuentaA = cuentaA;

  /* tema guardado o pedido por la dirección (?tema=dia) */
  const temaIni = Q.get('tema') || (() => { try { return localStorage.getItem('euclides-tema'); } catch (e) { return null; } })() || 'noche';
  document.documentElement.dataset.tema = temaIni;
  document.addEventListener('DOMContentLoaded', () => ponerTema(temaIni));
})();
