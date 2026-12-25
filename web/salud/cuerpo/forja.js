'use strict';
/* ============================================================
   RACHA DE CUERPO: una sola racha para todo Cuerpo, el Núcleo de Ferrofluido y 4 controles (Brasa, Hora Dorada, Noche y Filtro 48 h).
   Las reglas y el guardado están en rituales.js; el dibujo, en ferro.js. Lo detallado vive en paneles: Detalle, Noche, Filtro y Preview.
   ============================================================ */
Rituales.iniciar(K_HOY, Q.get('reset') === '1');
const FJ_CATS = ['Tecnología', 'Ropa', 'Ocio', 'Comida', 'Hogar', 'Otros'];
const FJ_Z = { riesgo: 'En riesgo', salvada: 'Salvada', activa: 'Activa', sobrecarga: 'Sobrecarga' };
/* prev = simulación de «Preview» · conf = hasta cuándo Hora Dorada ofrece confirmar · pide = ítem del filtro que espera una segunda decisión */
const FJ = { w: null, prev: null, conf: 0, pide: null, firma: null, pv: null, pulsoT: 0 };
const clp = (v) => `$${n0(v)}`;
const mm = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const entrenoDe = (k) => (k < K_INI ? null : (S.dias[k] || {}).tr);
const esBrasa = (k) => !!Rituales.e.brasa.dias[k];

/* ---------- la única racha: entreno o brasa suman 1; si llega sin cortes al primer día anotado, sigue la que ya traías ---------- */
function rachaCuerpo(k = K_HOY) { const r = Rituales.racha(Rituales.e, k, entrenoDe, K_INI); return r.n + (r.entera ? S.rachaBase || 0 : 0); }
/* nutrición y pasos ayudan un poco al brillo (0 a 10); si algún día faltan esos datos, cuentan 0 */
function extraDe(k) { try { return ({ boost: 5, cruiser: 3 }[estadoNut(k)] || 0) + ({ max: 5, medio: 3 }[estadoPasos(dia(k).pasos || 0)] || 0); } catch (e) { return 0; } }
const cargaDe = (k) => (k < K_INI || k > K_HOY ? { base: null, pilares: [], n: 0, pct: 0 } : Rituales.carga(Rituales.e, k, entrenoDe, extraDe(k)));
/* todo lo que se dibuja sale de aquí; «Preview» solo cambia esta lectura, nunca los datos */
const FJ_SIM = { riesgo: { base: null, n: 0, pct: 0, noche: 0 }, salvada: { base: 'brasa', n: 1, pct: 40, noche: 0 }, activa: { base: 'entreno', dorada: 'si', n: 2, pct: 68, noche: 0 }, sobrecarga: { base: 'entreno', dorada: 'si', noche: 3, filtro: true, n: 4, pct: 100 } };
function estadoForja() {
  const e = Rituales.e, c = cargaDe(K_HOY), D = Rituales.dorada(e, K_HOY), p = FJ.prev || {}, sim = FJ_SIM[p.z], vivo = (b) => b === 'entreno' || b === 'brasa';
  const s = sim ? { dorada: null, filtro: false, ...sim } : { base: c.base, dorada: D.hoy, noche: Rituales.listos(e, K_HOY), filtro: !!c.pilares[3], n: c.n, pct: c.pct };
  s.racha = rachaCuerpo() + (p.mas || 0) + (sim ? vivo(sim.base) - vivo(c.base) : 0); s.oro = D.n >= 7 || p.z === 'sobrecarga'; s.extra = extraDe(K_HOY) / 10;
  s.z = s.n === 4 ? 'sobrecarga' : !s.base ? 'riesgo' : s.n >= 2 || s.base === 'entreno' ? 'activa' : 'salvada';
  const r = e.dorada.reloj; s.arcos = [vivo(s.base) ? 1 : 0, s.dorada === 'si' ? 1 : !sim && r ? clamp((Date.now() - r) / (e.dorada.min * 6e4), 0, 1) * .94 : 0, s.noche / 3, s.filtro ? 1 : 0];
  s.linea = s.base === 'descanso' ? `Descanso · ${s.pct}% carga` : `Hoy ${s.n} de 4 · ${s.pct}% carga`; return s;
}

