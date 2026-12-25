'use strict';
/* ============================================================
   ESCÁNER: tabla nutricional, código de barras y código QR (cámara, foto subida o a mano)
   La cámara solo se enciende cuando la persona aprieta «Usar cámara» y se apaga al cerrar.
   ============================================================ */

/* ---------- base local de productos (de ejemplo; crece con lo que guardas) · valores por 100 g ---------- */
const conControl = (c) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => c + d).find((x) => EAN.valido(x));
const PRODUCTOS = [
  ['780123450001', 'Pan integral', 50, 248, 10.5, 41, 3.6, 4, 430], ['780123450002', 'Yogur proteico natural', 155, 62, 10, 4.5, .4, 4, 45], ['780123450003', 'Avena tradicional', 40, 372, 13, 60, 7, 1, 5],
  ['780123450004', 'Leche descremada', 200, 35, 3.4, 5, .1, 5, 48], ['780123450005', 'Atún al agua (drenado)', 80, 112, 25.5, 0, 1, 0, 320], ['780123450006', 'Arroz grano largo (crudo)', 50, 352, 7, 78, .6, 0, 4],
  ['780123450007', 'Barra de proteína', 45, 380, 33, 38, 11, 8, 210], ['780123450008', 'Queso fresco light', 30, 170, 16, 4, 10, 3, 520], ['780123450009', 'Galletas de avena', 30, 445, 7, 66, 17, 21, 290],
  ['780123450010', 'Mantequilla de maní', 15, 610, 25, 18, 50, 7, 150], ['780123450011', 'Fideos (crudos)', 80, 356, 12.5, 72, 1.6, 3, 6], ['780123450012', 'Bebida isotónica', 500, 24, 0, 6, 0, 6, 45],
].map(([c, n, g, k, p, ca, f, az, na]) => ({ cod: conControl(c), n, g, cien: { k, p, c: ca, f, az, na }, ejemplo: true }));
const CAMPOS_N = [['k', 'Calorías', 'kcal'], ['p', 'Proteína', 'g'], ['c', 'Carbohidratos', 'g'], ['f', 'Grasas', 'g'], ['az', 'Azúcares', 'g'], ['na', 'Sodio', 'mg']];
const r1 = (v) => Math.round(v * 10) / 10;
const aPorcion = (cien, g) => Object.fromEntries(CAMPOS_N.map(([k]) => [k, cien[k] == null ? null : r1(cien[k] * g / 100)]));
const aCien = (por, g) => g ? Object.fromEntries(CAMPOS_N.map(([k]) => [k, por[k] == null ? null : r1(por[k] * 100 / g)])) : null;

