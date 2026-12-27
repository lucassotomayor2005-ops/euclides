'use strict';
/* ============================================================
   «Evolución de comidas»: el fuego. Un fuego por día; mientras más cumpliste, más grande.
   Basado en el fuego de DOOM para PlayStation (fabiensanglard.net/doom_fire_psx): pocos colores que se enfrían al subir. Se miró la idea; el código es propio.
   Este archivo va después de planes.js y solo desvía PdCampo. El tamaño sale de d.pct (cumplimiento), no de las calorías. El fuego se mueve siempre, salvo fuera de pantalla o con «reducir movimiento».
   ============================================================ */
const EV_MAX = 31;
const evBuenos = (L) => L.map(pdDia).filter(Boolean), evMed = (L) => { const v = evBuenos(L); return v.length ? Math.round(prom(v.map((d) => d.pct))) : null; };
const evMeses = (ks) => { const M = Array.from({ length: 12 }, () => []); ks.forEach((k) => M[+k.slice(5, 7) - 1].push(k)); return M; };
const evTipG = (t, L) => { const v = evBuenos(L); return `<b>${t}</b>${v.length ? `<p class="mono">${evMed(L)} % de cumplimiento · ${v.filter((d) => d.est === 'si').length} de ${v.length} ${pl(v.length, 'día', 'días')}</p><p class="mono">${n0(prom(v.map((d) => d.T.k)))} kcal al día</p>` : `<p>${L[0] > K_HOY ? 'Por venir' : 'Sin registro'}</p>`}`; };
const evTipB = (b) => { const dif = Math.round(b.T.k - b.tope); return `<b>${esc(b.n)} · ${b.h}</b><p>${b.it.length ? b.it.map((q) => esc(q.corto || q.n)).join(', ') : 'Sin comidas'}</p><p class="mono">${n0(b.T.k)} kcal · ${dif > 0 ? `${n0(dif)} sobre el tope` : `${n0(-dif)} bajo el tope`}</p>`; };
const evEst = (p) => (p >= 95 ? 'si' : p >= 45 ? 'medio' : 'no');
/* una comida cumple hasta su tope; pasarse la apaga igual que quedarse corto */
const evPctB = (b) => { const r = b.T.k / b.tope; return Math.round(100 * (r <= 1.05 ? Math.min(1, r) : Math.max(0, 1 - (r - 1.05) / .6))); };
/* resorte con subpasos de 1/240 s como máximo: se mueve igual a 60 que a 120 cuadros por segundo */
const evRes = (o, n, meta, dt, k = 170, z = 1) => { const v = `v${n}`, c = 2 * z * Math.sqrt(k); let r = dt; o[v] = o[v] || 0; while (r > 0) { const h = Math.min(r, 1 / 240); o[v] += (k * (meta - o[n]) - c * o[v]) * h; o[n] += o[v] * h; r -= h; } };
/* el número grande rueda dígito a dígito hasta el del día apuntado */
const evRueda = (b, v) => { const t = String(v), n = b.dataset.r === undefined || $$('.ev-ru', b).length !== t.length; b.dataset.r = t; if (!/^[0-9]+$/.test(t)) { b.textContent = t; return; } if (n) b.innerHTML = [...t].map(() => '<span class="ev-ru"><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span>').join(''); if (n) void b.offsetWidth; $$('.ev-ru i', b).forEach((i, j) => i.style.setProperty('--d', t[j])); b.setAttribute('aria-label', t); };

/* ---------- sombreadores (WebGL 2) ---------- */
const EV_GL = `#version 300 es
precision highp float; precision highp int;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y*3.7); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return ns(p)*.55+ns(p*2.03+7.1)*.28+ns(p*4.1+3.7)*.17; }
float lengua(float v){ return 2.1*pow(max(v+.06,0.),.38)*pow(max(1.-v,0.),1.2); }
`;
const EV_FONDO = `${EV_GL}
uniform float e,t,base,aire; uniform int n; uniform vec4 F[31]; uniform vec2 G[31]; out vec4 o;
/* x: cuánto fuego hay (negativo = fuera); y: altura dentro de la llama */
vec2 llama(vec2 p,float w,float h,float s){
  float v=p.y/h; vec2 k=p/max(w,12.); float c=smoothstep(0.,.85,v);
  float a=fb(vec2(k.x*1.5+s,k.y*1.25-t*1.45))-.5, b=ns(vec2(s*3.+t*.5,k.y*.6-t*.85))-.5;
  float u=(p.x-aire*v*v*h*.4)/(w*.5)+(a*1.7+b*1.2)*c;
  float al=.74+.5*ns(vec2(k.x*2.1+s*5.,t*1.25)); float vv=v/al;
  float er=fb(vec2(k.x*2.7+s*2.,k.y*1.5-t*2.2));
  return vec2(lengua(vv)-abs(u)+.16-er*(.22+vv*.95),vv);
}
vec3 tono8(int i){ return i<=0?vec3(.29,.08,.12):i==1?vec3(.62,.13,.13):i==2?vec3(.86,.27,.12):i==3?vec3(.96,.50,.13):i==4?vec3(1.,.73,.22):i==5?vec3(1.,.89,.50):vec3(1.,.97,.83); }
float bayer(vec2 c){ ivec2 i=ivec2(mod(c,4.)); int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[i.x+i.y*4])+.5)/16.; }
void main(){
  vec2 p=gl_FragCoord.xy/e; const float c=4.; vec2 q=floor(vec2(p.x,p.y-base)/c), P=(q+.5)*c; vec3 f=vec3(.043,.04,.075); float luz=0.; int tn=-1; vec3 le=vec3(-1.); float lmL=1.;
  float es=h1(q+3.); if(q.y>9.&&es>.9965&&p.x>F[0].x-F[0].y*1.3) f+=vec3(.32,.33,.45)*(.6+.4*sin(t*1.3+es*4e3));
  for(int i=0;i<n;i++){ vec4 a=F[i]; float dx=P.x-a.x; float r=max(a.w*G[i].x*a.z,0.); luz+=r*exp(-dx*dx/(a.y*a.y*1.3+500.)-max(P.y,0.)/90.)*.012; if(abs(dx)>a.y*1.5+16.) continue;
    if(a.z>5.&&P.y>0.){ vec2 l=llama(vec2(dx,P.y-c*.5),a.y*1.05,a.z,float(i)*7.3+2.); if(l.x>.03){ float te=(l.x*1.15+.16*(1.-l.y))*6.4*mix(.45,1.,a.w); tn=max(tn,int(clamp(te,0.,6.))); lmL=min(lmL,a.w); }
      float vi=fract(t*.45+h1(vec2(float(i),1.))); vec2 ch=floor(vec2(sin(vi*9.+float(i))*a.y*.3,vi*a.z*1.35)/c); if(vi<.85&&a.w>.6&&all(equal(ch,vec2(floor(dx/c),q.y)))) tn=max(tn,3); }
    float lw=max(1.,floor(a.y*.30/c)+1.), cx=floor(dx/c+.5); if(q.y<=0.&&q.y>=-1.&&abs(cx)<=lw+(q.y<0.?1.:0.)){ bool pt=abs(cx)>=lw+(q.y<0.?1.:0.); le=pt?vec3(.55,.38,.25):mod(cx+q.y,3.)<1.?vec3(.23,.14,.12):vec3(.33,.2,.15); le*=mix(.5,1.,G[i].x)*mix(.5,1.,a.w); if(G[i].x>.5&&!pt&&h1(vec2(cx,q.y+floor(t*3.)))>.62) le=mix(le,vec3(.9,.3,.1),.85*a.w); } }
  if(q.y<0.){ f=vec3(.06,.052,.09); float g=clamp(luz*.5*exp(P.y/9.),0.,.8); if(g>bayer(q)) f=vec3(.27,.12,.12); if(g*.62>bayer(q+1.)) f=vec3(.5,.2,.12); } else { float g=clamp(luz*.2,0.,.5); if(g>bayer(q)*1.1) f+=vec3(.045,.012,.0); }
  if(tn>=0) f=tono8(tn)*mix(.5,1.,lmL); if(le.x>=0.) f=le; o=vec4(f,1.);
}`;

