'use strict';
/* ============================================================
   Monito — el escalador de la montaña de hoy, hecho de puntos sobre la Cordillera (27-dic)
   · pasos del día: a qué altura llega (la bandera de la cumbre es la meta)   · motor de nutrición: velocidad y marcha con que sube
   · peso corporal: tamaño de la mochila                                      · entreno de hoy: hecho, sigue escalando; sin hacer, se acuesta en una saliente
   Uso:  m.poner({ f: .72, kmh: 163, marcha: 5, kg: 74.6, activo: true });   m.entrada();   // parte otra vez desde la base
   Se arma con cápsulas (como los animales) y se pasa a una trama pareja en cada cuadro: por eso siempre se ve de puntos redondos
   ============================================================ */
const MO = { piel: '#a8683f', atras: '#7c4a2d', cara: '#f6dcb8', oreja: '#e8a98a', ojo: '#15181d', bolso: '#e4573d', bolsillo: '#ffb066', rollo: '#f3e6cf', correa: '#8c2f22', roca: '#67717e', borde: '#0a0d12', tela: '#ff6a55', oro: '#ffcf5c' };
const MO_C = Object.fromEntries(Object.entries(MO).map(([k, h]) => [k, cdHex(h)])), MO_E = 1.1;   // colores y lado de la trama, en unidades del dibujo (de pie mide 27)
const moMochila = (kg) => clamp((kg - 45) / 70, 0, 1);   // de 45 a 115 kg

