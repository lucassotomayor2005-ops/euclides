/* Colores de toda la app (25-dic): los 10 degradados de «10 gradients that make your product glow»
   (@lutzvis, Gradient Archive) como opciones del panel /fondo. Al elegir uno cambia el fondo y se tiñe la app entera:
   el chat, los paneles, las demás pantallas y los tableros de Salud y Finanzas (este archivo va en los tres documentos).

   Cómo tiñe: no pone un filtro encima. Recorre los estilos y cambia cada color por el que le toca en el degradado elegido:
   - grises y negros: toman el tono de fondo del degradado;
   - verde, celestes, lilas y ámbar: pasan a los cuatro colores de la paleta (a1, a2, a3, a4);
   - rojos de aviso: quedan igual, porque avisan;
   - la claridad de cada color se conserva, así el texto se sigue leyendo.
   «Euclides» devuelve los colores de siempre, tal cual estaban.

   El fondo se pinta aquí, punto por punto, con los cinco códigos de cada lámina; no se usa ninguna imagen ajena.
   Para sumar otro color: una entrada en PALETAS y su dibujo en ESCENAS. */
(function () {
  'use strict';
  const H = document.documentElement, Q = new URLSearchParams(location.search), LL = 'euclides-paleta';
  const DENTRO = parent !== window && Q.get('embed') === '1';       // Salud y Finanzas viven en un recuadro de la app
  const FIN = /\/finanzas\//.test(location.pathname); if (FIN) H.dataset.doc = 'finanzas';
  const reducir = () => H.dataset.reducir === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  /* cinco: los códigos de la lámina, de arriba abajo. tono/fuerza: color de los grises (y su intensidad).
     a1 activo y botones · a2 secundario · a3 tercero · a4 cálido (pendientes). claro: la lámina es clara, va de día. */
  const PALETAS = [
    { id: 'first-light', n: 'First Light', cinco: ['#e8eae5', '#4c7edc', '#2859c2', '#183687', '#191d29'], tono: 266, fuerza: .052, a: ['#7aa2f7', '#a8c5f5', '#9a93f2', '#e6bd93'] },
    { id: 'ultra-silk', n: 'Ultra Silk', cinco: ['#c7adfa', '#c169ce', '#a950b7', '#4b0b6b', '#260435'], tono: 314, fuerza: .078, a: ['#d98ae6', '#b9a5fb', '#f58fc0', '#f3ab8f'] },
    { id: 'riot', n: 'Riot', cinco: ['#f6e45e', '#fa2c15', '#172ced', '#1a22ac', '#130928'], tono: 284, fuerza: .07, a: ['#8093ff', '#f6e45e', '#ff83c8', '#ff8a4f'] },
    { id: 'soft-space', n: 'Soft Space', claro: 1, cinco: ['#f1f3fa', '#fbd6d1', '#c3d4fa', '#fac5b9', '#b6c2fa'], tono: 274, fuerza: .05, a: ['#6f82ee', '#5b9be6', '#a37fe6', '#f0957a'] },
    { id: 'north-glow', n: 'North Glow', cinco: ['#8dd455', '#59a53d', '#498536', '#2e5b29', '#161c19'], tono: 150, fuerza: .034, a: ['#8dd455', '#62bda6', '#bcdc9a', '#e2d06a'] },
    { id: 'flashover', n: 'Flashover', cinco: ['#b3f9c4', '#f63237', '#8e3bdc', '#761ef5', '#060612'], tono: 288, fuerza: .062, a: ['#b3f9c4', '#9b7bff', '#cf86ff', '#ff9d52'] },
    { id: 'pearl', n: 'Pearl', claro: 1, cinco: ['#efeaeb', '#ddb3d5', '#c292a2', '#b09dde', '#9d7192'], tono: 330, fuerza: .036, a: ['#b06ca6', '#9583da', '#cf7f9c', '#cd9a78'] },
    { id: 'cold-front', n: 'Cold Front', cinco: ['#7bc8e7', '#3190c8', '#2484bf', '#18456f', '#0c1220'], tono: 254, fuerza: .046, a: ['#7bc8e7', '#5aaee2', '#a3bdf2', '#e4cc9c'] },
    { id: 'hot-oil', n: 'Hot Oil', cinco: ['#f8e94e', '#ef2d68', '#4440ec', '#ba2654', '#0e0719'], tono: 302, fuerza: .06, a: ['#f8e94e', '#9490ff', '#ff7ba6', '#ffb04a'] },
    { id: 'under-glow', n: 'Under Glow', cinco: ['#f8cbd0', '#9c6d9f', '#694781', '#402e66', '#09081a'], tono: 296, fuerza: .056, a: ['#f8cbd0', '#c79acb', '#a993d6', '#f2b891'] }
  ];
  const POR = Object.fromEntries(PALETAS.map((p) => [p.id, p]));

  /* ================== color: de RGB a claridad, intensidad y tono (OKLCH), y de vuelta ================== */
  const aLin = (v) => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
  const deLin = (v) => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055);
  function aLab(r, g, b) {
    r = aLin(r); g = aLin(g); b = aLin(b);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  function deLab(L, A, B) {
    const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  }
  const aLch = (r, g, b) => { const [L, A, B] = aLab(r, g, b); return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
  function deLch(L, C, h) {          // si el color no existe en pantalla, se le baja la intensidad hasta que exista
    const a = h * Math.PI / 180, cabe = (c) => deLab(L, c * Math.cos(a), c * Math.sin(a)).every((v) => v > -.0005 && v < 1.0005);
    if (!cabe(C)) { let x = 0, y = C; for (let i = 0; i < 12; i++) { const m = (x + y) / 2; if (cabe(m)) x = m; else y = m; } C = x; }
    return deLab(L, C * Math.cos(a), C * Math.sin(a)).map((v) => Math.round(lim(deLin(lim(v)), 0, 255)));
  }
  const hx = (h) => { h = h.slice(1); if (h.length < 6) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const aHex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

  /* ================== la regla para teñir un color ================== */
  let P = null, HECHOS = new Map(), SALIDAS = new Set();
  const inten = (L, f) => L < .4 ? f * lim(.55 + L * 1.5, 0, 1.05) : L < .8 ? f * .62 : f * (.62 - (L - .8) * 1.9);     // más color en las superficies, menos en el texto
  function tenir(r, g, b) {
    const k = r << 16 | g << 8 | b; if (SALIDAS.has(k)) return [r, g, b];
    let o = HECHOS.get(k); if (o) return o;
    const [L, C, h] = aLch(r, g, b);
    if (L > .995 || L < .02) o = [r, g, b];                                              // blanco y negro puros: textos sobre color, sombras y máscaras
    else if (C < .034 || (L < .3 && C < .05)) o = deLch(L > .58 && L < .76 ? L + .05 : L, inten(L, P.fuerza), P.tono);   // grises (el de los textos chicos, un punto más claro: ahora va sobre color)
    else if ((h > 345 || h < 34) && C > .125) o = [r, g, b];                              // rojos de aviso
    else {
      const [i, c0] = h >= 105 && h < 180 ? [0, 145] : h >= 180 && h < 268 ? [1, 225] : h >= 268 && h < 345 ? [2, 300] : [3, 65];
      const [aL, aC, aH] = P.lch[i], dh = ((h - c0 + 540) % 360) - 180;
      const L2 = L > .62 ? L + (aL - L) * .45 : L;                                        // los claros se acercan a la claridad del color; los oscuros (textos de día) no
      let h2 = (aH + dh * .22 + 360) % 360; if (h2 > 82 && h2 < 122 && L2 < .7) h2 -= Math.min(h2 - 74, (.7 - L2) * 130);   // un amarillo oscuro tira a verde barro: se corre a mostaza
      o = deLch(L2, C * .35 + aC * .65 * lim(C / .12, .3, 1), h2);
    }
    HECHOS.set(k, o); SALIDAS.add(o[0] << 16 | o[1] << 8 | o[2]); return o;
  }
  const RE = /#[0-9a-f]{3,8}\b|rgba?\(\s*[\d.]+[^()]*\)/gi;
  function tenirTexto(t) {           // cambia cada color escrito dentro de un valor, sin tocar lo que va dentro de url(…)
    return t.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|#[0-9a-f]{3,8}\b|rgba?\(\s*[\d.]+[^()]*\)/gi, (m) => {
      if (m[0] === 'u' || m[0] === 'U') return m;
      if (m[0] === '#') {
        const n = m.length - 1; if (n !== 3 && n !== 4 && n !== 6 && n !== 8) return m;
        const al = n === 8 ? m.slice(7) : n === 4 ? m[4] + m[4] : ''; return aHex(tenir(...hx(n === 4 ? m.slice(0, 4) : m.slice(0, 7)))) + al;
      }
      const p = m.slice(m.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean); if (p.length < 3 || p.some((v, i) => i < 3 && isNaN(+v))) return m;
      const c = tenir(...p.slice(0, 3).map((v) => Math.round(+v))); return p[3] === undefined ? `rgb(${c.join(', ')})` : `rgba(${c.join(', ')}, ${p[3]})`;
    });
  }

  /* ================== 1. los estilos: se cambian donde están, así el orden de las reglas no se altera ================== */
  const ENTRADAS = [], VISTAS = new WeakSet();
  const CORTOS = ['background', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-color', 'outline', 'box-shadow', 'text-shadow', 'mask', '-webkit-mask', 'filter'];
  const NOMBRAN = /\.fu-ley|\.pd-fijo|pd-campo\[data-evo/;        // aquí el texto nombra el color («Verde 7–29 d»): se respeta
  function reglas(lista) {
    for (const r of lista) {
      const s = NOMBRAN.test(r.selectorText || '') ? null : r.style;
      if (s) {
        const ps = new Set(s); CORTOS.forEach((c) => ps.add(c));
        ps.forEach((p) => {
          if (/mask/.test(p)) return;
          const v = s.getPropertyValue(p); if (!v || !(RE.lastIndex = 0, RE.test(v))) return;
          if (CORTOS.includes(p) && !v.includes('var(') && p !== 'box-shadow' && p !== 'text-shadow' && p !== 'filter') return;   // sin variables ya quedaron sus partes
          ENTRADAS.push([s, p, v, s.getPropertyPriority(p)]);
        });
      }
      if (r.cssRules && r.cssRules.length) reglas(r.cssRules);
    }
  }
  function recolectar() {
    for (const h of document.styleSheets) {
      if (VISTAS.has(h) || (h.ownerNode && h.ownerNode.dataset && h.ownerNode.dataset.sinTinte !== undefined)) continue;
      try { const rs = h.cssRules; VISTAS.add(h); reglas(rs); } catch (e) { VISTAS.add(h); /* hoja de otro sitio (las letras): no lleva colores */ }
    }
  }
  const pintarEstilos = () => { ENTRADAS.forEach(([s, p, v, i]) => s.setProperty(p, P ? tenirTexto(v) : v, i)); variables(); };
  /* abierto con doble clic (sin servidor) el navegador no deja leer las hojas enlazadas: ahí se tiñen las variables de color, por su valor ya calculado */
  let suelta = null;
  function variables() {
    if (location.protocol !== 'file:' || !H.computedStyleMap) return;
    if (!suelta) { suelta = document.createElement('style'); suelta.dataset.sinTinte = ''; }
    suelta.textContent = ''; document.head.appendChild(suelta); if (!P) return;
    const o = []; for (const [n, v] of H.computedStyleMap()) { if (!n.startsWith('--') || n.startsWith('--pt-')) continue; const t = String(v[0]), c = tenirTexto(t); if (c !== t) o.push(`${n}:${c}`); }
    suelta.textContent = `html[data-paleta]{${o.join(';')}}`;
  }

  /* ================== 2. los dibujos: colores escritos dentro de la página (íconos, gráficos) ================== */
  const ATR = ['fill', 'stroke', 'stop-color', 'style'], SEL = '[fill^="#"], [stroke^="#"], [stop-color^="#"], [style*="#"], [style*="rgb"]';
  const FUERA = '.logo, .sprite, mask, clipPath, .pt-l, .fdp, .qr, [data-sin-tinte]';     // logos de marcas y muestras de color: con su color
  const tocados = new Set();
  function dibujo(e) {
    if (e.closest(FUERA)) return;
    ATR.forEach((a) => {
      const v = e.getAttribute(a); if (!v || !(RE.lastIndex = 0, RE.test(v))) return;
      if (FIN && /^--c:\s*#/.test(v)) return;                                          // el color de cada banco lo eligió la persona, por su nombre (Cobre, Latón…)
      const n = tenirTexto(v); if (n === v) return;
      (e._pt = e._pt || {})[a] = [v, n]; e.setAttribute(a, n); tocados.add(e);
    });
  }
  function soltar() {                // cada dibujo vuelve a su color, si nadie lo cambió entre medio
    tocados.forEach((e) => { Object.entries(e._pt || {}).forEach(([a, [v, n]]) => { if (e.getAttribute(a) === n) e.setAttribute(a, v); }); e._pt = null; }); tocados.clear();
  }
  const barrer = (raiz) => { if (raiz.matches && raiz.matches(SEL)) dibujo(raiz); raiz.querySelectorAll(SEL).forEach(dibujo); };
  const ojo = new MutationObserver((ms) => {
    if (!P) return;
    ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.isConnected) barrer(n); }));
    if (tocados.size > 1500) tocados.forEach((e) => { if (!e.isConnected) tocados.delete(e); });
  });

  /* ================== 3. los lienzos que llevan sus colores escritos en el código ================== */
  const LIENZOS = '#m5 canvas, .cp-fj canvas, .cf-brasa canvas, .hd canvas';   // «Nessera hoy» no va aquí: usa Paletas.color(…)
  let puesto = false;
  function lienzos() {               // se engancha la primera vez que se elige un color; con «Euclides» no cambia nada
    if (puesto) return; puesto = true;
    const X = CanvasRenderingContext2D.prototype, va = (c) => { if (!P) return false; const cv = c.canvas; if (cv._ptv === undefined && cv.isConnected) cv._ptv = cv.matches(LIENZOS); return cv._ptv === true; };
    ['fillStyle', 'strokeStyle', 'shadowColor'].forEach((p) => {
      const d = Object.getOwnPropertyDescriptor(X, p);
      Object.defineProperty(X, p, { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { d.set.call(this, typeof v === 'string' && va(this) ? tenirTexto(v) : v); } });
    });
    ['createLinearGradient', 'createRadialGradient', 'createConicGradient'].forEach((m) => { const f = X[m]; if (f) X[m] = function (...a) { const g = f.apply(this, a); g._ptv = va(this); return g; }; });
    const ac = CanvasGradient.prototype.addColorStop;
    CanvasGradient.prototype.addColorStop = function (o, c) { return ac.call(this, o, P && this._ptv ? tenirTexto(c) : c); };
  }

  /* ================== 4. el fondo: cada lámina, dibujada con sus cinco colores ================== */
  /* una lámina oscura tiene su versión clara (modo día) y una clara, su versión de noche */
  const aModo = (c, p, dia) => { if (!!p.claro === dia) return c; const [L, C, h] = aLch(...c); if (C < .02) return dia ? deLch(.865 + .115 * L, .014, p.tono) : deLch(.17 + Math.max(0, L - .65) * .36, p.fuerza * .8, p.tono);
    return dia ? deLch(.865 + .115 * L, C * .5, h) : deLch(.17 + Math.max(0, L - .65) * .5, Math.min(C * 1.1, .085), (h + (((p.tono - h + 540) % 360) - 180) * .4 + 360) % 360); };
  function rampa(pares, p, dia) {    // [[lugar, color], …] → 256 colores intermedios
    const ps = pares.map(([t, c]) => [t, aLab(...aModo(hx(c), p, dia))]), o = new Float32Array(768);
    for (let i = 0, j = 0; i < 256; i++) {
      const t = i / 255; while (j < ps.length - 2 && t > ps[j + 1][0]) j++;
      const [t0, a] = ps[j], [t1, b] = ps[j + 1], f = lim((t - t0) / (t1 - t0)), c = deLab(...a.map((v, k) => v + (b[k] - v) * f));
      for (let k = 0; k < 3; k++) o[i * 3 + k] = lim(deLin(lim(c[k])), 0, 255);
    }
    return o;
  }
  const sua = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const gau = (x, s) => Math.exp(-(x * x) / (s * s));
  /* cada escena devuelve sus rampas y una función (u, v, q, s) → qué rampa y qué lugar.
     u y v van de 0 a 1; q es el ancho medido en altos, para que los arcos no se deformen; s mezcla con la segunda rampa */
  const ESCENAS = {
    'first-light': (c) => ({ r: [[[0, c[0]], [.1, c[0]], [.26, '#a9c1ee'], [.36, c[1]], [.52, c[2]], [.74, c[3]], [1, c[4]]], [[0, '#8a4a34'], [1, c[4]]]],
      f: (u, v, q, a) => { const d = 1.55 - Math.hypot(q - a * .5, v - 2.26), e = q - a * .66, luz = gau(e, .5 + a * .2);
        if (d < 0) return [lim(1 - (.5 * Math.exp(d / .03) * gau(e, .24) + .46 * Math.exp(d / .16) * luz + .36 * Math.exp(d / .5))), 0];
        return [lim(1 - .9 * Math.exp(-d / .009) * gau(e, .4) - .3 * Math.exp(-d / .05) * luz), .7 * sua(0, .014, d) * gau(d - .02, .022) * gau(e, .34), .1 + d * 14]; } }),
    'ultra-silk': (c) => ({ r: [[[0, c[3]], [.1, '#37085a'], [.19, c[0]], [.25, c[3]], [.35, c[4]], [.43, c[1]], [.47, '#7b3a93'], [.52, c[1]], [.64, c[2]], [.735, c[0]], [.79, c[4]], [.88, '#2c1050'], [1, '#e2607c']]],
      f: (u, v) => [lim(v * .94 - (u - .5) * .2 + .05 * Math.sin(u * 3.4 + 1) + .02 * Math.sin(u * 7 + v * 5) + .03), 0] }),
    riot: (c) => ({ r: [[[0, '#0f56e8'], [.12, c[2]], [.3, c[3]], [.4, '#2a1c86'], [.47, '#f07ec2'], [.53, c[4]], [.62, c[4]], [.7, c[1]], [.8, '#ff6fb9'], [.9, c[1]], [1, '#ff7fae']], [[0, '#a9e08a'], [.35, c[0]], [1, '#ff7a45']]],
      f: (u, v) => { const t = v * .95 + .12 * Math.sin(u * 3.6 + .5) - .05 * Math.cos(v * 4 + u * 2) - .02; const y = Math.hypot((u - .06) * 1.3, (v - .74) * 1.1); return [lim(t), .95 * (1 - sua(.06, .3, y)), lim(y / .3)]; } }),
    'soft-space': (c) => ({ r: [[[0, c[4]], [.3, c[2]], [.5, c[0]], [.62, c[0]], [.8, c[1]], [1, c[3]]]],
      f: (u, v, q, a) => { const e = Math.hypot((u - .82) * 1.15, (v - .2) * .95), t = lim(e / .78); return [lim(t * .62 + sua(.45, 1.05, v + (.5 - u) * .18) * .5), 0]; } }),
    'north-glow': (c) => ({ r: [[[0, c[4]], [.3, c[3]], [.55, c[2]], [.76, c[1]], [1, c[0]]], [[0, c[4]], [1, '#3f7f78']]],
      f: (u, v) => { const o = .035 * Math.sin(u * 5 + 1) + .02 * Math.sin(u * 11), b1 = gau(v - (.12 + u * .16 + o), .1), b2 = gau(v - (.95 - u * .2 + o), .13), t = gau(v - (.79 - u * .22 + o), .075);
        return [lim(.62 * b1 + .98 * b2 + .06), .6 * t * (1 - b2 * .6), .85]; } }),
    flashover: (c) => ({ r: [[[0, c[3]], [.2, c[2]], [.42, '#e8365f'], [.55, c[1]], [.74, '#ff8a2b'], [.85, '#ffb45a'], [.885, c[0]], [.915, c[0]], [.935, '#ff7a2b'], [.955, c[1]], [.975, c[3]], [1, c[4]]]],
      f: (u, v) => { const borde = .86 - .2 * Math.pow(u * 1.05 - .1, 2) + .045 * Math.cos(u * 3.4), t = v / borde; if (t > 1) return [lim(.9 + (t - 1) * .72 + sua(1, 1.14, t) * .1), 0];
        return [lim(Math.pow(t, 1.5) * .9 + .16 * (1 - u) * t * (1 - t) * 2 - .12 * sua(.4, 1, u) * (1 - t)), 0]; } }),
    pearl: (c) => ({ r: [[[0, c[3]], [.24, '#b8aae2'], [.38, c[0]], [.45, '#e6dcec'], [.58, c[1]], [.68, '#dcaab6'], [.82, c[0]], [.9, c[0]], [.94, c[2]], [1, c[4]]]],
      f: (u, v) => [lim(v * .86 - (u - .5) * .26 + .04 * Math.sin(u * 4 + v * 2) + .07), 0] }),
    'cold-front': (c) => ({ r: [[[0, c[4]], [.3, c[3]], [.55, c[2]], [.75, c[1]], [1, c[0]]]],
      f: (u, v) => { const orilla = .74 - .13 * Math.sin(u * 2.5 - .2) + .02 * Math.sin(u * 9), d = v - orilla; if (d < 0) return [lim(.5 * Math.exp(d / .012) + .16 * Math.exp(d / .09)), 0];
        const w = d * 26 + u * 9 + 1.6 * Math.sin(u * 6 + v * 9), veta = .5 + .5 * Math.sin(w + 1.3 * Math.sin(w * .43 + u * 7)); return [lim(.5 + sua(0, .05, d) * (.26 + .24 * veta) - d * 1.15), 0]; } }),
    'hot-oil': (c) => ({ r: [[[0, c[4]], [.2, c[4]], [.36, c[3]], [.48, c[1]], [.6, '#ff8a4f'], [.7, '#ffbf2e'], [.76, c[0]], [.84, '#35d6a4'], [.93, '#1fb0b4'], [1, '#2f7ae8']], [[0, '#2f8cf0'], [.5, c[2]], [1, '#5a22b8']]],
      f: (u, v) => { const t = v * .62 + u * .5 - .1 + .06 * Math.sin(u * 5 + v * 3), y = Math.hypot(u * 1.9, (v - .34) * 1.05); return [lim(t + .1 * gau(u - .95, .25) * gau(v - .12, .3)), 1 - sua(.14, .42, y), lim(y / .42)]; } }),
    'under-glow': (c) => ({ r: [[[0, c[4]], [.28, c[3]], [.52, c[2]], [.74, c[1]], [1, c[0]]], [[0, '#1b1230'], [.45, '#6d4460'], [1, '#f6c3b4']]],
      f: (u, v) => { const y = .83, d = v - y, l = .72 + .28 * gau(u - .5, .55); return d < 0 ? [lim(Math.exp(d / .055) * .42 * l + Math.exp(d / .3) * .56 * l + .03), 0] : [0, 1, lim(Math.exp(-d / .02) * .5 + .52 * Math.exp(-d / .16))]; } })
  };
  const azar = (n) => { n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  /* calma: en la zona donde va el saludo y el texto, el degradado se acerca al color de base para que se lea */
  function pintar(cv, p, w, h, dia, calma) {
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d'), im = x.createImageData(w, h), d = im.data, E = ESCENAS[p.id](p.cinco), R = E.r.map((r) => rampa(r, p, dia)), a = w / h;
    const b = dia ? deLch(.965, p.fuerza * .3, p.tono) : deLch(.165, p.fuerza * .8, p.tono), alto = a < .8;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
      const u = (i + .5) / w, v = (j + .5) / h, [t, m, t2] = E.f(u, v, u * a, a), n = (azar(i * 374761 + j * 668265) - .5) * (dia ? 4 : 5);
      const i0 = Math.round(lim(t) * 255) * 3, i1 = m > .002 ? Math.round(lim(t2 === undefined ? t : t2) * 255) * 3 : 0;
      const z = calma ? calma * gau((u - .5) / (alto ? 1.2 : .62), 1) * (1 - sua(alto ? .62 : .56, alto ? .9 : .84, v)) : 0;
      for (let c = 0; c < 3; c++) { let y = R[0][i0 + c]; if (i1) y += (R[1][i1 + c] - y) * m; else if (m > .002) y += (R[1][c] - y) * m; d[k + c] = y + (b[c] - y) * z + n; }
      d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  }

  const capas = new Map();           // capa de fondo → su lienzo
  function capa(f) {
    let c = capas.get(f); if (c) return c;
    c = document.createElement('div'); c.className = 'pt-capa'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<canvas></canvas>'; f.prepend(c); capas.set(f, c);
    new ResizeObserver(() => refondo(f)).observe(f); return c;
  }
  function refondo(f) {
    const c = capas.get(f); if (!c || !P) return;
    const w = f.clientWidth, h = f.clientHeight; if (!w || !h) return;
    const dia = H.dataset.tema === 'dia', k = Math.sqrt(150000 / (w * h)), W = Math.round(w * k), A = Math.round(h * k), clave = `${P.id}|${dia}|${Math.round(w / h * 12)}`;
    if (c._clave === clave) return; c._clave = clave;
    pintar(c.firstElementChild, P, W, A, dia, dia ? .5 : .62);
  }
  function fondos() {
    if (DENTRO) return;              // en Salud y Finanzas se ve, a través, el fondo de la app
    document.querySelectorAll('.marco > .fondo').forEach((f) => { capa(f); refondo(f); });
  }

  /* ================== estilos propios ================== */
  const GRANO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const st = document.createElement('style'); st.dataset.sinTinte = '';
  st.textContent = `
.pt-capa { display: none; position: absolute; inset: 0; }
.pt-capa canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.pt-capa::after { content: ""; position: absolute; inset: 0; background: ${GRANO}; opacity: .22; mix-blend-mode: overlay; }
html[data-paleta] .marco:is([data-vista="otra"], :not([data-fondo]), [data-fondo="base"]) > .fondo { background: var(--fondo) !important; }
html[data-paleta] .marco:is([data-vista="otra"], :not([data-fondo]), [data-fondo="base"]) > .fondo > .pt-capa { display: block; }
html[data-paleta] .marco > .fondo::after { display: none; }
/* en las pantallas con texto directo sobre el fondo (una conversación, las demás vistas) el degradado baja */
html[data-paleta] .pt-capa { transition: opacity .3s; }
html[data-paleta] .marco[data-vista="otra"] > .fondo > .pt-capa, html[data-paleta] .marco[data-fase="curso"] > .fondo > .pt-capa { opacity: .46; }
/* las tarjetas y la caja del chat van más tapadas que siempre, para leerse sobre las zonas brillantes */
html[data-paleta] { --sup: color-mix(in srgb, var(--sup-solido) 78%, transparent) !important; }
html[data-paleta] .marco:not([data-fondo-vivo="1"]) .vista-chat { --sup2: color-mix(in srgb, var(--sup-solido) 83%, transparent); --caja-bg: color-mix(in srgb, var(--sup-solido) 83%, transparent); }
html[data-paleta] .pant { --sup2: color-mix(in srgb, var(--sup-solido) 80%, transparent); }
html[data-paleta] .marco:not([data-fondo-vivo="1"]) :is(.riel, .izq, .der, .m-nav) { background: color-mix(in srgb, var(--fondo) 85%, transparent); }
html[data-paleta] .marco:not([data-fondo-vivo="1"]) .pie-caja .etq { background: color-mix(in srgb, var(--fondo) 66%, transparent); color: var(--txt2); }
.marco .cuerpo { scrollbar-color: var(--linea) transparent; }
/* los discos de la barra llevan nombre de color (Mate, Verde, Ámbar, Dorado): conservan el suyo */
html[data-paleta] .cp-fue .bar-svg { --esmeralda: #2f9e77; --esmeralda-d: #1d6650; --ambar: #dba643; --ambar-d: #9a6a22; --oro: #c2a469; --oro-d: #7c6435; }
html[data-paleta][data-reducir="1"] .pt-capa { transition: none; }
html[data-paleta] .fz-base { background: var(--pt-mini) center / cover !important; }
html[data-paleta] .salud-if { color-scheme: dark; }
html[data-paleta][data-tema="dia"] .salud-if { color-scheme: light; }
/* Salud y Finanzas dentro de la app: su fondo se vuelve transparente y las tarjetas dejan pasar un poco el degradado */
html[data-paleta][data-embed="1"]:not([data-fondo-vivo="1"]), html[data-paleta][data-embed="1"]:not([data-fondo-vivo="1"]) body, html[data-paleta][data-embed="1"]:not([data-fondo-vivo="1"]) .marco > .fondo { background: transparent !important; }
/* con un velo del color de base: allá el texto va directo sobre el lienzo (Finanzas) o sobre tarjetas muy finas (Cuerpo) */
html[data-paleta][data-embed="1"]:not([data-fondo-vivo="1"]) body { background: color-mix(in srgb, var(--bg) 66%, transparent) !important; }
html[data-paleta][data-embed="1"] { --alfa: .88; }
::view-transition { pointer-events: none; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .28s; }
/* la sección «Colores de toda la app» del panel /fondo */
.pt-s { margin-top: 12px; padding-top: 12px; border-top: var(--linea-b); }
.pt-t { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 2px 8px; font-size: 12.5px; }
.pt-t b { font-weight: 600; color: var(--txt); }
.pt-t span { font-size: 12px; color: var(--txt2); }
.pt-l { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px 8px; padding: 3px; }
.pt-b { display: flex; flex-direction: column; gap: 5px; min-width: 0; border-radius: 10px; }
.pt-m { position: relative; display: block; height: 50px; border-radius: 9px; overflow: hidden; border: var(--borde-s); transition: transform .2s var(--ease); }
.pt-m canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.pt-m.pt-orig { background: radial-gradient(80% 70% at 80% 110%, rgba(81, 189, 98, .45), transparent 70%), radial-gradient(70% 60% at 10% -10%, rgba(110, 166, 200, .5), transparent 70%), #101015; }
.pt-n { display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 12px; line-height: 1.25; color: var(--txt2); white-space: nowrap; }
.pt-n svg { display: none; flex: none; width: 12px; height: 12px; color: var(--acc); }
.pt-b:hover .pt-m { transform: translateY(-2px); }
.pt-b[aria-checked="true"] .pt-m { box-shadow: 0 0 0 2px var(--txt); }
.pt-b[aria-checked="true"] .pt-n { color: var(--txt); font-weight: 600; }
.pt-b[aria-checked="true"] .pt-n svg { display: block; }
.pt-b:focus-visible { outline: none; }
.pt-b:focus-visible .pt-m { box-shadow: 0 0 0 2px var(--fondo), 0 0 0 4px var(--foco); }
html[data-reducir="1"] .pt-m { transition: none; }
.movil .pt-l { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.movil .pt-t span { display: none; }
.marco > .fdp { max-height: calc(100% - 84px); overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--linea) transparent; }`;
  document.head.appendChild(st);

  /* ================== elegir ================== */
  const existe = (id) => (POR[id] ? id : '');
  function aplicar(id) {
    soltar(); P = POR[id] || null; HECHOS = new Map(); SALIDAS = new Set();
    if (P) {
      P.lch = P.lch || P.a.map((c) => aLch(...hx(c))); P.a.forEach((c) => { const [r, g, b] = hx(c); SALIDAS.add(r << 16 | g << 8 | b); });
      recolectar(); lienzos(); H.dataset.paleta = P.id;
    } else delete H.dataset.paleta;
    pintarEstilos();
    if (P && document.body) barrer(document.body);
    mini(); fondos();
    document.querySelectorAll('.pt-b').forEach((b) => { const s = b.dataset.pt === (P ? P.id : ''); b.setAttribute('aria-checked', String(s)); b.tabIndex = s ? 0 : -1; });
    if (typeof window.pintarTodo === 'function' && window.S !== null && document.readyState !== 'loading') try { window.pintarTodo(); } catch (e) { /* Salud todavía no termina de armarse */ }
    if (window.R6 && R6.despertar) R6.despertar();
    document.dispatchEvent(new CustomEvent('euclides-paleta', { detail: P ? P.id : '' }));      // para el lienzo que guarde colores ya calculados
  }
  const avisar = (a) => a.postMessage({ salud: 'paleta', p: P ? P.id : '' }, '*');
  function poner(id, opc = {}) {
    id = existe(id); if (id === (P ? P.id : '') && !opc.ya) return;
    const f = () => {
      aplicar(id); if (DENTRO) return;
      try { localStorage.setItem(LL, id); } catch (e) { /* sin almacenamiento */ }
      if (P && opc.modo && window.R6 && R6.ponerTema) { const t = P.claro ? 'dia' : 'noche'; if (H.dataset.tema !== t) R6.ponerTema(t); }
      if (P && opc.modo) document.querySelectorAll('.marco:not([data-fondo="base"]) [data-r6="fondo"][data-v="base"]').forEach((b) => b.click());   // el degradado queda a la vista
      fondos(); document.querySelectorAll('.salud-if').forEach((i) => i.contentWindow && avisar(i.contentWindow));
    };
    if (vt) vt.skipTransition();
    if (opc.modo && document.startViewTransition && !reducir() && !document.hidden) { const v = vt = document.startViewTransition(f); v.finished.catch(() => 0).then(() => { if (vt === v) vt = null; }); v.ready.catch(() => 0); } else f();
  }
  let vt = null;

  /* la primera miniatura de los fondos («MONA») muestra el degradado elegido */
  function mini() {
    if (!P || DENTRO) { H.style.removeProperty('--pt-mini'); return; }
    const c = document.createElement('canvas'); pintar(c, P, 104, 60, H.dataset.tema === 'dia', 0); H.style.setProperty('--pt-mini', `url(${c.toDataURL()})`);
  }
  /* las muestras se pintan al abrir el panel, en su modo natural: es lo que se ve al elegirlas */
  function muestras(raiz) { raiz.querySelectorAll('.pt-b canvas').forEach((c) => { if (c._ya) return; c._ya = 1; const p = POR[c.closest('.pt-b').dataset.pt]; pintar(c, p, 132, 76, !!p.claro, 0); }); }
  const panelHTML = () => {
    const act = P ? P.id : '', ok = window.R6 && R6.ic ? R6.ic('check', 'i-s') : '';
    const b = (id, n, m) => `<button class="pt-b" role="radio" aria-checked="${id === act}" tabindex="${id === act ? 0 : -1}" data-pt="${id}">${m}<span class="pt-n">${n}${ok}</span></button>`;
    return `<div class="pt-s"><div class="pt-t"><b>Colores de toda la app</b><span>Cambian el fondo y tiñen todas las pantallas</span></div>
      <div class="pt-l" role="radiogroup" aria-label="Colores de toda la app">${b('', 'Euclides', '<span class="pt-m pt-orig"></span>')}${PALETAS.map((p) => b(p.id, p.n, '<span class="pt-m"><canvas aria-hidden="true"></canvas></span>')).join('')}</div></div>`;
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.pt-b'); if (b) { poner(b.dataset.pt, { modo: true }); return; }
    if (e.target.closest && e.target.closest('[data-r6="fondos-abre"]')) document.querySelectorAll('.fdp').forEach(muestras);
  }, true);
  document.addEventListener('keydown', (e) => {
    const b = e.target.closest && e.target.closest('.pt-b'); if (!b) return;
    const l = [...b.parentElement.children], i = l.indexOf(b), col = getComputedStyle(b.parentElement).gridTemplateColumns.split(' ').length;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + col, ArrowUp: i - col, Home: 0, End: l.length - 1 }[e.key]; if (j === undefined) return;
    e.preventDefault(); const n = l[Math.max(0, Math.min(l.length - 1, j))]; l.forEach((x) => { x.tabIndex = x === n ? 0 : -1; }); n.focus();
  });

  /* de la app hacia Salud y Finanzas, y al revés: el recuadro pregunta apenas carga */
  addEventListener('message', (e) => {
    const m = e.data; if (!m) return;
    if (DENTRO && e.source === parent && m.salud === 'paleta') poner(m.p);
    if (!DENTRO && m.salud === 'paleta?' && [...document.querySelectorAll('.salud-if')].some((i) => i.contentWindow === e.source)) avisar(e.source);
  });
  new MutationObserver(() => { variables(); mini(); fondos(); }).observe(H, { attributes: true, attributeFilter: ['data-tema'] });

  /* al abrir: lo guardado, o ?paleta=riot en la dirección (para las capturas) */
  let ini = Q.get('paleta'); if (ini === null) { try { ini = localStorage.getItem(LL); } catch (e) { ini = ''; } }
  if (existe(ini)) aplicar(ini);
  document.addEventListener('DOMContentLoaded', () => { if (P) { recolectar(); pintarEstilos(); barrer(document.body); } ojo.observe(document.body, { childList: true, subtree: true }); });
  addEventListener('load', () => { fondos(); if (DENTRO) parent.postMessage({ salud: 'paleta?' }, '*'); });

  window.Paletas = { LISTA: PALETAS.map(({ id, n, claro }) => ({ id, n, claro: !!claro })), actual: () => (P ? P.id : ''), color: (c) => (P ? tenirTexto(c) : c), poner, panelHTML, _pintar: pintar, _POR: POR };
  if (window.R6) R6.paletas = window.Paletas;
})();