const EVO = {
  raf: 0, t: 0, tt: 11, W: 0, H: 0, cel: [], E: [], aire: 0, ux: -1, uy: 0, vis: true, caja: () => $('.pd-cvw'),
  /* el lienzo ocupa la tarjeta entera, para que la luz del fuego llegue a los bordes */
  lienzo() {
    const caja = this.caja(), card = caja.closest('.pd-campo'), H = this.m ? 236 : 222; caja.style.height = `${H}px`; let c = $('.ev-cv', caja), nuevo = !c; const CW = card.clientWidth, CH = card.clientHeight, r = Math.min(2, devicePixelRatio || 1);
    if (nuevo) { this.suelta(); c = document.createElement('canvas'); c.className = 'ev-cv'; caja.prepend(c); this.gl = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); this.g = this.gl ? null : c.getContext('2d'); if (this.gl) this.arma(); if (this.io) this.io.disconnect(); this.io = new IntersectionObserver(([x]) => { this.vis = x.isIntersecting; if (this.vis && !reducido() && this.c === c) this.corre(); }); this.io.observe(card); }
    const w = Math.round(CW * r), h = Math.round(CH * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } let x = 0, y = 0, n = caja; while (n && n !== card) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    Object.assign(c.style, { left: `${-x}px`, top: `${-y}px`, right: 'auto', bottom: 'auto', width: `${CW}px`, height: `${CH}px`, borderRadius: getComputedStyle(card).borderRadius }); Object.assign(this, { W: caja.clientWidth, H, r, c, CW, CH, ox: x, oy: y }); return nuevo;
  },
  arma() {
    const g = this.gl, sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error('fuego:', g.getShaderInfoLog(o)); return o; };
    const prog = (v, f) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.linkProgram(p); const U = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i).name; U[a.replace('[0]', '')] = g.getUniformLocation(p, a); } return { p, U }; };
    this.P1 = prog(`#version 300 es
void main(){ vec2 a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(a,0.,1.); }`, EV_FONDO); this.v0 = g.createVertexArray();
    this.F = new Float32Array(EV_MAX * 4); this.G = new Float32Array(EV_MAX * 2);
  },
  suelta() { if (this.gl) { const x = this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); this.gl = null; } this.E = []; },
  rotulos(L, anima) { const l = $('.pd-lb', this.caja()); l.innerHTML = L.join(''); if (anima) l.animate([{ opacity: 0 }, { opacity: 0, offset: .25 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' }); },

  /* ---------- qué fuegos hay en cada vista ---------- */
  arde() {
    const { W, H, m } = this, v = PD.v, ks = pdPeriodo(), pie = this.pie = m ? 42 : 46, alto = this.al = H - pie - 4, lb = [], cel = [], E = [];
    const mete = (x, paso, p, o = {}) => { const q = p == null ? 0 : p / 100, am = Math.min(paso * (o.junto || 1), alto * (o.ancho || .78)); E.push({ x, p, q, viva: p == null ? 0 : 1, w1: am * (p == null ? .5 : .42 + .58 * q), h1: p == null ? 0 : Math.max(9, (o.al || alto) * (.04 + .96 * q)), l1: o.bajo ? .2 : 1 }); };
    const rot = (x, w, a, p, b, cl = '') => lb.push(`<div class="ev-au ${cl}" style="left:${x}px;width:${w}px;top:${H - pie + 9}px"><b>${a}</b><span${p == null ? '' : ` data-e="${evEst(p)}"`}>${b}</span></div>`);
    const cx = (x) => clamp(x, m ? 104 : 0, m ? W - 104 : W);
    if (v === 'dia') {
      const d = pdDia(ks[0]), B = d ? d.bl : [], g = m ? W * .27 : W * .34, p = (W - g) / Math.max(1, B.length), n = pdDiaN(ks[0]); mete(g / 2, g * .8, d ? d.pct : null, { ancho: 1.05 }); if (d) rot(0, g, `${n} ${+ks[0].slice(8)}`, d.pct, `${d.pct} %`); else lb.push(`<div class="ev-au" style="left:0;width:${g}px;top:${H - pie + 9}px"><b>${n} ${+ks[0].slice(8)}</b><span>${ks[0] > K_HOY ? 'por venir' : 'sin registro'}</span></div>`);
      cel.push({ x: 0, y: 0, w: g, h: H, px: cx(g / 2), py: 60, html: PdCampo.tip(ks[0]), hero: d ? [`${n} ${+ks[0].slice(8)}`, d.pct, '%'] : null });
      B.forEach((b, i) => { const x = g + p * (i + .5), q = evPctB(b); mete(x, p * .8, b.T.k ? q : null, { al: alto * .62 }); rot(g + p * i, p, esc(b.n), b.T.k ? q : null, m ? n0(b.T.k) : `${n0(b.T.k)} de ${n0(b.tope)} kcal`); cel.push({ x: g + p * i, y: 0, w: p, h: H, px: cx(x), py: 60, html: evTipB(b), hero: [b.n, Math.round(b.T.k / b.tope * 100), '% de su tope'] }); });
    } else if (v === 'anio') {
      const p = W / 12; evMeses(ks).forEach((L, i) => { const q = evMed(L); mete(p * (i + .5), p, q, { junto: m ? 1.35 : 1.05 }); rot(p * i, p, m ? pdMay(MESC[i])[0] : pdMay(MESC[i]), q, q == null ? '—' : m ? q : `${q} %`); cel.push({ x: p * i, y: 0, w: p, h: H, px: cx(p * (i + .5)), py: 60, html: evTipG(pdMay(MESL[i]), L), va: evBuenos(L).length ? ['mes', L[10]] : null /* un día del medio: el 1 puede caer en una semana del mes anterior */, hero: q == null ? null : [pdMay(MESL[i]), q, '%'] }); });
    } else {
      const p = W / ks.length; ks.forEach((k, i) => { const d = pdDia(k), x = p * (i + .5), hoy = k === K_HOY ? 'hoy' : ''; mete(x, p, d ? d.pct : null, { junto: v === 'mes' ? (m ? 1.9 : 1.3) : 1, bajo: d && PD.f && d.est !== PD.f }); cel.push({ k, x: p * i, y: 0, w: p, h: H, px: cx(x), py: 60, html: PdCampo.tip(k), hero: d ? [`${pdDiaN(k)} ${+k.slice(8)}`, d.pct, '%'] : null });
        if (v === 'semana') rot(p * i, p, m ? `${pdDiaN(k)[0]} ${+k.slice(8)}` : `${pdDiaN(k)} ${+k.slice(8)}`, d ? d.pct : null, d ? `${d.pct}${m ? '%' : ' %'}` : m ? '—' : k > K_HOY ? 'por venir' : 'sin registro', hoy); else if (!m || fecha(k).getDay() === 1) lb.push(`<span class="ev-mo ${hoy}" style="left:${x}px;top:${H - pie + 10}px">${+k.slice(8)}</span>`); });
    }
    return { E, cel, lb };
  },
  ir(anima = true) {
    const caja = this.caja(); if (!caja || !caja.clientWidth) return; caja.closest('.pd-campo').dataset.evo = 'pixel'; PdCampo.hov = -1; sinGlobo(caja, 'pd-tip'); this.m = movil(); const nuevo = this.lienzo(), { E, cel, lb } = this.arde(), an = anima && !reducido() && !document.hidden, viejos = this.E, igual = viejos.length === E.length && !nuevo;
    this.cel = PdCampo.cel = cel; this.rotulos(lb, an); this.numero();
    E.forEach((a, i) => { const b = igual && viejos[i]; Object.assign(a, { w: b ? b.w : a.w1, h: an ? (b ? b.h : 0) : a.h1, l: a.l1, d: an && !b ? i / E.length * .35 : 0 }); });
    this.E = E;
    this.c.setAttribute('role', 'img'); this.c.setAttribute('aria-label', `Un fuego por cada tramo, más grande mientras más se cumplió. ${pdTitulo()}. ${pdKpi().map(([n, v, u]) => `${n}: ${v} ${u}`).join('. ')}`);
    if (!an) { this.paso(.05); this.dibuja(); } if (!reducido()) this.corre();
  },
  numero() { const k = $('.pd-kpi > div', this.caja().closest('.pd-campo')), s = this.cel[PdCampo.hov], [t, v, u] = (s && s.hero) || pdKpi()[0]; if (!k) return; $('dt', k).textContent = t; const dd = $('dd', k), b = $('b', dd); evRueda(b, v); while (b.nextSibling) b.nextSibling.remove(); b.after(` ${u}`); },
  corre() { if (this.raf) return; this.t = performance.now(); const f = (t) => { const dt = clamp((t - this.t) / 1000, 0, .05); this.t = t; this.raf = 0; if (!this.c || !this.c.isConnected || !this.vis) return; this.paso(dt); this.dibuja(); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); },
  /* con «reducir movimiento» el fuego es una foto: solo cambia al apuntar */
  toca() { if (this.c && reducido()) { for (let i = 0; i < 30; i++) this.paso(.05); this.dibuja(); } },
  paso(dt) {
    const q = reducido(); if (!q) this.tt += dt; this.aire *= Math.exp(-dt * 1.9); const h = PdCampo.hov;
    this.E.forEach((a, i) => { if (a.d > 0) { a.d -= dt; return; } const on = i === h, viento = a.viva ? (on ? 1.1 : 1) : 1; evRes(a, 'h', a.h1 * viento, dt, 90, .6); evRes(a, 'w', a.w1 * (on ? 1.06 : 1), dt, 90, .8); a.l += ((h >= 0 && !on ? a.l1 * .42 : a.l1) - a.l) * (1 - Math.exp(-dt * 9)); });
  },
  dibuja() {
    const { gl: g, E, r, CW, CH, H, ox, oy, pie } = this; if (!g) return this.plano(); const base = CH - oy - H + pie, n = E.length; E.forEach((a, i) => { this.F.set([ox + a.x, a.w, Math.max(0, a.h), a.l], i * 4); this.G.set([a.viva, a.q], i * 2); });
    g.viewport(0, 0, this.c.width, this.c.height); g.useProgram(this.P1.p); const U = this.P1.U; g.uniform1f(U.e, r); g.uniform1f(U.t, Math.floor(this.tt * 14) / 14); g.uniform1f(U.base, base); g.uniform1f(U.aire, this.aire); g.uniform1i(U.n, n); g.uniform4fv(U.F, this.F); g.uniform2fv(U.G, this.G); g.bindVertexArray(this.v0); g.drawArrays(g.TRIANGLES, 0, 3);
  },
  /* sin WebGL 2: un fuego más simple, con los mismos cuadros de 4 px */
  plano() {
    const { g, E, r, CW, CH, ox, oy, H, pie, tt } = this, base = oy + H - pie, fr = (x) => x - Math.floor(x); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#0b0a13'; g.fillRect(0, 0, CW, CH);
    E.forEach((a, i) => { const n = Math.min(420, 30 + a.w * a.h / 14); for (let j = 0; j < n; j++) { const s = fr(Math.sin(j * 12.9 + i * 78.2) * 43758.5), z = fr(s * 91.7), v = a.viva ? fr(tt * (.4 + z * .4) + s * 7) : 0, u = z * 2 - 1, te = (1 - Math.abs(u)) * .6 + (1 - v) * .5; g.globalAlpha = a.l * (1 - v); g.fillStyle = !a.viva ? '#5a5d68' : te > .8 ? '#ffe9a8' : te > .55 ? '#ffb03c' : te > .3 ? '#f0641c' : '#b3240f'; g.fillRect(Math.floor((ox + a.x + a.w * .5 * u * 1.9 * (v + .05) ** .32 * (1 - v) ** .78 + Math.sin(tt * 3 + v * 6 + i) * a.w * .12 * v) / 4) * 4, Math.floor((base - v * a.h) / 4) * 4, 4, 4); } }); g.globalAlpha = 1;
  },
};

/* en el PC el globo va al costado del tramo apuntado, nunca encima de él */
const evLado = (caja, c) => { const t = $('.pd-tip', caja); if (!t || movil()) return; const w = t.offsetWidth, h = t.offsetHeight, der = c.x + c.w + 8 + w <= EVO.W; t.style.translate = 'none'; t.style.left = `${der ? c.x + c.w + 8 : Math.max(0, c.x - 8 - w)}px`; t.style.top = `${clamp((EVO.H - h) / 2 - 30, 0, EVO.H - h)}px`; };

/* ---------- conexión con la vista ---------- */
{
  const montar = VISTAS.planes.montar;
  PdCampo.ir = (a) => EVO.ir(a);
  PdCampo.salir = function () { if (this.hov < 0) return; this.hov = -1; const c = EVO.caja(); if (c) sinGlobo(c, 'pd-tip'); EVO.numero(); EVO.toca(); };
  PdCampo.apuntar = function (e) {
    const caja = EVO.caja(), q = enEl(e, caja); if (EVO.ux >= 0 && this.hov >= 0) EVO.aire = clamp(EVO.aire + (q.x - EVO.ux) * .006, -1, 1); EVO.ux = q.x; EVO.uy = q.y;
    const i = this.cel.findIndex((c) => q.x >= c.x && q.x < c.x + c.w && q.y >= c.y && q.y < c.y + c.h); if (i === this.hov) return;
    this.hov = i; const c = this.cel[i]; caja.style.cursor = c && (c.va || (c.k && pdDia(c.k))) ? 'pointer' : ''; if (!c) sinGlobo(caja, 'pd-tip'); else { globo(caja, c.px, c.py, c.html, 'pd-tip'); evLado(caja, c); } EVO.numero(); EVO.toca();
  };
  VISTAS.planes.montar = function (el) {
    montar.call(this, el);
    let w0 = 0; new ResizeObserver(([x]) => { const w = Math.round(x.contentRect.width); if (w0 && w && w !== w0) PdCampo.ir(false); if (w) w0 = w; }).observe($('.pd-cvw', el));
    /* un clic en un mes entra a esa vista */
    $('.pd-cvw', el).addEventListener('click', () => { const c = PdCampo.cel[PdCampo.hov]; if (c && c.va) { const [v, k] = c.va; PD.v = v; pdSemana(k); pdCampoP(); } }, true);
  };
}

/* >>> DÍAS DE LA SEMANA (lunes a domingo): tarjetas chicas arriba, el día elegido en grande y su horario a la derecha.
   Es la fusión pedida de las maquetas «Tarjetas» y «Un día en grande» con el «Horario» en chico. No toca el fuego: reemplaza la lista de abajo.
   Color fijo por macro: proteína rosa, carbohidratos violeta, grasas amarillo. La foto elegida para una comida se guarda en C().fotosB (nombre del dibujo o imagen de 60 × 60). */
const SD3 = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], SD_MA = [['p', 'Proteína', 4], ['c', 'Carbohidratos', 4], ['f', 'Grasas', 9]];
const sdEl = () => $('#cp-planes .sd'), sdI = (k) => (fecha(k).getDay() + 6) % 7, sdN = (k) => fecha(k).getDate();
/* un día por venir se muestra con el plan que tiene asignado */
function sdDia(k) {
  const d = pdDia(k); if (d || k <= K_HOY) return d; const x = plan(C().semanaP[sdI(k)]); if (!x) return null;
  return { fut: true, plan: x, T: { k: x.k, p: x.p, c: x.c, f: x.f }, bl: x.bl.map((b) => ({ n: b.n, h: b.h, tope: b.max || Math.round(x.k / x.bl.length), it: b.it, T: sumaIt(b.it) })) };
}
const sdElegido = () => { const ks = semDe(PD.sem); return ks.find((k) => PD.ab.has(k)) || (ks.includes(PD.foco) ? PD.foco : null) || ks.filter(pdDia).pop() || ks[0]; };
const sdEst = (d, k) => (!d ? (k > K_HOY ? 'Sin plan' : 'Sin registro') : d.fut ? 'Por venir' : PD_N[d.est]);
const sdOff = (k) => { const d = pdDia(k); return PD.f && !(d && d.est === PD.f) ? ' off' : ''; };
const sdMeta = (d) => { const x = Math.round(d.T.k - mockMealsData.meta.k); return x > 0 ? `Sobraron ${n0(x)} kcal` : x < 0 ? `Quedaron ${n0(-x)} kcal` : 'Justo en la meta'; };
const sdDif = (v, t) => { const x = Math.round(v - t); return x > 0 ? `Sobraron ${n0(x)}` : x < 0 ? `Faltaron ${n0(-x)}` : 'Justo en el tope'; };
const sdSig = (x) => (Math.round(x) ? `${x > 0 ? '+' : '−'}${n0(Math.abs(x))}` : 'justo');
const sdPlan = (k, d) => `<button class="${d ? 'sdg-pl' : 'pd-t'}" data-cp="pl-dia" data-i="${sdI(k)}" data-fk="p7-${sdI(k)}" aria-haspopup="dialog">${d ? 'Cambiar' : 'Elegir plan'}</button>`;
/* cuánto de las calorías viene de cada macro, de 0 a 1 */
const sdParte = (T) => { const L = SD_MA.map(([x, , e]) => T[x] * e), s = L.reduce((a, b) => a + b, 0) || 1; return L.map((v) => v / s); };

/* ---------- fotos de puntos: cada comida se dibuja en un lienzo de 200 × 200 y se pasa a puntos ---------- */
const FO_G = {
  bola(g, x, y, r, a, b = a) { const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
  ov(g, x, y, rx, ry, t, a, b) { g.save(); g.translate(x, y); g.rotate(t); g.scale(1, ry / rx); FO_G.bola(g, 0, 0, rx, a, b || a); g.restore(); },
  plato(g) { FO_G.bola(g, 100, 100, 95, '#dfe5ea', '#a9b3bd'); FO_G.bola(g, 100, 100, 72, '#f4f6f7', '#cfd6dc'); },
  bol(g, borde, a, b) { FO_G.bola(g, 100, 100, 94, borde, borde); FO_G.bola(g, 100, 100, 76, a, b); },
  camino(g, d, a, b, y0 = 0, y1 = 200) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b || a); g.fillStyle = q; g.fill(new Path2D(d)); },
  raya(g, d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); },
  granos(g, n, cx, cy, R, r, L, s = 7) { let z = s; const u = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = u() * 6.28, d = Math.sqrt(u()) * R; FO_G.ov(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, r * .62, u() * 3, L[i % L.length]); } },
  vaso(g, a, b, alto = 52) { FO_G.camino(g, 'M46 22H154L140 184Q139 190 132 190H68Q61 190 60 184Z', '#b9c8d4', '#8c9caa'); FO_G.camino(g, `M${53 - (52 - alto) * .08} ${alto}H${147 + (52 - alto) * .08}L134 180H66Z`, a, b, alto, 184); g.globalAlpha = .4; FO_G.raya(g, 'M66 40L75 166', '#ffffff', 9); g.globalAlpha = 1; },
};
/* nombre, qué palabras la eligen sola y el dibujo. El orden importa: gana la primera que calce */
const FOTOS = {
  completo: ['Completo', /completo|hot ?dog/, (g, q) => { g.save(); g.translate(100, 100); g.rotate(-.42); g.translate(-100, -100); q.camino(g, 'M8 100Q8 48 62 46H138Q192 48 192 100Q192 152 138 154H62Q8 152 8 100Z', '#e9ab5c', '#a8632a', 46, 154); q.camino(g, 'M4 100Q4 82 24 80H176Q196 82 196 100Q196 118 176 120H24Q4 118 4 100Z', '#d8593f', '#8f2a1e', 80, 120); q.camino(g, 'M22 74H178V96H22Z', '#d6432f', '#d6432f'); q.camino(g, 'M22 92Q60 82 100 92T178 92V118Q140 126 100 116T22 118Z', '#a5cc5a', '#7fa83c', 90, 120); q.raya(g, 'M26 104Q38 88 50 104T74 104T98 104T122 104T146 104T172 104', '#fff8e4', 9); g.restore(); }],
  empanada: ['Empanada', /empanada/, (g, q) => { q.camino(g, 'M10 128Q18 34 100 32Q182 34 190 128Q188 150 164 152H36Q12 150 10 128Z', '#f2bd66', '#b86d28', 32, 152); q.raya(g, 'M20 138Q30 122 42 138T66 138T90 138T114 138T138 138T162 138T182 136', '#8f4f1c', 7); g.globalAlpha = .55; q.ov(g, 78, 66, 30, 14, -.35, '#ffe1a4', '#f2bd66'); g.globalAlpha = 1; [[122, 84], [92, 100], [134, 106], [64, 104]].forEach(([x, y]) => q.bola(g, x, y, 5, '#a55c22')); }],
  papas: ['Papas fritas', /papas? frita/, (g, q) => { [[56, -.2, 34], [74, -.1, 14], [92, .02, 26], [108, -.04, 8], [126, .1, 22], [144, .2, 36], [66, .06, 44], [118, -.12, 40], [100, .1, 48]].forEach(([x, r, y]) => { g.save(); g.translate(x, 120); g.rotate(r); g.fillStyle = '#f7cf5a'; g.fillRect(-7, y - 120, 14, 118); g.fillStyle = '#d99a2e'; g.fillRect(3, y - 120, 4, 118); g.restore(); }); q.camino(g, 'M38 92Q100 122 162 92L148 186Q147 192 140 192H60Q53 192 52 186Z', '#e2503c', '#9c2a20', 92, 192); q.ov(g, 100, 148, 22, 22, 0, '#ffd970', '#f0b63c'); }],
  sopaipilla: ['Sopaipillas', /sopaipilla/, (g, q) => { q.plato(g); q.bola(g, 74, 86, 50, '#f7b04e', '#b7631c'); q.bola(g, 126, 118, 52, '#fbbd5c', '#bd6a20'); [[112, 100], [138, 104], [124, 126], [106, 134], [146, 132], [60, 72], [82, 66], [56, 96]].forEach(([x, y]) => q.bola(g, x, y, 4.5, '#8d4a14')); q.ov(g, 130, 112, 17, 12, .3, '#e5533a', '#a42e1e'); }],
  torta: ['Torta', /torta|kuchen|queque|pastel/, (g, q) => { q.camino(g, 'M14 86L120 34Q178 48 188 82V152L14 160Z', '#f3dfb9', '#d9b57e', 40, 160); q.camino(g, 'M14 104L188 98V112L14 120Z', '#b13b52', '#8f2a40'); q.camino(g, 'M14 136L188 128V142L14 148Z', '#b13b52', '#8f2a40'); q.camino(g, 'M10 88L120 28Q184 44 192 84Q150 96 100 92Q50 100 10 88Z', '#fff7ec', '#f0d9c6', 28, 98); q.bola(g, 122, 44, 17, '#f0566a', '#9c1c34'); q.raya(g, 'M124 28Q132 14 144 12', '#6d9a46', 5); }],
  bebida: ['Bebida', /bebida|jugo|gaseosa/, (g, q) => { q.raya(g, 'M112 120L134 6', '#e2503c', 9); q.vaso(g, '#7c3a22', '#3d1710', 48); [[82, 72, .3], [116, 66, -.2], [98, 96, .1]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#d3a68c'; g.fillRect(-13, -13, 26, 26); g.fillStyle = '#f0d6c4'; g.fillRect(-13, -13, 12, 12); g.restore(); }); }],
  batido: ['Batido', /batido|proteina con leche|shake/, (g, q) => { q.raya(g, 'M108 110L128 4', '#6fb6e6', 9); q.vaso(g, '#e6c3a2', '#a9744e', 40); q.ov(g, 100, 42, 46, 11, 0, '#fff4e6', '#e7cdb2'); [[84, 40], [108, 45], [120, 38]].forEach(([x, y]) => q.bola(g, x, y, 5, '#8a5434')); }],
  leche: ['Leche con cacao', /leche|milo|chocolate/, (g, q) => { q.vaso(g, '#c08a60', '#7d4c2e', 46); q.ov(g, 100, 47, 46, 10, 0, '#e2b893', '#b57f56'); }],
  pescado: ['Pescado', /merluza|pescado|salmon|reineta/, (g, q) => { q.plato(g); q.camino(g, 'M22 92Q58 48 118 56Q160 62 176 92Q150 122 104 122Q54 122 22 92Z', '#ffd9ae', '#d28a4c', 50, 124); ['M66 66Q76 90 68 116', 'M92 58Q104 88 94 121', 'M120 58Q132 88 122 120', 'M146 68Q152 90 146 110'].forEach((d) => q.raya(g, d, '#b86f38', 4)); [[64, 146, 18], [100, 152, 19], [136, 144, 17]].forEach(([x, y, r]) => q.bola(g, x, y, r, '#fbe9a2', '#d3a94c')); q.ov(g, 158, 124, 15, 9, .7, '#8fbf52', '#5b8a30'); }],
  atun: ['Atún con tomate', /atun/, (g, q) => { q.plato(g); q.granos(g, 26, 78, 92, 36, 15, ['#d99e82', '#c07f63', '#e8b79c'], 5); [[132, 74], [144, 106], [122, 132]].forEach(([x, y]) => { q.bola(g, x, y, 21, '#f0614a', '#b52a1e'); q.bola(g, x - 2, y - 2, 11, '#f79a80', '#e0563f'); }); ['M62 138Q84 118 110 146', 'M96 60Q112 48 124 56'].forEach((d) => q.raya(g, d, '#d9c4e6', 7)); q.granos(g, 7, 92, 120, 42, 6, ['#7fb04a'], 9); }],
  pollo: ['Pollo con arroz', /pollo/, (g, q) => { q.plato(g); q.ov(g, 72, 84, 44, 36, -.3, '#fffdf4', '#e2dcc6'); q.granos(g, 46, 72, 84, 36, 5, ['#ffffff', '#d6cfb6', '#f7f1dc'], 3); q.camino(g, 'M88 128Q84 92 122 80Q160 74 166 104Q166 138 128 148Q96 150 88 128Z', '#eaa455', '#9d5420', 76, 150); ['M106 104L148 92', 'M102 122L156 108', 'M112 138L152 126'].forEach((d) => q.raya(g, d, '#6d3412', 5)); q.granos(g, 12, 64, 138, 24, 11, ['#74ab44', '#9cc95e', '#4f8430'], 11); q.bola(g, 86, 150, 9, '#ef5b44', '#b52a1e'); }],
  cazuela: ['Cazuela', /cazuela|sopa|guiso|caldo/, (g, q) => { q.bol(g, '#7d4a33', '#f0b352', '#c0701f'); q.ov(g, 72, 86, 27, 20, .3, '#a8623c', '#6d3820'); q.bola(g, 126, 78, 24, '#fff0b0', '#e0b84e'); q.camino(g, 'M80 122H128Q136 122 136 130V146Q136 154 128 154H80Q72 154 72 146V130Q72 122 80 122Z', '#ffd84e', '#dc9f22', 122, 154); ['M84 124V152', 'M98 123V153', 'M112 123V153', 'M126 124V152', 'M73 138H135'].forEach((d) => q.raya(g, d, '#c0821a', 2.5)); q.granos(g, 9, 108, 108, 56, 6, ['#6fa53f', '#93c65a'], 21); }],
  charquican: ['Charquicán', /charquican|pure|zapallo/, (g, q) => { q.bol(g, '#4a5a68', '#f2a944', '#c7731f'); q.granos(g, 18, 100, 104, 52, 8, ['#8a4c2c', '#6faa42', '#ffd75e'], 13); q.ov(g, 100, 84, 34, 27, .2, '#ffffff', '#e6e6de'); q.bola(g, 102, 84, 13, '#ffc93a', '#ee9a16'); }],
  lentejas: ['Lentejas', /lenteja|poroto|garbanzo/, (g, q) => { q.bol(g, '#5a6a78', '#9a6236', '#6a3c1e'); q.granos(g, 90, 100, 100, 66, 8, ['#a8703e', '#7d4a26', '#c08a52'], 17); q.ov(g, 78, 82, 28, 21, -.3, '#fffdf4', '#ddd6bf'); [[124, 116], [136, 88], [104, 136]].forEach(([x, y]) => q.bola(g, x, y, 9, '#f59440', '#c9601a')); }],
  tallarines: ['Tallarines', /tallarin|fideo|pasta|spaghetti|lasana/, (g, q) => { q.plato(g); q.bola(g, 100, 102, 58, '#f8dc90', '#c9963e'); [12, 22, 32, 42, 52].forEach((r, i) => { g.strokeStyle = i % 2 ? '#ffeeb4' : '#b98430'; g.lineWidth = 4.5; g.beginPath(); g.arc(100 + (i % 2 ? 4 : -3), 102, r, i, i + 4.7); g.stroke(); }); q.ov(g, 100, 92, 35, 27, .2, '#dc4a30', '#9c2618'); q.granos(g, 16, 100, 92, 25, 7, ['#7a3018', '#b43a22'], 5); q.ov(g, 106, 78, 12, 7, -.5, '#86bb4e', '#578a2c'); }],
  palta: ['Pan con palta', /palta/, (g, q) => { q.camino(g, 'M20 78Q14 30 66 30H134Q186 30 180 78Q176 92 170 98V160Q170 176 154 176H46Q30 176 30 160V98Q24 92 20 78Z', '#d8964e', '#97581f', 30, 176); q.camino(g, 'M36 78Q34 46 68 46H132Q166 46 164 78Q160 90 154 94V148Q154 160 142 160H58Q46 160 46 148V94Q40 90 36 78Z', '#b9d765', '#6f9c33', 46, 160); q.ov(g, 100, 100, 36, 30, .1, '#ffffff', '#e9ebe4'); q.bola(g, 102, 100, 15, '#ffc93a', '#ee9612'); q.granos(g, 8, 100, 100, 58, 3, ['#4c6a20'], 31); }],
  pita: ['Pita con pavo', /pita|pavo|wrap|taco/, (g, q) => { q.camino(g, 'M16 142Q14 40 100 34Q186 40 184 142Z', '#d79a56', '#a4662c', 34, 142); q.raya(g, 'M34 112Q48 96 62 112T90 112T118 112T146 112T168 110', '#86bb4e', 16); q.raya(g, 'M34 128Q60 114 86 128T138 128T168 126', '#f2a4a0', 14); q.camino(g, 'M10 156Q22 78 100 74Q178 78 190 156Q188 168 176 168H24Q12 168 10 156Z', '#f6d8a0', '#c98c46', 74, 168); [[68, 112], [104, 98], [136, 120], [92, 138], [52, 142], [150, 148]].forEach(([x, y]) => q.ov(g, x, y, 9, 6, .4, '#b4763a')); }],
  huevos: ['Huevos', /huevo|omelet|tortilla/, (g, q) => { q.plato(g); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(100, 100, 78, 0, 7); g.fill(); q.camino(g, 'M34 92Q30 48 74 46Q112 42 118 78Q124 114 84 122Q42 126 34 92Z', '#ffffff', '#e6e8ea', 44, 124); q.camino(g, 'M86 128Q80 92 122 86Q164 86 164 122Q162 158 122 158Q92 156 86 128Z', '#ffffff', '#dfe2e5', 86, 158); q.bola(g, 78, 84, 19, '#ffd04a', '#ef9410'); q.bola(g, 126, 122, 19, '#ffd04a', '#ef9410'); }],
  avena: ['Avena con fruta', /avena|granola|cereal/, (g, q) => { q.bol(g, '#4d7288', '#f0dcb6', '#cda873'); q.granos(g, 60, 100, 104, 64, 6, ['#fbeccd', '#c79c62', '#e6c896'], 23); [[66, 72], [90, 60], [116, 64]].forEach(([x, y]) => { q.bola(g, x, y, 17, '#fff0ae', '#eac75c'); q.bola(g, x, y, 5, '#c59a3c'); }); [[122, 112], [140, 98], [136, 126], [116, 134]].forEach(([x, y]) => q.bola(g, x, y, 11, '#7f8df0', '#33348c')); q.bola(g, 70, 118, 16, '#f2566a', '#a81c34'); }],
  yogur: ['Yogur', /yogur/, (g, q) => { q.bol(g, '#6c7f92', '#ffffff', '#d9dde6'); g.strokeStyle = '#c3cad8'; g.lineWidth = 6; g.beginPath(); g.arc(94, 108, 38, .6, 4.4); g.stroke(); [[112, 70], [88, 78]].forEach(([x, y]) => q.bola(g, x, y, 15, '#f2566a', '#a81c34')); [[134, 90], [118, 96], [102, 100]].forEach(([x, y]) => q.bola(g, x, y, 11, '#7f8df0', '#33348c')); q.granos(g, 14, 78, 126, 22, 6, ['#c98f4a', '#e5b878'], 27); }],
  quesillo: ['Quesillo', /quesillo|queso fresco|ricotta/, (g, q) => { q.camino(g, 'M12 88L104 34L188 84V142L98 188L12 138Z', '#dfe3dc', '#a9b0a6', 34, 188); q.camino(g, 'M12 88L104 34L188 84L98 134Z', '#ffffff', '#eef0e8', 34, 134); q.camino(g, 'M56 88Q88 54 138 74Q160 88 134 100V146Q126 160 118 146V112Q100 124 88 116V158Q80 172 72 156V106Q46 104 56 88Z', '#ffc94e', '#d07a0c', 66, 168); }],
  pan: ['Pan con queso', /pan |^pan|marraqueta|hallulla|sandwich|tostada/, (g, q) => { q.camino(g, 'M14 122Q10 40 100 38Q190 40 186 122Z', '#f0bd72', '#bd7a34', 38, 124); [[66, 78], [100, 66], [134, 78], [84, 96], [118, 96]].forEach(([x, y]) => q.bola(g, x, y, 4.5, '#935a22')); q.camino(g, 'M8 118H192L176 132L160 128L138 148L112 130L78 142L50 130L26 134Z', '#ffd75a', '#efa824', 116, 148); q.camino(g, 'M18 140H182Q184 172 148 172H52Q16 172 18 140Z', '#dba258', '#9b5f26', 140, 172); }],
  ensalada: ['Ensalada', /ensalada|chilena|tomate|lechuga|verdura/, (g, q) => { q.bol(g, '#8a6a48', '#a5cf62', '#5d8f34'); q.granos(g, 24, 100, 100, 58, 19, ['#8fc452', '#6aa038', '#b8dc78'], 19); [[72, 82], [126, 78], [104, 128]].forEach(([x, y]) => { q.bola(g, x, y, 22, '#f0614a', '#b52a1e'); q.bola(g, x - 2, y - 2, 12, '#f8a088', '#e0563f'); }); g.strokeStyle = '#e9dcf2'; g.lineWidth = 6; [[100, 92, 19], [138, 116, 15], [70, 120, 14]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }); }],
  platano: ['Plátano', /platano|banana/, (g, q) => { q.camino(g, 'M150 16Q164 14 164 28Q196 118 126 164Q74 192 28 164Q18 156 26 146Q92 146 116 104Q136 68 140 30Q140 18 150 16Z', '#ffe36a', '#d99e1c', 16, 178); q.raya(g, 'M150 44Q156 112 112 146Q80 166 44 160', '#b47c10', 5); q.raya(g, 'M150 18L154 30', '#6a4a16', 11); q.bola(g, 27, 156, 7, '#6a4a16'); }],
  manzana: ['Fruta', /manzana|fruta|pera|naranja|uva/, (g, q) => { q.camino(g, 'M100 62Q66 38 38 62Q14 92 34 140Q56 190 88 184Q100 178 112 184Q144 190 166 140Q186 92 162 62Q134 38 100 62Z', '#f4604c', '#a01c22', 46, 188); g.globalAlpha = .55; q.ov(g, 62, 92, 13, 24, .35, '#ffc4b0', '#f4604c'); g.globalAlpha = 1; q.raya(g, 'M100 64Q98 38 110 18', '#6d4420', 8); q.camino(g, 'M110 40Q130 10 162 18Q154 46 112 44Z', '#a2d25c', '#5f9432', 14, 46); }],
  frutos: ['Frutos secos', /frutos secos|nuez|mani|almendra/, (g, q) => { q.bol(g, '#5a4a3c', '#7c5a38', '#4c321c'); q.granos(g, 34, 100, 100, 56, 19, ['#c98848', '#a4622a', '#e6b678', '#8a4c20'], 29); }],
  te: ['Té o café', /(^| )te( |$)|cafe|mate|infusion/, (g, q) => { q.bola(g, 96, 104, 92, '#dbe2e8', '#9fabb6'); g.strokeStyle = '#f0f3f5'; g.lineWidth = 14; g.beginPath(); g.arc(160, 84, 24, 0, 7); g.stroke(); q.bola(g, 94, 102, 66, '#ffffff', '#d5dce2'); q.bola(g, 94, 102, 52, '#c9742c', '#6e3210'); g.globalAlpha = .6; q.ov(g, 78, 82, 19, 9, -.6, '#ffce8c', '#c9742c'); g.globalAlpha = 1; }],
  plato: ['Plato vacío', /$^/, (g, q) => { q.plato(g); g.strokeStyle = '#b6bfc8'; g.lineWidth = 3; g.beginPath(); g.arc(100, 100, 46, 0, 7); g.stroke(); }],
};
const FO_N = 30, FO_C = new Map();
/* achica a la mitad varias veces, para que cada punto promedie su zona y no tome un píxel al azar */
function foMuestra(im, lado, x = 0, y = 0) {
  let c = document.createElement('canvas'), n = FO_N * 8; c.width = c.height = n; c.getContext('2d').drawImage(im, x, y, lado, lado, 0, 0, n, n);
  while (n > FO_N) { const d = document.createElement('canvas'); d.width = d.height = n / 2; d.getContext('2d').drawImage(c, 0, 0, n / 2, n / 2); c = d; n /= 2; } return c;
}
const foAuto = (b) => { const L = [...b.it].sort((p, q) => q.k * q.x - p.k * p.x); for (const q of L) { const t = sinTilde(q.n), k = Object.keys(FOTOS).find((i) => FOTOS[i][1].test(t)); if (k) return k; } return 'plato'; };
const foLlave = (k, i) => { const d = sdDia(k); return d && d.fut ? `${d.plan.id}|${i}` : `${k}|${i}`; }, foDe = (k, i, b) => (C().fotosB || {})[foLlave(k, i)] || foAuto(b);
/* colores de los puntos: de un dibujo al tiro; de una imagen propia, apenas carga */
async function foDatos(id) {
  if (FO_C.has(id)) return FO_C.get(id); let c;
  if (FOTOS[id]) { c = document.createElement('canvas'); c.width = c.height = FO_N * 8; const g = c.getContext('2d'); g.scale(FO_N * 8 / 200, FO_N * 8 / 200); FOTOS[id][2](g, FO_G); c = foMuestra(c, FO_N * 8); }
  else { const im = new Image(); im.src = id; await im.decode(); c = foMuestra(im, im.width); }
  const q = c.getContext('2d').getImageData(0, 0, FO_N, FO_N).data, propia = !FOTOS[id], P = [];
  for (let i = 0; i < FO_N * FO_N; i++) { const a = q[i * 4 + 3] / 255, l = (q[i * 4] * .3 + q[i * 4 + 1] * .59 + q[i * 4 + 2] * .11) / 255; P.push(a > .15 ? [(propia ? .16 + .34 * l : .3 + .18 * l) * Math.sqrt(a), [q[i * 4], q[i * 4 + 1], q[i * 4 + 2]]] : [.12, [38, 46, 60]]); }
  FO_C.set(id, P); return P;
}
/* pinta y, si el lienzo ya tenía otra comida, los puntos cambian en una ola de izquierda a derecha */
async function foPintar(cv, id, ola = true) {
  cv._id = id; const P = await foDatos(id).catch(() => foDatos('plato')); if (cv._id !== id || !cv.isConnected) return; const W = cv.clientWidth, r = Math.min(3, devicePixelRatio || 1) * Math.max(1, Z), n = FO_N, s = W / n, g = cv.getContext('2d'), A = cv._P; if (!W) return; cv.width = cv.height = Math.round(W * r); cv._P = P;
  const cuadro = (u) => { if (cv._P !== P) return; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, W); for (let i = 0; i < P.length; i++) { const x = i % n, y = Math.floor(i / n), e = clamp(u * 1.8 - .8 * (x / n * .75 + y / n * .25), 0, 1), k = e * e * (3 - 2 * e), a = A ? A[i] : [0, P[i][1]]; g.fillStyle = k === 1 ? pdCol(P[i][1]) : pdCol(pdMez(a[1], P[i][1], k)); g.beginPath(); g.arc((x + .5) * s, (y + .5) * s, (a[0] + (P[i][0] - a[0]) * k) * s, 0, 7); g.fill(); } };
  if (ola && !reducido() && A !== P) durante(620, cuadro); else cuadro(1);
}


/* ---------- tarjetas chicas ---------- */
const sdNotaI = (k, d) => `<span class="pd-in" data-in="${k}" title="Tiene nota"${d && (d.nota || '').trim() ? '' : ' hidden'}>${ic('nota')}</span>`;
function sdTarjeta(k, i, a) {
  const d = sdDia(k), m = mockMealsData.meta, c = PD.cmp, real = d && !d.fut;
  return `<button class="sdt${k === K_HOY ? ' hoy' : ''}${real ? '' : ' fut'}${sdOff(k)}" data-k="${k}" data-fk="sd-${k}" ${c ? `data-cp="pd-elegir" aria-pressed="${c.includes(k)}"${real ? '' : ' disabled'}` : `data-cp="pd-ver" aria-current="${k === a}"`} aria-label="${DIAS7[i]} ${sdN(k)}: ${d ? `${n0(d.T.k)} kcal, ` : ''}${sdEst(d, k).toLowerCase()}">
    <span class="sdt-d"><b>${SD3[i]}</b> ${sdN(k)}${k === K_HOY ? '<u>hoy</u>' : ''}<span class="hueco"></span>${sdNotaI(k, d)}<i class="sdt-e"${real ? ` data-e="${d.est}"` : ''}></i></span>
    <span class="sdt-k"><strong>${d ? n0(d.T.k) : '—'}</strong><span class="sdt-m" aria-hidden="true">${SD_MA.map(([x]) => `<i class="${x}" style="--v:${real ? clamp(d.T[x] / m[x], .04, 1).toFixed(2) : 0}"></i>`).join('')}</span></span></button>`;
}

/* ---------- el día en grande ---------- */
function sdBloque(k, d, b, i) {
  const pasa = !d.fut && b.T.k > b.tope * 1.05, w = sdParte(b.T);
  return `<article class="sdc" data-g="${i}"><button class="sdc-f" data-cp="sd-foto" data-k="${k}" data-i="${i}" data-fk="fo-${i}" aria-haspopup="dialog" aria-label="Cambiar la imagen de ${esc(b.n)}"><canvas data-foto="${i}" aria-hidden="true"></canvas><span>${ic('imagen')}</span></button><div class="sdc-t">
    <div class="pd-bc">${d.fut ? `<time class="mono">${esc(b.h)}</time><b class="sdc-n">${esc(b.n)}</b>` : `<input type="time" value="${b.h}" data-bl="${i}" data-c="h" aria-label="Hora de ${esc(b.n)}"><input value="${esc(b.n)}" data-bl="${i}" data-c="n" maxlength="18" aria-label="Nombre del bloque">`}</div>
    <p class="sdc-k"><b>${n0(b.T.k)}</b> <span>/ ${n0(b.tope)}</span>${d.fut ? '' : `<em${pasa ? ' data-e="no"' : ''} title="${sdDif(b.T.k, b.tope)}" aria-label="${sdDif(b.T.k, b.tope)}">${sdSig(b.T.k - b.tope)}</em>`}</p>
    <span class="sdc-b" aria-hidden="true">${b.T.k ? SD_MA.map(([x], j) => `<i class="${x}" style="flex-grow:${w[j].toFixed(3)}"></i>`).join('') : ''}</span>
    <div class="sdc-i">${b.it.map((q) => `<button data-q="${pdQ(q)}"><span>${esc(q.corto || q.n)}${q.x !== 1 ? ` ×${n1(q.x)}` : ''}</span><b>${n0(q.k * q.x)}</b></button>`).join('') || '<p class="pd-va">Sin comidas</p>'}</div></div></article>`;
}
const sdNotaT = (k, d) => { const x = (d.nota || '').trim() || d.ctx.join(', '); return `<button class="sdg-no${(d.nota || '').trim() ? ' con' : ''}" data-cp="sd-nota" data-k="${k}" data-fk="sd-nota" aria-haspopup="dialog" aria-label="Nota del día${x ? `: ${esc(x)}` : ''}" title="${x ? esc(x) : 'Agregar una nota'}">${ic('nota')}</button>`; };
function sdGrande(k) {
  const d = sdDia(k), i = sdI(k), m = mockMealsData.meta, t = `<h3>${DIAS7[i]} <span>${dm(k)}${k === K_HOY ? ' · hoy' : ''}</span>${d && !d.fut ? sdNotaT(k, d) : ''}</h3>`;
  if (!d) return `<div class="sdg-v">${t}<p class="pd-va">${k > K_HOY ? 'Todavía no tiene un plan asignado.' : 'No anotaste comidas este día.'}</p>${k > K_HOY ? sdPlan(k, d) : ''}</div>`;
  return `<header class="sdg-h"><div class="sdg-k"><b>${n0(d.T.k)}</b><div>${t}<p>${d.fut ? `kcal del plan<br>${esc(d.plan.n)} · ${sdPlan(k, d)}` : `de ${n0(m.k)} kcal<br><em data-e="${d.est}">${sdMeta(d)}</em>`}</p></div></div>
      <dl class="sdg-m">${SD_MA.map(([x, n]) => { const v = d.T[x], r = v / m[x], on = Math.round(clamp(r, 0, 1) * 16), de = Math.round(v - m[x]); return `<div class="${x}"><dt>${n}</dt><dd><b>${n0(v)}</b>${d.fut ? ' g' : ` / ${m[x]} g`}${!d.fut && de > m[x] * .1 ? `<em>+${n0(de)}</em>` : ''}</dd><span aria-hidden="true">${Array.from({ length: 16 }, (_, j) => `<i${j < on ? ' class="on"' : ''}></i>`).join('')}</span></div>`; }).join('')}</dl></header>
    <div class="sdg-c" style="--n:${d.bl.length}">${d.bl.map((b, j) => sdBloque(k, d, b, j)).join('')}</div>`;
}

/* ---------- horario del día: una columna de horas y cada comida en su sitio ----------
   Tres tamaños, guardados en C().horario: 'min' (solo las horas), '' (normal) y 'ancho' (crece hacia la izquierda y muestra comidas, calorías y macros). */
const sdHB = () => { const v = C().horario || '', m = v === 'min', a = v === 'ancho'; return `<button class="sdh-a" data-cp="sd-hor" data-v="${a || m ? '' : 'ancho'}" data-fk="sh-a" aria-label="${a ? 'Volver el horario a su tamaño normal' : 'Agrandar el horario hacia la izquierda'}" title="${a ? 'Achicar' : 'Agrandar'}">${ic(a ? 'de' : 'iz')}</button><button class="sdh-n" data-cp="sd-hor" data-v="${m ? '' : 'min'}" data-fk="sh-n" aria-expanded="${!m}" aria-label="${m ? 'Abrir el horario' : 'Minimizar el horario'}" title="${m ? 'Abrir' : 'Minimizar'}">${ic(m ? 'mas' : 'menos')}</button>`; };
const sdH = (h) => { const [a, b] = h.split(':').map(Number); return a < 5 ? a + 24 + b / 60 : a + b / 60; }, sdHm = (x) => `${Math.floor(x)} h${Math.round(x % 1 * 60) ? ` ${Math.round(x % 1 * 60)}` : ''}`;
function sdHorario(k) {
  const d = sdDia(k), L = d ? d.bl.map((b, i) => ({ b, i, h: sdH(b.h) })).sort((p, q) => p.h - q.h) : []; if (!L.length) return `<h3>Horario</h3>${sdHB()}<p class="pd-va">${sdEst(d, k)}</p>`;
  const a = Math.min(8, Math.floor(L[0].h)), z = Math.max(22, L[L.length - 1].h) + 2.4, y = (h) => (h - a) / (z - a) * 100, sep = (z - a) * .135; let u = -9; L.forEach((q) => { q.y = u = Math.max(q.h, u + sep); }); for (let i = L.length - 1, t = z - sep; i >= 0; i--, t -= sep) if (L[i].y > t) L[i].y = t; else break;   // dos comidas muy juntas no se tapan
  let horas = ''; for (let h = Math.ceil(a / 2) * 2; h < z - .6; h += 2) horas += `<span style="top:${y(h).toFixed(2)}%">${String(h % 24).padStart(2, '0')}</span>`;
  return `<h3>Horario <span>${sdHm(L[L.length - 1].h - L[0].h)} entre la primera y la última</span></h3>${sdHB()}<div class="sdh-c" role="list">${horas}${L.map((q, j) => { const s = L[j + 1], hs = s ? s.h - q.h : 0; return `<div class="sdh-e" role="listitem" data-g="${q.i}" style="top:${y(q.y).toFixed(2)}%"><time>${esc(q.b.h)}</time><b>${esc(q.b.n)}</b><small>${q.b.it.length ? esc(q.b.it[0].corto || q.b.it[0].n) + (q.b.it.length > 1 ? ` y ${q.b.it.length - 1} más` : '') : 'Sin comidas'}</small><span class="sdh-m">${SD_MA.map(([x, n]) => `<i class="${x}" title="${n}">${n0(q.b.T[x])} g</i>`).join('')}</span><span class="sdh-k">${n0(q.b.T.k)} kcal</span>${((l) => `<span class="sdh-l" title="${l}">${l}</span>`)(q.b.it.map((x) => esc(x.corto || x.n)).join(', ') || 'Sin comidas')}</div>${hs >= 6 && !d.fut ? `<em style="top:${((y(q.y) + 13.5 + y(s.y)) / 2).toFixed(2)}%">${sdHm(hs)} sin comer</em>` : ''}`; }).join('')}</div>`;
}

/* ---------- montaje y cambio de día ---------- */
const sdFotos = (el, k, ola) => { const d = sdDia(k); if (d) $$('canvas[data-foto]', el).forEach((c) => { foPintar(c, foDe(k, +c.dataset.foto, d.bl[+c.dataset.foto]), ola); }); };
function sdPintar() {
  const el = sdEl(), k = sdElegido(), ks = semDe(PD.sem); PD.ab.clear(); PD.ab.add(k); el.dataset.h = C().horario || '';
  el.innerHTML = `${PD.f && !ks.some((q) => !sdOff(q)) ? `<p class="pd-va sd-va">Ningún día de esta semana quedó «${PD_F.find(([v]) => v === PD.f)[1]}». <button class="pd-t" data-cp="pd-filtro" data-v="">Ver todos</button></p>` : ''}<nav class="sdt-7" aria-label="Días de la semana">${ks.map((q, i) => sdTarjeta(q, i, k)).join('')}</nav><section class="sdg" data-k="${k}" aria-label="Día elegido">${sdGrande(k)}</section><aside class="sdh" aria-label="Horario del día">${sdHorario(k)}</aside>`; sdFotos(el, k, false);
}
function sdIr(k) {
  const el = sdEl(), g = $('.sdg', el), hr = $('.sdh', el), antes = g.dataset.k; if (antes === k) return; PD.ab.clear(); PD.ab.add(k); $$('.sdt', el).forEach((b) => b.setAttribute('aria-current', String(b.dataset.k === k)));
  /* las fotos conservan sus puntos del día anterior para transformarse, y las horas viajan a su nuevo lugar */
  const P = $$('canvas[data-foto]', g).map((c) => c._P), T = $$('.sdh-e', hr).map((e) => e.offsetTop), N = $('.sdg-k b', g), v0 = N ? +N.textContent.replace(/\D/g, '') : 0; g.dataset.k = k; delete g.dataset.g; g.innerHTML = sdGrande(k); hr.innerHTML = sdHorario(k); $$('canvas[data-foto]', g).forEach((c, i) => { c._P = P[i]; }); sdFotos(g, k, true); if (reducido()) return;
  const s = k > antes ? 1 : -1, entra = (x, i) => x.animate([{ opacity: 0, transform: `translateX(${12 * s}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 30, easing: PD_E, fill: 'backwards' }); $$('.sdc-t', g).forEach(entra);
  $$('.sdh-e', hr).forEach((e, i) => { const y = T[i] === undefined ? 0 : T[i] - e.offsetTop; e.animate([{ transform: `translateY(${y}px)`, opacity: T[i] === undefined ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: PD_E }); }); const b = $('.sdg-k b', g), v1 = sdDia(k) ? Math.round(sdDia(k).T.k) : 0; if (b && v0) durante(380, (u) => { if (b.isConnected) b.textContent = n0(v0 + (v1 - v0) * sale(u)); });
}

/* cambia el tamaño del horario; lo demás viaja desde donde estaba hasta su nuevo lugar (se puede interrumpir) */
function sdHor(b) {
  const el = sdEl(), hr = $('.sdh', el), k = $('.sdg', el).dataset.k, L = () => $$('.sdt, .sdg-k, .sdg-m > div, .sdc', el), A = L().map((e) => e.getBoundingClientRect()), h0 = hr.getBoundingClientRect(), fk = b.dataset.fk;
  C().horario = el.dataset.h = b.dataset.v; guardar(); hr.innerHTML = sdHorario(k); sdFotos(el, k, false); const f = $(`[data-fk="${fk}"]`, hr); if (f) f.focus({ preventScroll: true }); if (reducido()) return;
  L().forEach((e, i) => { e.getAnimations().forEach((x) => x.cancel()); const a = A[i], q = e.getBoundingClientRect(); if (a && q.width) e.animate([{ transformOrigin: '0 0', transform: `translate(${(a.left - q.left) / Z}px, ${(a.top - q.top) / Z}px) scale(${a.width / q.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 360, easing: PD_E }); });
  const h1 = hr.getBoundingClientRect(), d = (h0.left - h1.left) / Z; if (d > 0) hr.animate([{ clipPath: `inset(0 0 0 ${d}px round 16px)` }, { clipPath: 'inset(0 0 0 -14px round 16px)' }], { duration: 360, easing: PD_E }); $$('h3, .sdh-c', hr).forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }));
}

