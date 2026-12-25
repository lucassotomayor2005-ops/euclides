'use strict';
/* ============================================================
   CrossfireDuoWidget — «Fuego Cruzado»: tu llama cian y la llama ámbar de tu compañero
   Uso:  const f = new CrossfireDuoWidget(el);  f.poner('pend' | 'solo-yo' | 'solo-el' | 'cruzado' | 'dual' | 'pausa' | 'corte');
   Días 1–4: dos llamas en espiral · desde el día 5: una sola de dos colores con núcleo blanco cálido.
   El contador, la tira de 7 días y los botones viven en duo.js; las reglas, en servicios-duo.js.
   ============================================================ */
/* contorno de una llama: ancha abajo, se afina y ondula hacia la punta. t en ms */
function lenguaD(t, { cx, y0, alto, ancho, fase = 0, incl = 0, vivo = 1, eje = null }) {
  const N = 9, iz = [], de = [], H = alto * (1 + vivo * (.045 * Math.sin(t * .0047 + fase) + .03 * Math.sin(t * .0113 + fase * 2)));
  for (let i = 0; i <= N; i++) {
    const u = i / N, w = ancho / 2 * (u < .28 ? .62 + .38 * Math.sin(u / .28 * Math.PI / 2) : Math.pow(Math.cos((u - .28) / .72 * Math.PI / 2), 1.12)), y = y0 - H * u;
    const dx = (eje ? eje(u) : 0) + incl * Math.pow(u, 1.4) * alto + vivo * ancho * (.15 * Math.pow(u, 1.3) * Math.sin(t * .0034 + fase - u * 4.2) + .06 * u * Math.sin(t * .0079 + fase * 1.7 - u * 7.5));
    iz.push([cx + dx - w, y]); if (i < N) de.push([cx + dx + w, y]);
  }
  return curva([...iz, ...de.reverse()]);
}
const CF = { cx: 180, y0: 184, alto: 138 };
/* separación, giro, alto y vida de cada llama (tú, él), inclinación hacia el centro y fusión */
const CF_Z = {
  pend: { sep: 58, giro: 0, a1: .3, a2: .3, v1: .4, v2: .4, i1: 0, i2: 0, fus: 0 }, 'solo-yo': { sep: 50, giro: 0, a1: .92, a2: .2, v1: 1, v2: .34, i1: .3, i2: 0, fus: 0 }, 'solo-el': { sep: 50, giro: 0, a1: .2, a2: .92, v1: .34, v2: 1, i1: 0, i2: -.3, fus: 0 },
  cruzado: { sep: 0, giro: 1, a1: 1, a2: 1, v1: 1, v2: 1, i1: 0, i2: 0, fus: 0 }, dual: { sep: 0, giro: .55, a1: 1, a2: 1, v1: 1, v2: 1, i1: 0, i2: 0, fus: 1 }, pausa: { sep: 40, giro: 0, a1: .42, a2: .42, v1: .62, v2: .62, i1: .06, i2: -.06, fus: 0 }, corte: { sep: 62, giro: 0, a1: .1, a2: .1, v1: .16, v2: .16, i1: 0, i2: 0, fus: 0 },
};
const CF_DICE = { pend: 'Ambos pendientes', 'solo-yo': 'En espera: ya cumpliste tú', 'solo-el': 'En espera: faltas tú', cruzado: 'Fuego Cruzado', dual: 'Fuego Dual', pausa: 'Pausa acordada', corte: 'Racha cortada' };
const CF_LENGUAS = [[-25, .74, 27, 0, 0], [25, .74, 27, 1.7, 1], [-13, .93, 32, 3.1, 1], [13, .93, 32, 4.4, 0], [0, 1.04, 34, 5.6, 1], [-4, .8, 30, .9, 0]];   // x, alto, ancho, fase, color (0 cian · 1 ámbar)