/* ---------- servicio: el servidor local hace la lectura; la clave de la IA vive allá, nunca aquí ---------- */
const aiScanner = {
  /* imagen (Blob) → { n, g, k, p, c, f, az, na, conf }. Sin servidor NO inventa valores: devuelve vacío para llenarlo a mano */
  async parseNutritionLabel(imagen, { ejemplo = false } = {}) {
    if (ejemplo) { await new Promise((ok) => setTimeout(ok, reducido() ? 60 : 900)); return { n: 'Yogur proteico', g: 155, por: { k: 96, p: 15.5, c: 7, f: .6, az: 6.2, na: 70 }, conf: .94, origen: 'ejemplo' }; }
    if (SERVICIOS.base) {
      try { const r = await SERVICIOS.pedir('/etiqueta', imagen), v = (x) => (x == null || !isFinite(+x) ? null : Math.max(0, +x)); return { n: String(r.n || r.nombre || 'Producto').slice(0, 40), g: v(r.g ?? r.porcion) || 100, por: { k: v(r.k ?? r.kcal), p: v(r.p ?? r.proteina), c: v(r.c ?? r.carbohidratos), f: v(r.f ?? r.grasas), az: v(r.az ?? r.azucares), na: v(r.na ?? r.sodio) }, conf: v(r.conf ?? r.confianza), origen: 'servidor' }; } catch (e) { return { n: '', g: 100, por: {}, origen: 'manual', aviso: 'El servidor no respondió. Tu foto quedó aquí: copia los valores de la etiqueta.' }; }
    }
    return { n: '', g: 100, por: {}, origen: 'manual', aviso: 'La lectura automática necesita el servidor. Copia los valores mirando tu foto; no invento números.' };
  },
  /* código → producto: primero lo tuyo, después la base local, después el servidor */
  async producto(cod) {
    const L = (C().productos || []).find((x) => x.cod === cod) || PRODUCTOS.find((x) => x.cod === cod); if (L) return L;
    if (SERVICIOS.base) try { const r = await SERVICIOS.pedir('/producto', { codigo: cod }); if (r && r.cien) return { cod, n: String(r.n).slice(0, 40), g: +r.g || 100, cien: r.cien }; } catch (e) { /* sigue sin dato */ }
    return null;
  },
  /* Open Food Facts: base abierta en internet. Solo se consulta si la persona aprieta el botón; se envía únicamente el código */
  async openFoodFacts(cod) {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cod)}.json?fields=product_name,product_name_es,nutriments,serving_quantity`, { credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) return null;
    const j = await r.json(), q = j.product, m = q && q.nutriments; if (!m || m['energy-kcal_100g'] == null) return null;
    return { cod, n: String(q.product_name_es || q.product_name || 'Producto').slice(0, 40), g: +q.serving_quantity || 100, cien: { k: +m['energy-kcal_100g'], p: +m.proteins_100g || 0, c: +m.carbohydrates_100g || 0, f: +m.fat_100g || 0, az: m.sugars_100g ?? null, na: m.sodium_100g != null ? Math.round(m.sodium_100g * 1000) : null }, fuente: 'Open Food Facts' };
  },
};

/* ---------- cámara y pantalla ---------- */
const MODOS_E = { eti: ['Tabla nutricional', 'Encuadra la tabla completa, con buena luz'], cod: ['Código de barras', 'Pon el código dentro del marco'], qr: ['Código QR', 'De un producto o de Nessera Dúo'] };
const EJEMPLOS_E = [['eti', 'Etiqueta yogur proteico'], ['cod', 'Código barra pan integral'], ['qr', 'QR rutina Dúo']];
let E = null;   // sesión del escáner { modo, op, flujo, foto }
function abrirEscaner(modo = 'eti', op = {}) {
  E = { modo: MODOS_E[modo] ? modo : 'eti', op, flujo: null, foto: null, hecho: false }; const yo = E;
  abrirPanel({ ancla: null, clase: 'cajon esc-p', ancho: 500, titulo: 'Escanear', sub: op.titulo || '', html: '<div class="es-c"></div>', cerrar: () => { apagarCam(yo); if (E === yo) E = null; if (!yo.hecho && op.cancelar) setTimeout(op.cancelar, 0); }, montar: (p) => {
    pintarEscaner(p);
    p.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.e; if (b.dataset.modo) { E.modo = b.dataset.modo; const en = !!E.flujo; pintarEscaner(p); $(`[data-modo="${E.modo}"]`, p).focus(); if (en) encender(p); } else if (a === 'cam') { if (E.flujo) { apagarCam(E); pintarEscaner(p); } else encender(p); } else if (a === 'saca') capturar(p); else if (a === 'luz') linterna(b); else if (b.dataset.demo) ejemplo(b.dataset.demo, p); else if (a === 'off') buscarFuera(b, p); else if (a === 'a-mano') confirmar({ cod: b.dataset.cod || null, n: '', g: 100, por: {}, origen: 'manual' }, p); else if (a === 'otra') pintarEscaner(p); });
    p.addEventListener('change', (e) => { if (e.target.matches('[data-foto]') && e.target.files[0]) desdeFoto(e.target.files[0], p); });
    p.addEventListener('submit', (e) => { if (!e.target.matches('.es-m')) return; e.preventDefault(); const c = e.target.cod.value.replace(/\D/g, ''); if (!EAN.valido(c)) { estadoE(p, 'Ese código no es válido: revisa los 8, 12 o 13 números.'); return; } conCodigo(c, p); });
  } });
}
function pintarEscaner(p) {
  const m = E.modo, puede = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  $('.es-c', p).innerHTML = `<div class="seg es-t" role="tablist" aria-label="Qué escanear">${Object.entries(MODOS_E).map(([k, [n]]) => `<button role="tab" data-modo="${k}" aria-selected="${k === m}">${n}</button>`).join('')}</div>
    <div class="es-v" data-modo="${m}"><video playsinline muted aria-label="Vista de la cámara"></video><canvas aria-hidden="true"></canvas><span class="es-g" aria-hidden="true"><i></i></span><p class="es-ay">${MODOS_E[m][1]}</p></div>
    <p class="es-s" role="status"></p>
    <div class="fila es-b"><button class="btn prim" data-e="cam"${puede ? '' : ' disabled'}>${ic('camara')} <span>Usar cámara</span></button><button class="btn" data-e="saca" hidden>Tomar foto</button><button class="btn" data-e="luz" aria-pressed="false" hidden>${ic('luz')} Linterna</button><label class="btn">${ic('imagen')} Subir foto<input type="file" accept="image/*" data-foto hidden></label></div>
    ${m === 'cod' ? '<form class="es-m"><input name="cod" inputmode="numeric" autocomplete="off" placeholder="Escribe el código a mano" aria-label="Código de barras" maxlength="14"><button class="btn">Buscar</button></form>' : ''}
    <div class="es-d"><span class="nota">Probar con un ejemplo</span>${EJEMPLOS_E.map(([k, t]) => `<button class="chip" data-demo="${k}">${t}</button>`).join('')}</div>${puede ? '' : '<p class="nota">Este navegador no entrega la cámara aquí. Puedes subir una foto o escribir el código.</p>'}`;
}
const estadoE = (p, t) => { const s = $('.es-s', p); if (s) s.textContent = t; };
async function encender(p) {
  const yo = E; estadoE(p, 'Pidiendo permiso para la cámara…');
  try {
    const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } });
    if (E !== yo || !p.isConnected) { f.getTracks().forEach((t) => t.stop()); return; }
    if (yo.flujo) apagarCam(yo); yo.flujo = f; const v = $('video', p), V = $('.es-v', p); v.srcObject = f; await v.play().catch(() => {}); V.classList.add('viva'); V.classList.remove('quieta');
    $('[data-e="cam"] span', p).textContent = 'Apagar cámara'; $('[data-e="saca"]', p).hidden = yo.modo !== 'eti'; const t = f.getVideoTracks()[0], cap = t.getCapabilities ? t.getCapabilities() : {}; $('[data-e="luz"]', p).hidden = !cap.torch;
    estadoE(p, yo.modo === 'eti' ? 'Cuando se lea bien, toma la foto.' : 'Buscando el código…'); if (yo.modo !== 'eti') buscar(yo, p);
  } catch (e) { estadoE(p, e.name === 'NotAllowedError' ? 'Sin permiso para la cámara. Puedes subir una foto.' : e.name === 'NotFoundError' ? 'No encontré una cámara en este equipo. Puedes subir una foto.' : 'No pude abrir la cámara. Puedes subir una foto.'); }
}
function apagarCam(s) { if (!s) return; clearTimeout(s.t); if (s.flujo) { s.flujo.getTracks().forEach((t) => t.stop()); s.flujo = null; } }
async function linterna(b) { const t = E.flujo && E.flujo.getVideoTracks()[0], on = b.getAttribute('aria-pressed') !== 'true'; if (!t) return; try { await t.applyConstraints({ advanced: [{ torch: on }] }); b.setAttribute('aria-pressed', String(on)); } catch (e) { b.hidden = true; } }
/* el detector del navegador si existe; si no, los lectores propios de qr.js */
const DET = {}; async function detector(q) { if (q in DET) return DET[q]; DET[q] = null; try { if ('BarcodeDetector' in window) { const f = await BarcodeDetector.getSupportedFormats(), quiero = q === 'qr' ? ['qr_code'] : ['ean_13', 'ean_8', 'upc_a'], h = quiero.filter((x) => f.includes(x)); if (h.length) DET[q] = new BarcodeDetector({ formats: h }); } } catch (e) { DET[q] = null; } return DET[q]; }
async function leerCodigo(cv, modo, rapido) {
  const d = await detector(modo); if (d) try { const r = await d.detect(cv); if (r[0]) return r[0].rawValue; } catch (e) { /* sigue con el propio */ }
  const im = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height); return modo === 'qr' ? QR.leer(im, rapido) : EAN.leer(im);
}
function aLienzo(f, w, h, max) { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d', { willReadFrequently: true }).drawImage(f, 0, 0, c.width, c.height); return c; }
function buscar(yo, p) {
  const v = $('video', p); const ciclo = async () => { if (E !== yo || !yo.flujo || !p.isConnected) return; if (v.videoWidth) { const c = aLienzo(v, v.videoWidth, v.videoHeight, 720), t = await leerCodigo(c, yo.modo, true); if (E !== yo || !yo.flujo) return; if (t) { mostrarEn(c, p); apagarCam(yo); encontrado(t, p); return; } } yo.t = setTimeout(ciclo, 180); }; ciclo();
}
function mostrarEn(c, p) { const V = $('.es-v', p), q = $('canvas', V); if (!V) return; q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); V.classList.remove('viva'); V.classList.add('quieta'); }
async function capturar(p) { const v = $('video', p); if (!v.videoWidth) return; const c = aLienzo(v, v.videoWidth, v.videoHeight, 1200); apagarCam(E); mostrarEn(c, p); leerEtiqueta(c, p); }
async function desdeFoto(archivo, p) {
  apagarCam(E); let bm; try { bm = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch (e) { estadoE(p, 'No pude abrir esa imagen. Prueba con JPG, PNG o WebP.'); return; }
  const c = aLienzo(bm, bm.width, bm.height, 1200); mostrarEn(c, p); if (E.modo === 'eti') { leerEtiqueta(c, p); return; }
  estadoE(p, 'Leyendo la foto…'); await new Promise((ok) => setTimeout(ok, 30)); const t = await leerCodigo(c, E.modo); if (t) encontrado(t, p); else estadoE(p, E.modo === 'cod' ? 'No encontré un código en la foto. Prueba más de cerca o escríbelo a mano.' : 'No encontré un QR en la foto. Prueba con una más derecha y con luz pareja.');
}
async function leerEtiqueta(c, p, ej) { const yo = E, V = $('.es-v', p); V.classList.add('lee'); estadoE(p, 'Leyendo la etiqueta…'); const b = await new Promise((ok) => c.toBlob(ok, 'image/webp', .85)); yo.foto = ej ? null : b; const r = await aiScanner.parseNutritionLabel(b, { ejemplo: ej }); if (E !== yo || !p.isConnected) return; confirmar(r, p, ej ? null : c); }
function encontrado(t, p) {
  if (E.modo === 'cod' || EAN.valido(t)) { conCodigo(t, p); return; }
  if (t.startsWith(MARCA_QR)) { E.hecho = true; const tx = t; cerrarPanel(true); importarCodigo(tx); return; }
  estadoE(p, `Ese QR no es de Nessera ni de un producto. Dice: «${t.slice(0, 70)}${t.length > 70 ? '…' : ''}»`);
}
async function conCodigo(c, p) {
  estadoE(p, `Código ${c}: buscando…`); const yo = E, x = await aiScanner.producto(c); if (E !== yo) return; if (x) { confirmar({ ...x, por: aPorcion(x.cien, x.g), origen: x.ejemplo ? 'ejemplo' : 'local' }, p); return; }
  $('.es-s', p).innerHTML = `<span>${esc(c)} no está en tu base.</span> <button class="mini" data-e="off" data-cod="${esc(c)}">Buscar en Open Food Facts</button> <button class="mini" data-e="a-mano" data-cod="${esc(c)}">Anotarlo a mano</button><small class="nota">La búsqueda sale a internet y envía solo el código.</small>`;
}
async function buscarFuera(b, p) { const c = b.dataset.cod, yo = E; b.disabled = true; b.textContent = 'Buscando…'; let x = null, mal = false; try { x = await aiScanner.openFoodFacts(c); } catch (e) { mal = true; } if (E !== yo || !p.isConnected) return; if (x) confirmar({ ...x, por: aPorcion(x.cien, x.g), origen: 'off' }, p); else { b.textContent = mal ? 'Sin conexión con Open Food Facts' : 'No está en Open Food Facts'; } }
/* los 3 ejemplos: el código y el QR se dibujan y se leen de verdad; la etiqueta responde con datos de muestra */
async function ejemplo(cual, p) {
  apagarCam(E); E.modo = cual; pintarEscaner(p); const c = document.createElement('canvas'); c.width = 720; c.height = 540; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#d9dcd6'; g.fillRect(0, 0, 720, 540);
  if (cual === 'cod') EAN.pintar(g, PRODUCTOS[0].cod, 130, 130, 460, 270);
  else if (cual === 'qr') QR.pintar(g, empaquetar('rutina', C().rutinas[0] || rutinasDemo()[0]), 110, 20, 500);
  else { g.fillStyle = '#fff'; g.fillRect(150, 30, 420, 480); g.fillStyle = '#111'; g.font = '700 26px sans-serif'; g.fillText('Información nutricional', 172, 74); g.font = '18px sans-serif'; [['Porción: 1 pote (155 g)', ''], ['', '100 g · 1 porción'], ['Energía (kcal)', '62 · 96'], ['Proteínas (g)', '10 · 15,5'], ['Grasa total (g)', '0,4 · 0,6'], ['H. de C. disp. (g)', '4,5 · 7'], ['Azúcares (g)', '4 · 6,2'], ['Sodio (mg)', '45 · 70']].forEach(([a, b], i) => { const y = 118 + i * 48; g.fillRect(172, y + 14, 376, 1); g.textAlign = 'left'; g.fillText(a, 172, y); g.textAlign = 'right'; g.fillText(b, 548, y); g.textAlign = 'left'; }); }
  mostrarEn(c, p); if (cual === 'eti') { leerEtiqueta(c, p, true); return; }
  estadoE(p, 'Leyendo el ejemplo…'); const yo = E; await new Promise((ok) => setTimeout(ok, reducido() ? 30 : 650)); if (E !== yo) return; const t = cual === 'qr' ? QR.leer(g.getImageData(0, 0, 720, 540)) : EAN.leer(g.getImageData(0, 0, 720, 540)); if (t) encontrado(t, p); else estadoE(p, 'No pude leer el ejemplo.');
}

/* ---------- confirmación: todo editable antes de anotar ---------- */
const ORIGEN = { ejemplo: 'Datos de ejemplo', servidor: 'Leído por la IA', local: 'De tu base', off: 'Open Food Facts', manual: 'A mano' };
function confirmar(r, p, lienzo) {
  const y = { n: r.n || '', g: r.g || 100, por: { ...r.por }, cien: r.cien || null, x: 1, b: bloqueAhora(), rap: false }, fuera = !!E.op.al, c = $('.es-c', p);
  const v = (k) => (y.por[k] == null ? '' : y.por[k]), dc = (k) => { const q = y.cien || aCien(y.por, y.g); return q && q[k] != null ? n1(q[k]) : '—'; };
  c.innerHTML = `<div class="es-cf"><div class="cp-cab"><h3>Revisa antes de anotar</h3><span class="hueco"></span><span class="es-or">${ORIGEN[r.origen] || ''}${r.conf != null ? ` · confianza ${Math.round(r.conf * 100)}%` : ''}</span></div>${r.aviso ? `<p class="es-av">${esc(r.aviso)}</p>` : ''}${lienzo ? '<div class="es-fo"></div>' : ''}
    <form class="cp-form"><label>Nombre<input name="n" value="${esc(y.n)}" maxlength="40" data-foco required></label>
    <table class="es-ta"><thead><tr><th>${r.cod ? `<span class="mono">${esc(r.cod)}</span>` : 'Nutrientes'}</th><th>100 g</th><th><label>Porción <input name="g" type="number" inputmode="decimal" min="1" max="2000" step="any" value="${y.g}" aria-label="Gramos por porción"> g</label></th></tr></thead><tbody>${CAMPOS_N.map(([k, n, u]) => `<tr><th scope="row">${n}${k === 'az' || k === 'na' ? ' <small>opcional</small>' : ''}</th><td data-cien="${k}"></td><td><input name="${k}" type="number" inputmode="decimal" min="0" max="5000" step="any" value="${v(k)}" aria-label="${n} por porción"${k === 'k' ? ' required' : ''}> <small>${u}</small></td></tr>`).join('')}</tbody></table>
    <div class="fila"><span class="nota">Comiste</span><div class="seg" role="radiogroup" aria-label="Porciones">${POR.map(([q, t]) => `<button type="button" role="radio" data-px="${q}" aria-checked="${q === 1}">${t}</button>`).join('')}</div>${fuera ? '' : `<label class="es-bl">en <select name="b">${bloquesDe().map((b) => `<option value="${b.id}"${b.id === y.b ? ' selected' : ''}>${esc(b.n)}${b.h ? ` · ${b.h}` : ''}</option>`).join('')}</select></label>`}</div>
    <label class="cp-sw"><input type="checkbox" name="rap"> Guardar en rápidos</label><p class="es-to" aria-live="polite"></p>
    <div class="fila fin"><button type="button" class="chip" data-e="otra">Escanear otro</button><span class="hueco"></span><button class="btn prim"></button></div></form></div>`;
  if (lienzo) $('.es-fo', c).append(lienzo);
  const f = $('form', c), pinta = () => { CAMPOS_N.forEach(([k]) => { $(`[data-cien="${k}"]`, f).textContent = dc(k); }); const b = f.b ? bloquesDe().find((q) => q.id === f.b.value) : null; $('.es-to', f).innerHTML = `Se anotan <b>${n0((y.por.k || 0) * y.x)}</b> kcal · <b>${n0((y.por.p || 0) * y.x)}</b> P · ${n0((y.por.c || 0) * y.x)} C · ${n0((y.por.f || 0) * y.x)} G`; $('.prim', f).textContent = fuera ? 'Agregar al plan' : `Agregar a ${b ? b.n : 'hoy'}`; }; pinta();
  f.addEventListener('input', (e) => { const k = e.target.name, q = parseFloat(e.target.value); if (k === 'g') { const g = q > 0 ? q : 0; if (y.cien && g) { y.por = aPorcion(y.cien, g); CAMPOS_N.forEach(([h]) => { f[h].value = v(h); }); } y.g = g; } else if (CAMPOS_N.some(([h]) => h === k)) { y.por[k] = isFinite(q) ? Math.max(0, q) : null; y.cien = null; } pinta(); });
  f.addEventListener('click', (e) => { const b = e.target.closest('[data-px]'); if (!b) return; y.x = +b.dataset.px; $$('[data-px]', f).forEach((q) => q.setAttribute('aria-checked', String(q === b))); pinta(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); const it = { n: f.n.value.trim() || 'Producto', k: Math.round(y.por.k || 0), p: Math.round(y.por.p || 0), c: Math.round(y.por.c || 0), f: Math.round(y.por.f || 0), x: y.x }, op = E.op, fo = E.foto, bl = f.b && f.b.value;
    if (f.rap.checked) { const ya = S.rapidos.find((q) => sinTilde(q.n) === sinTilde(it.n)), v = { n: it.n, k: it.k, p: it.p, c: it.c, f: it.f }; if (ya) Object.assign(ya, v); else S.rapidos.unshift({ id: nid('q'), corto: '', ...v }); }
    if (r.cod && r.origen !== 'ejemplo') { const L = C().productos = (C().productos || []).filter((q) => q.cod !== r.cod); L.unshift({ cod: r.cod, n: it.n, g: y.g, cien: y.cien || aCien(y.por, y.g) }); if (L.length > 200) L.length = 200; }
    E.hecho = true; cerrarPanel(true); if (op.al) { guardar(); op.al(it); return; } agregarComida(it, bl);
    if (fo) { try { const id = await IMG.guardar(fo), q = dia().comidas.find((z) => z.n === it.n && z.b === bl && !z.cap); if (q) { q.cap = id; guardar(); } } catch (er) { /* sin espacio para la captura: la comida ya quedó */ } }
  });
  $('[data-foco]', c).focus({ preventScroll: true }); p.scrollTop = 0; const pc = $('.p-cuerpo', p); if (pc) pc.scrollTop = 0;
}
Object.assign(ACC, { escanear: () => abrirEscaner('eti') });