/* elegir la imagen de una comida: un dibujo o una foto propia pasada a puntos */
function sdElegirFoto(btn) {
  const k = btn.dataset.k, i = +btn.dataset.i, b = sdDia(k).bl[i], ll = foLlave(k, i), F = () => C().fotosB || (C().fotosB = {});
  const pon = (id) => { if (id) F()[ll] = id; else delete F()[ll]; guardar(); const c = $(`.sdg[data-k="${k}"] canvas[data-foto="${i}"]`); if (c) foPintar(c, foDe(k, i, b)); };
  abrirPanel({ ancla: btn, clase: 'pd-sm sdf-p', ancho: 500, titulo: `Imagen de ${b.n}`, html: `<div class="sdf-a"><label class="btn prim sdf-s">Subir una foto<input type="file" accept="image/*"></label><button class="btn" data-f="">Elegir según la comida</button></div><p class="sdf-m" role="status">Tu foto se convierte en puntos y se queda en este equipo.</p><div class="sdf-g" role="group" aria-label="Dibujos">${Object.entries(FOTOS).filter(([q]) => q !== 'plato').map(([q, [n]]) => `<button data-f="${q}"><canvas data-dib="${q}" aria-hidden="true"></canvas><span>${n}</span></button>`).join('')}</div>`, montar: (p) => {
    const marca = () => $$('[data-f]', p).forEach((q) => q.setAttribute('aria-pressed', String((F()[ll] || '') === q.dataset.f))); marca(); requestAnimationFrame(() => $$('canvas[data-dib]', p).forEach((c) => foPintar(c, c.dataset.dib, false)));
    p.addEventListener('click', (e) => { const q = e.target.closest('[data-f]'); if (!q) return; pon(q.dataset.f); marca(); });
    $('input', p).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { const m = await createImageBitmap(f, { imageOrientation: 'from-image' }), l = Math.min(m.width, m.height), c = document.createElement('canvas'); c.width = c.height = FO_N * 2; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, (m.width - l) / 2, (m.height - l) / 2, l, l, 0, 0, FO_N * 2, FO_N * 2); pon(c.toDataURL('image/jpeg', .9)); marca(); $('.sdf-m', p).textContent = 'Lista. Puedes cambiarla cuando quieras.'; } catch (er) { $('.sdf-m', p).textContent = 'No pude abrir esa imagen. Prueba con JPG, PNG o WebP.'; } e.target.value = ''; });
  } });
}
function sdEditarNota(btn) {
  const k = btn.dataset.k, d = pdDia(k);
  abrirPanel({ ancla: btn, clase: 'pd-sm sdn-p', ancho: 420, titulo: `Nota del ${pdDiaN(k).toLowerCase()} ${sdN(k)}`, html: `<textarea class="pd-nota" rows="4" maxlength="400" aria-label="Nota del día" placeholder="Hoy me salí de mis comidas porque…" data-foco>${esc(d.nota || '')}</textarea><div class="pd-ctx" role="group" aria-label="Contexto del día">${mockMealsData.etiquetas.map((t) => `<button data-cp="pd-ctx" data-k="${k}" data-v="${esc(t)}" aria-pressed="${d.ctx.includes(t)}">${t}</button>`).join('')}</div><span class="pd-an"><i></i>Vínculo con Mente · Ánimo del día (${d.animo || '—'}/5)</span>`,
    montar: (p) => $('textarea', p).addEventListener('input', (e) => { d.nota = e.target.value; const n = $(`[data-in="${k}"]`, sdEl()); if (n) n.hidden = !d.nota.trim(); }),
    cerrar: () => { const b = $(`.sdg-no[data-k="${k}"]`); if (b) b.outerHTML = sdNotaT(k, d); } });
}

