'use strict';
/* ============================================================
   StepFootprintWidget — racha de pasos: una suela que se llena del talón a la punta (SVG, sin dependencias)
   >>> COLORES: variables --rp-max-a, --rp-max-b, --rp-medio y --rp-off, en cuerpo.css (clase .rp). En Hoy va «compacto», sin sus textos
   >>> META DE PASOS: opción { meta: 10000 } al crearlo, o w.meta = 8000 después
   Uso:  const w = new StepFootprintWidget(el, { meta: 10000 });  w.poner(7200, { dias: 12 });
   ============================================================ */
const SUELA = 'M4 48C4 29 17 17 37 17C60 17 74 27 96 26C118 25 130 9 160 7C192 5 216 18 218 40C220 62 200 80 172 84C146 88 124 76 98 74C76 72 60 80 38 80C17 80 4 67 4 48Z';
const NOMBRE_PASOS = { max: 'Impulso máximo', medio: 'Paso constante', off: 'Apagada' };

class StepFootprintWidget {
  constructor(el, { meta = 10000, compacto = false, extra = '' } = {}) {
    const u = this.u = nid('rp'), uso = (id, x = '') => `<use href="#${u}${id}" ${x}/>`, zz = (xs) => xs.map((x) => uso('z', `x="${x}"`)).join('');
    this.el = el; this.meta = meta; this.pasos = 0; this.visto = 0; this.dias = 0; this.estado = null; this.nivel = 0; this.vel = 0; this.destino = 0; this.fase = 0; this.retira = null; this.pend = false;
    el.classList.add('rp'); if (compacto) el.classList.add('rp-c'); el.dataset.estado = 'off'; el.dataset.fantasmas = '0';
    const goma = `mask="url(#${u}g)"`, dentro = 'transform="translate(111 47) scale(.915 .86) translate(-111 -47)"';
    el.innerHTML = `<svg class="rp-defs" aria-hidden="true"><defs>
        <linearGradient id="${u}c"><stop offset="0" style="stop-color:var(--rp-max-a)"/><stop offset="1" style="stop-color:var(--rp-max-b)"/></linearGradient>
        <linearGradient id="${u}v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
        <path id="${u}s" d="${SUELA}"/><path id="${u}z" d="M0 3l6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9 6 9-6 9"/><clipPath id="${u}i">${uso('s', dentro)}</clipPath>
        <mask id="${u}g" maskUnits="userSpaceOnUse" x="-4" y="-4" width="232" height="104">${uso('s', 'fill="#fff"')}<g fill="none" stroke="#000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
          <g clip-path="url(#${u}i)">${zz([13, 24, 35, 46, 57, 126, 137, 148, 159, 170, 181, 192, 203])}<path d="M84 31C78 42 78 56 84 69L112 71C120 56 119 40 110 28Z" fill="#fff" stroke="none"/><circle cx="160" cy="45.500" r="24.500" fill="#fff"/><circle cx="160" cy="45.500" r="15.500"/><circle cx="160" cy="45.500" r="6.500"/><path d="M87 42.500C95 45.500 104 45.500 113 41.500M86 56C95 53.500 105 53.500 114 57"/></g>
          <path d="M75 8C67 34 67 62 75 90M115 4C126 30 126 62 114 92" stroke-width="3.200"/>${uso('s', `${dentro} stroke-width="2.200"`)}</g></mask>
        <clipPath id="${u}n"><path class="rp-ola" d="M0 0"/></clipPath></defs></svg>
      <header class="rp-cab"><h3>Pasos diarios</h3><span class="rp-badge"></span></header>
      <div class="rp-escena"><div class="rp-pista">
        <svg class="rp-fantasma f2" viewBox="-6 -6 236 104" aria-hidden="true"><g ${goma}>${uso('s', `fill="url(#${u}c)"`)}</g></svg>
        <svg class="rp-fantasma f1" viewBox="-6 -6 236 104" aria-hidden="true"><g transform="matrix(1 0 0 -1 0 94)"><g ${goma}>${uso('s', `fill="url(#${u}c)"`)}</g></g></svg>
        <div class="rp-estela" aria-hidden="true"><i class="rp-linea"></i><i class="rp-linea"></i><i class="rp-linea"></i>${'<i class="rp-chispa"><b></b></i>'.repeat(4)}</div>
        <button class="rp-huella" type="button" aria-label="Huella: dar una pisada">
          <svg class="rp-onda" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98"/></svg>
          <span class="rp-toque"><span class="rp-cuerpo">
            <svg class="rp-glow" viewBox="-6 -6 236 104" aria-hidden="true">${uso('s', `fill="url(#${u}c)"`)}</svg>
            <svg class="rp-contorno" viewBox="-6 -6 236 104" aria-hidden="true"><g ${goma}><path class="rp-dibujo" d="M0 0H222V94H0Z"/></g><path d="${SUELA}"/></svg>
            <span class="rp-entrada"><svg class="rp-relleno" viewBox="-6 -6 236 104" aria-hidden="true"><g clip-path="url(#${u}n)"><g ${goma}>${uso('s', 'class="c-off"')}${uso('s', 'class="c-medio"')}${uso('s', `class="c-max" fill="url(#${u}c)"`)}${uso('s', `fill="url(#${u}v)"`)}<path class="rp-frente"/></g></g></svg></span>
          </span></span></button></div></div>
      <div class="rp-datos"><p class="rp-num"><b class="num">0</b><span></span></p><p class="rp-dias"><span class="rp-dias-n"></span><small>de racha</small></p></div>${extra}`;
    this.$ = (s) => $(s, el); this.ola = this.$('.rp-ola'); this.frente = this.$('.rp-frente'); this.num = this.$('.rp-num b'); this.cuerpo = this.$('.rp-cuerpo'); this.onda = this.$('.rp-onda');
    this.latir = (t, dt) => this.cuadro(t, dt);
    const b = this.$('.rp-huella'), toca = () => { this.lanzar(this.$('.rp-toque'), 'toca'); if (this.estado !== 'off') this.lanzar(this.onda, 'chica'); };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') toca(); }); b.addEventListener('click', toca);
    if (io) { new IntersectionObserver(([x]) => el.classList.toggle('fuera', !x.isIntersecting)).observe(el); }
  }
  lanzar(n, c) { n.classList.remove('pisa', 'sacude', 'entra', 'toca', 'grande', 'chica'); if (reducido() || !c) return; void n.getBoundingClientRect(); n.classList.add(c); }
  /* borde de ola: caben 2 ondas justas en el ancho de la suela, así su posición media es exactamente el porcentaje */
  pintarNivel() {
    const n = this.nivel; if (n <= .0005) { this.ola.setAttribute('d', 'M0 0'); this.frente.setAttribute('d', ''); return; }
    if (n >= .9995) { this.ola.setAttribute('d', 'M-6 -6H226V100H-6Z'); this.frente.setAttribute('d', ''); return; }
    const x = 4 + n * 214, a = (1.9 + Math.min(4.5, Math.abs(this.vel) * 2.2)) * Math.min(1, n * 12, (1 - n) * 12); let d = '';
    for (let y = -6; y <= 100; y += 4) d += `${d ? 'L' : ''}${(x + a * Math.sin((y - 7) * Math.PI / 19.25 + this.fase)).toFixed(2)} ${y}`;
    this.ola.setAttribute('d', `M-6 -6L${d}L-6 100Z`); this.frente.setAttribute('d', `M${d}`);
  }
  cuadro(t, dt) {
    if (!this.el.isConnected) { LATEN.delete(this.latir); return; }
    if (this.retira) { const r = this.retira; r.t = Math.min(1, r.t + dt / .4); const e = suave(r.t); this.nivel = r.de * (1 - e); this.vel = -1; if (r.t >= 1) { this.retira = null; this.nivel = this.vel = 0; } }
    else { for (let r = dt; r > 0; r -= 1 / 240) { const h = Math.min(r, 1 / 240); this.vel += ((this.destino - this.nivel) * 230 - this.vel * 29) * h; this.nivel += this.vel * h; } this.nivel = clamp(this.nivel, 0, 1); }
    this.fase += dt * (.6 + Math.abs(this.vel) * 5); this.visto += (this.pasos - this.visto) * (1 - Math.exp(-dt * 13)); if (Math.abs(this.pasos - this.visto) < .6) this.visto = this.pasos;
    if (this.pend && this.nivel > .985) { this.pend = false; this.pisar(); }
    if (!this.retira && Math.abs(this.destino - this.nivel) < .0006 && Math.abs(this.vel) < .004 && this.visto === this.pasos) { this.nivel = this.destino; this.vel = 0; if (this.pend) { this.pend = false; this.pisar(); } LATEN.delete(this.latir); }
    this.pintarNivel(); this.num.textContent = n0(this.visto);
  }
  pisar() { this.lanzar(this.cuerpo, 'pisa'); this.lanzar(this.onda, 'grande'); }
  cambiar(e) {
    const antes = this.estado; this.estado = e; this.el.dataset.estado = e; this.pend = false; this.$('.rp-badge').textContent = NOMBRE_PASOS[e]; clearTimeout(this.tE);
    if (e === 'max') { this.el.classList.add('con-estela'); this.retira = null; this.pend = true; } else this.tE = setTimeout(() => this.el.classList.remove('con-estela'), 260);
    if (e === 'medio') { this.retira = null; this.lanzar(this.cuerpo); this.lanzar(this.$('.rp-entrada'), 'entra'); }
    if (e === 'off' && antes) { this.lanzar(this.$('.rp-entrada')); this.lanzar(this.cuerpo, 'sacude'); this.retira = { de: this.nivel, t: 0 }; }
  }
  poner(p, { dias = this.dias, directo = false } = {}) {
    this.pasos = Math.max(0, Math.round(p)); if (directo) this.visto = this.pasos;
    const e = estadoPasos(this.pasos, this.meta); this.destino = e === 'off' ? 0 : Math.min(1, this.pasos / this.meta);   // apagada: solo queda el contorno
    if (e !== this.estado) this.cambiar(e);
    this.dias = dias; this.el.dataset.fantasmas = clamp(dias - 1, 0, 2); this.$('.rp-dias-n').textContent = `${n0(dias)} ${pl(dias, 'día', 'días')}`; this.$('.rp-num span').textContent = `/ ${n0(this.meta)}`;
    if (reducido()) { LATEN.delete(this.latir); this.nivel = this.destino; this.vel = 0; this.visto = this.pasos; this.retira = null; this.pend = false; this.pintarNivel(); this.num.textContent = n0(this.pasos); return; }
    LATEN.add(this.latir); arrancar();
  }
}
