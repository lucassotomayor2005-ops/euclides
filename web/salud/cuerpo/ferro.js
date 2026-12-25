'use strict';
/* ============================================================
   FerroCore — el «Núcleo de Ferrofluido»: una gota de metal negro con púas magnéticas que cambia con la carga del día.
   Uso:  const f = new FerroCore(el);
         f.poner({ z: 'riesgo' | 'salvada' | 'activa' | 'sobrecarga', arcos: [1, .4, 2 / 3, 0], dorada, oro, cobre, laton, extra });
         f.pulso(1);   // rebote elástico y onda expansiva (unos 450 ms)
   El cuerpo se dibuja en la tarjeta gráfica (WebGL); si no hay, en 2D. El anillo de 4 arcos es SVG.
   Todo avanza por tiempo real: se ve igual a 60 o 120 cuadros. Con «Reducir movimiento» queda quieto y cambia de estado sin animarse.
   ============================================================ */
/* radio, alto de púa, filo, oleaje, velocidad, brillo, latido, partículas, sincronía, color 1 y color 2 */
const FERRO_Z = {
  riesgo: { ra: .5, al: .022, fi: 5, ol: .5, ve: .28, br: .1, la: .1, pa: 0, si: 0, a: '#66717f', b: '#3b444f' },
  salvada: { ra: .445, al: .15, fi: 7.5, ol: .3, ve: .8, br: .62, la: 1, pa: 0, si: .4, a: '#f59e0b', b: '#c2570c' },
  activa: { ra: .43, al: .36, fi: 7.5, ol: 1, ve: 1.15, br: .72, la: .25, pa: 0, si: 0, a: '#38bdf8', b: '#f59e0b' },
  sobrecarga: { ra: .42, al: .5, fi: 8.6, ol: .35, ve: 1.7, br: 1, la: .4, pa: 1, si: 1, a: '#38bdf8', b: '#e5c178' },
};
const FERRO_ARCO = ['#f59e0b', '#38bdf8', '#c98256', '#d4b475'];   // base · Hora Dorada · Noche · Filtro 48 h
const rgbF = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const FERRO_VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const FERRO_FS = `precision highp float;varying vec2 v;
uniform float fase,ra,al,fi,ol,br,la,pa,si,go,on,px,lat,dor,oro;uniform vec3 ca,cb,im;
/* una corona de púas a la altura «el»; N púas repartidas parejo. Suma la púa más cercana y su vecina: entre púas queda una curva, no un pliegue */
float fila(vec3 n,float el,float N,float off,float a0){float s=6.2831853/N,a=a0+off,l=length(n.xy)*cos(el),z=n.z*sin(el);a=abs(a-s*floor(a/s+.5));
  float c=l*cos(a)+z,c2=l*cos(s-a)+z;
  float ola=1.+ol*.11*mix(sin(fase*1.7+3.*a0+el*4.),sin(fase*2.4),si);
  return ola*(exp(-sqrt(max(0.,2.-2.*c)+.0012)*fi)+exp(-sqrt(max(0.,2.-2.*c2)+.0012)*fi));}
float alto(vec3 n){float a0=atan(n.y,n.x);
  float h=fila(n,0.,12.,0.,a0)+.86*fila(n,.54,12.,.2618,a0)+.8*fila(n,1.04,6.,0.,a0)+.72*exp(-sqrt(max(0.,2.-2.*n.z)+.0012)*fi);
  return h*(1.+im.z*.55*pow(max(0.,dot(n,normalize(vec3(im.xy,.45)))),6.));}
float mapa(vec3 p){float r=length(p);vec3 n=p/r;
  float cu=ra*(1.+.075*go+.012*sin(fase*.9+2.*n.y*3.+n.x*2.)+.014*la*lat);
  return r-cu-al*(1.+.75*go)*alto(n);}
vec3 estudio(vec3 r,vec3 c1,vec3 c2){   /* luces de estudio: un panel arriba, una franja a la izquierda y dos luces de color por los costados */
  vec3 e=mix(vec3(.022,.024,.03),vec3(.12,.137,.165),smoothstep(-.5,1.,r.y));
  e+=vec3(.92,.96,1.)*smoothstep(.70,.93,dot(r,normalize(vec3(-.42,.74,.52))))*1.05;
  e+=vec3(.6,.68,.78)*smoothstep(.93,.985,dot(r,normalize(vec3(.62,.28,.73))))*.5;
  e+=c1*smoothstep(.25,1.,dot(r,normalize(vec3(-.93,.05,-.18))))*(.12+.8*br);
  e+=c2*smoothstep(.25,1.,dot(r,normalize(vec3(.72,-.72,-.1))))*(.12+.8*br);return e;}
void main(){vec2 q=v*1.06;float ro=length(q),lim=ra*1.12+al*1.9+.03,md=1.;vec4 col=vec4(0.);
  vec3 c1=mix(ca,vec3(.36,.82,1.),dor*.55),c2=mix(mix(cb,vec3(.22,.74,.97),dor*.6),vec3(.95,.79,.47),oro);
  float g=clamp(.5+.62*(q.x-q.y),0.,1.);vec3 borde=mix(c1,c2,g);
  if(ro<lim){float z=sqrt(max(0.,lim*lim-ro*ro)),d=1.,zm=z;bool da=false;
    for(int i=0;i<64;i++){d=mapa(vec3(q,z));if(d<md){md=d;zm=z;}if(d<.0016){da=true;break;}z-=max(d*.36,.0014);if(z<-.12)break;}
    float cob=da?1.:1.-smoothstep(0.,px*1.7,md);
    if(cob>0.){vec3 p=vec3(q,da?z:zm);vec2 e=vec2(.0035,-.0035);
      vec3 n=normalize(e.xyy*mapa(p+e.xyy)+e.yyx*mapa(p+e.yyx)+e.yxy*mapa(p+e.yxy)+e.xxx*mapa(p+e.xxx));
      float cae=1.-clamp(n.z,0.,1.),fr=min(cae*cae*cae,.72),h=clamp((length(p)-ra)/(al+.03),0.,1.);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      vec3 c=mix(vec3(.039,.043,.055),vec3(.145,.165,.2),clamp(.5+.5*n.y,0.,1.)*.75);
      c=c*(.45+.75*h)+estudio(r,c1,c2)*(.34+.6*fr);
      c+=borde*fr*(.16+.85*br);                                       /* filo de luz */
      c+=borde*pow(1.-h,3.)*smoothstep(.45,1.05,ro/ra)*(.03+.26*br)*(.72+.4*la*lat);   /* el color asoma entre las púas */
      c+=vec3(1.,.98,.94)*pow(max(0.,dot(r,normalize(vec3(-.4,.66,.64)))),70.)*.85;
      col=vec4(c,1.)*cob;}}
  float lejos=max(0.,ro-ra*1.02);
  float ha=exp(-lejos*(8.5-3.*dor))*br*(.3+.16*la*lat+.2*pa+.12*dor)*smoothstep(1.04,.78,ro);
  col+=vec4(borde*ha,ha*.55)*(1.-col.a);
  if(on<1.){float w=.018+.03*on,o=exp(-pow((ro-mix(ra*.9,1.02,1.-pow(1.-on,2.2)))/w,2.))*pow(1.-on,1.3)*.85;col+=vec4(mix(borde,vec3(1.),.25)*o,o*.6)*(1.-col.a*.55);}
  if(pa>.01){for(int i=0;i<12;i++){float f=float(i),a=f*.5236+fase*(.16+.03*mod(f,3.)),rr=.885+.05*sin(f*2.4+fase*.55);
    float o=smoothstep(.0135+.004*mod(f,3.),.002,length(q-rr*vec2(cos(a),sin(a))))*pa*(.55+.45*sin(fase*.9+f*1.9));col+=vec4(mix(c1,c2,mod(f,2.))*o,o)*(1.-col.a);}}
  gl_FragColor=min(col,vec4(1.));}`;