/* ---------- conexión: las mismas acciones de siempre ---------- */
{
  const montar = VISTAS.planes.montar;
  pdLista = function () { const el = sdEl(); if (!el) return; const f = document.activeElement && el.contains(document.activeElement) && document.activeElement.dataset.fk; sdPintar(); if (f) { const b = $(`[data-fk="${f}"]`, el); if (b) b.focus({ preventScroll: true }); } };
  pdAlternar = function (k) { pdPop(); sdIr(k); if (PD.foco !== k) { PD.foco = k; if (PD.v === 'dia' && pdDia(k)) pdCampoP(); } };
  pdIrDia = function (k) { pdSemana(k); if (PD.f && pdDia(k) && pdDia(k).est !== PD.f) { PD.f = ''; pdCabeza(); pdLista(); } pdAlternar(k); PD.foco = k; pdCampoP(); requestAnimationFrame(() => { const r = sdEl(); if (r) r.scrollIntoView({ block: 'nearest', behavior: reducido() ? 'auto' : 'smooth' }); }); };
  Object.assign(ACC, { 'sd-foto': sdElegirFoto, 'sd-nota': sdEditarNota, 'sd-hor': sdHor });
  VISTAS.planes.montar = function (el) {
    montar.call(this, el); const v = $('.pd-dias', el), s = document.createElement('section'); v.hidden = true; s.className = 'sd'; s.setAttribute('aria-label', 'Días de la semana'); v.after(s);
    s.addEventListener('change', (e) => { const i = e.target, r = i.closest('.sdg'); if (i.dataset.bl === undefined || !r) return; const d = pdDia(r.dataset.k), q = d.bl[+i.dataset.bl], t = i.value.trim(); if (!t) { i.value = q[i.dataset.c]; return; } q[i.dataset.c] = t; pdSumar(d); $('.pd-kpi', el).innerHTML = pdKpiH(); $('.sdh', s).innerHTML = sdHorario(r.dataset.k); });
    /* la comida señalada se enciende a la vez en su tarjeta y en el horario */
    const luz = (e) => { const g = $('.sdg', s); if (!g) return; const r = e.target.closest('[data-g]:not(.sdg)'), n = r ? r.dataset.g : ''; if ((g.dataset.g || '') === n) return; g.dataset.g = n; $$('.sdc, .sdh-e', s).forEach((x) => x.classList.toggle('on', !!n && x.dataset.g === n)); };
    s.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') luz(e); }); s.addEventListener('pointerleave', () => luz({ target: s })); s.addEventListener('focusin', luz);
    s.addEventListener('keydown', (e) => { const b = e.target.closest('.sdt'), x = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!b || !x) return; e.preventDefault(); let q = b; do q = x > 0 ? q.nextElementSibling : q.previousElementSibling; while (q && q.disabled); if (q) { q.focus(); if (!PD.cmp) pdAlternar(q.dataset.k); } });
    /* la imagen crece con la ventana: se vuelve a pintar para que siga nítida */
    let ancho = 0; new ResizeObserver(() => { const f = $('.sdc-f', s), w = f ? f.clientWidth : 0; if (w && Math.abs(w - ancho) > 1) { const ya = ancho; ancho = w; if (ya) sdFotos(s, sdElegido(), false); } }).observe(s);
  };
}
/* <<< DÍAS DE LA SEMANA */