class Monito {
  constructor(c) { this.c = c; this.o = { f: 0, kmh: 0, marcha: 0, kg: 70, activo: true }; this.s = 0; this.v = 0; this.fi = 0; this.esp = 1.1; this.u = 0; this.w = 0; this.b = null; this.t = 0; this.P = []; this.pista = null; this.hp = -1; }
  poner(o) { this.o = o; if (this.b === null) this.b = moMochila(o.kg); if (reducido()) this.fijar(); }
  fijar() { const o = this.o; this.s = o.f; this.v = 0; this.b = moMochila(o.kg); this.u = o.activo ? 0 : 1; this.w = o.activo && o.f >= 1 ? 1 : 0; this.P = []; }
  entrada(espera = .45) { if (reducido()) { this.fijar(); return; } this.s = this.v = this.u = this.w = 0; this.esp = espera; this.P = []; this.c.despertar(); }
  /* el camino: de la falda izquierda a la cumbre real de la montaña de hoy, medido por altura para que la mitad de la meta sea la mitad de la subida */
  medir() {
    const c = this.c; if (!c.w || !c.o) return; const D = c.G[3], x6 = c.xDia(6); let m = -1, X = x6, Y = CD_FILA; this.hp = c.H[20];
    for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) { const x = x6 + i * D * .045, y = CD_FILA + j * .018, h = c.relieve(x, y); if (h > m) { m = h; X = x; Y = y; } }
    const par = c.par; c.par = 0; const L = []; let alto = 1e9; for (let i = 0; i <= 60; i++) { const t = i / 60, x = mezcla(x6 - 1.5 * D, X, t) - Math.sin(t * Math.PI) * D * .12, y = mezcla(.1, Y, t ** .9), q = c.proy(x, y, c.relieve(x, y)); alto = Math.min(alto, q[1]); L.push([q[0], alto, y]); } this.asta = c.proy(X + D * .3, Y, c.relieve(X + D * .3, Y)); c.par = par;
    const a = L[0][1], b = L[60][1]; this.pista = L.map(([x, y, z]) => [x, y, z, (a - y) / (a - b)]); this.k = clamp(D * .52, 42, 84) / 27; this.largo = Math.hypot(L[60][0] - L[0][0], a - b);
  }
  en(s) { const L = this.pista; let i = 1; while (i < 60 && L[i][3] < s) i++; const p = L[i - 1], q = L[i], u = clamp((s - p[3]) / Math.max(1e-4, q[3] - p[3]), 0, 1), z = mezcla(p[2], q[2], u); return [mezcla(p[0], q[0], u) + this.c.par * (z - CD_FILA) * 15, mezcla(p[1], q[1], u)]; }
  paso(dt) {
    const o = this.o; if (!this.pista || Math.abs(this.hp - this.c.H[20]) > .004) this.medir(); if (!this.pista) return; this.t += dt; if (this.esp > 0) { this.esp -= dt; return; }
    const k = o.kmh / 200, falta = o.f - this.s, lejos = Math.abs(falta) > .004, vm = .065 + .36 * k ** 1.25 + .01 * o.marcha, ac = .2 + 1.2 * k;   // km/h y marcha: la velocidad tope y el pique
    if (lejos && this.u < .35) { const tope = Math.min(vm, Math.sqrt(2 * (ac + .3) * Math.abs(falta))) * Math.sign(falta); this.v += clamp(tope - this.v, -ac * 3 * dt, ac * dt); this.s = clamp(this.s + this.v * dt, 0, 1); if ((o.f - this.s) * falta <= 0) { this.s = o.f; this.v = 0; } } else if (!lejos) { this.s = o.f; this.v = 0; }
    const va = Math.abs(this.v) * this.largo / (27 * this.k); this.fi += dt * (lejos ? clamp(3.5 + va * 7.5, 3.5, 24) : 2.1 + 1.6 * k) * (this.v < 0 ? -1 : 1);
    const ac2 = (x, m, r) => x + clamp(m - x, -dt / r, dt / r); this.u = ac2(this.u, !lejos && !o.activo ? 1 : 0, .55); this.w = ac2(this.w, !lejos && o.activo && o.f >= 1 ? 1 : 0, .4); this.b += (moMochila(o.kg) - this.b) * (1 - Math.exp(-dt * 11));
    /* polvo en los pies: más mientras más rápido va */
    if (lejos && va > .8 && Math.random() < dt * va * 13) { const [x, y] = this.en(this.s); this.P.push({ x: x - 4 * this.k, y: y - Math.random() * 3, vx: -14 - Math.random() * 26 * Math.min(2, va), vy: -8 - Math.random() * 16, t: 0, r: .8 + Math.random() * 1.1 }); }
    this.P = this.P.filter((p) => { p.t += dt; p.vy += 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < .6; });
  }
  /* las cápsulas [x0, y0, x1, y1, radio, radio final, color], de atrás hacia adelante */
  figura() {
    const f = this.fi, t = this.t, e = (x) => x * x * (3 - 2 * x), u = e(this.u), w = e(this.w), q = (a, b, c) => a.map((v, i) => mezcla(mezcla(v, b[i], u), c[i], w)), S = Math.sin, K = Math.cos, L = [], res = S(t * 1.9) * .3, sa = S(t * 7) * 1.5;
    const H = q([-2, -8.6 + .5 * S(2 * f)], [-3.6, -2.9], [-1.2, -9.2]), N = q([2.7, -15.4 + .4 * S(2 * f + 1)], [4.4, -3.5], [.3, -17]), C = q([6.4, -19.4 + .5 * S(2 * f + .6)], [9.4, -6.6 - res * .3], [2.5, -21.6]), [an] = q([-.12 + .08 * S(f)], [-1.05], [-.25]);
    const m1 = q([8.6 + 1.7 * K(f), -14.2 - 4.8 * S(f)], [.6, -6.1 - res], [8.4 + sa, -28 + Math.abs(sa) * .4]), m2 = q([8.2 + 1.7 * K(f + Math.PI), -14.2 - 4.8 * S(f + Math.PI)], [10.6, -3], [-4.6, -10.5]), p1 = q([.8 + 4.4 * K(f + Math.PI), -Math.max(0, 3.2 * S(f + Math.PI))], [-12.6, -1], [2.4, 0]), p2 = q([.8 + 4.4 * K(f), -Math.max(0, 3.2 * S(f))], [-9.4, -.9], [-2.8, 0]);
    const codo = (a, b, l, g) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || .01, l * 1.98), h = Math.sqrt(l * l - d * d / 4); return [(a[0] + b[0]) / 2 - dy / d * h * g, (a[1] + b[1]) / 2 + dx / d * h * g]; };
    const cap = (a, b, r, r2, c) => L.push([a[0], a[1], b[0], b[1], r, r2, c]), miembro = (a, b, l, g, r, c, c2) => { const m = codo(a, b, l, g); cap(a, m, r, r * .86, c); cap(m, b, r * .86, r * .78, c); cap(b, [b[0] + 1.1, b[1] - .1], r * .95, r * .8, c2); };
    /* cola */
    { let a = [H[0] - .8, H[1] + .6], g = mezcla(2.5, 3.5, u); for (let i = 0; i < 7; i++) { const b = [a[0] + K(g) * 2.1, Math.min(a[1] + S(g) * 2.1, -.6)]; cap(a, b, .95, .9, 'atras'); a = b; g += mezcla(.42, -.3, u) + .1 * S(t * 2.2 + i * .7 + f * .5); } }
    miembro(N, m2, mezcla(5.2, 4.4, u), -1, 1.25, 'atras', 'atras'); miembro(H, p2, 5, mezcla(-1, -1, u), 1.55, 'atras', 'atras');
    /* mochila: el peso la hace más ancha, más alta y con más bulto */
    { const B = this.b, r = 2.2 + 3.7 * B, l = 2.6 + 5 * B, dx = N[0] - H[0], dy = N[1] - H[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, M0 = [(H[0] + N[0]) / 2 + uy * (r + 1.3) + ux * (.8 + B), (H[1] + N[1]) / 2 - ux * (r + 1.3) + uy * (.8 + B)], M = [mezcla(M0[0], 11.6 + r * .5, u), mezcla(M0[1], -r, u)], vx = mezcla(ux, .25, u), vy = mezcla(uy, -.97, u), l2 = mezcla(l, l * .55, u);
      cap([M[0] - vx * l2 / 2, M[1] - vy * l2 / 2], [M[0] + vx * l2 / 2, M[1] + vy * l2 / 2], r, r * .94, 'bolso'); const T = [M[0] + vx * (l2 / 2 + r + .3), M[1] + vy * (l2 / 2 + r + .3)]; cap([T[0] + vy * r * .55, T[1] - vx * r * .55], [T[0] - vy * r * .55, T[1] + vx * r * .55], 1.15 + .5 * B, 1.15 + .5 * B, 'rollo');
      const pz = [M[0] + uy * r * .42 * (1 - u) - vx * l2 * .22, M[1] - ux * r * .42 * (1 - u) - vy * l2 * .22 + u * r * .2]; cap([pz[0] - vx * r * .3, pz[1] - vy * r * .3], [pz[0] + vx * r * .3, pz[1] + vy * r * .3], r * .42, r * .42, 'bolsillo'); }
    cap(H, N, 3.1 + res * .15 * u, 2.5, 'piel'); cap([H[0] + 1.3 * (1 - u), H[1] - .6 - 1 * u], [N[0] + .9 * (1 - u), N[1] + 1.4 * (1 - u) - .9 * u], 1.5, 1.2, 'cara'); miembro(H, p1, 5, mezcla(-1, -1, u), 1.7, 'piel', 'cara');
    { const c = K(an), s = S(an), R = (x, y) => [C[0] + x * c - y * s, C[1] + x * s + y * c], pt = (x, y, x2, y2, r, r2, k) => cap(R(x, y), R(x2, y2), r, r2, k); pt(-3.7, -.6, -3.7, -.6, 2.1, 2.1, 'piel'); pt(-3.7, -.6, -3.7, -.6, 1.05, 1.05, 'oreja'); pt(0, 0, 0, 0, 4.3, 4.3, 'piel'); pt(1.7, -.9, 1.9, .6, 2.1, 2.2, 'cara'); pt(2.6, 1.7, 3.7, 1.8, 2, 1.7, 'cara'); this.ojo = R(2.3, -.9); this.nariz = R(5, 1); this.boca = this.w > .5 ? R(3.6, 2.7) : null; }
    cap([N[0] - 1.6 * (1 - u), N[1] - .4], [mezcla(H[0], N[0], .35) + .8, mezcla(H[1], N[1], .35)], .55, .55, 'correa'); miembro(N, m1, mezcla(5.2, 4.2, u), mezcla(-1, 1, w), 1.4, 'piel', 'cara');
    if (u > .01) [[14, 1.4, 1.3, 1], [11.5, 3.6, 1.4, 2.5], [7, 5.8, 1.4, 4], [3, 8, 1.2, 3]].forEach(([l, y, r, m]) => L.unshift([(m - l) * u, y, (m + l) * u, y, r * u, r * u, 'roca'])); return { L, giro: -.36 * (1 - u) * (1 - w) };
  }
  dibujar(p) {
    const c = this.c; if (!this.pista) { this.medir(); if (!this.pista) return; } const al = clamp(c.fo * 2 - 1, 0, 1), k = this.k; if (al <= 0) return;
    /* la bandera de la meta */
    { const [x, y] = this.asta, e = k * .92, C = this.o.f >= 1 ? MO_C.oro : MO_C.tela, W = [1, 1, 1], M = []; for (let i = 0; i < 31; i++) M.push([0, -i, W]); for (let j = 0; j < 6; j++) for (let i = 1; i < 11 - Math.abs(j - 2.5) * .7; i++) M.push([i, -30 + j + Math.sin(this.t * 4.2 - i * .75) * i * .1, C]); M.forEach(([a, b]) => p(x + a * e, y + 3 + b * e, e * .86, .8 * al, MO_C.borde)); M.forEach(([a, b, q], i) => p(x + a * e, y + 3 + b * e, e * .47, al, q.map((v) => v * (i < 31 ? .92 : .86 + .16 * Math.sin(this.t * 4.2 - a * .75))))); }
    this.P.forEach((o) => p(o.x, o.y, o.r * (1 + o.t), (1 - o.t / .6) * .75, CD_ESPUMA));
    const [sx0, sy0] = this.en(this.s), sx = sx0 - 5 * k * this.u, sy = sy0 + 1.5, { L, giro } = this.figura(), cg = Math.cos(giro), sg = Math.sin(giro), G = (x, y) => [x * cg - y * sg, x * sg + y * cg]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    L.forEach((q) => { const [a, b] = G(q[0], q[1]), [d, e] = G(q[2], q[3]), r = Math.max(q[4], q[5]); q[0] = a; q[1] = b; q[2] = d; q[3] = e; x0 = Math.min(x0, a - r, d - r); x1 = Math.max(x1, a + r, d + r); y0 = Math.min(y0, b - r, e - r); y1 = Math.max(y1, b + r, e + r); });
    const E = MO_E, i0 = Math.floor(x0 / E) - 1, i1 = Math.ceil(x1 / E) + 1, j0 = Math.floor(y0 / E) - 1, j1 = Math.ceil(y1 / E) + 1, n = i1 - i0 + 1, m = j1 - j0 + 1, Z0 = new Array(n * m).fill(null);
    for (let j = 1; j < m - 1; j++) for (let i = 1; i < n - 1; i++) { const x = (i + i0) * E, y = (j + j0) * E; for (let h = L.length - 1; h >= 0; h--) { const q = L[h], dx = q[2] - q[0], dy = q[3] - q[1], D2 = dx * dx + dy * dy, u = D2 ? clamp(((x - q[0]) * dx + (y - q[1]) * dy) / D2, 0, 1) : 0, a = x - q[0] - dx * u, b = y - q[1] - dy * u, r = Math.max(.55, q[4] + (q[5] - q[4]) * u); if (a * a + b * b <= r * r) { const l = .92 - .2 * b / r - .1 * a / r; Z0[j * n + i] = MO_C[q[6]].map((v) => Math.min(1, v * l)); break; } } }
    const marca = (o, col) => { if (!o) return; const [x, y] = G(...o), i = Math.round(x / E) - i0, j = Math.round(y / E) - j0; if (Z0[j * n + i]) Z0[j * n + i] = col; }; if (this.u > .75) { const [ox, oy] = this.ojo; marca([ox - .6, oy], MO_C.atras); marca([ox + .6, oy], MO_C.atras); } else marca(this.ojo, MO_C.ojo); marca(this.nariz, MO_C.atras); marca(this.boca, MO_C.correa);
    /* primero la sombra que lo recorta del cerro; encima, sus puntos */
    const px = (i) => sx + (i + i0) * E * k, py = (j) => sy + (j + j0) * E * k; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * n + i; if (Z0[q] || (i && Z0[q - 1]) || (i < n - 1 && Z0[q + 1]) || (j && Z0[q - n]) || (j < m - 1 && Z0[q + n])) p(px(i), py(j), E * k * .82, .94 * al, MO_C.borde); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = Z0[j * n + i]; if (q) p(px(i), py(j), E * k * .49, al, q); }
    /* dormido: tres zetas de puntos que suben */
    if (this.u > .9 && !reducido()) for (let z = 0; z < 3; z++) { const u = (this.t * .28 + z / 3) % 1, e = k * (.55 + .35 * u), x = sx + (13 + 9 * u + Math.sin(u * 5 + z) * 1.5) * k, y = sy - (13 + 17 * u) * k; [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3]].forEach(([a, b]) => p(x + a * e * 1.1, y + b * e * 1.1, e * .5, Math.sin(u * Math.PI) * al, CD_ESPUMA)); }
  }
}