class FerroCore {
  constructor(el) {
    this.el = el; el.classList.add('fe');
    /* cuatro arcos de 90° con un respiro entre ellos; parten arriba y giran como el reloj */
    const R = 93, arco = (i) => { const h = 7 * Math.PI / 180, a = -Math.PI / 2 + i * Math.PI / 2 + h, b = a + Math.PI / 2 - 2 * h, P = (x) => `${(R * Math.cos(x)).toFixed(2)} ${(R * Math.sin(x)).toFixed(2)}`; return `M${P(a)}A${R} ${R} 0 0 1 ${P(b)}`; };
    el.innerHTML = `<canvas aria-hidden="true"></canvas><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle class="fe-fil" r="97.6"/>${[0, 1, 2, 3].map((i) => `<path class="fe-p" d="${arco(i)}"/><path class="fe-a" pathLength="100" d="${arco(i)}" style="stroke:${FERRO_ARCO[i]}"/>`).join('')}</svg>`;
    this.cv = $('canvas', el); this.arcos = $$('.fe-a', el);
    this.v = this.meta('riesgo'); this.m = { ...this.v }; this.fase = 2; this.t = 0; this.go = 0; this.gv = 0; this.on = 1; this.im = [0, 1, 0]; this.imM = 0; this.q = 1; this.z = null;
    this.iniciarGL(); this.latir = (t, dt) => this.paso(dt);
    if (io) io.observe(el); if (ro) { this.tam = 0; new ResizeObserver(() => this.medir()).observe(el); } this.medir();
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.pulso(.3); });
    el.addEventListener('pointermove', (e) => { const p = enEl(e, el), x = p.x / p.w * 2 - 1, y = 1 - p.y / p.h * 2, l = Math.hypot(x, y) || 1; this.im[0] = x / l * Math.min(1, l * 1.6); this.im[1] = y / l * Math.min(1, l * 1.6); this.imM = 1; });
    el.addEventListener('pointerleave', () => { this.imM = 0; }); el.addEventListener('click', () => this.pulso(.55));
  }
  meta(z, o = {}) { const { a, b, ...n } = FERRO_Z[z], A = rgbF(a), B = rgbF(b); return { ...n, a0: A[0], a1: A[1], a2: A[2], b0: B[0], b1: B[1], b2: B[2], dor: o.dorada ? 1 : 0, oro: o.oro ? .85 : 0 }; }
  iniciarGL() {
    const g = this.cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); this.g = null; if (!g) return;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, FERRO_VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FERRO_FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { const c = this.cv.cloneNode(); this.cv.replaceWith(c); this.cv = c; return; }   // un lienzo que ya fue WebGL no sirve para 2D
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['fase', 'ra', 'al', 'fi', 'ol', 'br', 'la', 'pa', 'si', 'go', 'on', 'px', 'lat', 'dor', 'oro', 'ca', 'cb', 'im'].map((k) => [k, g.getUniformLocation(p, k)])); this.g = g;
    if (!this.oye) { this.oye = true; this.cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.g = null; }); this.cv.addEventListener('webglcontextrestored', () => { this.iniciarGL(); this.dibujar(); }); }
  }
  medir() { const w = this.el.clientWidth; if (!w) return; const d = Math.round(w * clamp((devicePixelRatio || 1) * (typeof Z === 'number' ? Z : 1), 1.75, 2.5) * this.q); if (this.cv.width !== d) { this.cv.width = this.cv.height = d; this.dibujar(); } }
  poner(o) {
    const z = o.z, cambia = this.z !== z; this.o = o; this.z = z; this.el.dataset.z = z; this.m = this.meta(z, o);
    this.arcos.forEach((a, i) => { const f = clamp(o.arcos[i] || 0, 0, 1); a.style.strokeDashoffset = 100 - 100 * f; a.style.opacity = f > .004 ? 1 : 0; });
    this.el.style.setProperty('--fe-luz', (.62 + .38 * clamp(o.extra || 0, 0, 1)).toFixed(2)); this.el.classList.toggle('cobre', !!o.cobre); this.el.classList.toggle('laton', !!o.laton);
    if (reducido()) { this.v = { ...this.m }; this.go = 0; this.on = 1; this.dibujar(); } else { LATEN.add(this.latir); arrancar(); if (cambia && !this.dibujado) { this.v = { ...this.m }; this.dibujar(); } }
  }
  pulso(f = 1) { if (reducido()) return; this.gv += 15 * f; if (f > .5 || this.on >= 1) { this.on = 0; this.of = f; } LATEN.add(this.latir); arrancar(); }
  paso(dt) {
    if (!this.el.isConnected) { LATEN.delete(this.latir); if (this.g) { const x = this.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); this.g = null; } return; }
    if (!this.el.offsetParent || !seVe(this.el) || !dt) return;
    const k = 1 - Math.exp(-dt * 5.5); for (const q in this.m) this.v[q] += (this.m[q] - this.v[q]) * k;
    this.im[2] += (this.imM - this.im[2]) * (1 - Math.exp(-dt * 9)); this.fase += dt * this.v.ve; this.t += dt;
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { this.gv += (-330 * this.go - 13 * this.gv) * h; this.go += this.gv * h; }
    if (this.on < 1) this.on = Math.min(1, this.on + dt / .45);
    /* si va lento, prueba con menos resolución; si eso no lo acelera, el freno no era este dibujo y vuelve a la nitidez completa */
    this.dtM = this.dtM ? this.dtM + (dt - this.dtM) * .04 : dt; this.cua = (this.cua || 0) + 1;
    if (!this.fijo && this.cua > 90) { this.cua = 0; if (this.q === 1) { if (this.dtM > .024) { this.dtA = this.dtM; this.q = .7; this.medir(); } } else { this.fijo = true; if (this.dtM > this.dtA * .85) { this.q = 1; this.medir(); } } }
    this.dibujar();
  }
  dibujar() {
    if (!this.cv || !this.cv.width) return; const { g, v, u } = this, w = this.cv.width, x = this.t * 2 * Math.PI / 1.5 % (2 * Math.PI), lat = Math.pow(.5 + .5 * Math.sin(x), 2) * 1.4 - .3; this.dibujado = true;
    if (!g) { this.plano(w, lat); return; }
    g.viewport(0, 0, w, w); ['ra', 'al', 'fi', 'ol', 'br', 'la', 'pa', 'si', 'dor', 'oro'].forEach((k) => g.uniform1f(u[k], v[k])); g.uniform1f(u.fase, this.fase); g.uniform1f(u.go, clamp(this.go, -.6, 1.2)); g.uniform1f(u.on, this.on >= 1 ? 1 : Math.max(this.on, 1 - (this.of || 1) * (1 - this.on))); g.uniform1f(u.px, 2.12 / w); g.uniform1f(u.lat, lat);
    g.uniform3f(u.ca, v.a0, v.a1, v.a2); g.uniform3f(u.cb, v.b0, v.b1, v.b2); g.uniform3f(u.im, this.im[0], this.im[1], this.im[2]); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  /* sin WebGL: la misma silueta de 12 púas, con degradado de obsidiana a grafito */
  plano(w, lat) {
    const c = this.cv.getContext('2d'), v = this.v, s = w / 2.12, col = (p, a = 1) => `rgba(${[0, 1, 2].map((i) => Math.round(v[p + i] * 255)).join(',')},${a})`; if (!c) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.translate(w / 2, w / 2);
    const ha = c.createRadialGradient(0, 0, v.ra * s * .8, 0, 0, s); ha.addColorStop(0, col('a', .4 * v.br)); ha.addColorStop(1, col('a', 0)); c.fillStyle = ha; c.fillRect(-w / 2, -w / 2, w, w);
    c.beginPath(); for (let i = 0; i <= 288; i++) { const a = i / 288 * 2 * Math.PI, m = Math.abs(((a / (Math.PI / 6) + .5) % 1) - .5) * Math.PI / 6, r = s * (v.ra * (1 + .075 * this.go + .014 * v.la * lat) + v.al * (1 + .75 * this.go) * (1 + v.ol * .17 * Math.sin(this.fase * 1.7 + 3 * a)) * Math.exp(-Math.hypot(m, .03) * v.fi)); c[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } c.closePath();
    const d = c.createRadialGradient(-.16 * s, -.2 * s, 0, 0, 0, s * (v.ra + v.al * .8)); d.addColorStop(0, '#3a424e'); d.addColorStop(.35, '#252a33'); d.addColorStop(1, '#0a0b0e'); c.fillStyle = d; c.fill();
    const f = c.createLinearGradient(-s * .6, -s * .6, s * .6, s * .6); f.addColorStop(0, col('a', .35 + .6 * v.br)); f.addColorStop(1, col('b', .35 + .6 * v.br)); c.strokeStyle = f; c.lineWidth = w * .006; c.stroke();
    if (this.on < 1) { c.beginPath(); c.arc(0, 0, s * (v.ra + (1 - v.ra) * this.on), 0, 7); c.strokeStyle = col('a', (1 - this.on) * .8); c.lineWidth = w * .012; c.stroke(); }
    if (v.pa > .02) for (let i = 0; i < 12; i++) { const a = i * .5236 + this.fase * .18, r = s * (.885 + .05 * Math.sin(i * 2.4 + this.fase * .55)); c.beginPath(); c.arc(r * Math.cos(a), r * Math.sin(a), w * .004, 0, 7); c.fillStyle = col(i % 2 ? 'b' : 'a', v.pa * .8); c.fill(); }
  }
}