class CrossfireDuoWidget {
  constructor(el) {
    this.el = el; this.z = null; this.motas = []; this.prox = 0; const u = this.u = nid('cf'); el.classList.add('cf');
    const g = (id, a, b, c) => `<linearGradient id="${u}${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="46" y2="188"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    el.innerHTML = `<svg viewBox="70 14 220 190" role="img"><defs>${g('y', '#b9ecff', '#38bdf8', '#22d3ee')}${g('e', '#ffe2ae', '#f5a623', '#e5a94c')}${g('n', '#fffdf6', '#fff3da', '#ffe3b0')}
        <radialGradient id="${u}hy"><stop offset="0" stop-color="#38bdf8" stop-opacity=".42"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient><radialGradient id="${u}he"><stop offset="0" stop-color="#f5a623" stop-opacity=".4"/><stop offset="1" stop-color="#f5a623" stop-opacity="0"/></radialGradient><radialGradient id="${u}f"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff3da" stop-opacity=".8"/><stop offset="1" stop-color="#fff3da" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="cf-hy" rx="74" ry="80" cy="128" fill="url(#${u}hy)"/><ellipse class="cf-he" rx="74" ry="80" cy="128" fill="url(#${u}he)"/><path class="cf-suelo" d="M96 190H264"/>
      <g class="cf-cintas"><path class="c-y" fill="url(#${u}y)"/><path class="c-e" fill="url(#${u}e)"/><path class="c-y" fill="url(#${u}y)"/><path class="c-e" fill="url(#${u}e)"/></g>
      <g class="cf-dual">${CF_LENGUAS.map((l) => `<path fill="url(#${u}${l[4] ? 'e' : 'y'})"/>`).join('')}<path class="nuc" fill="url(#${u}n)"/></g>
      <g class="cf-brasa"><ellipse class="b-y" rx="17" ry="4.500" cy="188"/><ellipse class="b-e" rx="17" ry="4.500" cy="188"/></g><circle class="cf-flash" cx="180" cy="120" r="92" fill="url(#${u}f)"/>
      <path class="cf-escudo" d="M180 92l17 6v14c0 11-7 19-17 24-10-5-17-13-17-24V98zM174 108v12M186 108v12"/></svg><canvas aria-hidden="true"></canvas>`;
    this.svg = $('svg', el); this.p = $$('.cf-cintas path', el); this.d = $$('.cf-dual path', el); this.cintas = $('.cf-cintas', el); this.dual = $('.cf-dual', el); this.hy = $('.cf-hy', el); this.he = $('.cf-he', el); this.by = $('.b-y', el); this.be = $('.b-e', el);
    this.v = { ...CF_Z.corte }; this.r = Object.fromEntries(Object.keys(this.v).map((k) => [k, resorte(this.v[k], k === 'fus' ? 70 : 34, k === 'fus' ? 14 : 10.5, (x) => { this.v[k] = x; if (reducido()) this.dibujar(900); })]));
    this.latir = (t, dt) => this.paso(t, dt);
  }
  poner(z, texto = '') {
    const antes = this.z; this.z = z; this.el.dataset.z = z; this.svg.setAttribute('aria-label', `${CF_DICE[z]}. ${texto}`); Object.entries(CF_Z[z]).forEach(([k, v]) => this.r[k].ir(v));
    if (reducido()) { this.dibujar(900); return; }
    if (antes && antes !== z && (z === 'dual' || z === 'cruzado')) $('.cf-flash', this.el).animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: z === 'dual' ? .95 : .45, transform: 'scale(.8)', offset: .3 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: z === 'dual' ? 900 : 560, delay: 220, easing: 'ease-out' });
    LATEN.add(this.latir); arrancar();
  }
  /* una llama como cinta: con giro da vueltas alrededor del centro; lo que pasa por detrás se dibuja primero */
  cinta(t, lado) {
    const V = this.v, yo = lado < 0, a = yo ? V.a1 : V.a2, inc = yo ? V.i1 : V.i2, N = 34, H = CF.alto * a * (1 + .05 * Math.sin(t * .0046 + lado) + .025 * Math.sin(t * .011 + lado * 2)), an = mezcla(24 + 22 * a, 35, V.giro), lento = this.z === 'pend' || this.z === 'pausa' ? .45 : 1, L = [], sec = [[], []];
    for (let i = 0; i <= N; i++) {
      const u = i / N, f = t * .0021 + u * 7.4 + (yo ? 0 : Math.PI), w = an / 2 * (u < .24 ? .6 + .4 * Math.sin(u / .24 * Math.PI / 2) : Math.pow(Math.cos((u - .24) / .76 * Math.PI / 2), .95));
      const x = CF.cx + lado * V.sep + inc * Math.pow(u, 1.4) * H * .62 + V.giro * 25 * Math.pow(1 - u, .55) * (.45 + .55 * Math.sin(Math.min(1, u * 2.4) * Math.PI / 2)) * Math.sin(f) + (1 - V.giro * .6) * an * (.15 * Math.pow(u, 1.3) * Math.sin(t * .0034 * lento + lado * 1.6 - u * 4.2) + .05 * u * Math.sin(t * .008 * lento - u * 7));
      L.push([x - w, x + w, CF.y0 - H * u, V.giro < .3 ? 1 : Math.cos(f)]);
    }
    let ini = 0; for (let i = 1; i <= N; i++) { const s = L[i][3] >= 0, q = L[ini][3] >= 0; if (s !== q || i === N) { const T = L.slice(Math.max(0, ini - 1), Math.min(N, i + 1) + 1);   // cada tramo pisa un poco al vecino: así no se ve la costura
      sec[q ? 1 : 0].push(`M${T.map((p) => `${p[0].toFixed(1)} ${p[2].toFixed(1)}`).join('L')}L${T.reverse().map((p) => `${p[1].toFixed(1)} ${p[2].toFixed(1)}`).join('L')}Z`); ini = i; } }
    return [sec[0].join(''), sec[1].join('')];
  }
  dibujar(t) {
    const V = this.v, [y0, y1] = this.cinta(t, -1), [e0, e1] = this.cinta(t, 1), pul = .5 + .5 * Math.sin(t * .0018), ps = [y0, e0, y1, e1]; this.p.forEach((p, i) => { p.setAttribute('d', ps[i]); p.style.opacity = (i % 2 ? V.v2 : V.v1).toFixed(3); });
    this.cintas.style.opacity = clamp(1 - V.fus * 1.05, 0, 1).toFixed(3); this.dual.style.opacity = clamp(V.fus, 0, 1).toFixed(3);
    if (V.fus > .01) { const k = .7 + .3 * V.fus; CF_LENGUAS.forEach(([x, a, w, f], i) => this.d[i].setAttribute('d', lenguaD(t * 1.15, { cx: CF.cx + x * k, y0: CF.y0, alto: CF.alto * a * k, ancho: w, fase: f, incl: -x * .0036, vivo: 1.25 }))); this.d[CF_LENGUAS.length].setAttribute('d', lenguaD(t * 1.2, { cx: CF.cx, y0: CF.y0, alto: CF.alto * .6 * k, ancho: 25, fase: 2.2 })); }
    const x1 = CF.cx - V.sep, x2 = CF.cx + V.sep; this.hy.setAttribute('cx', x1 - 10 * V.fus); this.he.setAttribute('cx', x2 + 10 * V.fus); this.hy.style.opacity = (V.a1 * V.v1 * (.7 + .3 * pul)).toFixed(3); this.he.style.opacity = (V.a2 * V.v2 * (.7 + .3 * (1 - pul))).toFixed(3); this.by.setAttribute('cx', x1 - 5 * V.giro); this.be.setAttribute('cx', x2 + 5 * V.giro); this.by.style.opacity = (.25 + .6 * V.v1 * (.7 + .3 * pul)).toFixed(3); this.be.style.opacity = (.25 + .6 * V.v2 * (.7 + .3 * pul)).toFixed(3);
  }
  paso(t, dt) { if (!this.el.isConnected) { LATEN.delete(this.latir); return; } if (!this.el.offsetParent) return; this.dibujar(t); this.flotar(t, dt); }
  /* pocas motas de los dos colores; el lienzo no recibe toques */
  flotar(t, dt) {
    const cv = $('canvas', this.el), w = cv.offsetWidth, h = cv.offsetHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const cada = { dual: 110, cruzado: 170, 'solo-yo': 420, 'solo-el': 420 }[this.z]; if (cada && t > this.prox) { this.prox = t + cada * (.6 + Math.random() * .8); const e = this.z === 'solo-yo' ? 0 : this.z === 'solo-el' ? 1 : Math.random() < .5 ? 1 : 0; this.motas.push({ x: CF.cx + (e ? 1 : -1) * this.v.sep + (Math.random() - .5) * 44, y: 176 - Math.random() * 30, vx: (Math.random() - .5) * 12, vy: -(24 + Math.random() * 40), t: 0, d: 1 + Math.random() * 1.3, r: .7 + Math.random() * 1.1, e }); }
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); if (!this.motas.length) return; const s = Math.min(w / 220, h / 190), ox = (w - 220 * s) / 2 - 70 * s, oy = (h - 190 * s) / 2 - 14 * s; this.motas = this.motas.filter((p) => (p.t += dt) < p.d);
    this.motas.forEach((p) => { p.x += (p.vx + Math.sin(t * .004 + p.r * 9) * 9) * dt; p.y += p.vy * dt; g.globalAlpha = Math.sin(Math.PI * p.t / p.d) * .85; g.fillStyle = p.e ? '#ffc76a' : '#8fe0ff'; g.beginPath(); g.arc(ox + p.x * s, oy + p.y * s, p.r * s, 0, 7); g.fill(); }); g.globalAlpha = 1;
  }
}
