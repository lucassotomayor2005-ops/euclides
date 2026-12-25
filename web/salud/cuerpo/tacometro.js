'use strict';
/* ============================================================
   NutritionGaugeWidget — velocímetro de la racha de nutrición (SVG + canvas para las chispas)
   Uso:  const g = new NutritionGaugeWidget(el);  g.poner('boost' | 'cruiser' | 'stalled', { dias: 8, sim: false });
   >>> COLORES: variables --tc-* en cuerpo.css.   >>> VELOCIDADES por estado: VEL, aquí abajo.
   ============================================================ */
const VEL = { boost: 200, cruiser: 100, stalled: 0 };
const TC = { cx: 130, cy: 124, r: 98, a0: 150, barrido: 240, max: 200 };
const NOMBRE_NUT = { boost: 'BOOST', cruiser: 'CRUISER', stalled: 'STALLED' };
const DICE_NUT = { boost: 'Meta exacta', cruiser: 'Rango aceptable', stalled: 'Frenada' };

class NutritionGaugeWidget {
  constructor(el, { compacto = false } = {}) {
    this.el = el; this.v = 0; this.estado = null; this.chispas = []; this.fase = null; this.t0 = 0; this.uid = nid('tc');
    const ang = (v) => (TC.a0 + TC.barrido * v / TC.max) * Math.PI / 180, pt = (r, v) => `${(TC.cx + r * Math.cos(ang(v))).toFixed(2)} ${(TC.cy + r * Math.sin(ang(v))).toFixed(2)}`;
    const arco = (r, a, b) => `M${pt(r, a)}A${r} ${r} 0 ${(b - a) / TC.max * TC.barrido > 180 ? 1 : 0} 1 ${pt(r, b)}`;
    this.ang = ang; let marcas = '';
    for (let v = 0; v <= 200; v += 5) { const g = v % 20 === 0, m = v % 10 === 0; marcas += `<path class="${g ? 'g' : m ? 'm' : 'c'}${v >= 180 ? ' rojo' : ''}" d="M${pt(88, v)}L${pt(g ? 78 : m ? 82 : 84.5, v)}"/>`; }
    const nums = [0, 40, 80, 120, 160, 200].map((v) => { const [x, y] = pt(65, v).split(' '); return `<text x="${x}" y="${+y + 4}" text-anchor="middle">${v}</text>`; }).join('');
    const rpm = Array.from({ length: 9 }, (_, i) => `<path d="M${pt(46, i * 25)}L${pt(42, i * 25)}"${i >= 7 ? ' class="rojo"' : ''}/>`).join('') + [0, 4, 8].map((n) => { const [x, y] = pt(33, n * 25).split(' '); return `<text x="${x}" y="${+y + 3.5}" text-anchor="middle">${n ? `${n}.000` : 0}</text>`; }).join('');
    el.classList.add('tc'); if (compacto) el.classList.add('tc-c');
    el.innerHTML = `<div class="tc-dial" role="img"><svg viewBox="20 12 220 202" aria-hidden="true"><defs>
        <linearGradient id="${this.uid}a" gradientUnits="userSpaceOnUse" x1="32" y1="0" x2="228" y2="0"><stop offset="0" style="stop-color:var(--tc-a)"/><stop offset=".6" style="stop-color:var(--tc-b)"/><stop offset="1" style="stop-color:var(--tc-c)"/></linearGradient>
        <radialGradient id="${this.uid}f"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffe2a8" stop-opacity=".9"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient></defs>
      <g class="tc-cuerpo"><path class="tc-freno" d="${arco(TC.r + 8, 0, 200)}"/><path class="tc-pista" d="${arco(TC.r, 0, 200)}"/>
        <g class="tc-luz"><path class="tc-arco" pathLength="200" d="${arco(TC.r, 0, 200)}" stroke="url(#${this.uid}a)" stroke-dasharray="0 400"/><path class="tc-brillo" pathLength="200" d="${arco(TC.r, 0, 200)}" stroke-dasharray="16 400"/></g>
        <g class="tc-marcas">${marcas}</g><g class="tc-nums">${nums}</g><g class="tc-rpm">${rpm}<text class="u" x="${TC.cx}" y="${TC.cy - 52}" text-anchor="middle">rpm</text></g>
        <circle class="tc-flash" cx="${pt(TC.r, 200).split(' ')[0]}" cy="${pt(TC.r, 200).split(' ')[1]}" r="46" fill="url(#${this.uid}f)"/>
        <g class="tc-aguja"><path d="M${TC.cx - 17} ${TC.cy - 3.4}L${TC.cx + 86} ${TC.cy - .8}v1.6L${TC.cx - 17} ${TC.cy + 3.4}z"/></g>
        <circle class="tc-eje" cx="${TC.cx}" cy="${TC.cy}" r="9.500"/><circle class="tc-eje2" cx="${TC.cx}" cy="${TC.cy}" r="3.500"/>
        <g class="tc-motor" transform="translate(${TC.cx - 11.5} 141) scale(.82)"><path d="M3 9h4l2.500-3h9l2.500 3h3.500v3H28v7h-3.500v3H20l-2.500 3h-9L6 22H3v-5H0v-3h3zM11 6V3H8M11 3h7M14.500 13v5M11.500 15.500h6"/></g>
      </g></svg><canvas class="tc-cv" aria-hidden="true"></canvas>
      <p class="tc-vel" aria-hidden="true"><b>0</b><span>km/h</span></p></div>`;
    this.$ = (s) => $(s, el); this.dial = this.$('.tc-dial'); this.g = this.$('.tc-cuerpo'); this.aguja = this.$('.tc-aguja'); this.arco = this.$('.tc-arco'); this.brillo = this.$('.tc-brillo'); this.num = this.$('.tc-vel b');
    this.latir = (t, dt) => this.paso(t, dt);
    this.fijar(0);
  }
  fijar(v) { this.v = v; const a = TC.a0 + TC.barrido * v / TC.max; this.aguja.setAttribute('transform', `rotate(${a.toFixed(2)} ${TC.cx} ${TC.cy})`); this.arco.setAttribute('stroke-dasharray', `${clamp(v, 0, 200).toFixed(1)} 400`); const n = String(Math.round(clamp(v, 0, 200))); if (this.num.textContent !== n) this.num.textContent = n; }
  clase(c, ms) { this.dial.classList.remove(c); void this.dial.getBoundingClientRect(); this.dial.classList.add(c); clearTimeout(this['t' + c]); this['t' + c] = setTimeout(() => this.dial.classList.remove(c), ms); }
  /* «vel» es la velocidad real del día (0 a 200). Sube o baja desde donde está la aguja; solo al llegar al máximo hace el golpe */
  poner(estado, { otra = false, texto = '', vel = VEL[estado] } = {}) {
    const meta = estado === 'boost' ? 200 : clamp(vel, 0, 199), antes = this.estado; this.dial.setAttribute('aria-label', `Racha de nutrición: ${NOMBRE_NUT[estado]}, ${Math.round(meta)} kilómetros por hora. ${texto}`);
    if (estado === antes && Math.abs(meta - (this.meta ?? -1)) < .5 && !otra) return;
    if (otra && estado === 'boost' && this.v > 150) this.v = 20;
    this.estado = estado; this.meta = meta; this.el.dataset.nut = estado; this.v0 = this.v; this.t = 0; this.vel = 0; this.g.style.transform = '';
    this.dial.classList.remove('apagado');
    if (reducido()) { this.fijar(meta); this.fase = null; if (meta < 1) this.dial.classList.add('apagado'); LATEN.delete(this.latir); return; }
    this.fase = estado === 'boost' ? 'entra' : meta < 1 ? 'cae' : 'va';
    if (this.fase === 'cae' && this.v0 > 20) { this.clase('frena', 520); this.clase('sacude', 300); }
    LATEN.add(this.latir); arrancar();
  }
  paso(t, dt) {
    if (!this.el.isConnected) { LATEN.delete(this.latir); return; }
    if (!this.el.offsetParent) return;
    this.t += dt; const u = this.t;
    if (this.estado === 'boost') {
      if (this.fase === 'entra') {   // ataque con cambio de marcha y golpe contra los 200
        const T = this.v0 > 110 ? .42 : .66, x = u / T;
        if (this.v0 > 110) { if (x < 1) this.fijar(mezcla(this.v0, 200, Math.pow(x, 2.2))); }   // ya venía rápido: solo el último tirón
        else if (x < .46) this.fijar(mezcla(this.v0, 122, Math.pow(x / .46, 1.7)));
        else if (x < .56) this.fijar(mezcla(122, 104, Math.sin((x - .46) / .1 * Math.PI / 2)));
        else if (x < 1) this.fijar(mezcla(104, 200, Math.pow((x - .56) / .44, 2.5)));
        if (x >= 1) { this.fase = 'golpe'; this.vel = 560; this.v = 200; this.impacto(); }
      } else if (this.fase === 'golpe') {   // rebote elástico y asentamiento
        for (let i = 0; i < 4; i++) { const h = dt / 4; this.vel += (-950 * (this.v - 200) - 17 * this.vel) * h; this.v += this.vel * h; }
        this.fijar(Math.min(209, this.v)); if (Math.abs(this.v - 200) < .3 && Math.abs(this.vel) < 6) { this.fase = 'sostiene'; }
      } else this.fijar(200 + .7 * Math.sin(t * .047) + .4 * Math.sin(t * .083));
      if (this.fase !== 'entra') { const a = this.fase === 'golpe' ? 1.7 : 1; this.g.style.transform = `translate(${(a * Math.sin(t * .21)).toFixed(2)}px, ${(a * .8 * Math.sin(t * .27 + 1)).toFixed(2)}px)`; }
      this.brillo.setAttribute('stroke-dashoffset', (-((t / 1500 % 1) * 232 - 16)).toFixed(1));
    } else if (this.fase === 'cae') {   // cae en 170 ms y rebota seco
      if (u < .17) this.fijar(mezcla(this.v0, 0, Math.pow(u / .17, 1.6)));
      else if (u < .37) { const r = (u - .17) / .2; this.fijar(Math.abs(Math.sin(r * Math.PI * 2)) * 9 * (1 - r) * Math.min(1, this.v0 / 60)); }
      else { this.fijar(0); this.fase = null; this.dial.classList.add('apagado'); LATEN.delete(this.latir); }
    } else if (this.fase === 'va') {   // acelera o desacelera hasta su velocidad, con un leve paso de largo
      for (let i = 0; i < 4; i++) { const h = dt / 4; this.vel += ((this.meta - this.v) * 60 - this.vel * 10.5) * h; this.v += this.vel * h; } this.fijar(clamp(this.v, 0, 200));
      if (Math.abs(this.v - this.meta) < .4 && Math.abs(this.vel) < 2) { this.fase = 'sostiene'; this.t = 0; }
    } else this.fijar(clamp(this.meta + 2 * Math.sin(u * 1.75) * Math.min(1, u) * Math.min(1, this.meta / 20), 0, 200));   // vaivén de ±2 km/h
    this.dibujarChispas(dt);
  }
  impacto() {
    this.clase('impacta', 620);
    const cv = this.$('.tc-cv'), r = cv.getBoundingClientRect(), k = cv.offsetWidth / 220 || 1, a = this.ang(200), x = (TC.cx - 20 + TC.r * Math.cos(a)) * k, y = (TC.cy - 12 + TC.r * Math.sin(a)) * k;
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(cv.offsetWidth * dpr); cv.height = Math.round(cv.offsetHeight * dpr); this.dpr = dpr;
    if (!r.width) return;
    for (let i = 0; i < 46; i++) { const f = a + Math.PI / 2 + (Math.random() - .5) * 1.15 + (Math.random() < .25 ? Math.PI : 0), s = 130 + Math.random() * 360; this.chispas.push({ x, y, vx: Math.cos(f) * s, vy: Math.sin(f) * s - 60, t: 0, d: .35 + Math.random() * .6, g: .8 + Math.random() * 1.5 }); }
  }
  dibujarChispas(dt) {
    if (!this.chispas.length) return;
    const cv = this.$('.tc-cv'), g = cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, cv.offsetWidth, cv.offsetHeight); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    this.chispas = this.chispas.filter((p) => (p.t += dt) < p.d);
    this.chispas.forEach((p) => {
      p.vy += 760 * dt; p.vx *= Math.exp(-1.6 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
      const u = p.t / p.d, c = u < .25 ? [255, 248, 226] : u < .6 ? [255, 168, 64] : [226, 62, 40];   // blanco → naranja → rojo
      g.strokeStyle = `rgba(${c},${(1 - u) * .95})`; g.lineWidth = p.g * (1 - u * .5); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); g.stroke();
    });
    if (!this.chispas.length) g.clearRect(0, 0, cv.offsetWidth, cv.offsetHeight);
  }
}
