'use strict';
/* ============================================================
   LOGROS Y PÓSTER: la tarjeta que va al chat y el resumen semanal que se descarga en PNG (1080 × 1350).
   Ninguno lleva peso, calorías, gramos, notas ni montos: solo ✓, porcentajes, rachas y puntos.
   ============================================================ */
/* lo que cumpliste hoy y se puede contar */
function logros() {
  const d = yoDia(K_HOY), r = rachaCuerpo(), L = [], s = duoSyncService.estado(); if (d.nu === 'boost') L.push(['BOOST', 'Nutrición en rango']); if (d.pasos >= 100) L.push(['10k', 'Meta de pasos cumplida']); if (d.en) L.push(['Hecho', 'Entreno de hoy']); if (d.brasa) L.push(['Brasa', 'La racha sigue']); if (r >= 7) L.push([`${r} días`, 'Racha de Cuerpo']); if (s.n >= 3) L.push([`${s.n} días`, 'En sincronía']); if (Rituales.dorada(Rituales.e, K_HOY).n >= 7) L.push(['7+ días', 'Hora Dorada']);
  const S1 = C().sesiones.slice().sort((a, b) => b.k.localeCompare(a.k))[0], v = (q) => (q.kg ? q.kg * (1 + q.r / 30) : q.r); if (S1) for (const e of S1.ej) { const an = C().sesiones.filter((x) => x !== S1).flatMap((x) => x.ej.filter((y) => y.id === e.id)).flatMap((y) => y.s.map(v)); if (an.length && Math.max(...e.s.map(v)) > Math.max(...an)) { L.push(['PR', EJ[e.id].n]); break; } } return L;
}
const tarjetaLogro = (n, s) => `<div class="sc"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l13 7.500v17L20 36 7 28.500v-17z"/><path class="l" d="M13 20.500l5 5 9.500-10.500"/></svg><div><b>${esc(n)}</b><span>${esc(s)}</span></div><small>Nessera</small></div>`;
function abrirLogros(ancla, id = amigoAct().id) {
  const L = logros(), a = amigo(id); abrirPanel({ ancla, ancho: 380, titulo: `Compartir un logro con ${a ? a.n : ''}`, html: L.length ? `<p class="nota">La tarjeta lleva solo el nombre del logro.</p><div class="sc-l">${L.map(([n, s], i) => `<button data-i="${i}">${tarjetaLogro(n, s)}</button>`).join('')}</div>` : '<p class="nota">Cuando cumplas una meta de hoy (nutrición, pasos, entreno o racha) aparece aquí para compartirla.</p>', montar: (p) => p.addEventListener('click', async (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const [n, s] = L[+b.dataset.i]; cerrarPanel(true); await duoChatService.enviar(id, { t: 'score', k: n, n: s }); avisar(`Logro enviado a ${a.n}`); }) });
}
/* ---------- póster ---------- */
function dibujarPoster(cv, tipo) {
  const W = cv.width = 1080, H = cv.height = 1350, g = cv.getContext('2d'), a = amigoAct(), hoy = tipo === 'duelo' ? hoyD() : K_HOY, ks = semDe(hoy), T = (t, x, y, f, c = '#f2f5f8', al = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); }, F = (p, s) => `${p} ${s}px "Space Grotesk", "Segoe UI", sans-serif`, U = (p, s) => `${p} ${s}px "Plus Jakarta Sans", "Segoe UI", sans-serif`, linea = (y) => { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(84, y, W - 168, 2); }, CY = '#38bdf8', AM = '#f5a623';
  g.fillStyle = '#0e0f0d'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .022})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  T('Nessera', 84, 124, F(700, 34)); T(`Semana del ${dm(ks[0])} al ${dm(ks[6])}`, W - 84, 124, U(500, 30), '#8f99a7', 'right'); linea(158);
  if (tipo === 'duelo') {
    const y = indice('yo'), e = indice('el'), p = y / (y + e || 1), s = duoSyncService.estado(); T('Duelo semanal', 84, 262, F(700, 80)); T(`Tú y ${a.n}`, 84, 316, U(500, 34), '#b9c1cc');
    T(n0(y), 84, 520, F(700, 170), CY); T(n0(e), W - 84, 520, F(700, 170), AM, 'right'); T('Tú', 84, 572, U(600, 32), '#b9c1cc'); T(a.n, W - 84, 572, U(600, 32), '#b9c1cc', 'right');
    g.fillStyle = AM; g.fillRect(84, 616, W - 168, 16); g.fillStyle = CY; g.fillRect(84, 616, (W - 168) * p, 16); g.fillStyle = '#0e0f0d'; g.fillRect(84 + (W - 168) * p - 4, 608, 8, 32);
    ks.forEach((k, i) => { const x = 84 + i * 132, f = k > hoy || k < K_INI, u = f ? 0 : ptsDia(k, 'yo') / 150, v = f ? 0 : ptsDia(k, 'el') / 150; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 720, 48, 220); g.fillRect(x + 54, 720, 48, 220); g.fillStyle = CY; g.fillRect(x, 940 - 220 * u, 48, 220 * u); g.fillStyle = AM; g.fillRect(x + 54, 940 - 220 * v, 48, 220 * v); T(L7[i], x + 51, 984, U(600, 28), '#8f99a7', 'center'); });
    linea(1036); [[`${s.n} d`, 'en sincronía'], [`${a.h2h.yo}–${a.h2h.el}`, 'H2H histórico'], [pct(duoStateService.avanceMision().t * 100), 'misión conjunta']].forEach(([n, t], i) => { T(n, 84 + i * 320, 1134, F(700, 66)); T(t, 84 + i * 320, 1180, U(500, 28), '#8f99a7'); }); if (DU().apuesta[a.id]) T(`Apuesta: ${DU().apuesta[a.id]}`, 84, 1258, U(500, 29), '#b9c1cc');
  } else {
    const D = ks.filter((k) => k <= hoy && k >= K_INI).map((k) => [k, yoDia(k)]), en = D.filter(([, d]) => d.en).length, bo = D.filter(([, d]) => d.nu === 'boost').length, ps = Math.round(prom(D.map(([, d]) => Math.min(100, d.pasos)))), r = rachaCuerpo(), hd = D.filter(([k]) => Rituales.e.dorada.dias[k] === 'si').length, no = D.filter(([k]) => Rituales.sellada(Rituales.e, k)).length; T('Mi semana', 84, 262, F(700, 80)); T(`${en} ${pl(en, 'entrenamiento', 'entrenamientos')} y ${bo} ${pl(bo, 'día', 'días')} en BOOST`, 84, 316, U(500, 34), '#b9c1cc');
    T(String(r), 84, 540, F(700, 210)); T('días de racha de Cuerpo', 84 + g.measureText(String(r)).width + 26, 540, U(600, 36), '#b9c1cc');
    ks.forEach((k, i) => { const x = 84 + i * 132, d = k <= hoy && k >= K_INI ? yoDia(k) : null; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 640, 102, 250); if (d) { g.fillStyle = '#f2f5f8'; g.fillRect(x, 890 - 250 * d.pts / 100, 102, 250 * d.pts / 100); if (d.en) T('✓', x + 51, 628, F(700, 34), '#7fdcb4', 'center'); else if (d.brasa) T('Brasa', x + 51, 628, U(600, 24), '#f0b75a', 'center'); } T(L7[i], x + 51, 934, U(600, 28), '#8f99a7', 'center'); });
    linea(992); [[pct(ps), 'de la meta de pasos'], [`${hd} de 7`, 'Hora Dorada'], [`${no} de 7`, 'Noche lista']].forEach(([n, t], i) => { T(n, 84 + i * 320, 1100, F(700, 72)); T(t, 84 + i * 320, 1148, U(500, 28), '#8f99a7'); }); T('Barras: puntos del día, de 0 a 100', 84, 1230, U(500, 26), '#8f99a7');
  }
  T('Datos de ejemplo', W - 84, 1300, U(500, 24), '#8f99a7', 'right');
}
function abrirPoster(tipo = enDuo() ? 'duelo' : 'semana') {
  abrirPanel({ ancla: null, clase: 'centro po-p', ancho: 560, titulo: 'Póster de cierre semanal', html: `<canvas class="po-cv" role="img" aria-label="Póster: ${tipo === 'duelo' ? 'duelo semanal' : 'mi semana'}"></canvas><p class="nota">Sin peso, calorías ni montos.</p><div class="fila fin"><button class="btn" data-ch>Enviar al chat</button><button class="btn prim" data-png data-foco>Descargar PNG</button></div>`, montar: (p) => {
    const cv = $('canvas', p), pinta = () => dibujarPoster(cv, tipo); pinta(); if (document.fonts) document.fonts.ready.then(() => { if (p.isConnected) pinta(); }); const blob = () => new Promise((ok) => cv.toBlob(ok, 'image/png'));
    $('[data-png]', p).addEventListener('click', async () => { const u = URL.createObjectURL(await blob()), a = document.createElement('a'); a.href = u; a.download = `nessera-${tipo === 'duelo' ? 'duelo' : 'mi-semana'}-${lunes(K_HOY)}.png`; p.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); avisar('Póster descargado'); });
    $('[data-ch]', p).addEventListener('click', async () => { const a = amigoAct(), b = await blob(); cerrarPanel(true); try { const id = await MEDIA.guardar(b); await duoChatService.enviar(a.id, { t: 'poster', img: id, w: 1080, h: 1350, x: tipo === 'duelo' ? 'Duelo semanal' : 'Mi semana' }); avisar(`Póster enviado a ${a.n}`); } catch (e) { avisar('No pude guardar el póster en este navegador'); } });
  } });
}
/* ---------- la imagen para Instagram: la semana, el mes o el año, con la misma cordillera de Hoy. Sin peso ni calorías ---------- */
const LAM = {
  historia: { n: 'Historia', H: 1920, suelo: 1400, num: [72, 250, 250], fila: 1530, pie: 1800, fecha: 236 },
  post: { n: 'Publicación', H: 1350, suelo: 1010, num: [72, 104, 200], fila: 1142, pie: 1290, fecha: 92 },
};
/* en qué se resume cada vista: la cifra grande, tres datos y el rango de fechas */
function resumenLamina(v) {
  const s = estadoForja(), rango = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} al ${dm(b)}` : `${dm(a)} al ${dm(b)}`), miles = (n) => (n >= 1e6 ? `${n1(n / 1e6)} M` : n0(Math.round(n)));
  if (v === 'anio') { const M = mesesAnio(), o = M.reduce((a, b) => (b.pct > a.pct ? b : a)), p = Math.round(prom(M.map((m) => m.pct))); return { num: p, uni: '%', que: 'carga del año', fecha: `${M[0].n} a ${M[11].n.toLowerCase()} de ${VER.slice(0, 4)}`, datos: [[o.n.slice(0, 3), 'mejor mes'], [n0(M.reduce((a, m) => a + m.ent, 0)), 'entrenos'], [n0(prom(M.map((m) => m.pasos))), 'pasos al día']] }; }
  const D = diasMes(s).slice(v === 'mes' ? 0 : 21), R = D.filter((d) => !d.sin), pasos = R.reduce((a, d) => a + pasosDe(d.k), 0), ent = R.filter((d) => d.base === 'entreno').length, p = Math.round(prom(R.map((d) => d.pct))), f = rango(D[0].k, D[D.length - 1].k);
  return v === 'mes' ? { num: p, uni: '%', que: 'carga del mes', fecha: f, datos: [[String(s.racha), 'días de racha'], [String(ent), 'entrenos'], [miles(pasos), 'pasos']] } : { num: s.racha, uni: pl(s.racha, 'día', 'días'), que: 'de racha', fecha: f, datos: [[`${p} %`, 'carga promedio'], [String(ent), 'entrenos'], [miles(pasos), 'pasos']] };
}
/* una segunda cordillera, fuera de la vista y del tamaño de la lámina: así se dibuja nítida en vez de ampliar la de la pantalla */
function estudioLamina() {
  const e = document.createElement('div'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<div class="rc-h"><div class="rc-x"><b></b></div></div><ol class="rc-7"></ol>'; document.body.append(e); const h = e.firstChild, b = h.querySelector('b'), so = e.lastChild; let w = null;
  return { quitar: () => { e.remove(); if (w) w.paso(0); }, foto: (v, fo) => {
    const L = LAM[fo], k = 2, r = resumenLamina(v), s = estadoForja(), an = String(r.num).length * L.num[2] * .74; e.style.cssText = `position:fixed;left:-3000px;top:0;width:${1080 / k}px;height:${L.H / k}px;contain:strict;pointer-events:none`;
    h.style.cssText = `position:absolute;margin:0;padding:0;display:block;left:${L.num[0] / k}px;top:${L.num[1] / k}px;width:${an / k}px;height:${L.num[2] / k}px`; b.style.cssText = `display:block;width:${an / k}px;height:${L.num[2] / k}px`; so.style.cssText = `position:absolute;margin:0;padding:0;left:0;right:0;top:0;bottom:auto;height:${L.suelo / k + 24}px`;
    if (!w) { w = new Cordillera(e); Object.entries(FJ.w.L).forEach(([id, q]) => { w.L[id] = { ...q, tx: null, cam: null }; }); } const alto = L.H > 1500; w.lam = { d: k, sp: .5, y: (L.num[1] + L.num[2]) / k + (alto ? 34 : 22), mes: { yaw: -.66, pit: alto ? .62 : .5, foco: .8 }, anio: { yaw: -.44, pit: .19, foco: .8 } };
    w.mono.o = { ...FJ.w.mono.o }; w.o = null; w.w = 0; const ks = dias(suma(VER, -20), VER), D = ks.map((q) => (q === VER ? s : cargaDe(q))); w.poner({ z: s.z, num: r.num, pct: 100, capas: s.capas, cargas: D.map((c) => (c.pct || 0) / 100), tipos: D.slice(14).map((c) => c.base), crece: ks.map((q) => creceDe(pasosDe(q))) }); w.medir();
    const me = diasMes(s), ms = mesesAnio(); w.lente(v, v === 'sem' ? {} : { mes: aLente(me), anio: aLente(ms) }); w.t = 23; w.posar();
    const cv = document.createElement('canvas'), W = cv.width = 1080, H = cv.height = L.H, g = cv.getContext('2d'), T = (t, x, y, f, c = '#f2f5f8', al = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); }, F = (p, q) => `${p} ${q}px "Space Grotesk", "Segoe UI", sans-serif`, U = (p, q) => `${p} ${q}px "Plus Jakarta Sans", "Segoe UI", sans-serif`, sombra = (si) => { g.shadowColor = si ? 'rgba(6,8,12,.95)' : 'transparent'; g.shadowBlur = si ? 12 : 0; };
    g.fillStyle = '#0c0e12'; g.fillRect(0, 0, W, H); g.drawImage(w.cv, 0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.drawImage(w.cv, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const x0 = L.num[0], xn = x0 + an + 26, yb = L.num[1] + L.num[2];
    sombra(true); T(r.fecha, x0, L.fecha, U(600, 34), '#c9d0da'); T(r.uni, xn, yb - 62, F(600, 64)); T(r.que, xn, yb - 14, U(600, 36), '#c9d0da');
    if (v === 'sem') me.slice(21).forEach((d, i) => T(LETRA[fecha(d.k).getDay()], w.xDia(i) * k, L.suelo + 36, U(d.hoy ? 800 : 600, 32), d.hoy ? '#f2f5f8' : '#98a1ae', 'center'));
    else { const P = w.lugares(v); P.forEach((q, i) => { if (v === 'mes') T(String(+me[i].k.slice(8)), q.x * k, (q.y + clamp((q.by - q.y) * .4, 9, 34)) * k + 8, F(700, i > 20 ? 30 : 25), '#fff', 'center'); else T(ms[i].n.slice(0, 1), q.bx * k, q.by * k + 34, F(700, 32), '#fff', 'center'); }); } sombra(false);
    r.datos.forEach(([n, t], i) => { const x = x0 + i * 324; T(n, x, L.fila, F(700, 66)); T(t, x, L.fila + 48, U(500, 31), '#a7b0bd'); });
    T('Nessera', x0, L.pie, F(700, 34)); T('Datos de ejemplo', W - x0, L.pie, U(500, 27), '#98a1ae', 'right'); return cv;
  } };
}
/* dentro de un artifact las descargas pasan por Claude; en una página normal, por un enlace */
async function guardarPng(blob, nombre) {
  let c = null; for (const q of [window, window.parent, window.top]) { try { if (q.claude && q.claude.use) { c = q.claude; break; } } catch (e) { /* otra página */ } }
  if (c) { const d = await c.use('downloads'); if (!d) throw new Error('sin descargas'); await d.save({ filename: nombre, data: blob }); return; }
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function abrirLamina() {
  if (!FJ.w) return; const o = { v: FJ.vista, f: 'historia' }, NV = { sem: 'Semana', mes: 'Mes', anio: 'Año' }; let E = null, blob = null, url = null;
  const seg2 = (k, n, L) => `<div class="seg" role="group" aria-label="${n}">${L.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${o[k] === v}">${t}</button>`).join('')}</div>`;
  abrirPanel({ ancla: null, clase: 'centro lm-p', ancho: 640, titulo: 'Compartir', html: `<div class="lm-i"><img alt=""></div><div class="lm-c">${seg2('v', 'Qué compartir', Object.entries(NV))}${seg2('f', 'Formato', Object.entries(LAM).map(([k, l]) => [k, l.n]))}<p>Sin peso ni calorías.</p><button class="btn" data-sh hidden>Compartir</button><button class="btn prim" data-png data-foco>Guardar imagen</button></div>`, cerrar: () => { if (E) E.quitar(); if (url) URL.revokeObjectURL(url); }, montar: (p) => {
    const im = $('img', p), sh = $('[data-sh]', p), nombre = () => `nessera-${NV[o.v].toLowerCase().replace('ñ', 'n')}-${VER}.png`; let n = 0;
    const pinta = async () => { const m = ++n; blob = null; $('.lm-i', p).dataset.f = o.f; if (document.fonts) await Promise.all(['700 66px "Space Grotesk"', '600 34px "Plus Jakarta Sans"', '800 32px "Plus Jakarta Sans"'].map((f) => document.fonts.load(f))).catch(() => {}); if (m !== n || !p.isConnected) return; E = E || estudioLamina(); const b = await new Promise((ok) => E.foto(o.v, o.f).toBlob(ok, 'image/png')); if (m !== n || !p.isConnected) return;
      blob = b; if (url) URL.revokeObjectURL(url); im.src = url = URL.createObjectURL(b); im.alt = `Imagen de tu ${NV[o.v].toLowerCase()} para ${LAM[o.f].n.toLowerCase()} de Instagram`; try { sh.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([b], nombre(), { type: 'image/png' })] })); } catch (e) { sh.hidden = true; } };
    p.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b || o[b.dataset.k] === b.dataset.v) return; o[b.dataset.k] = b.dataset.v; $$(`[data-k="${b.dataset.k}"]`, p).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pinta(); });
    $('[data-png]', p).addEventListener('click', async () => { if (!blob) return; try { await guardarPng(blob, nombre()); avisar('Imagen guardada'); } catch (e) { avisar('No se pudo guardar: mantén pulsada la imagen y elige guardar'); } });
    sh.addEventListener('click', async () => { if (blob) try { await navigator.share({ files: [new File([blob], nombre(), { type: 'image/png' })] }); } catch (e) { if (e.name !== 'AbortError') avisar('No se pudo compartir: guarda la imagen'); } }); pinta();
  } });
}
Object.assign(ACC, { poster: () => abrirPoster('semana'), 'fj-lam': () => abrirLamina() });