/* ---------- la tarjeta: se arma una vez y después solo cambian textos, así ningún botón pierde el foco ni corta su animación ---------- */
const chipF = (k, t) => `<div class="rk rk-${k}"><button class="rk-a" data-cp="rk-${k}" data-fk="rk-${k}"${k === 'noche' || k === 'filtro' ? ' aria-haspopup="dialog"' : ''}><i class="rk-f"></i><span>${t}</span><b class="num"></b>${k === 'noche' ? '<em><i></i><i></i><i></i></em>' : ''}</button>${k === 'dorada' ? '<div class="rk-c" hidden><button data-cp="hd-si" data-fk="hd-si">Sin redes ✓</button><button data-cp="hd-reset" data-fk="hd-reset">Reset</button></div>' : ''}</div>`;
const htmlForja = () => `<section class="cp-s cp-fj" id="fj" aria-label="Racha de Cuerpo"><div class="rc-n" role="img"></div><div class="rc-d">
    <header class="rc-c"><h2>Racha de Cuerpo</h2><button data-cp="fj-det" data-fk="fj-det" aria-haspopup="dialog">Detalle<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16.500 7.500M9.500 7h7.500v7.500"/></svg></button><button data-cp="fj-prev" data-fk="fj-prev" aria-haspopup="dialog" aria-expanded="false">Preview</button></header>
    <div class="rc-h"><p class="rc-x"><b class="num"></b><span></span></p><div class="rc-e"><b></b><p></p></div></div><ol class="rc-7" aria-label="Esta semana"></ol>
    <div class="rk-fila">${chipF('brasa', 'Brasa')}${chipF('dorada', 'Hora Dorada')}${chipF('noche', 'Noche')}${chipF('filtro', 'Filtro 48 h')}</div></div></section>`;
