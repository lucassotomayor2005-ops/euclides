/* Metis: Resumen del día, Mensajes y Conexiones. Los datos viven en metis-datos.js; los estilos, en metis.css.

   Un solo estado S para el computador y el teléfono, guardado en el navegador. Cada pantalla se dibuja por zonas (data-z): solo
   se vuelve a escribir la zona que cambió. Los gestos siguen el dedo uno a uno y al soltar termina un resorte.
   Nada sale de aquí: «enviar» y «arreglar» son simulados, y siempre piden tu Sí. */
(function () {
  'use strict';
  const R = window.R6, D = window.METIS_DATOS, A = window.AGENDA, H = document.documentElement, ic = R.ic;
  const CLAVE = 'euclides_metis_v1', VISTAS = new Map(), ahora = A.ahora;
  const reducir = () => H.dataset.reducir === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), pl = (n, a, b) => `${n.toLocaleString('es-CL')} ${n === 1 ? a : b}`;
  const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const aHora = (m) => `${Math.floor(m / 60) % 24}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  const mil = (n) => n.toLocaleString('es-CL'), contar = (b, de, ms) => { const n = +b.dataset.n; if (n < 1000) R.cuentaA(b, de, n, ms); };   // los miles llevan punto
  const corto = (h) => h.replace(/^0(?=\d:)/, '');
  const dura = (m) => { const h = Math.floor(m / 60), r = m % 60; return !h ? `${r} min` : r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`; };
  const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u2011/g, '-').toLowerCase();
  const EJ = R.ej;

  const G = {
    estrella: '<path d="M12 4l2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5-4-3.8 5.5-.7z"/>', lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    filtro: '<path d="M4 7h16M7 12h10M10 17h4"/>', resp: '<path d="M9 6L4 11l5 5M4 11h9a6 6 0 0 1 6 6v1"/>', etiqueta: '<path d="M4 5h7l9 9-6.5 6.5L4 11.5zM8 9h.01"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>', choque: '<path d="M12 4.5L21 19H3zM12 10v4M12 16.6h.01"/>',
    llave: '<path d="M14.5 6.2a4.2 4.2 0 0 1 5.3 5.3L17 8.9l-1.9 1.9L17.8 13.5a4.2 4.2 0 0 1-5-1.2L6.9 18.2a1.6 1.6 0 0 1-2.3-2.3l5.9-5.9a4.2 4.2 0 0 1 4-3.8z"/>', chats: '<path d="M4 5h12v9H9l-4 3.4V14H4zM18.5 9H20v9h-1v3l-3.6-3H11"/>',
    reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', sube: '<path d="M12 19V5M6 11l6-6 6 6"/>', todos: '<path d="M4 6h16v10H11l-5 4v-4H4zM8 10h8M8 13h5"/>'
  };
  const gl = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${G[n]}</svg>`;
  const av = (f, c = '') => `<span class="mt-av ${c}" style="--c:${f.c}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${f.ic}</svg></span>`;
  const CAMION = '<svg class="mt-cam" viewBox="0 0 12 7" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h8v5H0zM8 2h3v3H8z"/><circle cx="2.5" cy="6" r="1"/><circle cx="9" cy="6" r="1"/></svg>';

  /* ================== estado ================== */
  let S = null;
  const semilla = () => ({ v: 1, marca: {}, leido: {}, cat: {}, resp: {}, borr: {}, est: {}, avisa: {}, nuevos: [], feed: null, off: {}, arre: {}, sig: 0,
    guar: {}, basta: [], sube: {}, gusta: {}, ngusta: {}, nguar: {}, auto: {},
    cfg: { temas: D.TEMAS.slice(), callados: [], clima: 'hoy', ruta: '', antes: 30, eventos: 1, salida: 1, lleva: [['Calculadora', 0], ['Cargador', 0]], cuentas: D.CUENTAS.map((c) => c.u), estilos: [] } });
  function cargar() { try { S = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { S = null; } if (!S || S.v !== 1) S = semilla(); const n = semilla(); ['guar', 'basta', 'sube', 'gusta', 'ngusta', 'nguar', 'auto'].forEach((k) => { if (!S[k]) S[k] = n[k]; }); }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sin permiso para guardar: sigue en memoria */ } };
  const todos = () => D.MENSAJES.concat(S.nuevos), msj = (id) => todos().find((m) => m.id === id), fu = (m) => D.fuente(m.app || m);
  const via = (m) => m.via || fu(m).via, cat = (m) => S.cat[m.id] || m.cat, resp = (m) => S.resp[m.id] || m.resp, leido = (m) => !!(m.leido || S.leido[m.id]);
  const orden = (m) => (m.dia ? 0 : 1440) + aMin(m.h) + (m.n || 0) / 1000;
  const deHoy = () => todos().filter((m) => !m.dia), vale = (m) => S.marca[m.id] !== 'no' && !resp(m) && !S.guar[m.id] && !S.basta.includes(m.de);
  const recientes = () => deHoy().filter(vale).sort((a, b) => orden(b) - orden(a)), peso = (m) => (S.marca[m.id] === 'si' ? 200 : m.val + (S.sube[m.de] || 0) * 6), porPeso = (a, b) => peso(b) - peso(a);
  const importante = (m) => S.marca[m.id] !== 'no' && (S.marca[m.id] === 'si' || m.val >= 84), espera = (m) => m.esp && vale(m);
  const estilos = () => D.ESTILOS.concat(S.cfg.estilos), estilo = (m) => estilos().find((e) => e.id === (S.est[m.id] || m.est)) || D.ESTILOS[2];
  const texto = (m) => S.borr[m.id] != null ? S.borr[m.id] : m.bor && !resp(m) ? D.escribir(m, 0, estilo(m)) : '';
  const conBorrador = (m) => vale(m) && !!texto(m).trim();
  const hace = (m) => { if (m.dia) return `ayer, ${corto(m.h)}`; const d = ahora() - aMin(m.h); return d < 1 ? 'ahora' : d < 60 ? `hace ${d} min` : corto(m.h); };
  /* el feed: primero el último que llegó y después los tres que más pesan según MONA. Los puestos se respetan entre visitas. */
  function feed() {
    const val = deHoy().filter(vale), ok = new Set(val.map((m) => m.id));
    if (!S.feed) { const u = recientes()[0]; S.feed = [u ? u.id : null].concat(val.filter((m) => m !== u).sort(porPeso).slice(0, 3).map((m) => m.id)); }
    S.feed = S.feed.map((id) => (ok.has(id) ? id : null)); while (S.feed.length < 4) S.feed.push(null);
    S.feed.forEach((id, i) => { if (id) return; const l = (i ? val.sort(porPeso) : recientes()).find((m) => !S.feed.includes(m.id)); if (l) S.feed[i] = l.id; });
    return S.feed;
  }

  /* ================== dibujar por zonas ================== */
  const llave = (el) => { if (!el || !el.dataset) return ''; if (el.id) return '#' + el.id; const d = ['mt', 'id', 'v'].filter((k) => el.dataset[k] != null).map((k) => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join(''); return d || ''; };
  function pon(v, k, html) {
    const z = v.root.querySelector(`[data-z="${k}"]`); if (!z || z._h === html) return z; const f = z.contains(document.activeElement) ? llave(document.activeElement) : '';
    z._h = html; z.innerHTML = html; if (f) { const n = z.querySelector(f); if (n) n.focus({ preventScroll: true }); } return z;
  }
  const pintar = (v) => { if (v.root && v.root.isConnected) (v.pant === 'cx' ? pintarCx : v.pant === 'mensajes' ? pintarM : pintarR)(v); };
  const pintarTodo = () => VISTAS.forEach(pintar);
  const otros = (v) => VISTAS.forEach((w) => { if (w !== v) pintar(w); });

  /* ================== resorte: termina lo que el dedo empezó (física por tiempo real, con paso de 240 por segundo o más) ================== */
  function resorte(el, x, vel, { k = 520, c = 36, cada, fin } = {}) {
    if (el._r) el._r.vivo = false; const r = el._r = { vivo: true }; let t0 = 0;
    const listo = () => { r.vivo = false; el.style.transform = ''; if (cada) cada(0); if (fin) fin(); };
    if (reducir()) { listo(); return; }
    R.tarea({ activa: () => r.vivo && el.isConnected, fin: () => !r.vivo || !el.isConnected, paso: (t) => {
      const dt = t0 ? Math.min(.05, (t - t0) / 1000) : 1 / 120; t0 = t; const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) { vel += (-k * x - c * vel) * h; x += vel * h; }
      if (Math.abs(x) < .3 && Math.abs(vel) < 8) { listo(); return; } el.style.transform = `translate3d(${x}px, 0, 0)`; if (cada) cada(x);
    } });
  }
  const CURVA = 'cubic-bezier(.2, .7, .2, 1)', SALE = 'cubic-bezier(.4, 0, 1, 1)';
  const anima = (el, k, o) => (reducir() || !el ? null : el.animate(k, { easing: CURVA, ...o }));

  /* ================== avisos y ventanas (misma forma que las de la Agenda) ================== */
  function avisar(v, msg, deshacer, ms = 5500) {
    let c = v.marco.querySelector(':scope > .ax-avisos'); if (!c) { c = document.createElement('div'); c.className = 'ax-avisos'; c.setAttribute('role', 'status'); v.marco.appendChild(c); }
    c.innerHTML = ''; const a = document.createElement('div'); a.className = 'ax-aviso'; a.innerHTML = `<span>${esc(msg)}</span>${deshacer ? '<button>Deshacer</button>' : ''}`;
    let t; const fuera = () => a.remove(), cuenta = () => { clearTimeout(t); t = setTimeout(fuera, ms); };
    a.addEventListener('click', (e) => { if (e.target.closest('button')) { deshacer(); fuera(); } }); a.addEventListener('pointerenter', () => clearTimeout(t)); a.addEventListener('pointerleave', cuenta); c.appendChild(a); cuenta();
  }
  function abrir(v, { cl = '', titulo, html, ancla, vivo, id, post }) {
    if (v.capa && v.capa.id === id) { cerrar(v); return null; } cerrar(v, false);
    const pop = !!ancla && v.tipo === 'pc', el = document.createElement('div'); el.className = `ax-capa mt-capa ${pop ? 'pop' : 'modal'} ${cl}`;
    el.innerHTML = `${pop ? '' : '<div class="ax-velo" data-mt="cierra"></div>'}<div class="ax-caja" role="dialog" ${pop ? '' : 'aria-modal="true"'} aria-label="${esc(titulo)}" tabindex="-1"></div>`;
    const caja = el.lastElementChild, c = v.capa = { el, caja, pop, id, ancla, vuelve: llave(ancla || document.activeElement) }; c.pinta = () => { const f = caja.contains(document.activeElement) ? llave(document.activeElement) : '', s = caja.querySelector('.mt-aj'), y = s ? s.scrollTop : 0; caja.innerHTML = vivo(); const s2 = caja.querySelector('.mt-aj'); if (s2) s2.scrollTop = y; const n = f && caja.querySelector(f); if (n) n.focus({ preventScroll: true }); if (post && caja.isConnected) post(caja); };
    if (vivo) c.pinta(); else caja.innerHTML = html; v.marco.appendChild(el); if (post) post(caja);
    if (pop) {
      const m = v.marco.getBoundingClientRect(), z = m.width / v.marco.offsetWidth || 1, r = ancla.getBoundingClientRect(), W = v.marco.offsetWidth, Al = v.marco.offsetHeight, w = caja.offsetWidth, h = caja.offsetHeight;
      const x0 = (r.left - m.left) / z, x1 = (r.right - m.left) / z, y0 = (r.top - m.top) / z, y1 = (r.bottom - m.top) / z, x = lim(x0 + w <= W - 10 ? x0 : x1 - w, 10, W - w - 10), y = lim(y1 + 6 + h <= Al - 10 ? y1 + 6 : y0 - 6 - h, 10, Math.max(10, Al - h - 10));
      caja.style.left = x + 'px'; caja.style.top = y + 'px'; caja.style.transformOrigin = `${Math.round(lim((x0 + x1) / 2 - x, 0, w))}px ${Math.round(lim((y0 + y1) / 2 - y, 0, h))}px`;
    }
    caja.focus({ preventScroll: true }); return c;
  }
  function cerrar(v, foco = true) { const c = v.capa; if (!c) return; v.capa = null; if (c.alCerrar) c.alCerrar(); c.el.remove(); if (foco && c.vuelve) { const n = v.marco.querySelector(c.vuelve); if (n) n.focus({ preventScroll: true }); } }
  const cabeza = (t, s = '') => `<header class="ax-cz"><div><h3>${t}</h3>${s ? `<p>${s}</p>` : ''}</div><button class="ax-ib" data-mt="cierra" aria-label="Cerrar">${ic('x', 'i-s')}</button></header>`;

  /* lo que usan los 6 diseños del Resumen (metis-resumen.js, que se carga después y pone K.dis) */
  const K = window.METIS_K = {};

  /* ================================================================ RESUMEN ================================================================ */
  const fila = (m, i) => `<article class="mt-f" data-id="${m.id}"><span class="mt-f-h si" aria-hidden="true">${gl('resp', 'i-s')}Responder</span><span class="mt-f-h no" aria-hidden="true">No importa${ic('x', 'i-s')}</span>
      <div class="mt-f-m"><button class="mt-f-b" data-mt="abre" data-id="${m.id}">${av(fu(m))}<span class="mt-f-t"><span class="mt-f-q"><b>${esc(m.de)}</b><time>${i ? hace(m) : 'Último en llegar, ' + hace(m)}</time></span><span class="mt-f-x">${m.quien ? esc(m.quien) + ': ' : ''}${esc(m.txt)}</span>${i && m.por ? `<span class="mt-por">${esc(m.por)}</span>` : ''}</span></button>
      <span class="mt-f-a"><button data-mt="si" data-id="${m.id}" aria-pressed="${S.marca[m.id] === 'si'}" aria-label="Importante: responder a ${esc(m.de)}" title="Importante: responder">${gl('estrella', 'i-s')}</button><button data-mt="no" data-id="${m.id}" aria-label="No importante: quitar el de ${esc(m.de)}" title="No importante">${ic('x', 'i-s')}</button></span></div></article>`;
  const hueco = (i) => { const m = S.feed[i] && msj(S.feed[i]); return m ? fila(m, i) : ''; };
  const ESQ_R = `<section class="mt-msj cas" style="--i:0" aria-label="Mensajes de hoy"><div data-z="num"></div><div data-z="apps"></div><div class="mt-feed" data-z="feed"></div><div data-z="ir"></div></section>
    <section class="mt-sal cas" style="--i:2" aria-label="Antes de salir"><div data-z="cielo"></div><div class="mt-campo"><canvas aria-hidden="true"></canvas><div data-z="pins"></div><span class="mt-lee" hidden></span><div class="mt-eje" aria-hidden="true">${[6, 9, 12, 15, 18, 21].map((h) => `<i style="--x:${(h - 6) / 17}">${h}</i>`).join('')}</div></div><div data-z="ev"></div><div data-z="rutas"></div></section>
    <section class="mt-not cas" style="--i:4" aria-label="Noticias" data-z="not"></section><section class="mt-ig cas" style="--i:5" aria-label="Instagram" data-z="ig"></section>`;
  function pintarR(v) {
    if (K.dis && v.dis) { K.dis.pintar(v); return; }                             // los 6 diseños viven en metis-resumen.js
    const h = deHoy(), n = h.length, e = h.filter(espera).length, sin = todos().filter((m) => !leido(m) && S.marca[m.id] !== 'no').length; feed();
    pon(v, 'num', `<div class="mt-num"><b data-n="${n}" ${n > 999 ? 'data-largo' : ''}>${mil(n)}</b><p><strong>${n === 1 ? 'mensaje' : 'mensajes'} hoy</strong><span>${e ? `${pl(e, 'espera', 'esperan')} tu respuesta` : 'Nadie espera tu respuesta'}</span></p><div class="mt-num-d">${EJ}${v.tipo === 'movil' ? `<button class="mt-baja" data-mt="baja" aria-label="Bajar a Antes de salir">${S.off.clima ? '' : `<b>${Math.round(grados(ahora() / 60))}°</b>`}${S.off.clima ? 'Salir' : ROPA[consejo().r][1]}${ic('chevD', 'i-s')}</button>` : ''}</div></div>`);
    pon(v, 'apps', `<div class="mt-apps">${D.FUENTES.map((f) => { const k = h.filter((m) => m.app === f.id).length; return `<button class="mt-app" data-mt="app" data-v="${f.id}" ${k ? '' : 'data-cero'} aria-label="${f.n}: ${k} hoy" title="${f.n}">${av(f, 'ch')}<span><b>${mil(k)}</b><em>${f.n}</em></span></button>`; }).join('')}</div>`);
    if (!v.moviendo) pon(v, 'feed', S.feed.some(Boolean) ? `<div class="mt-hue pri" data-i="0">${hueco(0)}</div><p class="mt-seg">${R.orbe(16)}${S.feed.slice(1).every((id) => !id || importante(msj(id))) ? 'Lo más importante, según MONA' : 'Lo más importante y lo último que llegó'}</p>${[1, 2, 3].map((i) => `<div class="mt-hue" data-i="${i}">${hueco(i)}</div>`).join('')}` : '<p class="mt-nada"><b>Estás al día</b>No queda ningún mensaje de hoy por revisar.<button class="ax-bt" data-mt="descartados">Repasar los que descarté</button></p>');
    pon(v, 'ir', `<button class="mt-ir" data-mt="mensajes">${gl('chats')}<span>Abrir todos los mensajes</span>${sin ? `<em>${mil(sin)} sin leer</em>` : ''}${ic('chevD', 'i-s')}</button>`);
    pintarSalida(v); pintarAbajo(v); quietos(v);
  }
  const quietos = (v) => v.root.querySelectorAll('.orbe-m canvas').forEach(R.orbeQuieto);
  function arrancarR(v) {
    if (K.dis && K.dis.arrancar(v)) return;
    v.root.className = 'mt mt-r'; v.root.innerHTML = ESQ_R; v.campo = new Campo(v); pintarR(v);
    const b = v.root.querySelector('.mt-num b'); if (b) contar(b, 0, 700);
  }

  /* «No importante»: la fila sale deslizándose y su puesto lo toma el siguiente mensaje más reciente */
  function descartar(v, id, dx = 0, vel = 0) {
    const i = S.feed.indexOf(id); if (i < 0) return; const antes = S.marca[id]; S.marca[id] = 'no'; S.leido[id] = 1;
    const sig = recientes().find((m) => !S.feed.includes(m.id)); S.feed[i] = sig ? sig.id : null; guardar();
    const hue = v.root.querySelector(`.mt-hue[data-i="${i}"]`), old = hue && hue.querySelector('.mt-f:not(.sale)'), foco = !!old && old.contains(document.activeElement);
    if (hue && old && S.feed.some(Boolean)) {
      const W = hue.offsetWidth, falta = W + dx, dur = reducir() ? 0 : lim(falta / Math.max(Math.abs(vel), W / .22) * 1000, 110, 220);
      hue.insertAdjacentHTML('beforeend', hueco(i)); const nue = hue.lastElementChild !== old ? hue.lastElementChild : null; v.moviendo = (v.moviendo || 0) + 1; old.classList.add('sale'); old.inert = true;
      const fin = () => { old.remove(); v.moviendo--; if (!v.moviendo) { const z = v.root.querySelector('[data-z="feed"]'); if (z) z._h = ''; pintar(v); } };
      const a = anima(old.querySelector('.mt-f-m'), [{ transform: `translate3d(${dx}px, 0, 0)`, opacity: 1 }, { transform: `translate3d(${-W}px, 0, 0)`, opacity: .2 }], { duration: dur, easing: dx ? 'linear' : SALE, fill: 'forwards' });
      if (nue) anima(nue, [{ transform: 'translate3d(0, 18px, 0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: dur * .45, fill: 'backwards' });
      if (a) a.finished.then(fin, fin); else fin();
    }
    pintar(v); otros(v); const vecina = v.root.querySelector(`.mt-hue[data-i="${i}"] .mt-f:not(.sale) [data-mt="no"]`); if (vecina && foco) vecina.focus({ preventScroll: true });
    avisar(v, 'Marcado como no importante', () => { if (antes) S.marca[id] = antes; else delete S.marca[id]; const j = S.feed.indexOf(sig && sig.id); S.feed[j < 0 ? i : j] = id; guardar(); VISTAS.forEach((w) => { w.moviendo = 0; }); pintarTodo(); const f = v.root.querySelector(`.mt-f[data-id="${id}"]`); anima(f, [{ transform: 'translate3d(-40px, 0, 0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); });
  }
  function llega(v) { if (K.dis && v.dis) { K.dis.llega(v); return; }
                                                          // «Que llegue un mensaje»: entra arriba y empuja al que estaba
    const b = D.NUEVOS[S.sig % D.NUEVOS.length]; if (S.off[b.app]) { S.sig++; avisar(v, `${D.fuente(b.app).n} está apagada: no entran sus mensajes`); return; }
    const m = { ...b, id: 'n' + (++S.sig), n: S.sig, dia: 0, h: aHora(ahora()).padStart(5, '0') }; S.nuevos.push(m); feed(); S.feed[0] = m.id; guardar();
    VISTAS.forEach((w) => { if (!w.root || !w.root.isConnected) return; const n0 = deHoy().length - 1; pintar(w); if (w.pant === 'resumen') { contar(w.root.querySelector('.mt-num b'), n0, 300); anima(w.root.querySelector('.mt-hue.pri .mt-f'), [{ transform: 'translate3d(0, -22px, 0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320 }); } else if (w.pant === 'mensajes') abajo(w, true); });
  }

  /* ---------- antes de salir: clima, ropa, hora del día, eventos y rutas ---------- */
  const clima = () => D.CLIMAS[S.cfg.clima] || D.CLIMAS.hoy, FINH = 23;
  const grados = (h, g = clima().g) => { const x = lim(h - D.HORA0, 0, g.length - 1), i = Math.min(g.length - 2, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f); return g[i] + (g[i + 1] - g[i]) * s; };
  const ROPA = [['desabrigado', 'Desabrigado', 'Una polera'], ['normal', 'Normal', 'Polera y polerón'], ['abrigado', 'Abrigado', 'Parka']];
  const PRENDA = {
    desabrigado: '<path class="pr" d="M27 24L10 32l6 13 7-3v32h30V42l7 3 6-13-17-8c-2 5-6 7-11 7s-9-2-11-7z"/>',
    normal: '<path class="pr" d="M27 24L10 34l1 40h10l2-28v28h30V46l2 28h10l1-40-17-10c-1 6-6 9-11 9s-10-3-11-9z"/><path class="de" d="M27 24c0-7 5-10 11-10s11 3 11 10M30 62h16l-2-10H32zM35 33v8M41 33v8"/>',
    abrigado: '<path class="pr" d="M26 23L9 33l1 42h11V52v30h34V52v23h11l1-42-17-10-12 9z"/><path class="de" d="M38 32v50M26 23l5-8h14l5 8M26 60h7M43 60h7M34 41h0M34 50h0M34 70h0"/>'
  };
  const percha = '<path class="ga" d="M38 16v-2c0-2 4-2.6 4-6a4 4 0 0 0-8 0M38 16L22 26M38 16l16 10"/>';
  function consejo() {
    const c = clima(), med = c.g.reduce((a, b) => a + b, 0) / c.g.length, max = Math.max(...c.g), hm = c.g.indexOf(max) + D.HORA0, l = A.proximos(20), u = l[l.length - 1], hu = u ? Math.max(u.min / 60, 19) : 20, fin = Math.round(grados(hu)), th = aHora(Math.round(hu * 60));
    const r = c.lluvia >= 50 || med < 13 ? 2 : med >= 21 ? 0 : 1;
    const frase = (k) => k > r ? `Te sobraría: a las ${hm}:00 llega a ${Math.round(max)}°.` : k < r ? (c.lluvia >= 50 ? `Te mojarías: llueve desde las ${c.agua}.` : `Pasarías frío: a las ${th} habrá ${fin}°.`)
      : k === 2 ? (c.lluvia >= 50 ? `Con capucha: llueve desde las ${c.agua} y no pasa de ${Math.round(max)}°.` : `No pasa de ${Math.round(max)}° en todo el día.`) : k === 0 ? `Llega a ${Math.round(max)}° a las ${hm}:00.` : `Lleva algo encima: a las ${th} habrá ${fin}°.`;
    return { r, med: Math.round(med), max: Math.round(max), frase };
  }
  function pintarSalida(v) {
    const c = clima(), k = consejo(), ve = v.ropa == null ? k.r : v.ropa, off = S.off.clima;
    pon(v, 'cielo', `<header class="mt-h"><h3>Antes de salir</h3>${EJ}<button class="ax-ib mt-aju" data-mt="ajustes" aria-haspopup="dialog" aria-label="Ajustar el resumen" title="Ajustar el resumen">${ic('ajusteN', 'i-s')}</button></header>` + (off ? `<p class="mt-nada chico"><b>Clima apagado</b><button class="ax-bt ax-bt-c" data-mt="prende" data-v="clima">Encender</button></p>`
      : `<div class="mt-cielo"><div class="mt-gr"><b>${Math.round(grados(ahora() / 60))}°</b><p><strong>${c.cielo}</strong><span>Promedio ${k.med}°, máxima ${k.max}°</span><span>Lluvia ${c.lluvia} %</span></p></div>
        <div class="mt-ropa"><div class="mt-riel" role="radiogroup" aria-label="Cómo salir">${ROPA.map(([id, n], i) => `<button role="radio" aria-checked="${i === ve}" data-mt="ropa" data-v="${i}" ${i === k.r ? 'data-si' : ''} aria-label="${n}${i === k.r ? ', recomendado' : ''}"><svg viewBox="0 0 76 86" aria-hidden="true">${percha}${PRENDA[id]}</svg><span>${n}</span></button>`).join('')}</div><p aria-live="polite">${k.frase(ve)}</p></div></div>`));
    v.campo.poner(c, off);
    const cerca = (q, i, l) => i && (q.min - l[i - 1].min) / 60 / (FINH - D.HORA0) * (v.campo.w || (v.tipo === 'pc' ? 560 : 330)) < (v.tipo === 'pc' ? 74 : 38), ev = S.cfg.eventos ? A.proximos(2) : [], vj = A.viajesHoy(), via1 = vj[0], x = (m) => lim((m / 60 - D.HORA0) / (FINH - D.HORA0), 0, 1);
    pon(v, 'pins', `<i class="mt-ya" ${x(ahora()) < .12 ? 'data-der' : ''} style="--x:${x(ahora()).toFixed(4)}"><em>ahora</em></i>` + ev.map((q, i) => `<button class="mt-pin" ${cerca(q, i, ev) ? 'data-baja' : ''} style="--x:${x(q.min).toFixed(4)};--c:${q.color}" data-mt="agenda" aria-label="${esc(q.t)}, ${q.h}${off ? '' : `, ${Math.round(grados(q.min / 60))} grados`}"><em>${corto(q.h)}${off ? '' : `<span>${Math.round(grados(q.min / 60))}°</span>`}</em></button>`).join('') + (c.nubes && !off ? `<i class="mt-nub" aria-hidden="true" style="--x:${x(c.nubes[0] * 60).toFixed(4)}">nubes</i>` : ''));
    const rel = (m) => { const d = m - ahora(); return d < 1 ? 'ahora' : `en ${dura(d)}`; }, cu = (q) => S.avisa[q.id] === 0 ? 0 : S.avisa[q.id] || S.cfg.antes;
    pon(v, 'ev', (S.cfg.eventos ? `<div class="mt-evs">${ev.map((q) => `<div class="mt-ev"><button class="mt-ev-b" data-mt="agenda"><span class="mt-ev-s">${q.simbolo}</span><time>${corto(q.h)}</time><span><b>${esc(q.t)}</b>${q.lugar ? `<small>${esc(q.lugar)}</small>` : ''}</span><em>${rel(q.min)}</em></button><button class="mt-camp" data-mt="campana" data-id="${q.id}" aria-pressed="${!!cu(q)}" aria-label="${cu(q) ? `Aviso ${cu(q)} minutos antes de ${esc(q.t)}. Quitar` : `Avisarme antes de ${esc(q.t)}`}">${ic('campanaN', 'i-s')}<span>${cu(q) ? `${cu(q)} min antes` : 'sin aviso'}</span></button></div>`).join('') || '<p class="mt-nada chico">No queda nada con hora en tu Agenda de hoy.</p>'}</div>` : '')
      + (S.cfg.lleva.length ? `<div class="mt-lleva"><b>Lleva</b>${S.cfg.lleva.map(([t, ok], i) => `<button data-mt="lleva" data-v="${i}" aria-pressed="${!!ok}"><i>${ic('check', 'i-s')}</i>${esc(t)}</button>`).join('')}</div>` : ''));
    pintarRutas(v, via1);
  }
  const suma = (r, k) => r.tramos.reduce((a, t) => a + t[k], 0);
  function pintarRutas(v, viaje) {
    const fija = S.cfg.ruta, mia = viaje ? (viaje.de === 'Campus' ? 'vuelta' : 'ida') : 'ida', prim = fija || mia, l = D.RUTAS.slice().sort((a, b) => (b.id === prim) - (a.id === prim)), r0 = l[0], t0 = suma(r0, 1), n0 = suma(r0, 2);
    let sal = ''; if (S.cfg.salida && viaje && r0.id === mia) sal = viaje.de === 'Campus' ? `Sales a las ${aHora(viaje.a)} y, si sigue así, llegas a las ${aHora(viaje.a + t0)}` : `Sal a las ${aHora(viaje.b - t0)} para llegar a las ${aHora(viaje.b)}`;
    const est = (a, b) => (a - b >= 3 ? 'mal' : a - b >= 1 ? 'reg' : 'ok');
    pon(v, 'rutas', `<div class="mt-rutas">${l.map((r) => { const t = suma(r, 1), d = t - suma(r, 2); return `<div class="mt-ruta" data-id="${r.id}"><span class="mt-ruta-n">${r.id === 'ida' ? 'Ir al campus' : r.id === 'vuelta' ? 'Volver a casa' : `Al ${r.a.toLowerCase()}`}</span><canvas data-ruta="${r.id}" role="img" aria-label="${r.tramos.map(([n, a, b]) => `${n}: ${{ ok: 'fluido', reg: 'lento', mal: 'muy lento' }[est(a, b)]}`).join(', ')}"></canvas><b>${t} min</b><em data-e="${d >= 3 ? 'mal' : d ? 'reg' : 'ok'}">${d ? '+' + d : 'normal'}</em></div>`; }).join('')}</div>
      <p class="mt-alerta">${gl('choque', 'i-s')}<span><b>${esc(r0.alerta.t)}</b>${sal ? `${sal}.` : `Hoy son ${t0} min en vez de ${n0}.`}</span></p>`);
    v.root.querySelectorAll('canvas[data-ruta]').forEach((c) => Rutas.poner(c)); 
  }

  /* campo de puntos: cada columna es un momento del día y su altura, la temperatura. Responde al mouse como el agua. */
  const color = (el, n) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(el).getPropertyValue(n).trim() || '#888'; const s = c.fillStyle; if (s[0] === '#') return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); return (s.match(/[\d.]+/g) || [128, 128, 128]).slice(0, 3).map(Number); };
  const mez = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = (c) => `rgb(${c.join(',')})`;
  class Campo {
    constructor(v) {
      this.v = v; this.caja = v.root.querySelector('.mt-campo'); this.c = this.caja.querySelector('canvas'); this.g = this.c.getContext('2d'); this.on = []; this.nace = reducir() ? 1 : 0; this.t0 = 0; this.lee = this.caja.querySelector('.mt-lee');
      R.observar(this.c); this.ro = new ResizeObserver(() => { this.medir(); this.pinta(performance.now()); }); this.ro.observe(this.c);
      R.tarea({ activa: () => this.vivo && this.c.isConnected && this.c._vis !== false, fin: () => !this.c.isConnected, paso: (t) => this.pinta(t) }); this.vivo = !reducir();
      this.c.addEventListener('pointermove', (e) => this.toca(e)); this.c.addEventListener('pointerdown', (e) => this.toca(e, true)); this.c.addEventListener('pointerleave', () => { this.lee.hidden = true; });
    }
    colores() { const k = (n) => color(this.c, n); this.k = { frio: k('--cielo'), tibio: k('--agua'), calor: k('--c-naranjo'), fuego: k('--fuego1'), txt: k('--txt3') }; this.dia = H.dataset.tema === 'dia'; }
    medir() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; this.w = w; this.h = h; const d = Math.min(2, devicePixelRatio || 1); this.c.width = w * d; this.c.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.colores(); }
    poner(cl, off) { if (this.cl === cl && this.off === off) return; const era = this.cl; this.cl = cl; this.off = off; this.de = era ? era.g : null; this.t0 = 0; this.nace = reducir() ? 1 : 0; this.vivo = !reducir(); if (!this.w) this.medir(); if (this.vivo) R.despertar(); else this.pinta(performance.now()); }
    tono(t) { const k = this.k; return t < 10 ? k.frio : t < 16 ? mez(k.frio, k.tibio, (t - 10) / 6) : t < 22 ? mez(k.tibio, k.calor, (t - 16) / 6) : mez(k.calor, k.fuego, Math.min(1, (t - 22) / 7)); }
    pinta(t) {
      if (!this.w || !this.cl || !this.k) return; const { g, w, h } = this; g.clearRect(0, 0, w, h);
      if (!this.t0) this.t0 = t; const T = t - this.t0; this.nace = reducir() ? 1 : Math.min(1, T / 900); this.on = this.on.filter((o) => t - o.t < 1500);
      const p = w < 420 ? 7 : 8, nx = Math.floor(w / p), ya = (ahora() / 60 - D.HORA0) / (FINH - D.HORA0), lo = 6, hi = Math.max(24, Math.max(...this.cl.g) + 3), base = h - 3, alto = h - 34, cl = this.cl, gs = cl.g;
      for (let i = 0; i <= nx; i++) {
        const f = i / nx, x = 3 + f * (w - 6), hr = D.HORA0 + f * (FINH - D.HORA0), e0 = lim(this.nace * 1.7 - f * .7, 0, 1), ent = 1 - Math.pow(1 - e0, 3);
        let T1 = grados(hr, gs); if (this.de) T1 = grados(hr, this.de) + (T1 - grados(hr, this.de)) * ent; const cuanto = this.off ? p : lim((T1 - lo) / (hi - lo), .06, 1) * alto * (this.de ? 1 : ent), col = this.off ? this.k.txt : this.tono(T1);
        let dy = 0; for (const o of this.on) { const a = (t - o.t) / 1000, d = Math.abs(x - o.x); dy += o.f * Math.exp(-a * 3.2) * Math.sin(d * .075 - a * 13) * Math.exp(-d * d / 7000); }
        const n = Math.max(1, Math.round(cuanto / p)), pas = f < ya ? .42 : 1; g.fillStyle = rgb(col);
        for (let j = 0; j < n; j++) { const q = j / n, y = base - cuanto + j * p + dy * (1 - q); if (y > base + 2) break; g.globalAlpha = (j ? .72 * Math.pow(1 - q, 1.5) + .1 : 1) * pas * (this.dia ? 1 : .95); const s = j ? p * .29 * (1 - q * .45) : p * .36; g.beginPath(); g.arc(x, y, s, 0, 6.283); g.fill(); }
        if (cl.nubes && hr >= cl.nubes[0] && hr <= cl.nubes[1] && !this.off) { g.fillStyle = rgb(this.k.txt); for (let j = 0; j < 2; j++) { const m = Math.sin(i * 1.7 + j * 2.1) * .5 + .5; g.globalAlpha = (.16 + m * .3) * ent * pas; g.beginPath(); g.arc(x + (j ? p / 2 : 0), 14 + j * p + dy * .3, p * (.24 + m * .16), 0, 6.283); g.fill(); } }
        if (cl.agua && hr >= cl.agua && !this.off) { g.strokeStyle = rgb(this.k.frio); g.lineWidth = 1.4; g.lineCap = 'round'; const top = 30, piso = base - cuanto - 8; for (let y = top + ((i * 53) % 29); y < piso; y += 26) { g.globalAlpha = .55 * ent; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 7); g.stroke(); } }
      }
      g.globalAlpha = 1; if (this.nace >= 1 && !this.on.length) { this.vivo = false; this.de = null; }
    }
    toca(e, fuerte) {
      const r = this.c.getBoundingClientRect(), z = r.width / this.w || 1, x = (e.clientX - r.left) / z, f = lim((x - 3) / (this.w - 6), 0, 1), hr = D.HORA0 + f * (FINH - D.HORA0); if (this.off) return;
      this.lee.hidden = false; this.lee.innerHTML = `<b>${Math.round(grados(hr))}°</b> a las ${aHora(Math.round(hr * 4) * 15)}`; this.lee.style.setProperty('--x', f); this.lee.dataset.lado = f > .8 ? 'izq' : f < .2 ? 'der' : '';
      const u = this.on[this.on.length - 1], t = performance.now(); if (reducir() || (u && !fuerte && t - u.t < 70 && Math.abs(u.x - x) < 26)) return; this.on.push({ x, t, f: fuerte ? 9 : 5 }); if (this.on.length > 9) this.on.shift(); this.vivo = true; R.despertar();
    }
  }

  /* rutas: los puntos son autos repartidos por tiempo, no por distancia. Donde va lento se juntan solos, como en un taco. */
  const Rutas = {
    l: new Set(),
    poner(c) { if (c._ru) return; const r = D.RUTAS.find((x) => x.id === c.dataset.ruta), T = suma(r, 1), N = suma(r, 2); let a = 0, b = 0; const pt = [[0, 0]]; r.tramos.forEach(([, m, n]) => { a += m / T; b += n / N; pt.push([a, b]); }); c._ru = { r, pt, T, s: 0, vel: 1, para: performance.now() + 7000, t0: 0 }; R.observar(c); this.l.add(c); const medir = () => { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return; c.width = w * d; c.height = h * d; c._ru.d = d; c._ru.k = ['--k-ok', '--k-pend', '--k-falla', '--txt3'].map((n) => rgb(color(c, n))); this.pinta(c); }; c._ru.medir = medir; new ResizeObserver(medir).observe(c); medir(); R.despertar(); },
    pinta(c) { const u = c._ru; if (!u.k) return; const g = c.getContext('2d'), w = c.width, h = c.height, y = h / 2, n = Math.round(w / u.d / 9), x = (t) => { for (let i = 1; i < u.pt.length; i++) if (t <= u.pt[i][0]) { const [a, b] = u.pt[i - 1], [p, q] = u.pt[i]; return [b + (q - b) * (t - a) / (p - a), i - 1]; } return [1, u.pt.length - 2]; };
      g.clearRect(0, 0, w, h); const m = 5 * u.d; g.globalAlpha = .3; g.fillStyle = u.k[3]; g.fillRect(m, y - .5 * u.d, w - 2 * m, u.d);
      for (let i = 0; i < n; i++) { const [p, k] = x(((i + u.s) / n) % 1), [, a, b] = u.r.tramos[k], e = a - b >= 3 ? 2 : a - b >= 1 ? 1 : 0; g.globalAlpha = e ? 1 : .8; g.fillStyle = u.k[e]; g.beginPath(); g.arc(m + p * (w - 2 * m), y, (e === 2 ? 2.7 : 2.3) * u.d, 0, 6.283); g.fill(); }
      const ch = u.r.alerta; if (ch && ch.tipo === 'choque') { const q = m + (u.pt[ch.en][1] + u.pt[ch.en + 1][1]) / 2 * (w - 2 * m), z = 5.4 * u.d; g.globalAlpha = 1; g.clearRect(q - z * 1.7, 0, z * 3.4, h); g.fillStyle = g.strokeStyle = u.k[2]; g.lineWidth = 2 * u.d; g.lineJoin = 'round'; g.beginPath(); g.moveTo(q, y - z); g.lineTo(q + z, y + z * .8); g.lineTo(q - z, y + z * .8); g.closePath(); g.stroke(); g.fill(); }   // el choque, donde está
      g.globalAlpha = 1; },
    paso(t) { this.l.forEach((c) => { const u = c._ru; if (!c.isConnected) { this.l.delete(c); return; } const dt = u.t0 ? Math.min(.05, (t - u.t0) / 1000) : 0; u.t0 = t; if (c._vis === false) return; if (t > u.para) u.vel = Math.max(0, u.vel - dt * .7); u.s = (u.s + dt * u.vel * 1.5) % 1000; if (u.vel > 0) this.pinta(c); }); },
    activa() { if (reducir()) return false; for (const c of this.l) if (c.isConnected && c._vis !== false && c._ru.vel > 0) return true; return false; },
    despierta(c) { const u = c._ru; if (!u) return; u.vel = Math.max(u.vel, .6); u.para = performance.now() + 4000; u.t0 = 0; u.vel = 1; R.despertar(); }
  };
  R.tarea({ activa: () => Rutas.activa(), paso: (t) => Rutas.paso(t) });
  document.addEventListener('pointerover', (e) => { const r = e.target.closest && e.target.closest('.mt-ruta'); if (r) Rutas.despierta(r.querySelector('canvas')); });

  /* ---------- noticias e Instagram ---------- */
  function pintarAbajo(v) {
    const vis = D.NOTICIAS.filter((n) => S.cfg.temas.includes(n.tema) && !S.cfg.callados.includes(n.tema)).slice(0, 3);
    pon(v, 'not', `<header class="mt-h"><h3>Noticias</h3>${EJ}<div class="mt-temas" role="group" aria-label="Temas">${S.cfg.temas.map((t) => `<button data-mt="tema" data-v="${esc(t)}" aria-pressed="${!S.cfg.callados.includes(t)}">${esc(t)}</button>`).join('')}<button class="mas" data-mt="ajustes" data-v="temas" aria-label="Elegir temas">${ic('mas', 'i-s')}</button></div></header>
      ${S.off.noti ? '<p class="mt-nada chico"><b>Noticias apagadas</b><button class="ax-bt ax-bt-c" data-mt="prende" data-v="noti">Encender</button></p>' : vis.length ? `<ul>${vis.map((n) => { const i = D.NOTICIAS.indexOf(n), ab = v.nota === i; return `<li><button data-mt="nota" data-v="${i}" aria-expanded="${ab}"><b>${esc(n.t)}</b><span>${esc(n.tema)}, ${n.hace}</span></button>${ab ? `<p>${esc(n.d)}</p>` : ''}</li>`; }).join('')}</ul>` : `<p class="mt-nada chico">${S.cfg.temas.length ? 'Ninguna noticia de los temas encendidos.' : 'Agrega un tema para ver noticias.'}</p>`}`);
    const cu = D.CUENTAS.filter((c) => S.cfg.cuentas.includes(c.u)), mx = (c) => Math.max(...c.alcance);
    pon(v, 'ig', `<header class="mt-h"><h3>Instagram</h3>${EJ}</header>${cu.length ? `<div class="mt-cus">${cu.map((c) => `<div class="mt-cu"><p><b>${c.seg.toLocaleString('es-CL')} <i>seguidores</i></b><span>${esc(c.u)}</span><em>+${c.sem} esta semana</em></p><div class="mt-col" role="img" aria-label="Personas alcanzadas por día, los últimos 7: ${c.alcance.join(', ')}">${c.alcance.map((a, i) => { const n = Math.max(1, Math.round(a / mx(c) * 7)); return `<i ${i === 6 ? 'class="hoy"' : ''}>${'<u></u>'.repeat(n)}</i>`; }).join('')}</div><small><b>${c.alcance.reduce((a, b) => a + b, 0).toLocaleString('es-CL')}</b> personas alcanzadas en 7 días. ${esc(c.mejor)}.</small></div>`).join('')}</div>` : '<p class="mt-nada chico">Elige qué cuentas mostrar en los ajustes.</p>'}`);
  }

  /* ---------- ajustes del resumen ---------- */
  const inter = (k, n, s) => `<label class="mt-aj-f"><span><b>${n}</b><small>${s}</small></span><button class="sw" role="switch" aria-checked="${!!S.cfg[k]}" aria-label="${n}" data-mt="aj" data-v="${k}"><i></i></button></label>`;
  const opc = (k, l) => `<div class="ax-seg" role="group">${l.map(([x, n]) => `<button data-mt="aj-${k}" data-v="${x}" aria-pressed="${String(S.cfg[k]) === String(x)}">${n}</button>`).join('')}</div>`;
  function ajustes(v, cual) {
    abrir(v, { cl: 'mt-ajs', id: 'ajustes', titulo: 'Ajustar el resumen', vivo: () => cabeza('Ajustar el resumen', 'Qué te muestra Metis antes de salir') + `<div class="mt-aj">
      <section><h4>Avisos</h4>${inter('eventos', 'Los 2 próximos eventos de hoy', 'Salen de Axioma › Agenda')}${inter('salida', 'Decirme a qué hora salir', 'Junta la Agenda con el tráfico')}<div class="mt-aj-f"><span><b>Avisarme antes</b><small>De cada evento con hora</small></span>${opc('antes', [[10, '10 min'], [30, '30 min'], [60, '1 h']])}</div></section>
      <section><h4>Qué llevar</h4><div class="mt-tags">${S.cfg.lleva.map(([t], i) => `<button data-mt="lleva-x" data-v="${i}" aria-label="Quitar ${esc(t)}">${esc(t)}${ic('x', 'i-s')}</button>`).join('')}</div><form data-mt-f="lleva"><input class="ax-in" id="mt-in-lleva" maxlength="28" placeholder="Agregar algo" aria-label="Agregar algo que llevar"><button class="ax-bt">Agregar</button></form></section>
      <section><h4>Ruta que va primero</h4>${opc('ruta', [['', 'Según la Agenda'], ['ida', 'Ir al campus'], ['vuelta', 'Volver a casa'], ['huerto', 'Al huerto']])}</section>
      <section id="mt-aj-temas"><h4>Temas de noticias</h4><div class="mt-tags">${S.cfg.temas.map((t) => `<button data-mt="tema-x" data-v="${esc(t)}" aria-label="Quitar ${esc(t)}">${esc(t)}${ic('x', 'i-s')}</button>`).join('')}</div><form data-mt-f="tema"><input class="ax-in" id="mt-in-tema" maxlength="24" placeholder="Agregar un tema" aria-label="Agregar un tema"><button class="ax-bt">Agregar</button></form></section>
      <section><h4>Cuentas de Instagram</h4>${D.CUENTAS.map((c) => `<label class="mt-aj-f"><span><b>${esc(c.u)}</b></span><button class="sw" role="switch" aria-checked="${S.cfg.cuentas.includes(c.u)}" aria-label="${esc(c.u)}" data-mt="cuenta" data-v="${esc(c.u)}"><i></i></button></label>`).join('')}</section>
      ${S.basta.length ? `<section><h4>Lo que MONA dejó de mostrarte</h4><div class="mt-tags">${S.basta.map((t) => `<button data-mt="d-vuelve" data-v="${esc(t)}" aria-label="Volver a mostrar ${esc(t)}">${esc(t)}${ic('x', 'i-s')}</button>`).join('')}</div></section>` : ''}
      <section class="mt-aj-p"><h4>Para probar la maqueta</h4><div class="mt-aj-f"><span><b>Clima</b></span>${opc('clima', [['hoy', 'Hoy'], ['lluvia', 'Lluvia'], ['calor', 'Calor']])}</div><div class="mt-aj-b"><button class="ax-bt" data-mt="llega">${ic('bajar', 'i-s')}Que llegue un mensaje</button><button class="ax-bt" data-mt="restaurar">${ic('giro', 'i-s')}Restaurar los ejemplos</button></div></section></div>` });
    if (cual === 'temas' && v.capa) { const t = v.capa.caja.querySelector('#mt-aj-temas'); t.scrollIntoView({ block: 'center' }); if (v.tipo === 'pc') t.querySelector('input').focus({ preventScroll: true }); }
  }

  /* ================================================================ MENSAJES ================================================================ */
  const ESTADOS = [['sinleer', 'Sin leer', (m) => !leido(m)], ['esperan', 'Esperan respuesta', espera], ['importantes', 'Importantes', importante], ['borrador', 'Con borrador', conBorrador], ['respondidos', 'Respondidos', (m) => !!resp(m)], ['noimp', 'No importantes', (m) => S.marca[m.id] === 'no']];
  const ESQ_M = `<nav class="mt-fu" aria-label="De dónde vienen los mensajes" data-z="fu"></nav>
    <section class="mt-ch" aria-label="Mensajes"><header class="mt-ch-h" data-z="cab"></header><div class="mt-bu"><label>${gl('lupa', 'i-s')}<input type="search" data-mt-b placeholder="Buscar en los mensajes" aria-label="Buscar en los mensajes"></label></div><div class="mt-act" data-z="act"></div>
      <div class="mt-hilo" role="log" aria-label="Conversación" tabindex="-1"><div class="mt-hilo-d" data-z="hilo"></div></div><div class="mt-co" data-z="comp"></div></section>
    <div class="mt-velo" data-mt="as-x"></div><aside class="mt-as" aria-label="Asistente de MONA" data-z="as"></aside>`;
  const filtros = (v) => v.f.app.length + v.f.est.length + v.f.cat.length;
  function lista(v) {
    const q = simple(v.busca || '').trim(), t = q ? q.split(/\s+/) : [];
    return todos().filter((m) => (v.fuente === 'gen' ? !v.f.app.length || v.f.app.includes(m.app) : m.app === v.fuente) && (!v.f.cat.length || v.f.cat.includes(cat(m))) && v.f.est.every((k) => ESTADOS.find((e) => e[0] === k)[2](m))
      && t.every((p) => simple(`${fu(m).n} ${m.de} ${m.quien || ''} ${m.as || ''} ${m.txt} ${cat(m)} ${resp(m) ? resp(m).txt : ''}`).includes(p))).sort((a, b) => orden(a) - orden(b));
  }
  const objetivo = (v) => { const m = v.resp && msj(v.resp); if (m) return m; if (v.fuente === 'gen') return null; const l = lista(v).filter(vale); return l[l.length - 1] || null; };
  const marcar = (t, v) => { t = esc(t); const q = simple(v.busca || '').trim(); if (q.length < 2) return t; const s = simple(t), i = s.length === t.length ? s.indexOf(q) : -1; return i < 0 ? t : t.slice(0, i) + `<mark>${t.slice(i, i + q.length)}</mark>` + t.slice(i + q.length); };
  function globo(m, v, junto) {
    const f = fu(m), gen = v.fuente === 'gen', no = S.marca[m.id] === 'no', im = importante(m), r = S.resp[m.id];
    return `<div class="mt-m ${junto ? 'junto' : ''} ${v.sel === m.id ? 'sel' : ''} ${no ? 'no' : ''} ${leido(m) ? '' : 'nuevo'}" data-id="${m.id}" role="group" tabindex="0" aria-label="${f.n}, ${esc(m.de)}, ${hace(m)}"><span class="mt-rr" aria-hidden="true">${gl('resp', 'i-s')}</span>${junto ? '<span class="mt-av-h"></span>' : av(f)}
      <div class="mt-b" style="--c:${f.c}"><p class="mt-b-q">${gen ? `<em>${f.n}</em>` : ''}<b>${marcar(m.de, v)}${m.quien ? `<span> · ${esc(m.quien)}</span>` : ''}</b>${im ? `<i class="mt-im" title="${S.marca[m.id] === 'si' ? 'Lo marcaste importante' : 'Importante, según MONA'}">${gl('estrella', 'i-s')}</i>` : ''}</p>${m.as ? `<strong>${marcar(m.as, v)}</strong>` : ''}<p class="mt-b-x">${marcar(m.txt, v)}</p>
        <p class="mt-b-p"><button class="mt-cat" data-mt="cat" data-id="${m.id}" aria-label="Categoría: ${cat(m)}. Cambiar">${cat(m)}</button>${no ? '<span>No importante</span>' : ''}${conBorrador(m) ? '<button class="mt-bor" data-mt="resp" data-id="' + m.id + '">Borrador listo</button>' : ''}<time>${corto(m.h)}</time></p></div>
      ${v.abre === m.id ? `<div class="mt-acc" role="toolbar" aria-label="Qué hacer con este mensaje"><button data-mt="resp" data-id="${m.id}">${gl('resp', 'i-s')}Responder</button><button data-mt="m-si" data-id="${m.id}" aria-pressed="${S.marca[m.id] === 'si'}" aria-label="Importante" title="Importante">${gl('estrella', 'i-s')}</button><button data-mt="m-no" data-id="${m.id}" aria-pressed="${no}" aria-label="No importante" title="No importante">${ic('x', 'i-s')}</button><button data-mt="cat" data-id="${m.id}" aria-label="Cambiar la categoría" title="Categoría">${gl('etiqueta', 'i-s')}</button><button data-mt="copia" data-id="${m.id}" aria-label="Copiar el texto" title="Copiar">${gl('copiar', 'i-s')}</button></div>` : ''}</div>`;
  }
  const ESTR = { enviado: 'Enviado', cola: 'En cola', encargo: 'Encargado a MONA', copiado: 'Copiado' };
  const mia = (m, r) => `<div class="mt-m mia" data-r="${m.id}"><div class="mt-b"><button class="mt-cita" data-mt="ver" data-id="${m.id}"><b>${esc(m.quien || m.de)}</b><span>${esc(m.txt)}</span></button><p class="mt-b-x">${esc(r.txt).replace(/\n/g, '<br>')}</p><p class="mt-b-p"><span>${ESTR[r.e] || 'Enviado'}${r.cuando ? ` · ${r.cuando}` : ''}</span><time>${corto(r.h)}</time></p></div></div>`;
  function pintarM(v) {
    const T = todos(), sin = (l) => l.filter((m) => !leido(m) && S.marca[m.id] !== 'no').length;
    const fb = (id, n, dib, l, off) => { const k = sin(l); return `<button data-mt="fu" data-v="${id}" aria-pressed="${v.fuente === id}" ${off ? 'data-off' : ''} aria-label="${n}${k ? `, ${k} sin leer` : ''}${off ? ', apagada' : ''}">${dib}<span>${n}</span>${off ? '<em class="off">apagada</em>' : k ? `<em>${mil(k)}</em>` : ''}</button>`; };
    pon(v, 'fu', `<button class="mt-volver" data-mt="volver">${ic('chevI', 'i-s')}<span>Resumen</span></button><div class="mt-fu-l">${fb('gen', 'Chat general', `<span class="mt-av gen">${gl('todos')}</span>`, T)}${D.FUENTES.map((f) => fb(f.id, f.n, av(f), T.filter((m) => m.app === f.id), S.off[f.id === 'avi' ? 'ntfy' : f.id])).join('')}</div>`);
    const f = v.fuente === 'gen' ? null : fu(v.fuente), l = lista(v), n = filtros(v), k0 = v.sel ? l.findIndex((m) => m.id === v.sel) : -1, corte = Math.max(0, Math.min(l.length - (v.tope || 150), k0 < 0 ? Infinity : k0 - 20)), pro = T.filter((m) => (!f || m.app === f.id) && !m.dia).length;
    pon(v, 'cab', `${f ? av(f) : `<span class="mt-av gen">${gl('todos')}</span>`}<div><h2>${f ? f.n : 'Chat general'}</h2><p>${n || v.busca ? pl(l.length, 'mensaje encontrado', 'mensajes encontrados') : `${pl(pro, 'mensaje', 'mensajes')} hoy`}${EJ}</p></div><button class="ax-ib ax-ib-g mt-lu" data-mt="lupa" aria-pressed="${!!v.lupa}" aria-label="Buscar">${gl('lupa', 'i-s')}</button><button class="ax-bt mt-fi" data-mt="filtros" aria-haspopup="dialog">${gl('filtro', 'i-s')}Filtrar${n ? `<b>${n}</b>` : ''}</button>`);
    pon(v, 'act', n ? [...v.f.app.map((x) => ['app', x, fu(x).n]), ...v.f.est.map((x) => ['est', x, ESTADOS.find((e) => e[0] === x)[1]]), ...v.f.cat.map((x) => ['cat', x, x])].map(([g, x, t]) => `<button data-mt="f-x" data-g="${g}" data-v="${x}" aria-label="Quitar el filtro ${t}">${t}${ic('x', 'i-s')}</button>`).join('') + '<button class="todo" data-mt="f-nada">Quitar todos</button>' : '');
    v.root.classList.toggle('con-lupa', !!v.lupa); v.root.classList.toggle('filtra', !!(n || v.busca)); const hilo = v.root.querySelector('.mt-hilo'), y = hilo.scrollTop, fin = hilo.scrollHeight - hilo.clientHeight - y < 30;
    const items = l.slice(corte).flatMap((m) => { const r = resp(m), o = [[orden(m), m]]; if (r) o.push([(r.ant || !S.resp[m.id] ? 0 : 1440) + aMin(r.h) + .5, m, r]); return o; }).sort((a, b) => a[0] - b[0]); let d = null, ap = '', html = corte ? `<button class="ax-bt mt-mas" data-mt="mas">Ver ${pl(corte, 'mensaje anterior', 'mensajes anteriores')}</button>` : '';
    items.forEach(([o, m, r]) => { const k = o < 1440 ? 'Ayer' : 'Hoy'; if (k !== d) { html += `<p class="mt-dia"><span>${k}</span></p>`; d = k; ap = ''; } if (r) { html += mia(m, r); ap = ''; } else { const g = v.fuente === 'gen' ? m.app : m.de; html += globo(m, v, ap === g); ap = g; } });
    const vacio = v.busca ? `Nada coincide con «${esc(v.busca)}».` : n ? 'Ningún mensaje cumple esos filtros.' : 'Todavía no llega nada por aquí.';
    pon(v, 'hilo', html || `<p class="mt-nada"><b>Sin mensajes</b>${vacio}${n || v.busca ? '<button class="ax-bt" data-mt="f-nada">Ver todos</button>' : ''}</p>`); if (fin && v.baja !== false) hilo.scrollTop = hilo.scrollHeight; else hilo.scrollTop = y;
    pintarComp(v); pintarAs(v);
  }
  const abajo = (v, suave) => { const h = v.root.querySelector('.mt-hilo'); if (h) h.scrollTo({ top: h.scrollHeight, behavior: suave && !reducir() ? 'smooth' : 'auto' }); };
  const CUANDO = [['', 'Ahora'], ['en 10 min', 'En 10 min'], ['a las 20:00', 'A las 20:00']];
  const BOTON = { envia: ['Enviar', ' con tu Sí'], copia: ['Copiar', ' respuesta'], mona: ['Encargar', ' a MONA'] };
  function pintarComp(v) {
    const m = objetivo(v); if (!m) { pon(v, 'comp', `<p class="mt-co-v">${gl('resp', 'i-s')}<span>${v.fuente === 'gen' ? 'Toca un mensaje, o arrástralo a la derecha, para responder.' : 'Aquí no queda nada por responder.'}</span></p>`); return; }
    const w = via(m), f = fu(m), nota = w === 'mona' ? `${f.id === 'avi' || m.via ? 'Este mensaje' : f.n} no recibe respuestas: lo que escribas le llega a MONA.` : w === 'copia' ? `${f.n} no deja responder desde aquí: se copia el texto.` : '', q = CUANDO.find((c) => c[0] === (v.cuando || ''));
    const z = pon(v, 'comp', `<div class="mt-co-q" style="--c:${f.c}">${gl('resp', 'i-s')}<button data-mt="ver" data-id="${m.id}"><b>${esc(m.de)}${m.quien ? ' · ' + esc(m.quien) : ''}</b><span>${esc(m.txt)}</span></button>${v.resp ? `<button class="ax-ib" data-mt="resp-x" aria-label="No responder a este">${ic('x', 'i-s')}</button>` : ''}</div>
      ${v.conf ? `<div class="mt-conf" role="alertdialog" aria-label="Confirmar el envío"><p><b>¿Enviar a ${esc(m.de)} por ${f.n}${v.cuando ? ', ' + v.cuando : ''}?</b>Es una maqueta: no sale de aquí.</p><div class="mt-conf-t" tabindex="0" aria-label="El texto que sale">${esc(texto(m).trim())}</div><button class="ax-bt" data-mt="conf-no">Volver</button><button class="ax-bt prim" data-mt="conf-si">Sí, enviar</button></div>`
        : `<div class="mt-co-c"><textarea rows="1" data-mt-t="${m.id}" aria-label="Tu respuesta a ${esc(m.de)}" placeholder="${w === 'mona' ? 'Dile a MONA qué hacer' : 'Escribe tu respuesta'}"></textarea>${v.adj ? `<button class="mt-adj" data-mt="adj-x" aria-label="Quitar ${esc(v.adj)}">${ic('adjunto', 'i-s')}<span>${esc(v.adj)}</span>${ic('x', 'i-s')}</button>` : ''}
        <div class="mt-co-p"><button class="ax-ib" data-mt="adj" aria-label="Adjuntar un archivo" title="Adjuntar">${ic('adjunto', 'i-s')}</button>${w === 'envia' ? `<button class="ax-ib con-t" data-mt="cuando" aria-haspopup="dialog" aria-label="Cuándo sale: ${q[1]}" title="Cuándo sale">${gl('reloj', 'i-s')}<span>${q[1]}</span></button>` : ''}<span class="mt-co-n">${nota}</span><button class="ax-ib con-t mt-mona" data-mt="as" aria-label="Que MONA proponga">${R.orbe(20)}<span>MONA</span></button><button class="ax-bt prim" data-mt="enviar"><span>${BOTON[w][0]}<i>${BOTON[w][1]}</i></span></button></div></div>`}`);
    const ta = z && z.querySelector('textarea'); if (ta) { const t = texto(m); if (ta.value !== t) ta.value = t; alto(ta); z.querySelector('[data-mt="enviar"]').disabled = !t.trim(); } z.querySelectorAll('.orbe-m canvas').forEach(R.orbeQuieto);
  }
  const alto = (ta) => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, parseFloat(getComputedStyle(ta).maxHeight) || 210) + 'px'; };

  /* el asistente: MONA propone según la postura y lo deja con tu forma de escribir (metis-datos.js › escribir y mejorar) */
  const POST = ['Positivo', 'Neutral', 'Negativo'];
  function difieren(a, b) {                                                    // palabras nuevas o cambiadas, para que se vea qué se tocó
    const x = a.split(/\s+/).filter(Boolean), y = b.split(/(\s+)/), w = y.filter((t) => t.trim()), n = x.length, m = w.length; if (n * m > 60000) return esc(b);
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === w[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const igual = new Set(); for (let i = 0, j = 0; i < n && j < m;) if (x[i] === w[j]) { igual.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    let k = -1; return y.map((t) => { if (!t.trim()) return t; k++; return igual.has(k) ? esc(t) : `<ins>${esc(t)}</ins>`; }).join('');
  }
  function propuesta(v, m) {
    if (v.modo === 'mejorar') { const t = texto(m); return t.trim() ? D.mejorar(t, estilo(m), m) : ''; }
    return D.escribir(m, v.post, estilo(m));
  }
  function pintarAs(v) {
    const m = (v.sel && msj(v.sel)) || objetivo(v), cab = `<header class="mt-as-h">${R.orbe(34)}<div><b>MONA</b><p>Redacta como tú</p></div><button class="ax-ib mt-as-x" data-mt="as-x" aria-label="Cerrar">${ic('x', 'i-s')}</button></header>`;
    let html;
    if (!m) {
      const W = D.SEMANA, mx = Math.max(...W.dias.map((d) => d[1])), b = todos().filter(conBorrador).length;
      html = cab + `<div class="mt-as-c"><p class="mt-pide">Elige un mensaje y te propongo qué responder.</p><section><h4>Tus respuestas, últimos 7 días</h4><div class="mt-sem">${W.dias.map(([d, n], i) => `<div ${i === 6 ? 'class="hoy"' : ''}><b>${n}</b><i style="--v:${n / mx}"></i><span>${d}</span></div>`).join('')}</div></section>
        <dl class="mt-dl"><div><dt>Correos leídos por ti y por MONA</dt><dd>${W.leidos}</dd></div><div><dt>Pedían hacer algo</dt><dd>${W.accion}</dd></div><div><dt>Tiempo que te ahorraste</dt><dd>${W.ahorro}</dd></div><div><dt>Ocultos, de grupos silenciados</dt><dd>${W.ocultos}</dd></div><div><dt>Borradores listos</dt><dd>${b}</dd></div></dl>
        <section class="mt-reg"><h4>Reglas de Metis</h4><ul>${D.REGLAS.map(([a, c]) => `<li><b>${a}</b>${c}</li>`).join('')}</ul></section></div>`;
    } else {
      const mona = via(m) === 'mona', t = propuesta(v, m), mio = v.modo === 'mejorar', ori = texto(m), e = estilo(m), antes = todos().filter((x) => x.de === m.de && x.app === m.app && orden(x) < orden(m)).sort((a, b) => orden(a) - orden(b)).slice(-3);
      html = cab + `<div class="mt-as-c"><p class="mt-pide">${esc(m.pide)}</p>${m.dato ? `<p class="mt-dato">${gl('lupa', 'i-s')}<span>${esc(m.dato)}</span></p>` : ''}
        <div class="ax-seg mt-modo" role="tablist"><button role="tab" data-mt="modo" data-v="proponer" aria-pressed="${!mio}" aria-selected="${!mio}">Proponer</button><button role="tab" data-mt="modo" data-v="mejorar" aria-pressed="${mio}" aria-selected="${mio}">Mejorar lo mío</button></div>
        ${mona ? '' : `<div class="mt-est" role="group" aria-label="Estilo"><h4>Estilo</h4>${estilos().map((x) => `<button data-mt="est" data-v="${x.id}" aria-pressed="${x.id === e.id}">${esc(x.n)}</button>`).join('')}<button class="mas" data-mt="est-n" aria-haspopup="dialog" aria-label="Crear un estilo">${ic('mas', 'i-s')}</button></div>`}
        ${mio ? `<div class="mt-prop" aria-live="polite">${t ? `<p>${difieren(ori, t).replace(/\n/g, '<br>')}</p>` : '<p class="vac">Escribe algo en la respuesta y lo dejo en tu voz, sin cambiar lo que dices.</p>'}</div>`
          : `<div class="mt-post" role="radiogroup" aria-label="Postura">${POST.map((p, i) => `<div class="mt-op" ${v.post === i ? 'data-on' : ''}><button role="radio" aria-checked="${v.post === i}" data-mt="post" data-v="${i}"><b>${p}</b>${v.post === i ? '' : `<span>${esc(m.r[i])}</span>`}</button>${v.post === i ? `<div class="mt-prop" aria-live="polite"><p>${esc(t).replace(/\n/g, '<br>')}</p></div>` : ''}</div>`).join('')}</div>`}
        ${antes.length ? `<section class="mt-antes"><h4>Antes, en ${esc(m.de)}</h4>${antes.map((x) => `<p><b>${esc(x.quien || fu(x).n)}</b>${esc(x.txt)}</p>`).join('')}</section>` : ''}
      </div><footer class="mt-as-b">${t && t === ori ? `<p class="mt-esta">${ic('check', 'i-s')}Ya está en tu respuesta</p>` : `<button class="ax-bt prim" data-mt="usar" ${t ? '' : 'disabled'}>Usar este texto</button>`}
        <p class="mt-ogh">${mona ? 'Es un encargo para MONA, no una respuesta.' : 'Texto de ejemplo. La idea es que lo escriba una IA, con tu forma de escribir.'}</p></footer>`;
    }
    const z = v.root.querySelector('[data-z="as"]'), t0 = z._t; pon(v, 'as', html); z.querySelectorAll('.orbe-m canvas').forEach(R.orbeQuieto); const p = z.querySelector('.mt-prop p'), t1 = p ? p.textContent : ''; z._t = t1; if (p && t0 != null && t0 !== t1 && !(v.modo === 'mejorar' && v.escribe)) anima(p, [{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 220 });
  }

  /* abrir un mensaje: desde el feed, la campana o el botón. El globo parte desde donde estaba la fila */
  function verMensajes(v, id, desde, fuente = 'gen') {
    const r0 = desde && desde.getBoundingClientRect(); cerrar(v, false); Object.assign(v, { pant: 'mensajes', fuente, sel: id || null, resp: id || null, abre: null, busca: '', lupa: false, f: { app: [], est: [], cat: [] }, conf: false, cuando: '', adj: '', modo: 'proponer', post: 0, moviendo: 0, tope: 150 });
    if (id) S.leido[id] = 1; guardar(); v.root.className = 'mt mt-v'; v.root.dataset.as = ''; v.marco.dataset.metis = 'mensajes'; sub(v, 'Mensajes'); v.root.innerHTML = ESQ_M; pintarM(v); v.root.closest('.pant').scrollTop = 0; const hilo = v.root.querySelector('.mt-hilo'), g = id && v.root.querySelector(`.mt-m[data-id="${id}"]`);
    v.fijo = id || 'fin'; const acomoda = () => { const ta = v.root.querySelector('.mt-co textarea'); if (ta) alto(ta); const q = v.fijo && v.fijo !== 'fin' && v.root.querySelector(`.mt-m[data-id="${v.fijo}"]`); if (q) centrar(v, q); else if (v.fijo) abajo(v); }; acomoda(); new ResizeObserver(acomoda).observe(hilo); ['wheel', 'pointerdown', 'keydown'].forEach((k) => hilo.addEventListener(k, () => { v.fijo = null; }, { passive: true }));
    if (g && r0 && r0.width) { const b = g.querySelector('.mt-b'), r1 = b.getBoundingClientRect(), z = v.marco.getBoundingClientRect().width / v.marco.offsetWidth || 1; g.classList.add('viene'); const a = anima(b, [{ transform: `translate3d(${(r0.left - r1.left) / z}px, ${(r0.top - r1.top) / z}px, 0)` }, { transform: 'none' }], { duration: 380 }), fin = () => g.classList.remove('viene'); if (a) a.finished.then(fin, fin); else fin(); }
    [['.mt-fu', '-12px, 0'], ['.mt-as', v.tipo === 'pc' ? '16px, 0' : ''], ['.mt-co', '0, 12px']].forEach(([s, d]) => { if (d) anima(v.root.querySelector(s), [{ opacity: 0, transform: `translate3d(${d}, 0)` }, { opacity: 1, transform: 'none' }], { duration: 260 }); });
    const ta = v.tipo === 'pc' && v.root.querySelector('.mt-co textarea'); if (ta) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); } otros(v);
  }
  function centrar(v, g) { const h = v.root.querySelector('.mt-hilo'); h.scrollTop = Math.max(0, g.offsetTop - Math.max(8, (h.clientHeight - g.offsetHeight) / 2)); }
  function asoma(v, id) {                                                     // que el mensaje y sus acciones queden a la vista, moviendo lo justo
    const h = v.root.querySelector('.mt-hilo'), g = h.querySelector(`.mt-m[data-id="${id}"]`); if (!g) return; const a = g.offsetTop - 8, b = g.offsetTop + g.offsetHeight + 8, y = h.scrollTop, al = h.clientHeight, d = b - a > al || a < y ? a : b > y + al ? b - al : y;
    if (Math.abs(d - y) > 1) h.scrollTo({ top: d, behavior: reducir() ? 'auto' : 'smooth' });
  }
  const sub = (v, t) => { const n = v.marco.querySelector('.m-sub'); if (n) n.textContent = t; };
  function volver(v) { cerrar(v, false); v.pant = 'resumen'; v.marco.dataset.metis = 'resumen'; sub(v, 'Resumen'); arrancarR(v); const b = v.root.querySelector('.mt-ir, .mr-ir'); if (b) b.focus({ preventScroll: true }); }
  function elegir(v, id, { abre = true, responde = false } = {}) {
    v.baja = false; S.leido[id] = 1; if (v.sel !== id) { v.modo = 'proponer'; v.post = 0; v.conf = false; } v.sel = id; v.abre = abre ? (v.abre === id ? null : id) : null; if (responde || !v.resp || v.resp !== id) v.resp = responde ? id : v.resp && v.resp !== id ? id : v.resp || id; guardar(); pintarM(v); otros(v); v.baja = true; v.fijo = null; asoma(v, id);
    if (responde) { const ta = v.root.querySelector('.mt-co textarea'); if (ta) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); } anima(v.root.querySelector('.mt-co-q'), [{ opacity: 0, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); }
  }
  function enviar(v) {
    const m = objetivo(v), w = via(m), txt = texto(m).trim(); if (!m || !txt) return; const h = aHora(ahora()).padStart(5, '0'), cuando = w === 'envia' ? v.cuando : ''; if (w === 'copia' && navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    const antes = { b: S.borr[m.id], f: S.feed && S.feed.slice() }; S.resp[m.id] = { h, txt, e: w === 'envia' ? (cuando ? 'cola' : 'enviado') : w === 'mona' ? 'encargo' : 'copiado', cuando }; delete S.borr[m.id]; S.leido[m.id] = 1; guardar();
    Object.assign(v, { resp: null, sel: null, abre: null, conf: false, cuando: '', adj: '' }); v.root.dataset.as = ''; pintarM(v); otros(v); abajo(v); const g = v.root.querySelector(`.mt-m[data-r="${m.id}"] .mt-b`);
    anima(g, [{ transform: 'translate3d(0, 44px, 0) scale(.96)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 300 });
    avisar(v, w === 'envia' ? (cuando ? `Queda en cola: sale ${cuando}` : `Enviado a ${m.de} (de ejemplo)`) : w === 'mona' ? 'Encargado a MONA (de ejemplo)' : `Copiado. Pégalo en ${fu(m).n}`, () => { delete S.resp[m.id]; S.borr[m.id] = antes.b != null ? antes.b : txt; S.feed = antes.f; guardar(); v.resp = v.sel = m.id; pintarTodo(); });
  }
  const filtrosHTML = (v) => `<div class="mt-fp"><h4>Estado</h4><div class="mt-tags">${ESTADOS.map(([k, n, f]) => { const c = todos().filter((m) => (v.fuente === 'gen' || m.app === v.fuente) && f(m)).length; return `<button data-mt="f" data-g="est" data-v="${k}" aria-pressed="${v.f.est.includes(k)}">${n}<em>${c}</em></button>`; }).join('')}</div>${v.fuente === 'gen' ? `<h4>App</h4><div class="mt-tags">${D.FUENTES.map((f) => `<button data-mt="f" data-g="app" data-v="${f.id}" aria-pressed="${v.f.app.includes(f.id)}">${f.n}</button>`).join('')}</div>` : ''}<h4>Categoría</h4><div class="mt-tags">${D.CATEGORIAS.map((c) => `<button data-mt="f" data-g="cat" data-v="${c}" aria-pressed="${v.f.cat.includes(c)}">${c}</button>`).join('')}</div><div class="mt-fp-p"><button class="ax-bt" data-mt="f-nada" ${filtros(v) ? '' : 'disabled'}>Quitar todos</button><button class="ax-bt prim" data-mt="cierra">Ver ${pl(lista(v).length, 'mensaje', 'mensajes')}</button></div></div>`;
  const menu = (l, k, cual, id = '') => `<div class="mt-menu" role="menu">${l.map(([x, n]) => `<button role="menuitemradio" data-mt="${k}" data-v="${x}" data-id="${id}" aria-checked="${x === cual}">${n}${x === cual ? ic('check', 'i-s') : ''}</button>`).join('')}</div>`;

  /* ================================================================ CONEXIONES ================================================================ */
  const ETQ = { ok: 'Al día', aviso: 'A medias', falla: 'Sin datos', nueva: 'Sin crear', off: 'Apagada' };
  const est = (c) => S.off[c.id] ? 'off' : S.arre[c.id] ? 'ok' : c.est, cx = (id) => D.CONEXIONES.find((c) => c.id === id);
  const TONO = { ok: 'al día', aviso: 'a medias o lentas', falla: 'sin datos', nueva: 'sin crear', off: 'apagadas' };
  function pintarCx(v) {
    const l = D.CONEXIONES, k = (e) => l.filter((c) => est(c) === e).length, ok = k('ok'), pr = 60 - ((ahora() - 29) % 60);
    const vu = `<section class="mt-vu"><h4>Vueltas de hoy</h4><div role="img" aria-label="${D.VUELTAS.length} vueltas, ${D.VUELTAS.filter((x) => x < 1).length} con fallas">${Array.from({ length: 24 }, (_, i) => { const x = D.VUELTAS[i]; return `<i ${x ? `style="--v:${x}" class="${x < 1 ? 'mal' : 'si'}"` : ''}></i>`; }).join('')}</div><p>Metis sale a buscar datos cada hora. La próxima, en ${pr} min.</p></section>`;
    const ult = `<div><h4>Última falla grande</h4><p>WhatsApp, el martes, estuvo dos horas sin responder. Ya está arreglada.</p></div><div><h4>Además</h4><p>Hoy tú y MONA se han escrito ${D.PUERTAS} veces. La lista completa suma ${D.INVENTARIO} conexiones.</p></div>`;
    pon(v, 'top', `<div class="mt-num cx"><b data-n="${ok}">${ok}</b><p><strong>de ${l.length} conexiones al día</strong></p>${EJ}</div>
      <div class="mt-tal" role="group" aria-label="Ver por estado">${['falla', 'aviso', 'nueva', 'off'].filter(k).map((e) => `<button data-mt="cx-f" data-v="${e}" data-e="${e}" aria-pressed="${v.cxf === e}"><i class="mt-luz"></i><b>${k(e)}</b>${TONO[e]}</button>`).join('')}</div>${v.tipo === 'pc' ? vu : ''}`);
    const fila = (c) => { const e = est(c), mal = e === 'falla' || e === 'aviso', dor = v.cxf && v.cxf !== e; return `<li class="mt-cx ${dor ? 'dor' : ''}" data-id="${c.id}" data-e="${e}" style="--v:${e === 'off' ? 0 : S.arre[c.id] ? .97 : c.v}"><button class="mt-cx-b" data-mt="detalle" data-id="${c.id}" aria-haspopup="dialog"><b>${c.n}</b><small><i class="mt-luz"></i>${ETQ[e]}${e === 'off' || e === 'nueva' ? '' : ', ' + (S.arre[c.id] ? 'recién' : c.hace)}</small></button>
      ${e === 'off' ? '' : `<button class="mt-arr ${mal || e === 'nueva' ? 'ver' : ''}" data-mt="arreglar" data-id="${c.id}" aria-label="${mal ? 'Arreglar' : e === 'nueva' ? 'Crear' : 'Revisar'} ${c.n}" ${mal ? '' : `title="${e === 'nueva' ? 'Crear' : 'Revisar'}"`}>${mal ? 'Arreglar' : e === 'nueva' ? 'Crear' : gl('llave', 'i-s')}</button>`}${e === 'nueva' ? '' : c.fija ? '<span class="mt-sw-h">Siempre</span>' : `<button class="sw" role="switch" data-mt="cx-sw" data-id="${c.id}" aria-checked="${e !== 'off'}" aria-label="${c.n}"><i></i></button>`}<span class="mt-via" aria-hidden="true"><span class="mt-cam-w">${CAMION}</span></span></li>`; };
    // primero lo que falla. El orden se fija al entrar: arreglar o apagar no mueve las filas
    v.orden = v.orden || Object.fromEntries(l.map((c) => [c.id, { falla: 0, aviso: 1, nueva: 2, ok: 3, off: 4 }[est(c)]])); const de = (g) => l.filter((c) => c.g === g).sort((a, b) => v.orden[a.id] - v.orden[b.id]), pc = v.tipo === 'pc', filas = Math.max(de('msj').length, de('dev').length, Math.ceil(de('dat').length / 2) + 2);
    pon(v, 'cxs', D.GRUPOS.map(([g, n]) => `<section class="mt-gr-${g}"><h3>${n}</h3><ul ${pc ? `style="--n:${filas}"` : ''}>${de(g).map(fila).join('')}${pc && g === 'dat' ? `<li class="mt-ult">${ult}</li>` : ''}</ul></section>`).join('') + (pc ? '' : `<section class="mt-fin">${vu}<div class="mt-ult">${ult}</div></section>`));
  }
  function arrancarCx(v) {
    v.orden = null; v.root.className = 'mt mt-c'; v.root.innerHTML = '<header class="mt-top cas" style="--i:0" data-z="top"></header><div class="mt-cxs cas" style="--i:1" data-z="cxs"></div>'; pintarCx(v); const b = v.root.querySelector('.mt-num b'); R.cuentaA(b, 0, +b.dataset.n, 600);
    if (!reducir()) v.root.querySelectorAll('.mt-cx').forEach((f, i) => { const w = f.querySelector('.mt-cam-w'), W = f.querySelector('.mt-via').offsetWidth; if (f.dataset.e !== 'off') w.animate([{ transform: `translate3d(${-Math.min(120, W * .5 * +f.style.getPropertyValue('--v'))}px, 0, 0)` }, { transform: 'none' }], { duration: 620 + (i * 37) % 240, easing: 'cubic-bezier(.16, .8, .3, 1)' }); });
  }
  const detalle = (c) => { const e = est(c), mal = e === 'falla' || e === 'aviso'; return cabeza(c.n, c.trae) + `<div class="mt-det" data-e="${e}"><p class="mt-det-e"><i class="mt-luz"></i><b>${ETQ[e]}</b>${e === 'nueva' ? '' : `última vuelta ${S.arre[c.id] ? 'recién' : c.hace}`}</p>${c.nota && !S.arre[c.id] ? `<p>${c.nota}</p>` : ''}${S.arre[c.id] ? `<p>${(c.arreglo && c.arreglo.queda) || 'Volvió a responder.'}</p>` : ''}${c.sem ? `<p>${c.sem}.</p>` : ''}${c.fija ? '<p>No se apaga desde aquí: todo lo demás depende de ella.</p>' : ''}<div class="mt-det-b">${e === 'off' ? `<button class="ax-bt prim" data-mt="prende" data-v="${c.id}">Encender</button>` : `<button class="ax-bt ${mal ? 'prim' : ''}" data-mt="arreglar" data-id="${c.id}">${mal ? 'Arreglar' : e === 'nueva' ? 'Crear' : 'Revisar'}</button>`}</div></div>`; };

  /* «Arreglar»: las IAs revisan, prueban solas lo que no cambia nada y piden tu Sí antes de tocar el servidor. Aquí es una simulación. */
  function arreglar(v, id) {
    const c = cx(id), e = est(c), a = c.arreglo, bien = e === 'ok'; let paso = 0, fin = '', vivo = true;
    const pasos = e === 'nueva' ? [['Claude busca de dónde sacar el tráfico', 'Hay 3 fuentes posibles, dos son de pago']] : bien ? [['Claude pide un dato de prueba', 'Llegó en menos de un segundo'], ['Antigravity compara con la última vuelta', 'Coinciden']]
      : [['Claude mira qué pasó', a.causa], ['Antigravity lo confirma', 'Llegó a lo mismo'], [a.hace, a.fin === 'solo' ? 'Funcionó' : 'No bastó']];
    const est3 = () => paso < pasos.length ? 'corre' : fin || (e === 'nueva' ? 'nueva' : bien ? 'bien' : a.fin);
    const pie = () => { const s = est3(); return s === 'corre' ? '<button class="ax-bt" data-mt="cierra">Cancelar</button>' : s === 'si' ? `<div class="mt-pide-si"><b>Falta tu Sí</b><p>${a.pide}</p></div><button class="ax-bt" data-mt="cierra">Ahora no</button><button class="ax-bt prim" data-q="si">Sí, hazlo</button>` : s === 'tu' ? `<div class="mt-pide-si"><b>Este paso solo lo puedes hacer tú</b><p>${a.pide}</p></div><button class="ax-bt prim" data-mt="cierra">Entendido</button>` : s === 'nueva' ? '<div class="mt-pide-si"><b>¿Que MONA te compare las 3?</b><p>Te las deja en Mensajes con lo que cuesta cada una. No conecta nada todavía.</p></div><button class="ax-bt" data-mt="cierra">Ahora no</button><button class="ax-bt prim" data-q="nueva">Sí, compáralas</button>' : `<div class="mt-pide-si ok"><b>${s === 'bien' ? 'Funciona bien' : 'Arreglada'}</b><p>${s === 'bien' ? 'No hay nada que reparar.' : a.queda}</p></div><button class="ax-bt prim" data-mt="cierra">Listo</button>`; };
    const cap = abrir(v, { cl: 'mt-arrs', id: 'arr' + id, titulo: `${bien ? 'Revisar' : e === 'nueva' ? 'Crear' : 'Arreglar'} ${c.n}`, html: cabeza(`${bien ? 'Revisar' : e === 'nueva' ? 'Crear' : 'Arreglar'} ${c.n}`, 'Simulación: en la app lo hacen las IAs de tus cuentas') + `<div class="mt-rep"><div class="mt-camino" aria-hidden="true"><span>${c.n}</span><span class="mt-via"><span class="mt-cam-w">${CAMION}</span></span><span>${id === 'srv' ? 'Tú' : 'Servidor'}</span></div><ol aria-live="polite"></ol><div class="mt-rep-p"></div></div>` });
    if (!cap) return; const ol = cap.caja.querySelector('ol'), pi = cap.caja.querySelector('.mt-rep-p'), cam = cap.caja.querySelector('.mt-cam-w'), viaE = cap.caja.querySelector('.mt-via'); let x = 0; const D1 = reducir() ? 0 : 1; cap.alCerrar = () => { vivo = false; };
    const anda = (f, dur) => { const W = viaE.offsetWidth - cam.offsetWidth, de = x; x = f * W; cam.style.transform = `translate3d(${x}px, 0, 0)`; anima(cam, [{ transform: `translate3d(${de}px, 0, 0)` }, { transform: `translate3d(${x}px, 0, 0)` }], { duration: dur, easing: 'cubic-bezier(.45, 0, .3, 1)' }); };
    const pinta = () => { cap.caja.dataset.s = est3(); ol.innerHTML = pasos.slice(0, paso + 1).map(([t, r], i) => `<li class="${i < paso ? 'ya' : 'va'}"><i>${i < paso ? ic('check', 'i-s') : ''}</i><span><b>${t}</b>${i < paso ? `<small>${r}</small>` : ''}</span></li>`).join(''); const h = pie(); if (pi._h !== h) { pi._h = h; pi.innerHTML = h; if (est3() !== 'corre') anima(pi, [{ opacity: 0, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 240 }); } };
    const lista2 = () => { S.arre[id] = 1; guardar(); anda(1, 700); pintarTodo(); const f = v.root.querySelector(`.mt-cx[data-id="${id}"]`); if (f) { const w = f.querySelector('.mt-cam-w'), W = f.querySelector('.mt-via').offsetWidth; anima(w, [{ transform: `translate3d(${-(.97 - c.v) * W}px, 0, 0)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3, 0, .2, 1)' }); } };
    const sigue = () => { if (!vivo) return; paso++; if (paso < pasos.length) { anda(bien ? .5 : Math.min(.6, c.v), 800); pinta(); setTimeout(sigue, 1100 * D1); } else { if (est3() === 'solo') { fin = 'solo'; lista2(); } else if (est3() === 'bien') anda(1, 700); pinta(); } };
    anda(bien ? .3 : c.v * .6, 700); pinta(); setTimeout(sigue, 1100 * D1);
    pi.addEventListener('click', (ev) => { const q = ev.target.closest('[data-q]'); if (!q) return; if (q.dataset.q === 'si') { a.hace2 = 1; pasos.push([a.pide.split('.')[0], 'Hecho']); pinta(); setTimeout(() => { if (!vivo) return; paso++; fin = 'hecha'; lista2(); pinta(); }, 1300 * D1); }
      else { S.nuevos.push({ id: 'n' + (++S.sig), n: S.sig, app: 'avi', dia: 0, h: aHora(ahora()).padStart(5, '0'), de: 'MONA', txt: 'Estoy comparando 3 fuentes para el tráfico. Te las muestro con su costo antes de conectar nada.', cat: 'Sistema', val: 45, por: 'Encargo tuyo', pide: 'MONA compara de dónde sacar el tráfico.', r: ['Prefiero una que sea gratis.', 'Avísame cuando estén las 3.', 'Déjalo para más adelante.'] }); guardar(); cerrar(v); pintarTodo(); avisar(v, 'MONA te las deja en Mensajes, en Avisos'); } });
  }
  function alternar(v, id, on) { if (on) delete S.off[id]; else S.off[id] = 1; guardar(); pintarTodo(); const c = cx(id); avisar(v, on ? `${c.n} encendida` : `${c.n} apagada: Metis deja de buscar sus datos`, () => alternar(v, id, !on)); }

  /* ================================================================ acciones ================================================================ */
  const pestana = (v, d, t, donde) => v.api ? v.api(d, t, donde) : 0;
  const quitaF = (v) => { v.f = { app: [], est: [], cat: [] }; v.busca = ''; const i = v.root.querySelector('[data-mt-b]'); if (i) i.value = ''; };
  const ACC = {
    cierra: (v) => cerrar(v),
    abre: (v, b) => verMensajes(v, b.dataset.id, b.closest('.mt-f')), si: (v, b) => { S.marca[b.dataset.id] = 'si'; verMensajes(v, b.dataset.id, b.closest('.mt-f')); }, no: (v, b) => descartar(v, b.dataset.id),
    app: (v, b) => verMensajes(v, null, null, b.dataset.v), mensajes: (v) => verMensajes(v), volver, agenda: (v) => v.marco.querySelector('[data-acc="ir"][data-d="axioma"]').click(),
    ropa: (v, b) => { v.ropa = +b.dataset.v; pintarSalida(v); const n = v.root.querySelector(`.mt-riel [data-v="${v.ropa}"] svg`); anima(n, [{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)', offset: .2 }, { transform: 'rotate(-6deg)', offset: .48 }, { transform: 'rotate(3deg)', offset: .74 }, { transform: 'rotate(0)' }], { duration: 760, easing: 'ease-in-out' }); },
    campana: (v, b) => { const id = b.dataset.id, on = b.getAttribute('aria-pressed') === 'true'; S.avisa[id] = on ? 0 : S.cfg.antes; guardar(); pintarTodo(); }, lleva: (v, b) => { const x = S.cfg.lleva[+b.dataset.v]; x[1] = x[1] ? 0 : 1; guardar(); pintarTodo(); },
    tema: (v, b) => { const t = b.dataset.v, i = S.cfg.callados.indexOf(t); if (i < 0) S.cfg.callados.push(t); else S.cfg.callados.splice(i, 1); v.nota = null; guardar(); pintarTodo(); }, nota: (v, b) => { v.nota = v.nota === +b.dataset.v ? null : +b.dataset.v; pintarAbajo(v); anima(v.root.querySelector('.mt-not li > p'), [{ opacity: 0, transform: 'translate3d(0, -4px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 180 }); },
    ajustes: (v, b) => ajustes(v, b.dataset.v), aj: (v, b) => { S.cfg[b.dataset.v] = S.cfg[b.dataset.v] ? 0 : 1; cambio(v); }, 'aj-antes': (v, b) => { S.cfg.antes = +b.dataset.v; S.avisa = {}; cambio(v); }, 'aj-ruta': (v, b) => { S.cfg.ruta = b.dataset.v; cambio(v); }, 'aj-clima': (v, b) => { S.cfg.clima = b.dataset.v; VISTAS.forEach((w) => { w.ropa = null; }); cambio(v); },
    'lleva-x': (v, b) => { S.cfg.lleva.splice(+b.dataset.v, 1); cambio(v); }, 'tema-x': (v, b) => { S.cfg.temas = S.cfg.temas.filter((t) => t !== b.dataset.v); cambio(v); }, cuenta: (v, b) => { const c = S.cfg.cuentas, i = c.indexOf(b.dataset.v); if (i < 0) c.push(b.dataset.v); else c.splice(i, 1); cambio(v); },
    llega: (v) => { cerrar(v); llega(v); }, restaurar: (v) => { const era = S; S = semilla(); guardar(); cerrar(v); VISTAS.forEach((w) => { w.ropa = null; w.nota = null; w.moviendo = 0; }); pintarTodo(); avisar(v, 'Volvieron los ejemplos', () => { S = era; guardar(); pintarTodo(); }); }, prende: (v, b) => { cerrar(v); alternar(v, b.dataset.v, true); },
    /* mensajes */
    fu: (v, b) => { if (v.fuente === b.dataset.v) return; Object.assign(v, { fuente: b.dataset.v, sel: null, resp: null, abre: null, conf: false }); v.f.app = []; pintarM(v); abajo(v); anima(v.root.querySelector('.mt-hilo-d'), [{ opacity: 0, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); if (v.tipo === 'movil') b = v.root.querySelector(`[data-mt="fu"][data-v="${v.fuente}"]`), b && b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducir() ? 'auto' : 'smooth' }); },
    baja: (v) => { const p = v.root.closest('.pant'), s = v.root.querySelector('.mt-sal'); p.scrollTo({ top: s.offsetTop - v.root.offsetTop, behavior: reducir() ? 'auto' : 'smooth' }); s.querySelector('.mt-aju').focus({ preventScroll: true }); },
    mas: (v) => { const h = v.root.querySelector('.mt-hilo'), d = h.scrollHeight - h.scrollTop; v.tope = (v.tope || 150) + 300; v.fijo = null; pintarM(v); h.scrollTop = h.scrollHeight - d; },
    descartados: (v) => { verMensajes(v); v.f.est = ['noimp']; pintarM(v); abajo(v); },
    lupa: (v) => { v.lupa = !v.lupa; if (!v.lupa) { v.busca = ''; v.root.querySelector('[data-mt-b]').value = ''; } pintarM(v); if (v.lupa) v.root.querySelector('[data-mt-b]').focus(); }, filtros: (v, b) => abrir(v, { cl: 'mt-filt', id: 'filtros', titulo: 'Filtrar', ancla: b, vivo: () => (v.tipo === 'movil' ? cabeza('Filtrar') : '') + filtrosHTML(v) }),
    f: (v, b) => { const l = v.f[b.dataset.g], i = l.indexOf(b.dataset.v); if (i < 0) l.push(b.dataset.v); else l.splice(i, 1); v.abre = null; pintarM(v); abajo(v); v.capa.pinta(); }, 'f-x': (v, b) => { v.f[b.dataset.g] = v.f[b.dataset.g].filter((x) => x !== b.dataset.v); pintarM(v); abajo(v); }, 'f-nada': (v) => { quitaF(v); pintarM(v); abajo(v); if (v.capa) v.capa.pinta(); },
    resp: (v, b) => elegir(v, b.dataset.id, { abre: false, responde: true }), 'resp-x': (v) => { v.resp = v.sel = v.abre = null; v.conf = false; pintarM(v); }, ver: (v, b) => { const g = v.root.querySelector(`.mt-m[data-id="${b.dataset.id}"]`); if (!g) { quitaF(v); v.fuente = 'gen'; pintarM(v); } const g2 = g || v.root.querySelector(`.mt-m[data-id="${b.dataset.id}"]`); if (g2) { centrar(v, g2); anima(g2.querySelector('.mt-b'), [{ transform: 'scale(1)' }, { transform: 'scale(1.025)', offset: .35 }, { transform: 'scale(1)' }], { duration: 420 }); } },
    'm-si': (v, b) => { const id = b.dataset.id; if (S.marca[id] === 'si') delete S.marca[id]; else S.marca[id] = 'si'; guardar(); v.baja = false; pintarTodo(); v.baja = true; },
    'm-no': (v, b) => { const id = b.dataset.id; if (S.marca[id] === 'no') delete S.marca[id]; else S.marca[id] = 'no'; guardar(); v.baja = false; pintarTodo(); v.baja = true; },
    cat: (v, b) => { const m = msj(b.dataset.id); abrir(v, { cl: 'chica', id: 'cat' + m.id, titulo: 'Categoría', ancla: b, html: menu(D.CATEGORIAS.map((c) => [c, c]), 'cat-v', cat(m), m.id) }); }, 'cat-v': (v, b) => { S.cat[b.dataset.id] = b.dataset.v; guardar(); cerrar(v); v.baja = false; pintarTodo(); v.baja = true; },
    copia: (v, b) => { const m = msj(b.dataset.id); if (navigator.clipboard) navigator.clipboard.writeText(m.txt).catch(() => {}); v.abre = null; pintarM(v); avisar(v, 'Texto copiado'); },
    cuando: (v, b) => abrir(v, { cl: 'chica', id: 'cuando', titulo: 'Cuándo sale', ancla: b, html: menu(CUANDO, 'cuando-v', v.cuando || '') }), 'cuando-v': (v, b) => { v.cuando = b.dataset.v; cerrar(v); pintarComp(v); },
    adj: (v) => { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => { v.adj = i.files[0] ? i.files[0].name : ''; pintarComp(v); }; i.click(); }, 'adj-x': (v) => { v.adj = ''; pintarComp(v); },
    enviar: (v) => { const m = objetivo(v); if (via(m) === 'envia') { v.conf = true; v.resp = m.id; pintarComp(v); const b = v.root.querySelector('[data-mt="conf-si"]'); if (b) b.focus({ preventScroll: true }); anima(v.root.querySelector('.mt-conf'), [{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 160 }); } else enviar(v); }, 'conf-no': (v) => { v.conf = false; pintarComp(v); const t = v.root.querySelector('.mt-co textarea'); if (t) t.focus(); }, 'conf-si': enviar,
    as: (v) => { const m = objetivo(v); if (m && !v.sel) v.sel = m.id; pintarAs(v); if (v.tipo === 'pc') { const b = v.root.querySelector('.mt-post button, .mt-modo button'); if (b) b.focus(); return; } v.root.dataset.as = '1'; const x = v.root.querySelector('.mt-as-x'); if (x) x.focus({ preventScroll: true }); }, 'as-x': (v) => { v.root.dataset.as = ''; },
    modo: (v, b) => { v.modo = b.dataset.v; pintarAs(v); }, post: (v, b) => { v.post = +b.dataset.v; pintarAs(v); }, est: (v, b) => { const m = (v.sel && msj(v.sel)) || objetivo(v); S.est[m.id] = b.dataset.v; guardar(); pintarAs(v); },
    'est-n': (v, b) => abrir(v, { cl: 'mt-estn', id: 'estn', titulo: 'Un estilo nuevo', ancla: b, html: (v.tipo === 'movil' ? cabeza('Un estilo nuevo') : '') + `<form class="mt-fp" data-mt-f="estilo"><label>Nombre<input class="ax-in" name="n" maxlength="16" required placeholder="Para clientes"></label><label>Saludo<input class="ax-in" name="s" maxlength="50" placeholder="Hola, ¿cómo están?"></label><label>Cierre<input class="ax-in" name="c" maxlength="60" placeholder="Quedamos en contacto, gracias."></label><label class="mt-aj-f"><span><b>Tratar de usted</b></span><input type="checkbox" name="u"></label>${S.cfg.estilos.length ? `<div class="mt-tags">${S.cfg.estilos.map((x) => `<button type="button" data-mt="est-x" data-v="${x.id}" aria-label="Borrar ${esc(x.n)}">${esc(x.n)}${ic('x', 'i-s')}</button>`).join('')}</div>` : ''}<div class="mt-fp-p"><button class="ax-bt prim">Guardar el estilo</button></div></form>` }), 'est-x': (v, b) => { S.cfg.estilos = S.cfg.estilos.filter((x) => x.id !== b.dataset.v); guardar(); cerrar(v); pintarTodo(); },
    usar: (v) => { const m = (v.sel && msj(v.sel)) || objetivo(v), t = propuesta(v, m); S.borr[m.id] = t; v.resp = m.id; v.conf = false; guardar(); v.root.dataset.as = ''; v.baja = false; pintarM(v); v.baja = true; const c = v.root.querySelector('.mt-co textarea'); if (c) { if (v.tipo === 'pc') c.focus({ preventScroll: true }); anima(c, [{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); } },
    /* conexiones */
    'cx-f': (v, b) => { v.cxf = v.cxf === b.dataset.v ? '' : b.dataset.v; pintarCx(v); }, 'cx-sw': (v, b) => alternar(v, b.dataset.id, b.getAttribute('aria-checked') !== 'true'), arreglar: (v, b) => { const id = b.dataset.id; if (v.capa) cerrar(v, false); arreglar(v, id); }, detalle: (v, b) => abrir(v, { cl: 'mt-dets', id: 'det' + b.dataset.id, titulo: cx(b.dataset.id).n, ancla: b, html: detalle(cx(b.dataset.id)) })
  };
  function cambio(v) { guardar(); pintarTodo(); if (v.capa && v.capa.pinta && v.capa.id === 'ajustes') v.capa.pinta(); }
  const vistaDe = (el) => { const m = el.closest && el.closest('.marco'); return m && VISTAS.get(m); };
  let mudo = 0; K.calla = () => { mudo = performance.now(); };
  document.addEventListener('click', (e) => { if (performance.now() - mudo < 90 && e.target.closest && e.target.closest('.mt')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-mt]'); if (b && !b.disabled) { const v = vistaDe(b); if (v && ACC[b.dataset.mt]) { e.preventDefault(); ACC[b.dataset.mt](v, b, e); } return; }
    const g = e.target.closest && e.target.closest('.mt-m[data-id]'); if (g && !e.target.closest('button')) { const v = vistaDe(g); elegir(v, g.dataset.id); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest && e.target.closest('[data-mt-f]'); if (!f) return; e.preventDefault(); const v = vistaDe(f), k = f.dataset.mtF, i = f.querySelector('input'), t = i.value.trim(); if (!t) return;
    if (k === 'lleva') { S.cfg.lleva.push([t, 0]); cambio(v); v.capa.caja.querySelector('#mt-in-lleva').focus(); } else if (k === 'tema') { if (!S.cfg.temas.some((x) => simple(x) === simple(t))) S.cfg.temas.push(t); if (!D.NOTICIAS.some((x) => simple(x.tema) === simple(t))) avisar(v, `${t} quedó agregado. Los ejemplos no traen noticias de ese tema`); cambio(v); v.capa.caja.querySelector('#mt-in-tema').focus(); }
    else { const d = new FormData(f), id = 'e' + (++S.sig); S.cfg.estilos.push({ id, n: t, trato: d.get('u') ? 'usted' : 'tu', saludo: (d.get('s') || '').trim(), cierre: (d.get('c') || '').trim(), firma: '' }); const m = (v.sel && msj(v.sel)) || objetivo(v); if (m) S.est[m.id] = id; guardar(); cerrar(v); pintarTodo(); }
  });
  let espIn = 0;
  document.addEventListener('input', (e) => {
    const t = e.target; if (t.dataset && t.dataset.mtT) { const v = vistaDe(t); S.borr[t.dataset.mtT] = t.value; alto(t); v.root.querySelector('[data-mt="enviar"]').disabled = !t.value.trim(); clearTimeout(espIn); espIn = setTimeout(() => { guardar(); v.escribe = true; pintarAs(v); v.escribe = false; }, 220); }
    else if (t.matches && t.matches('[data-mt-b]')) { const v = vistaDe(t); v.busca = t.value; v.abre = null; pintarM(v); abajo(v); }
  });
  document.addEventListener('keydown', (e) => {
    const v = vistaDe(e.target) || [...VISTAS.values()].find((w) => w.capa); if (!v) return;
    if (e.key === 'Escape') { if (v.capa) { e.preventDefault(); e.stopPropagation(); cerrar(v); } else if (v.pant === 'mensajes' && v.root.contains(e.target)) { e.preventDefault(); if (v.root.dataset.as) v.root.dataset.as = ''; else if (v.conf) ACC['conf-no'](v); else if (v.abre || v.sel) { const id = v.sel || v.abre; v.abre = v.sel = v.resp = null; pintarM(v); const g = v.root.querySelector(`.mt-m[data-id="${id}"]`), f = g && (g.matches('[tabindex]') ? g : g.querySelector('[tabindex], button')); if (f) f.focus({ preventScroll: true }); } else volver(v); } return; }
    if (e.key === 'Tab' && v.capa && !v.capa.pop) { const l = [...v.capa.caja.querySelectorAll('button:not([disabled]), input, textarea')].filter((q) => q.getClientRects().length); if (!l.length) return; const i = l.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0].focus(); } return; }
    if (e.target.dataset && e.target.dataset.mtT && e.key === 'Enter' && !e.shiftKey && v.tipo === 'pc') { e.preventDefault(); if (e.target.value.trim()) ACC.enviar(v); return; }
    const g = e.target.matches && e.target.matches('.mt-m[data-id]') && e.target; if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(v, g.dataset.id); const b = v.root.querySelector('.mt-acc button'); if (b) b.focus({ preventScroll: true }); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const l = [...v.root.querySelectorAll('.mt-m[data-id]')], n = l[l.indexOf(g) + (e.key === 'ArrowDown' ? 1 : -1)]; if (n) n.focus(); } else if (e.key === 'r') { e.preventDefault(); elegir(v, g.dataset.id, { abre: false, responde: true }); }
  }, true);
  document.addEventListener('pointerdown', (e) => VISTAS.forEach((v) => { const c = v.capa; if (c && c.pop && !c.el.contains(e.target) && !(c.ancla.isConnected && c.ancla.contains(e.target)) && !(e.target.closest && e.target.closest('.ax-avisos'))) cerrar(v, false); }), true);

  /* ================== gestos: arrastrar un mensaje a la derecha lo responde; en el Resumen, a la izquierda lo quita ================== */
  document.addEventListener('pointerdown', (e) => {
    if (e.button || !e.target.closest || e.target.closest('.mt-f-a, .mt-acc, .mt-cat, .mt-bor, textarea, input')) return;
    const g = e.target.closest('.mt-m[data-id]'), fi = !g && e.target.closest('.mt-f:not(.sale)'), el = g ? g.querySelector('.mt-b') : fi && fi.querySelector('.mt-f-m'); if (!el) return;
    const v = vistaDe(el), z = v.marco.getBoundingClientRect().width / v.marco.offsetWidth || 1, x0 = e.clientX, y0 = e.clientY, LIM = g ? 58 : 84; let on = false, dx = 0, h = [[e.timeStamp, 0]], paso = false;
    const senal = g ? g.querySelector('.mt-rr') : null, fig = (x) => { if (g) { const p = lim(x / LIM, 0, 1); senal.style.opacity = p; senal.style.transform = `scale(${.6 + p * .4})`; senal.classList.toggle('ya', x >= LIM); } else { fi.dataset.lado = x > 4 ? 'si' : x < -4 ? 'no' : ''; fi.classList.toggle('pasa', Math.abs(x) >= LIM); } };
    const mov = (ev) => {
      const X = (ev.clientX - x0) / z, Y = (ev.clientY - y0) / z; if (ev.pointerId !== e.pointerId) return;
      if (!on) { if (Math.abs(Y) > 9 && Math.abs(Y) > Math.abs(X)) { fuera(); return; } if (Math.abs(X) < 6 || Math.abs(X) < Math.abs(Y) * 1.3 || (g && X < 0)) return; on = true; if (el._r) el._r.vivo = false; try { el.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya suelto */ } el.classList.add('arr'); }
      dx = g ? (X < 0 ? 0 : X <= LIM ? X : LIM + (X - LIM) * .28) : X; el.style.transform = `translate3d(${dx}px, 0, 0)`; fig(dx); h.push([ev.timeStamp, X]); if (h.length > 5) h.shift();
      const ya = Math.abs(g ? X : dx) >= LIM; if (ya !== paso) { paso = ya; if (ya) { if (navigator.vibrate) navigator.vibrate(8); if (g) anima(senal.firstElementChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 200 }); } }
    };
    const fuera = () => { document.removeEventListener('pointermove', mov); document.removeEventListener('pointerup', suelta); document.removeEventListener('pointercancel', cancela); };
    const vuelve = (vel) => resorte(el, dx, vel, { cada: fig, fin: () => el.classList.remove('arr') });
    const suelta = (ev) => {
      if (ev.pointerId !== e.pointerId) return; fuera(); if (!on) return; mudo = performance.now(); const [t1, x1] = h[0], [t2, x2] = h[h.length - 1], vel = ev.timeStamp - t2 > 90 ? 0 : (x2 - x1) / Math.max(8, t2 - t1) * 1000;
      if (g) { const si = x2 >= LIM || (vel > 650 && x2 > 24), id = g.dataset.id; vuelve(si ? 0 : vel); if (si) setTimeout(() => elegir(v, id, { abre: false, responde: true }), reducir() ? 0 : 130); }
      else if (dx < -LIM || (vel < -650 && dx < -24)) descartar(v, fi.dataset.id, dx, vel); else if (dx > LIM || (vel > 650 && dx > 24)) { S.marca[fi.dataset.id] = 'si'; verMensajes(v, fi.dataset.id, fi); } else vuelve(vel);
    };
    const cancela = (ev) => { if (ev.pointerId !== e.pointerId) return; fuera(); if (on) vuelve(0); };
    document.addEventListener('pointermove', mov); document.addEventListener('pointerup', suelta); document.addEventListener('pointercancel', cancela);
  });

  /* ================================================================ montaje ================================================================ */
  function montar(root) {
    const marco = root.closest('.marco'); let v = VISTAS.get(marco); if (!v) { v = { marco, tipo: marco.classList.contains('pc') ? 'pc' : 'movil', capa: null, f: { app: [], est: [], cat: [] } }; VISTAS.set(marco, v); }
    v.root = root; v.moviendo = 0; const d = root.dataset.donde || '';
    if (root.dataset.pant === 'cx') { v.pant = 'cx'; marco.dataset.metis = 'cx'; v.cxf = ''; arrancarCx(v); } else if (d.startsWith('mensajes')) { const id = d.split(':')[1]; verMensajes(v, id && msj(id) ? id : null, null, D.fuente(id) ? id : 'gen'); } else { v.pant = 'resumen'; marco.dataset.metis = 'resumen'; v.ropa = null; arrancarR(v); }
  }
  Object.defineProperty(K, 'S', { get: () => S });
  Object.assign(K, { R, D, A, H, ic, gl, av, esc, lim, pl, mil, corto, dura, aHora, aMin, fu, msj, todos, deHoy, vale, espera, leido, peso, porPeso, importante, hace, feed, recientes, abrir, cerrar, cabeza, avisar, anima, resorte, reducir, guardar, pintar, pintarTodo, otros, VISTAS, vistaDe, ACC, verMensajes, grados, consejo, clima, PRENDA, percha, suma, Rutas, pon, quietos, color, mez, rgb, contar, cambio, ahora });
  cargar();
  const entrar = R.alEntrar; R.alEntrar = (raiz) => { entrar(raiz); const v = VISTAS.get(raiz.closest('.marco')); if (v) cerrar(v, false); raiz.querySelectorAll('.mt').forEach(montar); };
  const quieto = () => !document.hidden && !(document.activeElement && document.activeElement.matches('textarea, input'));
  setInterval(() => { if (quieto()) VISTAS.forEach((v) => { if (v.pant !== 'mensajes') pintar(v); }); }, 30000);      // el reloj de la maqueta avanza
  addEventListener('storage', (e) => { if (e.key === CLAVE && e.newValue) { cargar(); pintarTodo(); } });
  const recolor = () => setTimeout(() => VISTAS.forEach((v) => { if (!v.root || !v.root.isConnected || v.pant !== 'resumen') return; if (v.dis) { K.dis.recolor(v); return; } v.campo.colores(); v.campo.pinta(performance.now()); v.root.querySelectorAll('canvas[data-ruta]').forEach((c) => c._ru && c._ru.medir()); quietos(v); }), 60);
  new MutationObserver(recolor).observe(H, { attributes: true, attributeFilter: ['data-tema', 'data-paleta'] }); addEventListener('euclides-paleta', recolor);

  window.METIS = { resumen: (donde = '') => `<div class="mt" data-donde="${esc(donde)}"></div>`, conexiones: () => '<div class="mt" data-pant="cx"></div>', estado: () => S };
})();
