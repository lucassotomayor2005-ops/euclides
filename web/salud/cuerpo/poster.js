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
Object.assign(ACC, { poster: () => abrirPoster('semana') });