function montarForja(el) {
  FJ.w = new FerroCore($('.rc-n', el)); FJ.firma = null;
  /* toque largo en Brasa: editar el micro-hábito */
  const b = $('[data-cp="rk-brasa"]', el); let t = 0; const no = () => clearTimeout(t);
  b.addEventListener('pointerdown', () => { FJ.largo = false; no(); t = setTimeout(() => { FJ.largo = true; abrirDetalle('brasa'); }, 560); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((q) => b.addEventListener(q, no)); b.addEventListener('contextmenu', (e) => e.preventDefault());
}
const poneT = (n, t) => { if (n.textContent !== t) n.textContent = t; };
function pintarForja() {
  const F = $('#fj'); if (!F || !FJ.w) return; const s = estadoForja(), num = $('.rc-x b', F), antes = FJ.firma;
  F.dataset.z = s.z; poneT(num, String(s.racha)); poneT($('.rc-x span', F), pl(s.racha, 'día', 'días')); poneT($('.rc-e b', F), FJ_Z[s.z]); poneT($('.rc-e p', F), s.linea);
  $('.rc-n', F).setAttribute('aria-label', `Núcleo del día: ${FJ_Z[s.z]}, ${s.pct} por ciento de carga`);
  FJ.w.poner({ z: s.z, arcos: s.arcos, dorada: s.dorada === 'si', oro: s.oro && s.dorada === 'si', cobre: s.noche === 3, laton: s.filtro, extra: s.extra });
  const h = dias(lunes(K_HOY), suma(lunes(K_HOY), 6)).map((k) => { const c = k === K_HOY ? s : cargaDe(k); return barraDia(k, c); }).join(''), sem = $('.rc-7', F); if (FJ.sem !== h || !sem.children.length) { FJ.sem = h; sem.innerHTML = h; }
  pintarChips(s);
  /* cualquier avance del día (también marcado desde Entrenamiento o Finanzas) hace rebotar el núcleo */
  const f = { r: s.racha, n: s.n, no: s.noche }; if (antes && (f.r > antes.r || f.n > antes.n || f.no > antes.no)) { pulsoForja(); if (f.r > antes.r || f.n > antes.n) popNumero(); } FJ.firma = f;
}
const barraDia = (k, c) => `<li class="${k > K_HOY ? 'fut' : c.base || 'nada'}${k === K_HOY ? ' hoy' : ''}" style="--h:${Math.max(c.base ? .18 : 0, (c.pct || 0) / 100)}" title="${dm(k)}: ${k > K_HOY ? 'por venir' : `${{ entreno: 'entreno', brasa: 'brasa', descanso: 'descanso' }[c.base] || 'sin base'}, ${c.pct}% de carga`}"><i></i>${LETRA[fecha(k).getDay()]}</li>`;
function pulsoForja() { const t = performance.now(); if (!FJ.w || t - FJ.pulsoT < 120) return; FJ.pulsoT = t; FJ.w.pulso(1); }
function popNumero() { const n = $('#fj .rc-x b'); if (n && !reducido()) n.animate([{ transform: 'none' }, { transform: 'scale(1.11)', offset: .34 }, { transform: 'scale(.985)', offset: .7 }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
function pintarChips(s = estadoForja()) {
  const F = $('#fj'); if (!F) return; const e = Rituales.e, a = Date.now(), sim = !!(FJ.prev && FJ.prev.z);
  const pon = (k, est, valor, avance, dice) => { const c = $(`.rk-${k}`, F), b = $('.rk-a', c), antes = c.dataset.e; if (antes !== est) { c.dataset.e = est; if (antes && est === 'hecho' && !reducido()) { c.classList.remove('sella'); void c.offsetWidth; c.classList.add('sella'); } } poneT($('b', b), valor); $('.rk-f', b).style.setProperty('--f', avance.toFixed(4)); if (b.getAttribute('aria-label') !== dice) b.setAttribute('aria-label', dice); return c; };
  const br = e.brasa.reloj, q = br ? br.fin - a : 0;
  if (br) pon('brasa', 'va', mm(q), 1 - q / 12e4, 'Brasa en marcha. Toca para detener');
  else if (s.base === 'entreno') { pon('brasa', 'hecho', '✓', 0, 'Entreno de hoy hecho. Abrir el detalle de la base'); } else if (s.base === 'brasa') pon('brasa', 'hecho', '✓', 0, 'Brasa de hoy hecha. Abrir el detalle de la base'); else pon('brasa', 'falta', '2:00', 0, `Brasa de 2 minutos: ${e.brasa.habito}. Toca para empezar`);
  poneT($('.rk-brasa span', F), !br && s.base === 'entreno' ? 'Entreno' : 'Brasa');
  const d = e.dorada, r = d.reloj, f = r ? r + d.min * 6e4 - a : 0, listo = r && f <= 0, conf = !!r && !sim && (listo || a < FJ.conf), c = pon('dorada', s.dorada === 'si' ? 'hecho' : r ? 'va' : s.dorada === 'no' ? 'no' : 'falta', s.dorada === 'si' ? 'Hecha ✓' : r ? mm(f) : s.dorada === 'no' ? 'Hoy no' : `${d.min}:00`, s.dorada === 'si' ? 0 : r ? clamp(1 - f / (d.min * 6e4), 0, 1) : 0, s.dorada === 'si' ? 'Hora Dorada de hoy cumplida' : r ? 'Hora Dorada en marcha. Toca para confirmar o reiniciar' : `Hora Dorada: ${d.min} minutos sin redes. Toca para empezar`);
  c.classList.toggle('oro', s.oro); const cc = $('.rk-c', c), ca = $('.rk-a', c); if (cc.hidden === conf) { const foco = c.contains(document.activeElement); cc.hidden = !conf; ca.hidden = conf; if (foco) (conf ? $('button', cc) : ca).focus({ preventScroll: true }); }
  const n = pon('noche', s.noche === 3 ? 'hecho' : 'falta', s.noche === 3 ? '✓' : `${s.noche}/3`, 0, `Noche: ${s.noche} de 3 preparativos listos`); n.style.setProperty('--n', s.noche); $$('em i', n).forEach((x, i) => x.classList.toggle('on', i < s.noche));
  const L = e.filtro.items.filter((x) => x.estado === 'espera').map((x) => Rituales.restante(x, a)).sort((x, y) => x - y), ya = L.filter((x) => !x).length, pr = L.find((x) => x > 0), cerca = !ya && pr && pr < 864e5, pt = clp(Rituales.protegido(e));
  pon('filtro', ya ? 'listo' : 'falta', ya ? `${ya} ${pl(ya, 'listo', 'listos')}` : cerca ? Rituales.reloj(pr).slice(0, 5) : pt, 0, `Filtro de 48 horas: ${pt} protegidos${ya ? `, ${ya} por decidir` : L.length ? `, ${L.length} en espera` : ''}`).classList.toggle('dia', s.filtro);
}
/* llegar a la racha desde otro lado (Entrenamiento, Mente, la campana, Dúo) */
function abrirForja(q) { verEnHoy('fj', () => { const c = $(`#fj .rk-${q}`); if (!c) return; if (q === 'noche') abrirNoche($('.rk-a', c)); else if (q === 'filtro') abrirFiltro($('.rk-a', c)); else if (!reducido()) { c.classList.remove('sella'); void c.offsetWidth; c.classList.add('sella'); } }); }

/* ---------- paneles ---------- */
/* junto al botón, sin tapar la tarjeta: debajo si cabe; si no, encima. En el teléfono sube como hoja */
function junto(p, ancla, derecha) {
  if (movil() && !p.matches('.fj-pv')) return; const r = APP().getBoundingClientRect(), a = ancla.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, W = r.width / Z, H = movil() ? Infinity : r.height / Z, x0 = (a.left - r.left) / Z, y0 = (a.top - r.top) / Z, y1 = (a.bottom - r.top) / Z + 8;
  p.style.left = `${clamp(derecha ? (a.right - r.left) / Z - w : x0 + a.width / Z / 2 - w / 2, 12, W - w - 12)}px`; p.style.top = `${y1 + h > H - 10 ? (y0 - 8 - h >= 10 ? y0 - 8 - h : Math.max(10, H - h - 10)) : y1}px`;
}
const sw = (cp, on, txt, x = '') => `<button class="sw" role="switch" aria-checked="${on}" data-cp="${cp}" ${x}><span>${txt}</span><i></i></button>`;
function abrirNoche(ancla) {
  const p = abrirPanel({ ancla: null, clase: 'fj-pan pn', ancho: 292, titulo: 'Noche lista', html: '<div class="pn-l"></div><button class="lnk" data-cp="fj-det" data-v="noche">Editar textos</button>', montar: () => {} }); panel.classList.add('ov-l'); pintarPaneles(); junto(p, ancla); $('.sw', p).focus({ preventScroll: true });
}
function abrirFiltro(ancla) {
  FJ.pide = null; const p = abrirPanel({ ancla: null, clase: 'fj-pan f48', ancho: 560, titulo: 'Filtro 48 h', cab: '<p class="f48-p"><b class="num"></b> protegidos</p>', html: `<ul class="f48-l"></ul><form class="f48-f" autocomplete="off"><label class="f48-n">Nombre<input name="n" maxlength="50" required></label><label>Monto CLP<input name="m" inputmode="numeric" placeholder="$0" required></label><label>Categoría<select name="cat">${FJ_CATS.map((c) => `<option>${c}</option>`).join('')}</select></label><button class="btn prim">Pausar 48 h</button></form><div class="f48-d"></div>` }); panel.classList.add('ov-l');
  pintarPaneles(); junto(p, ancla); p.focus && $('.x', p).focus({ preventScroll: true });
  $('[name="m"]', p).addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 9); e.target.value = v ? clp(+v) : ''; });
}
function filaFiltro(x, a) {
  const r = Rituales.restante(x, a), q = FJ.pide && FJ.pide.id === x.id ? FJ.pide.q : null, b = (v, t, c = '') => `<button class="mini ${c}" data-cp="f48" data-v="${v}" data-id="${x.id}" data-fk="f48-${v}-${x.id}">${t}</button>`, url = /^https?:\/\/\S+$/.test(x.nota || '');
  const nom = `<p class="f48-t" title="${esc(x.n)}${x.nota ? ` · ${esc(x.nota)}` : ''}"><b>${esc(x.n)}</b><span>${clp(x.m)}</span>${url ? `<a href="${esc(x.nota)}" target="_blank" rel="noopener noreferrer">enlace</a>` : ''}</p>`;
  if (q === 'comprar') return `<li>${nom}<div>${b('finanzas', 'Anotar en Finanzas', 'ok')}${b('resuelto', 'Solo resolver')}</div></li>`;
  if (q === 'romper') return `<li>${nom}<div>${b('no', 'Seguir esperando')}${b('roto', 'Sí, romper')}</div></li>`;
  return r ? `<li>${nom}<div><b class="num f48-r" data-reloj="${x.id}">${Rituales.reloj(r)}</b>${b('romper', 'Romper pausa')}</div></li>` : `<li class="ya">${nom}<div>${b('descartar', 'Descartar', 'ok')}${b('comprar', 'Comprar consciente')}</div></li>`;
}
/* 14 días en barras finas, y todo lo que se edita poco */
function abrirDetalle(donde) {
  const p = abrirPanel({ ancla: null, clase: 'cajon fj-pan dt', ancho: 440, titulo: 'Racha de Cuerpo', html: '' }); pintarDetalle(); const s = donde && $(`.dt-${donde}`, p); if (s) { s.scrollIntoView({ block: 'start' }); const i = $('input', s); if (i && donde === 'brasa' && !movil()) { i.focus({ preventScroll: true }); i.select(); } } else $('.x', p).focus({ preventScroll: true });
}
function pintarDetalle() {
  const c = panel && $('.dt .p-cuerpo', panel); if (!c) return; const act = document.activeElement; if (act && c.contains(act) && act.matches('input, select')) { FJ.pend = true; return; } const fk = act && c.contains(act) ? act.dataset.fk : null, y = c.scrollTop;
  const e = Rituales.e, b = cargaDe(K_HOY).base, D = e.dorada, dh = D.dias[K_HOY], mins = [...new Set([45, 60, D.min])].sort(), R = e.filtro.items.filter((x) => x.estado !== 'espera').sort((x, z) => (z.fin || 0) - (x.fin || 0));
  c.innerHTML = `<section><ol class="dt-14" aria-label="Últimos 14 días">${dias(suma(K_HOY, -13), K_HOY).map((k) => barraDia(k, cargaDe(k))).join('')}</ol><p class="dt-ley"><span class="entreno"><i></i>Entreno</span><span class="brasa"><i></i>Brasa</span><span class="descanso"><i></i>Descanso</span></p></section>
    <section class="dt-brasa"><h3>Base del día</h3><div class="fila">${b === 'entreno' ? '<span class="dt-ok">Entreno hecho</span>' : '<button class="btn" data-cp="fj-entreno" data-fk="fj-entreno">Marcar entreno</button>'}${b === 'brasa' ? '<button class="btn" data-cp="br-quita" data-fk="br-quita">Quitar brasa</button>' : b === 'entreno' ? '' : '<button class="btn" data-cp="br-ok" data-fk="br-ok">Marcar brasa</button>'}<button class="btn" data-cp="br-prueba" data-fk="br-prueba">${e.brasa.reloj ? 'Detener 2:00' : 'Probar 2:00'}</button></div>
      <label>Micro-hábito<input data-f="habito" maxlength="40" value="${esc(e.brasa.habito)}"></label><div class="fila">${e.brasa.opciones.filter((x) => x !== e.brasa.habito).slice(0, 4).map((x) => `<button class="chip" data-cp="br-hab" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></section>
    <section class="dt-dorada"><h3>Hora Dorada</h3><div class="fila">${dh ? `<span class="${dh === 'si' ? 'dt-ok' : 'dt-no'}">${dh === 'si' ? 'Hoy sin redes' : 'Hoy con redes'}</span><button class="btn" data-cp="hd-cierra" data-v="" data-fk="hd-corr">Corregir</button>` : '<button class="btn" data-cp="hd-cierra" data-v="si" data-fk="hd-c-si">Cumplí sin redes</button><button class="btn" data-cp="hd-cierra" data-v="no" data-fk="hd-c-no">Abrí redes</button>'}</div>
      <div class="dt-2"><div class="dt-l"><span>Duración</span>${seg('hd-min', mins.map((m) => [String(m), `${m} min`]), String(D.min), 'Duración')}</div><label>Hora habitual<input type="time" data-f="hora" value="${D.hora}"></label></div></section>
    <section class="dt-noche"><h3>Noche lista</h3>${e.friccion.items.map((x, i) => `<input data-f="prep" data-id="${x.id}" maxlength="28" value="${esc(x.n)}" aria-label="Preparativo ${i + 1}">`).join('')}</section>
    <section class="dt-filtro"><h3>Historial del filtro</h3>${R.length ? `<ul>${R.slice(0, 12).map((x) => `<li><span title="${esc(x.n)}">${esc(x.n)}</span><small>${{ descartado: 'Descartado', comprado: 'Comprado', roto: 'Pausa rota' }[x.estado]}${x.fin ? ` · ${dm(claveDe(x.fin))}` : ''}</small><b class="num">${clp(x.m)}</b></li>`).join('')}</ul>` : '<p class="nota">Todavía no hay compras resueltas.</p>'}</section>`;
  c.scrollTop = y; if (fk) { const n = $(`[data-fk="${fk}"]`, c); if (n) n.focus({ preventScroll: true }); }
}
const claveDe = (ts) => clave(new Date(ts));
function pintarPaneles() {
  if (!panel) return; const e = Rituales.e, a = Date.now(), act = document.activeElement, fk = act && panel.contains(act) ? act.dataset.fk : null; pintarDetalle();
  const n = $('.pn-l', panel); if (n) { const h = e.friccion.noches[K_HOY] || []; if (n.children.length !== e.friccion.items.length) n.innerHTML = e.friccion.items.map((x) => sw('nl', false, esc(x.n), `data-id="${x.id}" data-fk="nl-${x.id}"`)).join(''); e.friccion.items.forEach((x, i) => n.children[i].setAttribute('aria-checked', String(h.includes(x.id)))); }
  const l = $('.f48-l', panel); if (l) { $('.f48-p b', panel).textContent = clp(Rituales.protegido(e)); l.innerHTML = e.filtro.items.filter((x) => x.estado === 'espera').sort((x, y) => x.creado - y.creado).map((x) => filaFiltro(x, a)).join('') || '<li class="nota">Nada en espera.</li>'; const d = $('.f48-d', panel), v = e.filtro.dias[K_HOY] === 'si'; if (d.firstChild) d.firstChild.setAttribute('aria-checked', String(v)); else d.innerHTML = sw('f48-dia', v, 'Hoy sin compras impulsivas', 'data-fk="f48-dia"'); if (fk) { const q = $(`[data-fk="${fk}"]`, panel) || $('.f48-l button', panel); if (q && !panel.contains(document.activeElement)) q.focus({ preventScroll: true }); } }
}
/* Preview: flota sobre la tarjeta, no es modal y nunca mueve la página. Al cerrarlo vuelve lo real */
function cerrarPrev() { if (!FJ.pv) return; FJ.pv.remove(); FJ.pv = null; const b = $('[data-cp="fj-prev"]'); if (b) b.setAttribute('aria-expanded', 'false'); if (FJ.prev) { FJ.prev = null; FJ.firma = null; pintarForja(); } }
function abrirPrev(b) {
  const p = FJ.pv = document.createElement('div'); p.className = 'fj-pv'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Preview');
  const o = (cp, v, t) => `<button data-cp="${cp}" data-v="${v}" data-fk="pv-${v || cp}">${t}</button>`;
  p.innerHTML = o('fj-sim', 'riesgo', 'En riesgo (0%)') + o('fj-sim', 'salvada', 'Brasa 2 min (Salvada)') + o('fj-sim', 'activa', 'Activa (68%)') + o('fj-sim', 'sobrecarga', 'Sobrecarga (100%)') + '<hr>' + o('fj-mas', '', 'Disparar pulso / +1 día') + o('fj-48', '', 'Avanzar +48 h en ítem demo') + o('fj-demo', '', 'Restaurar demo');
  APP().append(p); b.setAttribute('aria-expanded', 'true'); junto(p, b, true); if (!reducido()) p.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.7,.2,1)' }); marcarPrev();
}
function marcarPrev() { if (FJ.pv) $$('[data-cp="fj-sim"]', FJ.pv).forEach((x) => x.setAttribute('aria-pressed', String(!!FJ.prev && FJ.prev.z === x.dataset.v))); }

/* ---------- acciones ---------- */
/* toda acción real sale de la simulación, avisa y se puede deshacer */
const alReal = () => { if (FJ.prev) { FJ.prev = null; FJ.firma = null; pintarForja(); marcarPrev(); } };
const conVuelta = (txt, f) => { alReal(); const t = Rituales.copia(); f(); avisar(txt, () => { FJ.firma = null; Rituales.volver(t); }); };
function sellarBrasa() { if (dia(K_HOY).tr === 'si') { avisar('Hoy ya entrenaste'); return; } conVuelta('Brasa hecha: la racha sigue', () => Rituales.brasaLista(K_HOY, ahoraHM())); }
function brasaVa(prueba) { alReal(); if (Rituales.e.brasa.reloj) Rituales.brasaReloj(null); else Rituales.brasaReloj({ fin: Date.now() + 12e4, prueba: !!prueba }); }
Object.assign(ACC, {
  'fj-det': (b) => abrirDetalle(b.dataset.v),
  'rk-brasa': () => { if (FJ.largo) { FJ.largo = false; return; } const b = estadoForja().base; if (!Rituales.e.brasa.reloj && (b === 'entreno' || b === 'brasa')) { alReal(); abrirDetalle('brasa'); } else brasaVa(); },
  'rk-dorada': () => { alReal(); const d = Rituales.dorada(Rituales.e, K_HOY); if (d.hoy) abrirDetalle('dorada'); else if (Rituales.e.dorada.reloj) { FJ.conf = Date.now() + 6000; pintarChips(); } else { FJ.conf = 0; Rituales.doradaEmpezar(); FJ.w.pulso(.4); } },
  'rk-noche': (b) => { alReal(); abrirNoche(b); }, 'rk-filtro': (b) => { alReal(); abrirFiltro(b); },
  'hd-si': () => { FJ.conf = 0; conVuelta('Hora Dorada cumplida', () => Rituales.doradaCerrar(K_HOY, 'si')); }, 'hd-reset': () => { FJ.conf = 0; conVuelta('Hora Dorada en cero', () => Rituales.doradaParar()); },
  'hd-cierra': (b) => { const v = b.dataset.v; conVuelta(v === 'si' ? 'Hora Dorada cumplida' : v === 'no' ? 'Anotado' : 'Hora Dorada por confirmar', () => Rituales.doradaCerrar(K_HOY, v)); }, 'hd-min': (b) => Rituales.doradaAjuste({ min: +b.dataset.v }),
  nl: (b) => { alReal(); Rituales.preparar(K_HOY, b.dataset.id); }, 'f48-dia': () => { alReal(); Rituales.filtroDia(K_HOY, Rituales.e.filtro.dias[K_HOY] === 'si' ? null : 'si'); },
  /* desde Entrenamiento: baja a la racha y parte el cronómetro */
  brasa: () => { abrirForja('brasa'); if (!Rituales.e.brasa.reloj && !esBrasa(K_HOY) && entrenoDe(K_HOY) !== 'si') brasaVa(); }, dorada: () => abrirForja('dorada'),
  'br-ok': () => sellarBrasa(), 'br-prueba': () => brasaVa(true), 'br-hab': (b) => Rituales.habito(b.dataset.v), 'br-quita': () => conVuelta('Brasa quitada', () => Rituales.brasaQuitar(K_HOY)), 'fj-entreno': () => { alReal(); if (VER !== K_HOY) irDia(K_HOY); entrenar(); pintarDetalle(); },
  'fj-prev': (b) => (FJ.pv ? cerrarPrev() : abrirPrev(b)), 'fj-sim': (b) => { const v = b.dataset.v; FJ.firma = null; FJ.prev = { z: v }; pintarForja(); pulsoForja(); popNumero(); marcarPrev(); },
  'fj-mas': () => { FJ.prev = { ...FJ.prev, mas: ((FJ.prev || {}).mas || 0) + 1 }; pintarForja(); }, 'fj-48': () => { const t = Rituales.copia(), x = Rituales.adelantar(); avisar(x ? `«${x.n}» ya cumplió 48 h` : 'No hay nada en espera', x ? () => Rituales.volver(t) : null); pulsoForja(); },
  'fj-demo': () => { FJ.prev = null; FJ.firma = null; marcarPrev(); conVuelta('Datos de ejemplo restaurados', () => Rituales.restaurar()); pulsoForja(); },
  f48: (b) => {
    const id = b.dataset.id, x = Rituales.e.filtro.items.find((y) => y.id === id), v = b.dataset.v; if (!x) return;
    if (v === 'comprar' || v === 'romper' || v === 'no') { FJ.pide = v === 'no' ? null : { id, q: v }; pintarPaneles(); const s = $(`[data-id="${id}"]`, panel); if (s) s.focus({ preventScroll: true }); return; }
    FJ.pide = null; if (v === 'descartar') conVuelta(`${clp(x.m)} protegidos`, () => Rituales.descartar(id)); else if (v === 'roto') conVuelta('Pausa rota: hoy el filtro no suma', () => Rituales.romper(id)); else conVuelta(v === 'finanzas' ? 'Anotado para Finanzas' : 'Marcado como resuelto', () => Rituales.comprar(id, v === 'finanzas')); if (v !== 'roto') pulsoForja();
  },
});
document.addEventListener('change', (e) => { const f = e.target.dataset && e.target.dataset.f, v = e.target.value.trim(); if (!f || !e.target.closest('.dt')) return; if (f === 'habito' && v) Rituales.habito(v); else if (f === 'hora' && v) Rituales.doradaAjuste({ hora: v }); else if (f === 'prep' && v) Rituales.renombrar(e.target.dataset.id, v); });
document.addEventListener('focusout', (e) => { if (FJ.pend && e.target.closest && e.target.closest('.dt')) setTimeout(() => { FJ.pend = false; pintarDetalle(); }, 0); });
document.addEventListener('submit', (e) => { const f = e.target; if (!f.matches('.f48-f')) return; e.preventDefault(); const m = +f.m.value.replace(/\D/g, ''), n = f.n.value.trim(); if (!n) { f.n.focus(); return; } if (!m) { f.m.focus(); avisar('Falta el monto'); return; } const cat = f.cat.value; f.reset(); conVuelta(`«${n}» en espera por 48 h`, () => Rituales.pausar({ n, m, cat })); pulsoForja(); $('.f48-l', panel).scrollTop = 1e4; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && FJ.pv && !panel) { cerrarPrev(); const b = $('[data-cp="fj-prev"]'); if (b) b.focus({ preventScroll: true }); } });
document.addEventListener('scroll', () => { const b = FJ.pv && $('[data-cp="fj-prev"]'); if (b) junto(FJ.pv, b, true); }, true); addEventListener('resize', () => cerrarPrev());
addEventListener('rituales', () => { if (PEST === 'cuerpo') pintarCuerpo(); pintarDorada(); pintarPaneles(); if (typeof pintarCampana === 'function') pintarCampana(); });
/* un solo reloj, dos veces por segundo para no saltarse ninguno: solo reescribe los números que están a la vista */
setInterval(() => {
  const e = Rituales.e, a = Date.now(), b = e.brasa.reloj; if (FJ.pv && !($('#fj') || {}).offsetParent) cerrarPrev();
  if (b && a >= b.fin) { if (b.prueba || dia(K_HOY).tr === 'si') { Rituales.brasaReloj(null); pulsoForja(); avisar('2:00 completos'); } else sellarBrasa(); return; }
  let r = false; $$('.f48-l [data-reloj]').forEach((n) => { const x = e.filtro.items.find((y) => y.id === n.dataset.reloj); if (!x) return; const f = Rituales.restante(x, a); poneT(n, Rituales.reloj(f)); if (!f) r = true; }); if (r) pintarPaneles();
  if ($('#fj') && $('#fj').offsetParent) { pintarChips(); if (e.dorada.reloj && FJ.w && !(FJ.prev && FJ.prev.z)) FJ.w.arcos[1].style.strokeDashoffset = 100 - 100 * estadoForja().arcos[1]; } pintarDorada();
}, 500);

/* ---------- Hora Dorada en Mente: un chip que lleva a la racha ---------- */
const htmlDorada = () => '<button class="btn hd-chip" data-cp="dorada" data-fk="hd-chip"><i></i><span></span></button>';
function pintarDorada() { const e = Rituales.e.dorada, s = Rituales.dorada(Rituales.e, K_HOY), f = e.reloj ? e.reloj + e.min * 6e4 - Date.now() : 0, t = e.reloj ? (f > 0 ? `Hora Dorada ${mm(f)}` : 'Hora Dorada: confirma') : `Hora Dorada · ${{ si: 'hecha', no: 'hoy no' }[s.hoy] || 'pendiente'}`; if (enDuo()) { $$('.hd-chip span').forEach((x) => { x.textContent = ''; }); return; } $$('.hd-chip').forEach((b) => { b.classList.toggle('oro', s.n >= 7); b.classList.toggle('va', !!e.reloj); const q = $('span', b); if (q.textContent !== t) q.textContent = t; }); }
