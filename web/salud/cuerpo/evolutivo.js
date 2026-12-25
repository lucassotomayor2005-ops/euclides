'use strict';
/* ============================================================
   CuerpoEvolutivo — la constancia acumulada del Trío (entreno + nutrición + pasos) como una silueta que cambia
   5 etapas interpoladas: cada una es una lista de medidas (medio ancho en cada altura) y todo lo demás se dibuja con ellas.
   Uso:  const c = new CuerpoEvolutivo(el);  c.poner(3.4, { silueta: 'A', aura: true, trio: false });
   ============================================================ */
const ETAPAS = ['Base', 'Adaptación', 'Definición', 'Atleta', 'Élite'];
const ETAPA_PTS = [0, 14, 28, 44, 62];   // >>> puntos de constancia para llegar a cada etapa (un Trío completo suma 3 por día)
/* medidas por etapa: cuello, hombro, pecho, costilla, cintura, cadera, muslo, rodilla, gemelo, tobillo · brazo, antebrazo, muñeca · erguido */
const MEDIDAS = {
  A: [
    [11, 35, 35, 36.5, 38, 36.5, 35, 25.5, 25, 18.5, 8.2, 6.6, 4.6, 0],
    [11, 38, 35.5, 34.5, 34, 34, 33.5, 25, 25, 18, 8, 6.5, 4.5, 1.2],
    [11.3, 42, 37, 33.5, 29, 31.5, 33, 24.5, 25.5, 17.6, 8.3, 6.6, 4.4, 2.2],
    [12, 45.5, 39.5, 33.5, 26.5, 30, 33.5, 24.5, 26.3, 17.4, 9.2, 7.2, 4.5, 3],
    [12.8, 48.5, 41.5, 34, 26, 30, 34.3, 24.8, 27, 17.4, 10.2, 7.8, 4.6, 3.4]],
  B: [
    [9.5, 31, 32.5, 32.5, 34, 39, 37, 25.5, 24.5, 18, 7.4, 5.9, 4.1, 0],
    [9.3, 33, 32.5, 30, 29.5, 37, 35.5, 25, 24.5, 17.6, 7, 5.7, 4, 1.2],
    [9.4, 35.5, 32.5, 28.5, 25.5, 34.8, 34.3, 24.5, 24.8, 17.2, 7, 5.7, 3.9, 2.2],
    [9.8, 38, 33.5, 28.5, 23.8, 33.6, 34.2, 24.4, 25.2, 17, 7.5, 6, 3.9, 3],
    [10.2, 40, 34.5, 28.8, 23.3, 33.4, 34.6, 24.6, 25.6, 17, 8.1, 6.4, 4, 3.4]],
};
/* curva suave que pasa por todos los puntos (Catmull-Rom a Bézier) */
function curva(ps, cerrada = true) {
  const n = ps.length, p = (i) => cerrada ? ps[(i + n) % n] : ps[clamp(i, 0, n - 1)]; let d = `M${ps[0][0].toFixed(1)} ${ps[0][1].toFixed(1)}`;
  for (let i = 0; i < (cerrada ? n : n - 1); i++) { const a = p(i - 1), b = p(i), c = p(i + 1), e = p(i + 2); d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
  return d + (cerrada ? 'Z' : '');
}
function figura(e, tipo = 'A') {
  const L = MEDIDAS[tipo] || MEDIDAS.A, i = clamp(Math.floor(e) - 1, 0, 3), u = clamp(e - 1 - i, 0, 1), m = L[i].map((v, j) => mezcla(v, L[i + 1][j], u));
  const [cu, ho, pe, co, ci, ca, mu, ro, ge, to, br, an, mn, er] = m, X = 100, y0 = 4 - er * .6;   // erguido: sube hombros y cabeza
  const der = [[cu * .92, 48 + y0], [cu, 57 + y0], [ho * .62, 63 + y0], [ho * .93, 69 + y0], [pe, 88 + y0], [co, 108], [ci, 130], [ca * .96, 148], [ca, 160], [mu, 182], [ro, 214], [ro - .6, 224], [ge, 243], [to + 1, 270], [to, 283], [to + 3, 290], [to + 3.5, 294], [to - 8, 294], [to - 9.5, 283], [to - 10.5, 268], [ge - 15.5, 242], [ro - 14.5, 222], [mu - 27.5, 190], [2.2, 167]];
  const cuerpo = [...der.map(([x, y]) => [X + x, y]), ...der.slice().reverse().map(([x, y]) => [X - x, y])];
  const brazo = (s) => { const hx = ho * .93, q = [[hx - 4, 65 + y0], [hx + br * .52, 68 + y0], [hx + br * .98, 78 + y0], [hx + br * 1.02, 95 + y0], [hx + br * .84 + 1, 113], [hx + an * 1.28 + 2, 126], [hx + an * 1.05 + 3, 146], [hx + mn + 4.5, 161], [hx + mn + 5.4, 170], [hx + 6.4, 179], [hx + 2.6, 177], [hx + 3, 166], [hx - mn + 4.6, 159], [hx - an * .7 + 3, 142], [hx - an * .82 + 1.4, 124], [hx - br * .8 - .4, 108], [hx - br - 1, 92 + y0], [hx - br * 1.1 - 2, 80 + y0]]; const P = q.map(([x, y]) => [X + s * x, y]); return { todo: curva(P), canto: curva([[X + s * (hx - 9), 64.500 + y0], ...P.slice(0, 9)], false) }; };
  const l = [];   // líneas musculares: siguen las medidas, aparecen con la etapa
  const par = (f, desde, peso = 1) => { [1, -1].forEach((s) => l.push([curva(f.map(([x, y]) => [X + s * x, y]), false), desde, peso])); };
  par([[1.5, 91 + y0], [pe * .45, 96 + y0], [pe * .82, 90 + y0], [pe * .97, 80 + y0]], 2.1, 1.2);   // pecho
  par([[ho * .58, 66 + y0], [ho * .74, 77 + y0], [ho * .82, 90 + y0]], 2.6);                       // deltoide
  par([[ci * .56, 104], [ci * .5, 122], [ci * .46, 142], [ci * .28, 156]], 2.8);                    // borde del recto abdominal
  par([[ci * .98, 128], [ca * .72, 146], [ca * .3, 163]], 2.7, 1.1);                                // oblicuo
  l.push([`M${X} ${100 + y0}V154`, 2.4, 1]); [110, 122, 134].forEach((y, k) => par([[1, y], [ci * .48, y - 1.4]], 3.2 + k * .15, .9));
  par([[mu * .62, 172], [mu * .72, 192], [ro * .74, 208]], 2.9); par([[mu * .36, 188], [ro * .5, 204], [ro * .62, 212]], 3.4, .9);   // cuádriceps
  par([[ge * .74, 230], [ge * .6, 244], [ge * .66, 256]], 3.3, .9);                                  // gemelo
  par([[ho * .93 + br * .25, 84 + y0], [ho * .93 + br * .45, 96 + y0], [ho * .93 + br * .2, 107]], 3, .9);   // bíceps
  const bs = [brazo(1), brazo(-1)]; return { y0, cuerpo: curva(cuerpo), brazos: bs.map((b) => b.todo), cantos: bs.map((b) => b.canto), piernas: [1, -1].map((s) => curva(der.slice(7, 15).map(([x, y]) => [X + s * x, y]), false)), lineas: l, ho: ho + br };
}

class CuerpoEvolutivo {
  constructor(el, { mini = false } = {}) {
    this.el = el; this.e = 1; this.o = {}; this.rayos = []; this.prox = 0; const u = this.u = nid('ce'); el.classList.add('ce'); if (mini) el.classList.add('ce-mini');
    el.innerHTML = `<canvas class="ce-aura" aria-hidden="true"></canvas><svg viewBox="22 0 156 302" role="img"><defs>
        <linearGradient id="${u}p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
      <g class="ce-borde"></g><g class="ce-piel" fill="url(#${u}p)"></g><g class="ce-luz"></g><g class="ce-lin"></g></svg>`;
    this.cv = $('.ce-aura', el); this.res = resorte(1, 60, 15.5, (x) => this.dibujar(x)); this.latir = (t, dt) => this.vivo(t, dt);
    this.dibujar(1);
  }
  poner(etapa, { silueta = 'A', aura = true, trio = false } = {}) {
    const cambia = silueta !== this.o.silueta; this.o = { silueta, aura, trio }; this.meta = etapa;
    const on = aura && (etapa >= 4.98 || trio); this.el.dataset.aura = on ? '1' : '0'; this.on = on;
    $('svg', this.el).setAttribute('aria-label', `Cuerpo evolutivo, etapa ${Math.floor(etapa)} de 5: ${ETAPAS[clamp(Math.floor(etapa), 1, 5) - 1]}${on ? ', con aura' : ''}`);
    if (cambia) this.dibujar(this.e);
    this.res.ir(etapa);
    if (on && !reducido()) { LATEN.add(this.latir); arrancar(); } else { LATEN.delete(this.latir); this.quieta(); }
  }
  dibujar(e) {
    this.e = e; const f = this.f = figura(e, this.o.silueta), partes = [f.cuerpo, ...f.brazos], cab = `<ellipse cx="100" cy="${(31 + f.y0).toFixed(1)}" rx="${this.o.silueta === 'B' ? 12.6 : 13.2}" ry="16.500"/>`;
    const todo = partes.map((d) => `<path d="${d}"/>`).join('') + cab;
    $('.ce-borde', this.el).innerHTML = todo; $('.ce-piel', this.el).innerHTML = todo;
    $('.ce-lin', this.el).innerHTML = f.lineas.map(([d, desde, p]) => { const a = clamp((e - desde) / 1.1, 0, 1); return a > .02 ? `<path d="${d}" style="opacity:${(a * .85).toFixed(2)};stroke-width:${p}"/>` : ''; }).join('');
    /* luz de borde desde la etapa 3: cian a un lado, ámbar al otro */
    const luz = clamp((e - 3) / 1.2, 0, 1); $('.ce-luz', this.el).innerHTML = luz > .02 ? `<g style="opacity:${(luz * .9).toFixed(2)}"><path class="l1" d="${f.cantos[0]}"/><path class="l2" d="${f.cantos[1]}"/><path class="l1" d="${f.piernas[0]}"/><path class="l2" d="${f.piernas[1]}"/></g>` : '';
    this.el.style.setProperty('--ev', clamp((e - 1) / 4, 0, 1).toFixed(3));
  }
  lienzo() { const cv = this.cv, w = cv.offsetWidth, h = cv.offsetHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return null; if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
  capas(g, w, h, t) {   // aura en tres capas: el mismo cuerpo, cada vez más ancho y difuso
    const s = Math.min(w / 156, h / 302) * .9; g.save(); g.translate(w / 2, h / 2); g.scale(s, s); g.translate(-100, -151);
    const p = new Path2D(this.f.cuerpo); this.f.brazos.forEach((b) => p.addPath(new Path2D(b))); const c = new Path2D(); c.ellipse(100, 31 + this.f.y0, 13, 16.5, 0, 0, 7); p.addPath(c); g.lineJoin = 'round';
    [[30, '0,217,245', .05], [18, '0,245,160', .085], [8, '170,255,235', .16]].forEach(([a, col, al], i) => { const q = 1 + .22 * Math.sin(t / 520 + i * 1.7); g.lineWidth = a * q; g.strokeStyle = `rgba(${col},${al * (.8 + .3 * Math.sin(t / 700 + i))})`; g.stroke(p); });
    g.restore(); return s;
  }
  quieta() { const l = this.lienzo(); if (l && this.on) this.capas(l.g, l.w, l.h, 0); }
  vivo(t, dt) {
    if (!this.el.isConnected || !this.on) { LATEN.delete(this.latir); return; }
    if (!this.el.offsetParent) return;
    const l = this.lienzo(); if (!l) return; const { g, w, h } = l, s = this.capas(g, w, h, t);
    if (t > this.prox) { this.prox = t + 380 + Math.random() * 900; const lado = Math.random() < .5 ? 1 : -1, y = 70 + Math.random() * 150; let x = 100 + lado * (this.f.ho + 3), yy = y; const pts = [[x, yy]]; for (let i = 0; i < 6; i++) { x += lado * (2 + Math.random() * 5) * (i % 2 ? -.4 : 1); yy += 6 + Math.random() * 9; pts.push([x, yy]); } this.rayos.push({ pts, t: 0 }); }
    this.rayos = this.rayos.filter((r) => (r.t += dt) < .24);
    g.save(); g.translate(w / 2, h / 2); g.scale(s, s); g.translate(-100, -151); g.lineJoin = 'round'; g.lineCap = 'round';
    this.rayos.forEach((r) => { const a = r.t < .05 || (r.t > .09 && r.t < .14) ? 1 : 1 - r.t / .24; [[3.6, `rgba(0,217,245,${a * .28})`], [1.1, `rgba(225,255,250,${a})`]].forEach(([lw, c]) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); r.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }); });
    g.restore();
  }
}
/* puntos de constancia: lo que suma el Trío cada día desde el inicio, hasta el día que se mira */
const puntosEvo = (k = VER) => enDias(k).reduce((s, x) => s + trio(x).n, 0);
function etapaDe(p) { for (let i = 4; i >= 1; i--) if (p >= ETAPA_PTS[i]) return i === 4 ? 5 : i + 1 + (p - ETAPA_PTS[i]) / (ETAPA_PTS[i + 1] - ETAPA_PTS[i]); return 1 + p / ETAPA_PTS[1]; }
