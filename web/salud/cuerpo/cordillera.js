'use strict';
/* ============================================================
   Cordillera — el Enjambre y la Cordillera en una sola pieza (26-dic): todo son puntos.
   · Cada cumbre es un día y su altura sigue la carga: los días al 100 % son los más altos, y más si vienen seguidos. Adelante, los últimos 7; detrás, las dos semanas anteriores.
   · El color de cada cumbre es su carga: verde al 100 %, naranja al 50, rojo al 10 y negro al llegar a 0. Son fijos (no los tiñe la paleta), porque dicen cómo fue el día.
   · Hoy va aparte: la cumbre parte negra y completa, y el azul la va llenando hasta la carga del día. El color cambia como una marea: un borde claro que ondula, con líneas de nivel detrás; al terminar el cambio se queda quieta.
   · La cifra de la racha es un enjambre que se enciende de abajo hacia arriba con la carga; al pasar por una cumbre, los puntos se reordenan en la carga de ese día.
   Uso:  const c = new Cordillera($('#fj'));  c.poner({ z, num, pct, cargas, tipos, capas });  c.pulso(1);  c.volar(boton, 2);  c.mirar(3 | null);
   · Paisaje (26-dic, a prueba): cielo de atardecer, roca, nieve, bosque y animales, todo con puntos. El color del día queda en el bosque y la pradera. c.paisaje(false) vuelve a la cordillera sola.
   · Semana, Mes y Año (27-dic): c.lente('mes', { ... }) aleja y sube la cámara hasta ver 28 días (4 filas de 7) o los 12 meses. Son relieves en 3D de verdad (LEJOS): cada punto de la trama de la pantalla lanza un rayo, por eso quedan parejos a cualquier distancia.
   · Pasarse de la meta de pasos hace crecer la montaña de ese día (o.crece, de 1 a 1,3).
   El relieve lo calcula la tarjeta gráfica; los puntos sueltos usan resortes a 240 pasos por segundo. Sin WebGL hay una versión plana.
   ============================================================ */
const CD_COL = { roca: '#465364', hielo: '#e6edf5', apagado: '#87909e', capas: ['#f08a3c', '#5fbf77', '#38bdf8', '#e5c178'] };
const cdHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const CD_NEGRO = cdHex('#2b3139'), CD_AZUL = cdHex('#3a6dff'), CD_ESPUMA = cdHex('#eef2ff');   // hoy: del negro al azul, con la espuma clara del borde
const CD_ESC = [[0, '#20252e'], [.05, '#5c1a22'], [.1, '#d3182b'], [.3, '#f04a24'], [.5, '#ff8a1c'], [.68, '#eeb42a'], [.84, '#98d13a'], [1, '#17d968']].map(([p, h]) => [p, cdHex(h)]);
const cdTono = (p) => { p = clamp(p, 0, 1); let i = 1; while (i < CD_ESC.length - 1 && p > CD_ESC[i][0]) i++; const [a, x] = CD_ESC[i - 1], [b, y] = CD_ESC[i], u = (p - a) / (b - a); return x.map((v, k) => v + (y[k] - v) * u); };
const cdClaro = (c, u) => c.map((v, i) => v + (CD_ESPUMA[i] - v) * u), cdCss = (c) => `color(srgb ${c.map((v) => v.toFixed(3)).join(' ')})`;
const CD_BAJO = -.15, CD_LLENO = 1.9;   // la marea antes de entrar y cuando ya pasó la cumbre
const CD_Z = { riesgo: { vi: .8, or: 0 }, salvada: { vi: .9, or: 0 }, activa: { vi: 1, or: 0 }, sobrecarga: { vi: 1, or: 1 } };
const CD_N = 640, CD_VUELO = 150, CD_BRASA = 12, CD_FILA = .3, CD_HOY = 1.7;   // puntos de la cifra, los que vuelan, las chispas, en qué fila del relieve está la cresta de esta semana y cuánto más grande es la montaña de hoy
const cdRgb = (h) => { const c = window.Paletas ? window.Paletas.color(h) : h, m = /^#([0-9a-f]{6})/i.exec(c); if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255); const n = (c.match(/[\d.]+/g) || [128, 128, 128]).map(Number); return n.slice(0, 3).map((v) => v / 255); };
const cdAlturas = (C) => { let n = 0; return C.map((p) => (p >= .995 ? .9 + .05 * Math.min(2, n++) : (n = 0, .2 + .5 * p ** 1.25))); };   // la altura de cada día
/* el mismo ruido y el mismo relieve de la tarjeta gráfica, en JavaScript: con él se reparten los puntos y se sabe dónde pisa el monito */
const CD_AZ = (() => { const md = (x) => x - 289 * Math.floor(x / 289), pm = (x) => md((x * 34 + 1) * x), T = new Float32Array(289 * 289); for (let i = 0; i < 289; i++) { const a = pm(i); for (let j = 0; j < 289; j++) T[i * 289 + j] = pm(a + j) / 289; } return T; })();
const cdN = (i, j) => CD_AZ[(((i % 289) + 289) % 289) * 289 + (((j % 289) + 289) % 289)];
const cdRu = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = cdN(i, j), b = cdN(i + 1, j), c = cdN(i, j + 1), d = cdN(i + 1, j + 1); return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g; };
const cdCr = (x, y) => 1 - Math.abs(2 * cdRu(x, y) - 1), cdPaso = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const cdOrilla = (x) => .5 * (1 - cdPaso(-.8, 3.4, x)) + .05 * Math.sin(x * 2.3 + 1) - .07;
const cdUne = (a, b) => { const k = .32 * Math.min(a, b) + .0001, e = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + e * e * k * .25; };
const cdAzar = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- el relieve, escrito dos veces con las mismas cuentas: aquí para la tarjeta gráfica y en «relieve()» para saber dónde pisa el monito ----------
   Todo se mide en «D», el ancho de una montaña: al cambiar el tamaño del recuadro cambian D y la cantidad de puntos, nunca la forma */
const CD_ALT = `
float md(float x){ return x-289.*floor((x+.5)/289.); }
float pm(float x){ return md((x*34.+1.)*x); }
float az(vec2 p){ return pm(pm(md(p.x))+md(p.y))/289.; }
float ru(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y); }
float cr(vec2 p){ return 1.-abs(2.*ru(p)-1.); }
float orilla(float x){ return .5*(1.-smoothstep(-.8,3.4,x))+.05*sin(x*2.3+1.)-.07; }
float une(float a, float b){ float k=.32*min(a,b)+.0001, e=max(k-abs(a-b),0.)/k; return max(a,b)+e*e*k*.25; }
/* alto, dueño (-1 pradera, -2 agua, 0 a 20 el día) y alto según la escala de su día */
vec3 alt(vec2 p){
  vec2 P=vec2((p.x-C.x)/G.w,p.y*3.), O=P; P+=(vec2(ru(P*.8+20.),ru(P*.8+vec2(51.,7.)))-.5)*.42;
  float n=cr(P*1.25+3.)*.5+cr(P*2.7+9.)*.32+cr(P*5.6+2.)*.18, m=0., w=-1., b=0., a, d, j=1.+.6*(fract(sin(dot(p,vec2(1.29898,78.233)))*43758.5453)-.5);   // «j»: en el borde entre dos días los puntos se mezclan, sin una línea de corte
  for(int i=0;i<7;i++){ float f=float(i), hoy=i==6?1.:0.;
    d=length(vec2((P.x-(i==6?C.z:f*C.y))/mix(1.42,2.,hoy),(P.y-.92)/mix(.98,1.1,hoy))); d*=1.+(n-.5)*.85*min(1.,d*1.7);
    if(d<1.){ a=H[14+i]*mix(1.,${CD_HOY.toFixed(2)},hoy)*pow(1.-d,mix(1.62,1.42,hoy)); if(a*j>b){ b=a; w=14.+f; } m=une(m,a); }
    d=length(vec2((P.x-C.w*(f-.55)+1.)/(C.w*.95),(P.y-1.9)/.8)); d*=1.+(n-.5)*.95*min(1.,d*1.7);
    if(d<1.){ a=(H[7+i]*.8+.06)*pow(1.-d,1.4); if(a*j>b){ b=a; w=7.+f; } m=une(m,a); }
    d=length(vec2((P.x-C.w*(f-.05)+1.)/(C.w*.9),(P.y-2.58)/.72)); d*=1.+(n-.5)*.95*min(1.,d*1.7);
    if(d<1.){ a=(H[i]*.74+.09)*pow(1.-d,1.3); if(a*j>b){ b=a; w=f; } m=une(m,a); } }
  m+=m*(cr(P*vec2(4.2,4.6)+2.)-.5)*.15; float o=orilla(O.x); m=(m+n*.03)*smoothstep(o-.02,o+.8,O.y);
  if(O.y<o) w=-2.; else if(m<.02+.12*(j-.7)) w=-1.;
  return vec3(m,w,w>19.5?m/${CD_HOY.toFixed(2)}:m);
}`;
const CD_VS = `
precision highp float;
attribute vec2 q; attribute vec4 z; uniform float arb, ka; uniform vec4 F[4]; uniform vec2 W; uniform vec4 G, C; uniform float H[21]; uniform vec4 T[21], U[21]; uniform vec3 roca, hielo;
uniform vec4 R, M; uniform vec3 Ca; uniform float px, dp, t, vi, orr, on, of, fo, malla, par, fa, pai, se; varying vec4 v;
/* Ca aleja la semana entera (escala y corrimiento) y se la apaga: así empieza el viaje al mes · T color nuevo de cada día y hasta dónde llegó su marea · U color anterior y cuánto se está moviendo · fa avance de las olas
   W ancho y alto · G suelo, alto de 100 %, fondo del relieve, D · C primera cumbre, paso, lugar de hoy y paso de las semanas de atrás · R zona del texto, donde todo se apaga suave */
${CD_ALT}
float ay(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
/* la sombra que las cumbres de adelante y las del medio dejan caer hacia la derecha; usa solo los conos, sin el detalle, porque se calcula en cada punto */
float sombra(vec2 p, float al){
  vec2 P=vec2((p.x-C.x)/G.w,p.y*3.); P+=(vec2(ru(P*.8+20.),ru(P*.8+vec2(51.,7.)))-.5)*.42; float r=0., su=.4*G.w/G.y;
  for(int j=1;j<=10;j++){ float k=float(j)*.17, y=al+.04+k*su; vec2 Q=P+vec2(-.97,-.2)*k; float m=0.;
    for(int i=0;i<7;i++){ float f=float(i), hoy=i==6?1.:0., d=length(vec2((Q.x-(i==6?C.z:f*C.y))/mix(1.42,2.,hoy),(Q.y-.92)/mix(.98,1.1,hoy))); if(d<1.) m=max(m,H[14+i]*mix(1.,${CD_HOY.toFixed(2)},hoy)*pow(1.-d,1.55));
      d=length(vec2((Q.x-C.w*(f-.55)+1.)/(C.w*.95),(Q.y-1.9)/.8)); if(d<1.) m=max(m,(H[7+i]*.8+.06)*pow(1.-d,1.4)); }
    r=max(r,smoothstep(0.,.05+.09*k,m-y)); }
  return r; }
void main(){
  vec2 p=q; vec3 h=alt(p); float e=.03*G.w, hx=(alt(p+vec2(e,0.)).x-h.x)*G.y/e, hz=(alt(p+vec2(0.,.01)).x-h.x)*G.y/e, X=(p.x-C.x)/G.w, hoy=step(19.5,h.y), fr=step(13.5,h.y);
  float r=length(vec2(X-C.z,(p.y-${CD_FILA.toFixed(2)})*2.6)), o=on<1.?exp(-pow((r-on*5.2)/.46,2.))*(1.-on)*of:0.;
  float per=1.-.2*(p.y-${CD_FILA.toFixed(2)}), cx=W.x*.5; vec2 s=vec2(cx+(p.x-cx)*per+par*(p.y-${CD_FILA.toFixed(2)})*15., G.x-G.z*(1.-pow(1.-p.y,1.45))-(h.x+o*.07)*G.y*per);
  vec3 n=normalize(vec3(-hx,1.,-hz)); float az0=.75*sin(t*.13); vec3 L=normalize(vec3(-.75+az0*.35,.5,-.55-.2*orr));
  float dif=max(0.,dot(n,L)), ola=.5+.5*sin(X*2.1+p.y*7.-t*.85+2.*ru(vec2(X*1.2,t*.12))), alto=smoothstep(.16,.78,h.z), lum=clamp(clamp(.16+.95*pow(dif,1.2),0.,1.)*(.72+.34*ola)+alto*.16,0.,1.);
  float man=ru(vec2(X*6.,p.y*22.)), cla=lum; vec3 dia=vec3(.25,.33,.22), nat=mix(vec3(.13,.14,.11),vec3(.44,.42,.3),lum)*mix(.8,1.15,man);
  vec3 c=mix(roca,hielo,lum)*.8, es=vec3(${CD_ESPUMA.map((v) => v.toFixed(3)).join(',')}); float bri=0.;
  if(h.y>-.5){ int w=int(h.y+.5); vec4 T1=T[w], U1=U[w]; float g=U1.w;
    float f=T1.w+(sin(X*3.3+p.y*4.+fa)*.62+sin(X*5.9-p.y*3.-fa*.72+2.)*.38)*(.035+.05*g), d=f-h.z, den=smoothstep(-.012,.012,d), at=max(d,0.);
    float bor=den*exp(-at/.045)*mix(.6,1.,g)+(1.-den)*exp(min(d,0.)/.05)*.7*g, li=(1.-smoothstep(.0,.2,abs(fract(pow(at*2.,.8)*5.5)-.5)))*den*(1.-smoothstep(.3,.62,at))*smoothstep(.05,.09,at)*mix(.2,.62,g);
    if(fr<.5) lum=max(lum,.36+.1*man);   // los cerros de atrás nunca quedan negros: parecerían un hueco
    if(hoy>.5) lum=mix(max(lum,.3),max(lum,.5+.25*lum),den);   // hoy se lee entero, también por el lado de la sombra
    vec3 viv=mix(T1.rgb,mix(T1.rgb,es,.6),exp(-at/.17)*.75); c=mix(U1.rgb,viv,den)*(.44+.82*lum); c=mix(c,vec3(1.),.13*lum*lum*mix(.45,1.,den));
    if(fr<.5) c=mix(c,mix(roca,hielo,lum)*.7,.55);
    /* paisaje: roca arriba, bosque y pradera con el color del día abajo, nieve solo en las cumbres altas */
    float nie=smoothstep(.62,.74,h.z+(man-.5)*.2)*den*fr, bos=1.-smoothstep(.3,.52,h.z+(man-.5)*.24+(1.-n.y)*.08); dia=mix(U1.rgb,viv,den);
    nat=mix(mix(vec3(.31,.29,.275),vec3(.78,.73,.67),lum),dia*(.44+.82*lum),mix(.26,.7,hoy)); nat=mix(nat,dia*(.52+.62*lum)*mix(.74,1.12,man),bos*.9); nat=mix(nat,vec3(.86,.92,1.)*(.52+.6*lum),nie*.92); lum=mix(lum,max(lum,.36+.12*bos),pai*fr);
    if(fr<.5){ nat=mix(nat,vec3(.36,.4,.5)*(.4+.7*lum),h.y<6.5?.68:.5); dia=mix(dia,vec3(.3,.36,.42),.5); }
    bri=clamp(bor+li,0.,1.); c=mix(c,es,bri); nat=mix(nat,es,bri*.85); }
  if(h.y<-1.5){ float on1=.5+.5*sin(p.y*150.+sin(X*4.6+t*.5)*2.2+t*.9), re=exp(-pow((X-C.z*.34)/(.22+.5*(1.-p.y*5.)),2.)); vec3 ag=mix(vec3(.13,.24,.36),vec3(.42,.6,.78),on1*on1); nat=mix(ag,vec3(1.,.8,.55),re*(.35+.55*on1)); lum=mix(lum,.25+.5*on1+.3*re,pai); }
  if(h.y>-1.5&&h.y<-.5){ float le=smoothstep(.5,.75,p.y); lum=max(lum,.42*le); nat=mix(nat,vec3(.2,.27,.29)*(.7+.5*man),le); }   // la pradera del fondo, con bruma: negra parecería un hueco
  c=mix(c,nat,pai);
  if(arb>.5){ s+=z.xy*ka*per; lum=.34+.5*z.z; c=mix(dia*(.5+.95*z.z)*mix(.82,1.2,man),es,bri*.6); }
  float som=sombra(p,max(h.x,0.))*pai*(1.-bri*.7); c*=mix(1.+.2*pai*fr,1.,som); c=mix(c,c*vec3(.28,.34,.5),som*.9); lum*=1.-.46*som;
  c=mix(c,vec3(1.),o*.3); lum=min(1.,lum+bri*.35); if(M.w>=0.){ float dx=abs(X-(M.w>5.5?C.z:M.w*C.y)), an=M.w>5.5?1.5:.75, k=smoothstep(an,an*.5,dx)*step(p.y,.55); lum=clamp(lum*mix(.62,1.25,k)+k*.12,0.,1.); }   // la cumbre que se mira resalta y las demás bajan
  vec2 dm=s-M.xy; float md0=length(dm)+.01, em=M.z*pow(max(0.,1.-md0/46.),2.); s+=dm/md0*em*5.*(1.-malla); lum=min(1.,lum+em*.5+o*.7);
  float A=(.24+.76*lum)*mix(1.,.55,smoothstep(.2,1.,p.y))*mix(.62,1.,vi), bo=W.x*.05;
  /* sin bordes duros: los lados, el frente y la zona del texto se apagan de a poco */
  vec2 sf=s*Ca.x+Ca.yz; A*=se*smoothstep(0.,bo,s.x)*smoothstep(0.,bo,W.x-s.x)*smoothstep(0.,bo,sf.x)*smoothstep(0.,bo,W.x-sf.x)*smoothstep(1.01,.94,p.y)*mix(smoothstep(-.004,.045,p.y),1.,arb*step(.03,p.y))*mix(.1,1.,smoothstep(.62,1.25,length((sf-R.xy)/R.zw)));
  if(pai>.01) for(int i=0;i<4;i++) if(F[i].z>0.) A*=mix(1.,smoothstep(.75,1.15,length((s-F[i].xy)/F[i].zw)),pai);   // hueco para cada animal
  if(fo<1.){ float u=clamp((fo*1.7-ay(q*.37)*.7),0.,1.); u=1.-pow(1.-u,3.); s=mix(vec2(s.x+(ay(q)-.5)*170.,G.x+(.1-.6*ay(q+7.))*G.y),s,mix(u,1.,malla)); A*=u; }
  s=s*Ca.x+Ca.yz; v=malla>.5?vec4(-1.):vec4(c*A,A); gl_Position=vec4(s.x/W.x*2.-1.,1.-s.y/W.y*2.,p.y*1.6-.8-(malla>.5?0.:.05),1.);
  gl_PointSize=px*Ca.x*(.52+.3*lum+hoy*.05+o*.2+em*.25)*mix(1.,.86,p.y);   // casi del mismo tamaño: la luz la dan el color y el brillo
  if(arb>.5){ float cu=h.y<-.5?.4:clamp(H[int(h.y+.5)]*1.05,.3,1.); gl_PointSize=dp*Ca.x*ka*(1.25+.45*z.z)*mix(1.,.8,p.y); v*=pai; gl_Position.z-=.012; if(z.w>cu*mix(.42,1.,smoothstep(.3,.55,man))||h.z>.5||h.x<.006||h.y<-1.5) gl_Position=vec4(2.,2.,2.,1.); }
}`;
/* el cielo: una trama pareja de puntos que crece hacia el horizonte, con nubes, un sol bajo y las primeras estrellas */
const CD_VS3 = `
precision highp float;
attribute vec2 q; uniform vec2 W, S; uniform vec4 G, R; uniform float px, t, pai, te; varying vec4 v;
float az(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ru(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y); }
void main(){
  float hor=G.x-G.z*.92, u=clamp((hor-q.y)/(hor-te),0.,1.), nu=ru(vec2(q.x*.011+t*.012,q.y*.085*.6))*.62+ru(vec2(q.x*.034-t*.01,q.y*.12+7.))*.38, nb=smoothstep(.5,.74,nu), d=length(q-S), rs=G.w*.13;
  vec3 c=u<.4?mix(vec3(.95,.62,.4),vec3(.62,.42,.52),u/.4):mix(vec3(.62,.42,.52),vec3(.26,.33,.52),(u-.4)/.6); c=mix(c,mix(vec3(1.,.78,.6),vec3(.6,.6,.74),u),nb*.7);
  float a=mix(.6,.12,smoothstep(0.,.95,u))+nb*mix(.38,.24,u), so=1.-smoothstep(rs,rs*1.15,d); a+=.42*exp(-d*d/(rs*rs*18.)); c=mix(c,vec3(1.,.86,.64),max(so,.65*exp(-d*d/(rs*rs*10.)))); a=max(a,so*.98);
  float es=step(.985,az(q*.73))*smoothstep(.45,.8,u)*(1.-nb); a=max(a,es*.75); c=mix(c,vec3(.93,.95,1.),es);
  a*=pai*(1.-smoothstep(hor+1.,hor+9.,q.y))*mix(.06,1.,smoothstep(.62,1.35,length((q-R.xy)/R.zw)))*smoothstep(te,te+46.,q.y)*smoothstep(0.,W.x*.05,q.x)*smoothstep(0.,W.x*.05,W.x-q.x);
  v=vec4(c*a,a); gl_Position=vec4(q.x/W.x*2.-1.,1.-q.y/W.y*2.,.998,1.); gl_PointSize=px*(.3+.42*min(a,1.)+es*.12);
}`;
/* ---------- Mes y Año: un relieve en 3D visto por una cámara. El mapa de alturas va en una textura (alto en rojo y verde, dueño en azul, textura del suelo en alfa)
   y cada punto de la trama busca con un rayo qué cerro tiene delante. Dueño: 0 a 27 el día o el mes, 251 playa, 252 bosque, 253 cerro sin datos, 254 mar (el alfa dice cuán cerca está la orilla), 255 pradera ---------- */
const CD_HM = 1.6;   // la altura más grande que cabe en el mapa
const CD_VS4 = `
precision highp float;
attribute vec2 q; uniform sampler2D mapa; uniform vec3 O, X, Y, Z; uniform vec4 K, B, R, S, C[28]; uniform vec2 W, N, V; uniform float px, t, al, mi, sv, br; varying vec4 v;
/* O, X, Y, Z la cámara · K centro, foco y distancia · B el rincón y el tamaño del relieve · N texeles · V suelo y techo de la escena · S sol y horizonte · C color de cada cerro y hasta dónde llega · mi el que se mira · br bruma */
float az(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ru(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y); }
float de(vec4 c){ return (c.r*65280.+c.g*255.)/65535.*${CD_HM.toFixed(1)}; }
float hc(vec2 p){ return de(texture2D(mapa,(p-B.xy)/B.zw)); }
float hs(vec2 p){ vec2 g=(p-B.xy)/B.zw*N-.5, i=floor(g), f=g-i; i+=.5; return mix(mix(de(texture2D(mapa,i/N)),de(texture2D(mapa,(i+vec2(1,0))/N)),f.x),mix(de(texture2D(mapa,(i+vec2(0,1))/N)),de(texture2D(mapa,(i+vec2(1,1))/N)),f.x),f.y); }
void main(){
  vec3 d=normalize(X*((q.x-K.x)/K.z)-Y*((q.y-K.y)/K.z)+Z), iv=1./(d+vec3(1e-5)), a=(vec3(B.x,0.,B.y)-O)*iv, b=(vec3(B.x+B.z,${CD_HM.toFixed(1)}*sv,B.y+B.w)-O)*iv, mn=min(a,b), mx=max(a,b);
  float t0=max(max(mn.x,mn.y),max(mn.z,.02)), t1=min(mx.x,min(mx.y,mx.z)), th=-1., A=0., lum=.3; vec3 c=vec3(0.);
  if(t1>t0){ float s0=(t1-t0)/200., s=s0, k=t0; for(int i=0;i<110;i++){ k+=s; if(k>t1) break; vec3 p=O+d*k; float al2=p.y-hc(p.xz)*sv; if(al2<0.){ th=k; break; } s=max(s0,al2*.26); }
    if(th>0.){ float u=th-s, w=th; for(int i=0;i<6;i++){ float m=.5*(u+w); vec3 p=O+d*m; if(p.y<hs(p.xz)*sv) w=m; else u=m; } th=w; } }
  bool cerro=th>0.; if(!cerro&&d.y<-.002){ th=-O.y/d.y; if(th>K.w*5.) th=-1.; }
  if(th>0.){
    vec3 p=O+d*th; vec2 g=(p.xz-B.xy)/B.zw; bool den=g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.; vec4 tx=den?texture2D(mapa,g):vec4(0.,0.,.9961,0.); float w=floor(tx.b*255.+.5), h=cerro?hs(p.xz):0., h1=h, man=mix(ru(p.xz*5.),tx.a,.5), e=.035;
    float hx=0., hz=0.; if(cerro){ hx=(hs(p.xz+vec2(e,0.))-h)*sv/e; hz=(hs(p.xz+vec2(0.,e))-h)*sv/e; } vec3 n=normalize(vec3(-hx,1.,-hz)), L=normalize(vec3(-.8+.2*sin(t*.13),sv>1.4?.98:.42,sv>1.4?-.5:-.2));
    float dif=max(0.,dot(n,L)); lum=clamp(.18+1.12*pow(dif,1.2)+smoothstep(.2,.9,h)*.14,0.,1.)*(.86+.2*sin(p.x*1.4+p.z*1.8-t*.6)); vec3 nat=mix(vec3(.13,.14,.11),vec3(.44,.42,.3),lum)*mix(.8,1.15,man);
    if(w<27.5){ vec4 Q=C[int(w)]; float ll=smoothstep(-.014,.014,Q.w-h), bor=ll*exp(-max(Q.w-h,0.)/.03)*step(Q.w,1.7); lum=max(lum,.42+.12*man); vec3 dia=mix(vec3(.17,.19,.225),Q.rgb,ll);
      float nie=smoothstep(.6,.72,h+(man-.5)*.2)*ll, bos=1.-smoothstep(.3,.56,h+(man-.5)*.24+(1.-n.y)*.08); nat=mix(mix(vec3(.31,.29,.275),vec3(.78,.73,.67),lum),dia*(.44+.82*lum),.42); nat=mix(nat,dia*(.5+.66*lum)*mix(.7,1.14,man),bos*.92); nat=mix(nat,vec3(.86,.92,1.)*(.52+.6*lum),nie*.92); nat=mix(nat,vec3(.93,.95,1.),bor*.7); lum=max(lum,.36+.12*bos);
      if(mi>-.5) lum=clamp(lum*(abs(w-mi)<.5?1.3:.6)+(abs(w-mi)<.5?.14:0.),0.,1.); }
    else if(w>252.5&&w<253.5){ lum=max(lum,.3); nat=mix(mix(vec3(.2,.24,.3),vec3(.5,.55,.63),lum),mix(vec3(.1,.2,.16),vec3(.32,.5,.34),lum),1.-smoothstep(.12,.34,h+(man-.5)*.14))*mix(.85,1.1,man); }
    else if(w>250.5&&w<251.5){ lum=max(lum,.5)+.14*man; nat=mix(vec3(.5,.41,.3),vec3(.94,.82,.62),lum); }   // playa
    else if(w>251.5&&w<252.5){ lum=max(lum,.34); nat=mix(vec3(.06,.2,.14),vec3(.3,.66,.36),lum)*mix(.75,1.25,man); }   // bosque
    else if(w<254.5){   // mar: olas que se afinan a lo lejos, espuma en la orilla, el brillo del sol y las montañas reflejadas
      float lj=clamp(th/K.w-.55,0.,1.6)/1.6, o1=ru(vec2(p.x*2.2+t*.16,p.z*7.-t*.34)), o2=ru(vec2(p.x*6.-t*.3,p.z*15.+t*.22)), on=smoothstep(.42,.95,o1*.62+o2*.38), or=tx.a;
      nat=mix(vec3(.07,.22,.38),vec3(.32,.62,.82),on*.8+.1); nat=mix(nat,vec3(.2,.68,.72),smoothstep(.25,.85,or)*.7); lum=.42+.42*on;
      vec3 r=normalize(vec3(d.x+(o1-.5)*.07,-d.y,d.z)); float k=.03,z=-1.,sr=.06; for(int i=0;i<40;i++){ k+=sr; vec3 m=p+r*k; vec2 e2=(m.xz-B.xy)/B.zw; if(e2.x<0.||e2.x>1.||e2.y<0.||e2.y>1.) break; float a3=m.y-hc(m.xz)*sv; if(a3<0.){ z=floor(texture2D(mapa,e2).b*255.+.5); h=m.y/sv; break; } if(m.y>1.6*sv) break; sr=max(.055+k*.012,a3*.26); }
      if(z>-.5){ vec3 re=z<27.5?mix(C[int(z)].rgb*.72,vec3(.72,.78,.86),smoothstep(.58,.72,h)):vec3(.2,.26,.24); nat=mix(nat,re,(.6-.34*on)*(1.-smoothstep(.6,.95,or))); lum=max(lum,.46); }
      else { float br2=exp(-pow((q.x-S.x)/(W.x*.075),2.)); nat=mix(nat,vec3(1.,.76,.5),br2*(.3+.7*on)); lum=max(lum,br2*(.45+.55*on)); nat=mix(nat,mix(vec3(.36,.38,.5),vec3(.78,.52,.42),br),lj*.75); lum=mix(lum,.62,lj*.6); }
      float es=smoothstep(.74,.9,or+.13*sin(or*24.-t*1.3+o1*5.))*step(.56,or); nat=mix(nat,vec3(.9,.96,1.),es*.85); lum=max(lum,es*.85); }
    else { lum=clamp(.4+.36*man+.18*ru(p.xz*13.),0.,1.); nat=mix(vec3(.15,.25,.12),mix(vec3(.42,.62,.27),vec3(.66,.56,.32),smoothstep(.4,.7,ru(p.xz*1.7+4.))),lum); }   // pradera
    /* la sombra que cada cerro deja caer sobre el suelo, el mar y sus vecinos: un rayo hacia el sol; si pasa cerca de una ladera queda en penumbra */
    float so2=1., ks=.05; vec3 ps=vec3(p.x,h1*sv+.012,p.z); for(int i=0;i<30;i++){ vec3 m=ps+L*ks; if(m.y>${CD_HM.toFixed(1)}*sv) break; vec2 e3=(m.xz-B.xy)/B.zw; if(e3.x<0.||e3.x>1.||e3.y<0.||e3.y>1.) break; float a4=m.y-hc(m.xz)*sv; so2=min(so2,.5+9.*a4/ks); if(so2<0.) break; ks+=max(.045,a4*.4); }
    so2=1.-smoothstep(0.,1.,clamp(so2,0.,1.)); nat=mix(nat,nat*vec3(.34,.4,.56),so2*(w<27.5?.74:.88)); lum*=1.-(w<27.5?.3:.42)*so2;
    /* lejos, la bruma aclara y enfría; fuera del relieve la pradera se pierde de a poco */
    float le=clamp((th/K.w-1.)*1.5,0.,1.)*br; nat=mix(nat,vec3(.44,.42,.5)*(.5+.6*lum),le*.55); vec2 fu=max(abs(g-.5)-.5,0.)*B.zw; c=nat; A=(.42+.58*lum)*mix(1.,.78,le)*exp(-max(th/K.w-2.2,0.)*.5);
  } else {
    float u=clamp((S.w-q.y)/max(60.,S.w-V.y),0.,1.), nu=ru(vec2(q.x*.011+t*.012,q.y*.051))*.62+ru(vec2(q.x*.034-t*.01,q.y*.12+7.))*.38, nb=smoothstep(.5,.74,nu), r=length(q-S.xy), rs=S.z;
    c=u<.4?mix(vec3(.95,.62,.4),vec3(.62,.42,.52),u/.4):mix(vec3(.62,.42,.52),vec3(.26,.33,.52),(u-.4)/.6); c=mix(c,mix(vec3(1.,.78,.6),vec3(.6,.6,.74),u),nb*.7); A=mix(.6,.12,smoothstep(0.,.95,u))+nb*mix(.38,.24,u);
    A*=mix(1.,.3,smoothstep(0.,130.,q.y-S.w)); float so=1.-smoothstep(rs,rs*1.15,r); A+=.42*exp(-r*r/(rs*rs*18.)); c=mix(c,vec3(1.,.86,.64),max(so,.65*exp(-r*r/(rs*rs*10.)))); A=max(A,so*.98); float es=step(.985,az(q*.73))*smoothstep(.45,.8,u)*(1.-nb); A=max(A,es*.75); c=mix(c,vec3(.93,.95,1.),es); A*=smoothstep(V.y,V.y+46.,q.y); lum=min(A,1.)*.8;
  }
  float bo=W.x*.05; A*=al*smoothstep(0.,bo,q.x)*smoothstep(0.,bo,W.x-q.x)*smoothstep(V.x,V.x-34.,q.y)*mix(.1,1.,smoothstep(.62,1.25,length((q-R.xy)/R.zw)));
  v=vec4(c*A,A); gl_Position=vec4(q.x/W.x*2.-1.,1.-q.y/W.y*2.,0.,1.); gl_PointSize=px*(.5+.36*lum);
}`;
/* la forma de cada relieve: dónde va cada cerro [x, z, radio x, radio z, alto, dueño] y desde dónde se mira (giro, inclinación, foco; «mo» es la cámara del teléfono, más desde arriba para que los números no se encimen) */
const LEJOS = {
  mes: { B: [-3.4, -3, 13, 10.4], n: [650, 520], sv: 1.05, yaw: -.62, pit: .345, foco: .62, br: .6, lado: .3, cerca: [34, 46], der: .02, mo: { yaw: -.2, pit: .66, foco: 1.05 },
    cerros: (L) => { const C = L.map((d, i) => [i % 7 + (cdAzar(i, 61) - .5) * .16, (3 - Math.floor(i / 7)) * 1.5 + (cdAzar(i, 62) - .5) * .16, d.hoy ? .92 : .8, d.hoy ? .84 : .74, d.h, i]); for (let i = 0; i < 9; i++) C.push([-.9 + i * .98, 5.9 + .4 * cdAzar(i, 63), 1.05, .85, .34 + .34 * cdAzar(i, 64), 253]); return C; },
    /* cuánto se está tierra adentro: la isla y sus islotes [x, z, radio, alto] */
    costa: (x, z) => Math.min(x + 1.45, 7.75 - x, z + 1.12, 6.9 - z), arboles: 1500, islas: [[-2.35, -1.5, .5, .34], [.9, -2.3, .4, .22], [8.75, 1.6, .55, .4], [-2.5, 2.6, .55, .42], [8.9, -1.9, .36, .2]], botes: [[2.7, -2.2, 1], [-2.3, .5, 1], [8.7, .2, -1]] },
  anio: { B: [-3.4, -4, 14.8, 8.8], n: [660, 400], sv: 1.75, yaw: -.62, pit: .15, foco: .78, br: 1, baja: .1, lado: .55, der: .03, mo: { yaw: -.26, pit: .2, foco: 1 },
    cerros: (L) => { const C = []; L.forEach((d, i) => { const x = i * .8, z = .42 * Math.sin(i * 1.15 + .4); C.push([x, z, 1.02, .95, d.h, i]); C.push([x + .42 - .8 * cdAzar(i, 71), z + .62, .85, .75, d.h * (.5 + .16 * cdAzar(i, 72)), i]); C.push([x - .35 + .6 * cdAzar(i, 73), z - .6, .7, .6, d.h * .34, i]); }); for (let i = 0; i < 11; i++) C.push([-1 + i, 2.4 + .7 * cdAzar(i, 74), 1.2, 1, .3 + .34 * cdAzar(i, 75), 253]); return C; },
    costa: (x, z) => Math.min(x + 1.7, 10.3 - x, z + 1.62, 3.9 - z), arboles: 1300, islas: [[-2.2, -1.6, .5, .16], [3.1, -2.9, .5, .13], [7.6, -2.75, .42, .1]], botes: [[1.3, -2.5, 1], [5.4, -2.9, -1], [8.4, -2.2, 1]] },
};
/* los animales: cada hueso es una cápsula rellena de puntos [desde, hasta, radio inicial, radio final, tono, parte] */
const CD_FAUNA = {
  guanaco: { tonos: ['#dda066', '#f3e2c8', '#6b5145', '#9c6c42'], cuello: [4.4, -10], huesos: [[-5, -9.2, 4, -9.8, 3, 2.7, 0, 0], [-4, -7.4, 3, -7.6, 1.4, 1.3, 1, 0], [-5.9, -7, -6.2, 0, 1.2, .5, 0, 0], [-3.5, -7, -3.1, 0, .85, .45, 3, 0], [2.5, -7, 2.1, 0, .85, .45, 3, 0], [4.6, -7, 5, 0, 1.1, .5, 0, 0], [-7.8, -10.2, -8.9, -7.6, .9, .6, 0, 0], [0, 0, 2.3, -7.4, 1.9, 1.15, 0, 1], [2.3, -8, 5.2, -7.5, 1.35, .85, 2, 1], [1.9, -9, 1.3, -11.2, .55, .3, 0, 1], [2.8, -9, 2.7, -11.1, .5, .3, 0, 1]] },
  zorro: { tonos: ['#ee7b35', '#f7e7d3', '#5b3a2c'], cuello: [3.6, -5.6], huesos: [[-4.6, -5, 3.4, -5.2, 1.9, 1.7, 0, 0], [-4.8, -4, -5, 0, .9, .45, 0, 0], [-3.4, -4, -3, 0, .8, .45, 2, 0], [2.2, -4, 2, 0, .8, .45, 2, 0], [3.6, -4, 4, 0, .8, .45, 0, 0], [0, 0, 2, -1.2, 1.6, 1.5, 0, 1], [2.2, -1.2, 5, -.5, 1.4, .4, 1, 1], [1.4, -2.4, 1.1, -4.6, .75, .25, 0, 1], [2.8, -2.4, 3, -4.5, .7, .25, 0, 1], [-6, -4.8, -10, -3, 1.1, 1.8, 0, 2], [-10, -3, -12.4, -2.6, 1.6, .5, 1, 2]] },
  condor: { tonos: ['#aeb9c9', '#f4f6fa', '#e08a72'], cuello: [0, 0], huesos: [[-.4, -1.2, .3, 2.6, 1.35, 1, 0, 0], [0, -2, .1, -2.6, .75, .6, 1, 0], [.1, -3.6, .1, -3.8, .6, .5, 2, 0], [1, -.4, 7, -.7, 1.25, 1.15, 1, 3], [7, -.7, 12, -1.5, 1.1, .5, 0, 3], [11, -1.3, 14.4, -2.6, .45, .25, 0, 3], [11, -.9, 14.2, -1.1, .45, .25, 0, 3], [10.4, -.3, 13.2, .3, .4, .25, 0, 3]] },
};
Object.values(CD_FAUNA).forEach((A) => {   // los puntos de cada animal, en una trama pareja; nadie se monta sobre el hueso anterior de su misma parte
  A.tonos = A.tonos.map(cdHex); A.pts = [];
  A.huesos.forEach(([x0, y0, x1, y1, ra, rb, tono, parte]) => { const m = Math.max(ra, rb), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, e = 1.12;
    for (let j = Math.floor((Math.min(y0, y1) - m) / e); j * e <= Math.max(y0, y1) + m; j++) for (let i = Math.floor((Math.min(x0, x1) - m) / e); i * e <= Math.max(x0, x1) + m; i++) { const x = (i + (j & 1) * .5) * e, y = j * e, u = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1), d = Math.hypot(x - x0 - dx * u, y - y0 - dy * u), R = ra + (rb - ra) * u; if (d > Math.max(R, .58)) continue; if (A.pts.some((q) => q[3] === parte && Math.hypot(q[0] - x, q[1] - y) < .8)) continue; A.pts.push([x, y, tono, parte, clamp(.72 - (y - y0 - dy * u) / (m * 3.2), .5, 1.05)]); } });
});
const CD_FS = 'precision mediump float; varying vec4 v; void main(){ if(v.w<-.5){ gl_FragColor=vec4(0.); return; } float a=smoothstep(.5,.34,length(gl_PointCoord-.5)); if(a<.02) discard; gl_FragColor=v*a; }';
const CD_VS2 = 'attribute vec4 p; attribute vec3 c; uniform vec2 W; uniform float px; varying vec4 v; void main(){ v=vec4(c*p.w,p.w); gl_Position=vec4(p.x/W.x*2.-1.,1.-p.y/W.y*2.,-.95,1.); gl_PointSize=max(1.,px*p.z*2.+px*.3); }';
const CD_FS2 = 'precision mediump float; varying vec4 v; void main(){ float a=smoothstep(.5,.38,length(gl_PointCoord-.5)); if(a<.02) discard; gl_FragColor=v*a; }';

class Cordillera {
  constructor(el) {
    this.el = el; this.cv = document.createElement('canvas'); this.cv.className = 'rc-cv'; this.cv.setAttribute('aria-hidden', 'true'); this.cv._ptv = false; el.prepend(this.cv);   // _ptv: los colores ya salen teñidos de cdRgb
    this.H = new Float32Array(21); this.Hv = new Float32Array(21); this.Hm = new Float32Array(21); this.capM = [0, 0, 0, 0];
    this.D = Array.from({ length: 21 }, () => ({ c: CD_NEGRO, a: CD_NEGRO, n: CD_BAJO, v: 0, m: CD_BAJO, g: 0, es: 0 })); this.T = new Float32Array(84); this.U = new Float32Array(84); this.fa = 0;   // la marea de cada día: color, color anterior, nivel, velocidad, meta, agitación y espera
    this.v = { vi: .42, or: 0 }; this.t = 20; this.on = 1; this.of = 0; this.fo = reducido() ? 1 : 0; this.raton = [0, 0, 0]; this.rm = 0; this.par = this.parM = 0; this.q = 1; this.o = null; this.ver = null; this.pai = this.paiM = 1; this.mira = 0; this.F = new Float32Array(16); this.mono = typeof Monito === 'function' ? new Monito(this) : null;
    this.le = this.leM = this.leV = 0; this.L = {}; this.mi = -1; this.zo = null; this.cr = 1;   // lente: 0 semana, 1 mes, 2 año
    this.P = Array.from({ length: CD_N }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, c: [.5, .5, .5], w: 9 + 7 * cdAzar(i, 3), e: 0, dc: 0, m: null })); this.V = []; this.buf = new Float32Array((CD_N + CD_VUELO + CD_BRASA + 4200) * 7);
    this.colores(); this.iniciarGL(); this.latir = (t, dt) => this.paso(dt);
    if (io) io.observe(el); if (ro) { const r = new ResizeObserver(() => { if (!this.el.offsetParent) return; this.medir(); this.dibujar(); }); r.observe(el); r.observe($('.rc-h', el)); r.observe($('.rc-7', el)); }
    const m = (e) => { const p = enEl(e, el); this.raton[0] = p.x; this.raton[1] = p.y; this.rm = e.target.closest('.hy-4, .rc-c') ? 0 : 1; this.parM = clamp(p.x / p.w * 2 - 1, -1, 1); this.despertar(); };
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') m(e); }); el.addEventListener('pointerleave', () => { this.rm = 0; this.parM = 0; });
    this.tine = () => { this.colores(); if (this.o) { this.formar(); this.dibujar(); } }; document.addEventListener('euclides-paleta', this.tine);
  }
  colores() { this.c = { roca: cdRgb(CD_COL.roca), hielo: cdRgb(CD_COL.hielo), apagado: cdRgb(CD_COL.apagado), capas: CD_COL.capas.map(cdRgb) }; }
  paisaje(si) { if (si === undefined) return !!this.paiM; this.paiM = si ? 1 : 0; if (reducido()) { this.pai = this.paiM; this.dibujar(); } else this.despertar(); return si; }
  despertar() { if (!reducido()) { LATEN.add(this.latir); arrancar(); } }

  /* ---------- la tarjeta gráfica ---------- */
  iniciarGL() {
    const g = this.cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: true }); this.g = null; if (!g || !g.getExtension('OES_element_index_uint') || !g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) { if (g) { const c = this.cv.cloneNode(); c._ptv = false; this.cv.replaceWith(c); this.cv = c; } return; }
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, prog = (a, b) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, a)); g.attachShader(p, sh(g.FRAGMENT_SHADER, b)); g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p); return p; };
    const todos = [prog(CD_VS, CD_FS), prog(CD_VS2, CD_FS2), prog(CD_VS3, CD_FS2), prog(CD_VS4, CD_FS2)], par = g.getExtension('KHR_parallel_shader_compile');
    const esperar = () => { if (g.isContextLost()) return; if (par && !todos.every((p) => g.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) { requestAnimationFrame(esperar); return; } if (this.armarGL(g, ...todos) && par && this.w) { this.medir(); this.dibujar(); } };
    esperar();
  }
  armarGL(g, A, B, K, J) {
    if ([A, B, K, J].some((p) => !g.getProgramParameter(p, g.LINK_STATUS) && (console.warn('Cordillera:', g.getProgramInfoLog(p)), true))) { const c = this.cv.cloneNode(); c._ptv = false; this.cv.replaceWith(c); this.cv = c; return false; }   // un lienzo que ya fue WebGL no sirve para 2D
    const us = (p, L) => Object.fromEntries(L.map((k) => [k, g.getUniformLocation(p, k)]));
    this.A = { p: A, q: g.getAttribLocation(A, 'q'), u: us(A, ['W', 'G', 'C', 'H', 'T', 'U', 'fa', 'roca', 'hielo', 'R', 'M', 'px', 'dp', 'ka', 't', 'vi', 'orr', 'on', 'of', 'fo', 'malla', 'par', 'pai', 'arb', 'F', 'Ca', 'se']), z: g.getAttribLocation(A, 'z'), b: g.createBuffer(), i: g.createBuffer(), a: g.createBuffer(), n: 0 };
    this.K = { p: K, u: us(K, ['W', 'S', 'G', 'R', 'px', 't', 'pai', 'te']), j: { p: J, u: us(J, ['mapa', 'O', 'X', 'Y', 'Z', 'K', 'B', 'R', 'S', 'C', 'W', 'N', 'V', 'px', 't', 'al', 'mi', 'sv', 'br']) }, b: g.createBuffer(), n: 0 }; this.A.m = g.createBuffer();
    this.B = { p: B, at: g.getAttribLocation(B, 'p'), c: g.getAttribLocation(B, 'c'), u: us(B, ['W', 'px']), b: g.createBuffer() };
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthFunc(g.LEQUAL); g.clearColor(0, 0, 0, 0); this.g = g; this.red = this.ptsK = ''; Object.values(this.L).forEach((q) => { q.tx = null; });
    if (!this.oye) { this.oye = true; this.cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.g = null; }); this.cv.addEventListener('webglcontextrestored', () => { this.iniciarGL(); this.medir(); this.dibujar(); }); }
    return true;
  }
  /* el relieve en un punto (x en píxeles, y de 0 adelante a 1 al fondo): las mismas cuentas de «alt» en CD_ALT. «H» son las alturas de los días */
  relieve(px, y, H = this.H) {
    const [x0, sp, x6, sf] = this.C, D = this.G[3], ox = (px - x0) / D, oy = y * 3, o = cdOrilla(ox); if (oy <= o - .02) return 0;
    const X = ox + (cdRu(ox * .8 + 20, oy * .8 + 20) - .5) * .42, Y = oy + (cdRu(ox * .8 + 51, oy * .8 + 7) - .5) * .42, n = cdCr(X * 1.25 + 3, Y * 1.25 + 3) * .5 + cdCr(X * 2.7 + 9, Y * 2.7 + 9) * .32 + cdCr(X * 5.6 + 2, Y * 5.6 + 2) * .18; let m = 0;
    const cono = (cx, rx, cy, ry, h, ex, f) => { const a = (X - cx) / rx, b = (Y - cy) / ry; if (a > 2 || a < -2 || b > 2 || b < -2) return; let d = Math.sqrt(a * a + b * b); d *= 1 + (n - .5) * f * Math.min(1, d * 1.7); if (d < 1) m = cdUne(m, h * Math.pow(1 - d, ex)); };
    for (let i = 0; i < 7; i++) { cono(i === 6 ? x6 : i * sp, i === 6 ? 2 : 1.42, .92, i === 6 ? 1.1 : .98, H[14 + i] * (i === 6 ? CD_HOY : 1), i === 6 ? 1.42 : 1.62, .85); cono(sf * (i - .55) - 1, sf * .95, 1.9, .8, H[7 + i] * .8 + .06, 1.4, .95); cono(sf * (i - .05) - 1, sf * .9, 2.58, .72, H[i] * .74 + .09, 1.3, .95); }
    m += m * (cdCr(X * 4.2 + 2, Y * 4.6 + 2) - .5) * .15; return (m + n * .03) * cdPaso(o - .02, o + .8, oy);
  }
  /* dónde cae en la pantalla */
  proy(px, y, h) { const [su, A, fo] = this.G, per = 1 - .2 * (y - CD_FILA), cx = this.w / 2; return [cx + (px - cx) * per + this.par * (y - CD_FILA) * 15, su - fo * (1 - (1 - y) ** 1.45) - h * A * per]; }
  /* la malla que tapa lo de atrás, los árboles y el cielo: cambian con el tamaño del recuadro */
  tejer() {
    const g = this.g, D = this.G[3], k = `${this.w}·${this.h}·${this.G}·${this.C}`; if (this.red === k) return; this.red = k; const x0 = -this.w * .13, an = this.w * 1.26;
    { const nx = Math.ceil(an / 9), nz = 130, V = new Float32Array(nx * nz * 2), I = new Uint32Array((nx - 1) * (nz - 1) * 6); let a = 0, b = 0;
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { V[a++] = x0 + i * 9; V[a++] = 1 - j / (nz - 1); }
      for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i; I[b++] = q; I[b++] = q + 1; I[b++] = q + nx; I[b++] = q + 1; I[b++] = q + nx + 1; I[b++] = q + nx; }
      g.bindBuffer(g.ARRAY_BUFFER, this.A.m); g.bufferData(g.ARRAY_BUFFER, V, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.A.i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW); this.A.mn = I.length; }
    /* el bosque: pinos y algunos árboles de copa redonda. Cada punto sabe dónde nace su árbol; la altura y el color los pone el relieve */
    const T = [], total = Math.round(clamp(an / D * 62, 240, 1300)); for (let i = 0; i < total; i++) {
      const x = x0 + cdAzar(i, 41) * an, y = .05 + .9 * cdAzar(i, 42) ** 1.25, al = 8 + 6.5 * cdAzar(i, 43) ** 1.5, an2 = al * (.2 + .06 * cdAzar(i, 44)), red = cdAzar(i, 45) > .8, az = cdAzar(i, 46), P = (a, b, l) => T.push(x, y, a, b, l, az);
      P(0, 0, .12); P(0, -1.5, .15); if (red) { const c = -al * .52, k = al * .3; for (let b = -k; b <= k; b += 1.45) for (let a = -k; a <= k; a += 1.45) if (a * a + b * b <= k * k * 1.05) P(a, c + b, clamp(.55 - a / k * .28 - b / k * .3, .1, 1)); }
      else for (let b = 2.2, j = 0; b < al; b += 1.4, j++) { const m = an2 * (1 - (b - 2.2) / (al - 1.6)) * (j % 2 ? .78 : 1.12); for (let a = -m; a <= m + .01; a += Math.max(1.3, m || 9)) P(a, -b, clamp(.5 - a / an2 * .38 + (b / al) * .22, .08, 1)); } }
    for (let i = 0; i < total * 4; i++) T.push(x0 + cdAzar(i, 51) * an, .03 + .75 * cdAzar(i, 52), 0, -cdAzar(i, 53) * 1.2, .05 + .5 * cdAzar(i, 54), cdAzar(i, 55) * .62);   // pasto y matorral
    g.bindBuffer(g.ARRAY_BUFFER, this.A.a); g.bufferData(g.ARRAY_BUFFER, new Float32Array(T), g.STATIC_DRAW); this.A.na = T.length / 6;
    const Q = [], e = this.e * 1.12; for (let j = 0, y = 2; y < this.G[0]; j++, y += e * .87) for (let x = (j % 2) * e / 2; x < this.w; x += e) Q.push(x, y);
    g.bindBuffer(g.ARRAY_BUFFER, this.K.b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(Q), g.STATIC_DRAW); this.K.n = Q.length / 2;
  }
  /* los puntos del relieve. Se recorre cada columna de la pantalla de adelante hacia atrás y se pone un punto cada vez que se avanzó un paso: en una ladera empinada caben más, en el llano menos,
     y la separación en pantalla es siempre la misma. Al crecer el recuadro hay más puntos, no puntos más separados */
  repartir() {
    const k = `${this.w}·${this.G}·${this.C}·${[...this.Hm].map((v) => v.toFixed(3))}`; if (this.ptsK === k) return; this.ptsK = k;
    const [su, A, fo, D] = this.G, e = this.e, P = [], cx = this.w / 2, n = Math.ceil((this.w + 40) / e), J = 150, X = (s, y) => cx + (s - cx) / (1 - .2 * (y - CD_FILA)), sub = 3, Y = [], S = []; for (let j = 0; j <= J; j++) { Y.push(j / J); S.push(fo * (1 - (1 - j / J) ** 1.45)); }
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * e - 20; let h0 = this.relieve(X(x, 0), 0, this.Hm), s0 = su - h0 * A, cie = 1e9, ac = i % 2 ? e * .5 : 0;
      for (let j = 1; j <= J; j++) { const y = Y[j], per = 1 - .2 * (y - CD_FILA), s1 = su - S[j] - this.relieve(X(x, y), y, this.Hm) * A * per, dz = 3 * D / J * .5, L = Math.hypot(s1 - s0, dz) / sub;
        for (let q = 1; q <= sub; q++) { ac += L; const s = s0 + (s1 - s0) * q / sub; if (ac >= e * .98) { ac -= e * .98; if (ac > e) ac = 0; if (s < cie + 2.5) { const v = (j - 1 + q / sub) / J; P.push(X(x, v), v); }; } if (s < cie) cie = s; }
        s0 = s1; } }
    this.pts = P; if (this.g) { const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, this.A.b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(P), g.STATIC_DRAW); this.A.n = P.length / 2; }
  }

  /* ---------- medidas: dónde van la cifra, el texto, las cumbres y sus letras ---------- */
  caja(n) { let x = 0, y = 0, e = n; while (e && e !== this.el) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: n.offsetWidth, h: n.offsetHeight }; }
  medir() {
    const el = this.el, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; this.w = w; this.h = h;
    const d = this.d = this.lam ? this.lam.d : clamp((devicePixelRatio || 1) * (typeof Z === 'number' ? Z : 1), 1.5, 3) * this.q, cw = Math.round(w * d), ch = Math.round(h * d); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
    /* todo sale del ancho y el alto reales: D (el ancho de una montaña) es lo que cabe en los dos sentidos, así una cumbre nunca se estira */
    this.X = this.caja($('.rc-x b', el)); const E = this.caja($('.rc-h', el)), S = $('.rc-7', el), s = this.caja(S), mo = s.w < 640, suelo = s.y + s.h - 24, techo = s.y, alto = suelo - techo, aire = (mo ? 30 : 50) + 110 * (Math.max(1, this.Hm[20] || 1) - 1), z = 1 - (1 - CD_FILA) ** 1.45, KA = 1.32, sp0 = this.lam ? this.lam.sp : mo ? .72 : s.w < 900 ? .8 : 1;
    if (alto < 40) { this.w = 0; return; } this.e = clamp(w / 270, 3.3, 4.5); const cr = this.cr = Math.max(1, this.Hm[20] || 1), D = Math.min(w / (2.6 + 6.6 * sp0), (alto - aire) / (KA * CD_HOY * cr + 1.25 * z)), sp = clamp((w / D - 2.6) / 6.6, sp0, 1.6), fondo = D * 1.25 + clamp(alto - aire - D * (KA * CD_HOY * cr + 1.25 * z), 0, D * 1.1) * .55, x6 = w - 2.1 * D, u6 = 6.6 * sp, x0 = x6 - u6 * D;
    this.G = [suelo, KA * D, fondo, D]; this.C = [x0, sp, u6, (u6 + 4) / 5.8]; this.crx = suelo - fondo * z; this.techo = techo; this.sol = [x6 - 2.15 * D, this.crx - D * 1.62];
    this.R = [E.x + E.w * .47, E.y + E.h * .5, E.w * .66 + 26, E.h * .8 + 20];
    [...S.children].forEach((li, i) => { li.style.left = `${this.xDia(i) - s.x}px`; li.style.width = `${Math.max(24, (i === 6 ? 2.3 : Math.min(sp, 1.2)) * D)}px`; li.style.top = `${Math.max(0, this.crx - KA * D * (i === 6 ? 1.75 : 1.02) - s.y)}px`; });
    if (this.g) this.tejer(); if (this.o) { this.repartir(); this.formar({ ya: true }); } if (this.mono) this.mono.medir(); Object.values(this.L).forEach((q) => { q.cam = null; }); if (this.alMedir) this.alMedir();
  }
  xDia(i) { return this.C[0] + (i === 6 ? this.C[2] : i * this.C[1]) * this.G[3]; }
  cumbre(i = 6) { const x = this.xDia(i), h = this.relieve(x, CD_FILA); return this.proy(x, CD_FILA, h); }

  /* ---------- lo que se muestra ---------- */
  poner(o) {
    const antes = this.o; this.o = o; const ya = reducido() || !antes;
    this.capM = o.capas; { const g = o.crece || []; this.Hm.set(cdAlturas([...o.cargas.slice(0, 20), 1]).map((h, i) => h * (g[i] || 1))); }   // un día flojo igual levanta un cerro, para que se vea su rojo o su negro; hoy se dibuja como si llegara a 100
    this.marea(o, !antes); if (this.w) { if (Math.abs(Math.max(1, this.Hm[20]) - this.cr) > .015) this.crecer(); else this.repartir(); }
    if (!this.w) this.medir(); if (!this.w) return;
    if (ya) { this.H.set(this.Hm); this.v = { vi: CD_Z[o.z].vi, or: CD_Z[o.z].or }; }
    if (!antes) this.formar({ nace: !reducido() }); else if (this.ver === null && (antes.num !== o.num || antes.pct !== o.pct || antes.z !== o.z)) this.formar({ orden: true });
    if (reducido()) { this.fo = 1; this.dibujar(); } else this.despertar();
  }
  /* al pasarse de la meta la montaña necesita más cielo: se vuelve a medir y la cámara retrocede suave, sin salto */
  crecer() { const [su, , , D] = this.G, x = this.xDia(6); this.medir(); if (reducido() || !this.w) return; const k = D / this.G[3], z = this.zo ? this.zo.e : 0; if (Math.abs(k - 1) < .003) return; const kz = k * (z ? 1 + (this.zo.k - 1) * z : 1); this.zo = { k: kz, x: x - this.xDia(6) * kz, y: su - this.G[0] * kz, e: 1 }; }
  /* el color de cada día. Los pasados toman el de su carga y la marea los cubre enteros; en el de hoy sube solo hasta la carga */
  marea(o, nace) {
    this.D.forEach((q, i) => {
      const hoy = i === 20, p = o.cargas[i], c = hoy ? CD_AZUL : cdTono(p); if (!hoy && (nace || c.some((v, k) => Math.abs(v - q.c[k]) > .004))) { q.a = nace ? CD_NEGRO : q.n > .5 ? q.c : q.a; q.n = CD_BAJO; q.v = 0; }
      q.c = c; q.m = !hoy || p > .995 ? CD_LLENO : p < .005 ? CD_BAJO : p * this.Hm[20]; if (nace) q.es = .5 + (i > 13 ? (i - 14) * .11 : .15 + (i % 7) * .09); if (reducido()) { q.n = q.m; q.v = q.g = q.es = 0; }
    });
  }
  /* pasar por una cumbre: la cifra se reordena en la carga de ese día */
  mirar(i, d = null) { const c = d ? `${i}·${d.v}` : null; if (this.verC === c || !this.o) return; this.verC = c; this.ver = d ? i : null; this.verD = d; this.mi = d && this.leM ? i : -1; this.formar({ vuela: true }); if (reducido()) this.dibujar(); else this.despertar(); }
  /* la cifra, medida por su contorno real y calzada a la rejilla de puntos */
  puntos() {
    const { X, o } = this, d = this.verD, tono = d && !d.hoy ? cdTono(d.v / 100) : CD_AZUL, txt = String(d ? d.v : o.num), pct = d ? d.v : o.pct, W = X.w, H = X.h; if (!W) return [];
    const p = Math.round(clamp(H / 21, 3, 6) * this.d) / this.d, c = document.createElement('canvas'); c.width = Math.ceil(W); c.height = Math.ceil(H); const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '700 100px "Segoe UI Variable Display","Segoe UI",system-ui,sans-serif'; const L = [...txt], M = L.map((q) => { const m = g.measureText(q); return { i: m.actualBoundingBoxLeft, d: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent }; }), an = M.map((m) => m.i + m.d), T = an.reduce((s, q) => s + q, 0) + 9 * (L.length - 1), al = Math.max(...M.map((m) => m.a + m.b)), sy = H / al, k = Math.min(sy, W / T), cy = Math.round(H / p) * p / 2; let x = 0;
    L.forEach((q, i) => { const m = M[i], cx = Math.round((x + an[i] * k / 2) / (p / 2)) * p / 2; x += (an[i] + 9) * k; g.save(); g.translate(cx, cy); g.scale(k, sy); g.fillText(q, (m.i - m.d) / 2, (m.a - m.b) / 2); if (q === '0' || q === '8') { g.scale(-1, 1); g.fillText(q, (m.i - m.d) / 2, (m.a - m.b) / 2); } g.restore(); });
    const im = g.getImageData(0, 0, c.width, c.height).data; let S = [];
    for (let j = 0; (j + .5) * p < H; j++) for (let i = 0; (i + .5) * p < W; i++) { const a = (i + .5) * p, b = (j + .5) * p; if (im[((b | 0) * c.width + (a | 0)) * 4 + 3] > 120) S.push([a, b]); }
    for (let n = 0; n < 2; n++) { const id = (a, b) => Math.round(a / p * 2) * 4000 + Math.round(b / p * 2), Q = new Set(S.map((q) => id(...q))); S = S.filter(([a, b]) => Q.has(id(a + p, b)) + Q.has(id(a - p, b)) + Q.has(id(a, b + p)) + Q.has(id(a, b - p)) > 1); }   // un punto suelto en el borde parece un error
    const ca = cdClaro(tono, .08), cb = cdClaro(tono, .55);
    return S.slice(0, CD_N).map(([a, b]) => { const u = 1 - b / H, si = pct > 0 && u <= pct / 100 + .001, f = clamp(u / Math.max(.2, pct / 100) + (cdAzar(a, b) - .5) * .3, 0, 1); return { x: X.x + a, y: X.y + b, u, on: si, r: p * (si ? .41 : .33), c: si ? ca.map((q, i) => q + (cb[i] - q) * f) : this.c.apagado }; });
  }
  formar({ ya, vuela, orden, nace } = {}) {
    if (!this.w || !this.o) return; const L = this.puntos(); if (!L.length) return; const q0 = reducido(), cx = L.reduce((s, q) => s + q.x, 0) / L.length, cy = L.reduce((s, q) => s + q.y, 0) / L.length, primero = !this.P[0].m, N7 = nace ? [0, 1, 2, 3, 4, 5, 6].map((i) => this.cumbre(i)) : null;
    const mez = L.map((q, i) => [q, cdAzar(i, L.length)]).sort((a, b) => a[1] - b[1]).map((q) => q[0]), libre = vuela || nace || ya || primero ? null : mez.slice();
    this.P.forEach((o, i) => {
      let q = mez[i % mez.length]; if (libre && i < mez.length) { let m = 1e9, k = 0; for (let j = 0; j < libre.length; j++) { const d = (libre[j].x - o.x) ** 2 + (libre[j].y - o.y) ** 2; if (d < m) { m = d; k = j; } } q = libre[k]; libre[k] = libre[libre.length - 1]; libre.pop(); }
      const era = o.m && o.m.on; o.m = q; o.a = i < mez.length || i % 3 === 0 ? 1 : 0; o.e = vuela && !q0 ? cdAzar(i, 5) * .12 : 0; o.dc = orden && !q0 && !!era !== q.on ? (q.on ? .35 + q.u * .9 : (1 - q.u) * .6) : 0;
      if (nace) { const [sx, sy] = N7[i % 7]; o.x = sx + (cdAzar(i, 1) - .5) * 60; o.y = sy + cdAzar(i, 2) * 40; o.e = .15 + cdAzar(i, 6) * .4; o.vx = -60 * cdAzar(i, 7); o.vy = -50 * cdAzar(i, 8); o.c = [...this.c.hielo]; o.r = q.r * .5; }   // los puntos de la cifra nacen en las cumbres
      else if (ya || primero || q0) { o.x = q.x; o.y = q.y; o.vx = o.vy = 0; o.c = [...q.c]; o.r = q.r; }
      else if (vuela) { const dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy) + 8, s = 60 + 120 * cdAzar(i, 6); o.vx = (-dy * .8 + dx * .4) / d * s; o.vy = (dx * .8 + dy * .4) / d * s; }
    });
  }
  /* todo quieto y en su lugar final, para sacar una foto (la imagen de «Compartir»). «lam» = { d, sp, y, mes, anio }: nitidez, separación y cámaras de esa lámina */
  posar() {
    this.H.set(this.Hm); this.Hv.fill(0); this.D.forEach((q) => { q.n = q.m; q.v = q.g = q.es = 0; }); this.v = { vi: CD_Z[this.o.z].vi, or: CD_Z[this.o.z].or }; this.fo = this.on = this.pai = this.paiM = 1; this.le = this.leM; this.leV = 0; this.zo = null; this.V = [];
    this.formar({ ya: true }); if (this.mono) { this.mono.fijar(); this.mono.medir(); } this.dibujar();
  }
  pulso(f = 1) { if (reducido()) return; if (f > .5 || this.on >= 1) { this.on = 0; this.of = f; } this.Hv[20] += 1.5 * f; this.despertar(); }
  /* al completar un pilar, sus puntos salen del botón, corren por encima de los controles y se posan en la cumbre de hoy */
  volar(boton, i) {
    if (this.leM) { this.formar({ orden: true }); return; } if (reducido() || !this.w || !boton || !boton.offsetParent) { this.pulso(1); return; } const b = this.caja(boton), y = b.y - 5, col = this.c.capas[i], [cx] = this.cumbre(), A = this.G[1], base = this.capM.slice(0, i).reduce((s, v) => s + v, 0), n = Math.min(110, CD_VUELO - this.V.length);
    for (let k = 0; k < n; k++) { const h = base + (this.capM[i] || .1) * cdAzar(k, 21), an = (1 - h) * this.G[3] * 1.1; this.V.push({ x: b.x + b.w * cdAzar(k, 22), y: y + (cdAzar(k, 23) - .5) * 3, vx: 0, vy: 0, tx: cx + (cdAzar(k, 24) - .5) * 2 * an, ty: this.crx - h * this.Hm[20] * CD_HOY * A * .9, sal: cdAzar(k, 25) * .26, w: 7.5 + 4 * cdAzar(k, 26), r: 1 + 1 * cdAzar(k, 27), c: col.map((q) => q + (1 - q) * .25 * cdAzar(k, 28)), v: 0 }); }
    this.D[20].es = .45; clearTimeout(this.tp); this.tp = setTimeout(() => this.pulso(1), 420); this.despertar();
  }

  /* ---------- cada cuadro ---------- */
  paso(dt) {
    if (!this.el.isConnected) { LATEN.delete(this.latir); document.removeEventListener('euclides-paleta', this.tine); if (this.g) { const x = this.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); this.g = null; } return; }
    if (!this.el.offsetParent || !seVe(this.el) || !dt || !this.o) return; if (!this.w) { this.medir(); if (!this.w) return; }
    dt = Math.min(dt, .05); this.t += dt; const m = CD_Z[this.o.z], k = 1 - Math.exp(-dt * 4), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    this.v.vi += (m.vi - this.v.vi) * k; this.v.or += (m.or - this.v.or) * k * .7; if (this.fo < 1) this.fo = Math.min(1, this.fo + dt / 1.5); if (this.on < 1) this.on = Math.min(1, this.on + dt / 1.05);
    this.par += (this.parM - this.par) * (1 - Math.exp(-dt * 3.5)); this.raton[2] += (this.rm - this.raton[2]) * (1 - Math.exp(-dt * 10));
    for (let i = 0; i < 21; i++) { const w = i === 20 ? 8.5 : 6, z = i === 20 ? .42 : .9; for (let j = 0; j < n; j++) { this.Hv[i] += (w * w * (this.Hm[i] - this.H[i]) - 2 * z * w * this.Hv[i]) * h; this.H[i] += this.Hv[i] * h; } } this.H[20] = Math.max(0, this.H[20]);
    let ag = 0; for (const q of this.D) { if (q.es > 0) q.es -= dt; else { const w = 2.5; for (let j = 0; j < n; j++) { q.v += (w * w * (q.m - q.n) - 2 * w * q.v) * h; q.n += q.v * h; } } const va = q.es <= 0 && Math.abs(q.m - q.n) > .02 ? 1 : 0; q.g += (va - q.g) * (1 - Math.exp(-dt * (va ? 9 : 1.6))); if (q.g < .004) q.g = 0; ag = Math.max(ag, q.g); } this.fa += dt * 3.1 * ag; this.pai += clamp(this.paiM - this.pai, -dt / .9, dt / .9); this.mira += ((ag > .3 || this.V.length ? 1 : 0) - this.mira) * (1 - Math.exp(-dt * 2.6));   // las olas corren solo mientras algo cambia
    if (this.le !== this.leM) { for (let j = 0; j < n; j++) { const w = 3.1; this.leV += (w * w * (this.leM - this.le) - 2 * w * this.leV) * h; this.le += this.leV * h; } if (Math.abs(this.leM - this.le) < .0015 && Math.abs(this.leV) < .01) { this.le = this.leM; this.leV = 0; } }
    if (this.zo) { this.zo.e *= Math.exp(-dt * 3.2); if (this.zo.e < .004) this.zo = null; }
    const kc = 1 - Math.exp(-dt * 9), R = this.raton;
    for (const o of this.P) {
      const q = o.m; if (!q) continue; if (o.e > 0) o.e -= dt; let x = q.x, y = q.y; if (R[2] > .02) { const dx = x - R[0], dy = y - R[1], d = Math.hypot(dx, dy) || 1; if (d < 30) { const s = (1 - d / 30) ** 2 * 15 * R[2]; x += dx / d * s; y += dy / d * s; } }
      const s = o.e > 0 ? 0 : o.w * o.w, a = 2 * o.w * (s ? 1 : .3); for (let i = 0; i < n; i++) { o.vx += (s * (x - o.x) - a * o.vx) * h; o.vy += (s * (y - o.y) - a * o.vy) * h; o.x += o.vx * h; o.y += o.vy * h; }
      if (o.dc > 0) o.dc -= dt; else { for (let i = 0; i < 3; i++) o.c[i] += (q.c[i] - o.c[i]) * kc; o.r += (q.r - o.r) * kc; }
    }
    this.V = this.V.filter((o) => { if (o.sal > 0) { o.sal -= dt; return true; } o.v += dt; if (o.v > .3) o.c = o.c.map((v, i) => v + (cdClaro(CD_AZUL, .45)[i] - v) * (1 - Math.exp(-dt * 7))); const s = o.w * o.w * Math.min(1, .18 + o.v * 1.6), a = 1.75 * o.w * Math.min(1, .3 + o.v * 1.5); for (let i = 0; i < n; i++) { o.vx += (s * (o.tx - o.x) - a * o.vx) * h; o.vy += (s * (o.ty - o.y) - a * o.vy) * h; o.x += o.vx * h; o.y += o.vy * h; } return o.v < 1.15; });
    /* si va lento, prueba con menos resolución; si eso no lo acelera, el freno no era este dibujo y vuelve a la nitidez completa */
    this.dtM = this.dtM ? this.dtM + (dt - this.dtM) * .04 : dt; this.cua = (this.cua || 0) + 1;
    if (!this.fijo && this.cua > 120) { this.cua = 0; if (this.q === 1) { if (this.dtM > .024) { this.dtA = this.dtM; this.q = .7; this.medir(); } } else { this.fijo = true; if (this.dtM > this.dtA * .85) { this.q = 1; this.medir(); } } }
    if (this.mono && this.le < .6) this.mono.paso(dt); this.dibujar();
  }
  /* los puntos sueltos: la cifra, los que vuelan y las chispas de la sobrecarga */
  sueltos() {
    const B = this.buf; let n = 0; const p = (x, y, r, a, c) => { if (a <= .01 || n >= B.length / 7) return; const j = n++ * 7; B[j] = x; B[j + 1] = y; B[j + 2] = r; B[j + 3] = a; B[j + 4] = c[0]; B[j + 5] = c[1]; B[j + 6] = c[2]; };
    const [sx, sy] = this.cumbre(), arr = this.crx - this.G[1] * CD_HOY, ch = [CD_ESPUMA, cdClaro(CD_AZUL, .35)];
    const [ck, cx, cy] = this.Ca, se = this.se, crudo = p, q = (x, y, r, a, c) => crudo(x * ck + cx, y * ck + cy, r * ck, a * se, c);
    if (this.v.or > .02 && se > .01) for (let i = 0; i < CD_BRASA; i++) { const u = (this.t * (.1 + .05 * cdAzar(i, 31)) + cdAzar(i, 32)) % 1, a = Math.sin(u * Math.PI) * this.v.or; q(sx + Math.sin(this.t * .7 + i * 2.4) * (8 + 26 * u) + (cdAzar(i, 33) - .5) * 60, Math.max(arr + 1, sy + 34 - 62 * u), 1 + .7 * cdAzar(i, 34), a * .9, ch[i % 2]); }
    if (se > .01) { if (this.pai > .01) this.fauna(q); if (this.mono) this.mono.dibujar(q); } this.bandera(p); this.mar(p);
    for (const o of this.P) if (o.a) p(o.x, o.y, Math.max(.2, o.r), 1, o.c);
    for (const o of this.V) if (o.sal <= 0) p(o.x, o.y, o.r, clamp(o.v * 9, 0, 1) * clamp((1.15 - o.v) * 5, 0, 1), o.c);
    return n;
  }
  /* guanacos que pastan y levantan la cabeza cuando algo cambia, un zorro y un cóndor que planea sobre los cerros bajos */
  fauna(p) {
    const { C, G, t } = this, D = G[3], k = clamp(D / 92, .72, 1.6) * 1.05, f = this.pai * clamp(this.fo * 2 - 1, 0, 1), W = this.w; this.F.fill(0); let nf = 0;
    const pon = (tipo, x, y, e, mira, ang, ala = 0, al = 1) => { const A = CD_FAUNA[tipo], [cx, cy] = A.cuello, s = Math.sin(ang), c = Math.cos(ang); const uno = (X, Y, q) => p(x + X * e * mira, y + Y * e, .56 * e, f * al, A.tonos[q[2]].map((v) => v * q[4]));
      for (const q of A.pts) { let [X, Y] = q; if (q[3] === 1) { const a = X * c - Y * s; Y = X * s + Y * c + cy; X = a + cx; } else if (q[3] === 2) { Y += Math.sin(t * .9) * .05 * (X + 6); } else if (q[3] === 3) { const b = Y - ala * X ** 1.5 * .09; uno(X, b, q); uno(-X, b, q); continue; } uno(X, Y, q); } };
    const suelo = (tipo, u, dz, e, mira, ang) => { const x = C[0] + u * D, y = clamp((Math.max(0, cdOrilla(u)) + dz) / 3, .03, .5), [sx, sy] = this.proy(x, y, this.relieve(x, y)); if (sx < 26 || sx > W - 26) return; this.F.set([sx, sy - 8 * e, 12 * e, 11.5 * e], nf++ * 4); pon(tipo, sx, sy, e, mira, ang); };
    const come = (i) => { const u = .5 + .5 * Math.sin(t * .23 + i * 2.1), a = clamp((u - .3) / .25, 0, 1); return 1.95 * a * a * (3 - 2 * a) * (1 - this.mira) + .04 * Math.sin(t * 1.3 + i); };
    const a = C[1]; suelo('guanaco', a * .75, .1, k, -1, come(0)); suelo('guanaco', a * 1.5, .16, k * .9, 1, come(1.4)); if (W > 640) suelo('guanaco', a * 2.3, .34, k * .6, -1, come(2.7) * .8); suelo('zorro', a * 3.9, .16, k * .92, 1, .05 * Math.sin(t * .8) - .25 * this.mira);
    if (G[0] - this.techo < 250) return;   // con poco cielo, sin aves
    const v = t * .11, x = W * .53 + W * .1 * Math.sin(v), y0 = this.techo + 34 * k + (W < 640 ? 40 : 14), al = 1.15 + .35 * Math.sin(t * .5) + .5 * Math.max(0, Math.sin(t * .31)) ** 12 * Math.sin(t * 5); pon('condor', x, y0 + 5 * Math.sin(v * 2), k * .86, 1, 0, al);
    for (let i = 0; i < 5; i++) { const bx = x + (34 + i * 9 + (i % 2) * 3) * k, by = y0 + (6 + (i % 2 ? 6 : 0) + i * 1.5) * k, a = 1.1 + .9 * Math.sin(t * 4.2 + i * 1.7); for (let j = -2; j <= 2; j++) p(bx + j * 1.25 * k, by - Math.abs(j) * a * .75 * k, .5 * k, f * .8, CD_ESPUMA); }
  }
  dibujar() {
    if (!this.w || !this.o || !this.cv.width) return; this.viaje(); const n = this.sueltos(), { g, A, B, G, C, R, d, c, se } = this; if (!g) { this.plano(n); return; }
    const u = A.u; this.D.forEach((q, i) => { this.T.set(q.c, i * 4); this.T[i * 4 + 3] = q.n; this.U.set(q.a, i * 4); this.U[i * 4 + 3] = q.g; });
    g.viewport(0, 0, this.cv.width, this.cv.height); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (se > .004) {
    g.useProgram(A.p); g.uniform3f(u.Ca, ...this.Ca); g.uniform1f(u.se, se); g.bindBuffer(g.ARRAY_BUFFER, A.m); g.enableVertexAttribArray(A.q); g.vertexAttribPointer(A.q, 2, g.FLOAT, false, 0, 0); g.disableVertexAttribArray(A.z); g.vertexAttrib4f(A.z, 0, 0, 0, 0); g.uniform1f(u.arb, 0); g.uniform1f(u.pai, this.pai); g.uniform4fv(u.F, this.F); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, A.i);
    g.uniform2f(u.W, this.w, this.h); g.uniform4f(u.G, ...G); g.uniform4f(u.C, ...C); g.uniform1fv(u.H, this.H); g.uniform4fv(u.T, this.T); g.uniform4fv(u.U, this.U); g.uniform1f(u.fa, this.fa); g.uniform3f(u.roca, ...c.roca); g.uniform3f(u.hielo, ...c.hielo);
    g.uniform4f(u.R, ...R); g.uniform1f(u.dp, d); g.uniform1f(u.ka, clamp(G[3] / 92, .7, 1.6)); g.uniform4f(u.M, this.raton[0], this.raton[1], this.raton[2], this.ver === null ? -1 : this.ver); g.uniform1f(u.px, d * this.e); g.uniform1f(u.t, this.t); g.uniform1f(u.vi, this.v.vi); g.uniform1f(u.orr, this.v.or); g.uniform1f(u.on, this.on); g.uniform1f(u.of, this.of); g.uniform1f(u.fo, this.fo); g.uniform1f(u.par, this.par);
    g.enable(g.DEPTH_TEST); g.colorMask(false, false, false, false); g.uniform1f(u.malla, 1); g.drawElements(g.TRIANGLES, A.mn, g.UNSIGNED_INT, 0);
    g.colorMask(true, true, true, true); g.depthMask(false); g.uniform1f(u.malla, 0);
    if (this.pai > .01) { const K = this.K, k = K.u; g.useProgram(K.p); g.bindBuffer(g.ARRAY_BUFFER, K.b); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.uniform2f(k.W, this.w, this.h); g.uniform2f(k.S, ...this.sol); g.uniform4f(k.G, ...G); g.uniform4f(k.R, ...R); g.uniform1f(k.px, d * this.e * 1.12); g.uniform1f(k.t, this.t); g.uniform1f(k.pai, se * this.pai * clamp(this.fo * 1.6 - .4, 0, 1)); g.uniform1f(k.te, this.techo); g.drawArrays(g.POINTS, 0, K.n);
      g.useProgram(A.p); }
    g.bindBuffer(g.ARRAY_BUFFER, A.b); g.vertexAttribPointer(A.q, 2, g.FLOAT, false, 0, 0);
    g.drawArrays(g.POINTS, 0, A.n);
    if (this.pai > .01) { g.bindBuffer(g.ARRAY_BUFFER, A.a); g.vertexAttribPointer(A.q, 2, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(A.z); g.vertexAttribPointer(A.z, 4, g.FLOAT, false, 24, 8); g.uniform1f(u.arb, 1); g.drawArrays(g.POINTS, 0, A.na); }
    g.disable(g.DEPTH_TEST); }
    this.dibujarLejos();
    g.useProgram(B.p); g.bindBuffer(g.ARRAY_BUFFER, B.b); g.bufferData(g.ARRAY_BUFFER, this.buf.subarray(0, n * 7), g.DYNAMIC_DRAW); g.enableVertexAttribArray(B.at); g.enableVertexAttribArray(B.c); g.vertexAttribPointer(B.at, 4, g.FLOAT, false, 28, 0); g.vertexAttribPointer(B.c, 3, g.FLOAT, false, 28, 16); g.uniform2f(B.u.W, this.w, this.h); g.uniform1f(B.u.px, d); g.drawArrays(g.POINTS, 0, n);
  }
  /* ---------- Mes y Año ---------- */
  /* L: { mes: [{ p, crece, hoy }×28], anio: [×12] }. «foco» es el mes al que se entra desde el año */
  lente(v, L, foco = 11) {
    Object.entries(L).forEach(([k, D]) => this.relieveLejos(k, D)); this.foco = foco; this.leM = { sem: 0, mes: 1, anio: 2 }[v]; this.mi = -1; this.cv.dataset.vista = v;
    if (reducido()) { this.le = this.leM; this.leV = 0; this.dibujar(); } else this.despertar();
  }
  relieveLejos(id, D) {
    const E = LEJOS[id], k = D.map((d) => `${d.p.toFixed(3)}${(d.crece || 1).toFixed(2)}${d.hoy ? 'h' : ''}`).join(); if (this.L[id] && this.L[id].k === k) return;
    const A = id === 'mes' ? cdAlturas(D.map((d) => (d.hoy ? 1 : d.p))) : D.map((d) => .3 + .85 * clamp((d.p - .35) / .6, 0, 1) ** 1.15), C = E.cerros(D.map((d, i) => ({ ...d, h: A[i] * (d.crece || 1) * (d.hoy && id === 'mes' ? 1.08 : 1) }))), [x0, z0, an, fo] = E.B, [nx, nz] = E.n, T = nx * nz, M = new Float32Array(T), B = new Float32Array(T), X = new Float32Array(T), Y = new Float32Array(T), N = new Float32Array(T), W = new Uint8Array(T).fill(255), px = new Uint8Array(T * 4), f = 1.5;
    for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++, q++) { const x = x0 + (i + .5) / nx * an, z = z0 + (j + .5) / nz * fo, u = x * f, w = z * f; X[q] = x + (cdRu(u * .8 + 20, w * .8 + 20) - .5) * .3; Y[q] = z + (cdRu(u * .8 + 51, w * .8 + 7) - .5) * .3; const a = X[q] * f, b = Y[q] * f; N[q] = cdCr(a * 1.25 + 3, b * 1.25 + 3) * .5 + cdCr(a * 2.7 + 9, b * 2.7 + 9) * .32 + cdCr(a * 5.6 + 2, b * 5.6 + 2) * .18; }
    const pos = [], co = this.costas(E, id); C.push(...E.islas.map(([x, z, r, h]) => [x, z, r * .9, r * .9, h, 253])); C.forEach(([cx, cz, rx, rz, h, w]) => { const i0 = Math.max(0, Math.floor((cx - rx * 1.9 - x0) / an * nx)), i1 = Math.min(nx - 1, Math.ceil((cx + rx * 1.9 - x0) / an * nx)), j0 = Math.max(0, Math.floor((cz - rz * 1.9 - z0) / fo * nz)), j1 = Math.min(nz - 1, Math.ceil((cz + rz * 1.9 - z0) / fo * nz)); if (w < 28 && !pos[w]) pos[w] = [cx, cz, h];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * nx + i, a = (X[q] - cx) / rx, b = (Y[q] - cz) / rz; let d = Math.sqrt(a * a + b * b); d *= 1 + (N[q] - .5) * .85 * Math.min(1, d * 1.7); if (d >= 1) continue; const y = h * Math.pow(1 - d, 1.45); if (y * (1 + .5 * (cdAzar(i, j) - .5)) > B[q]) { B[q] = y; W[q] = w; } M[q] = cdUne(M[q], y); } });
    
    for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++, q++) { const x = x0 + (i + .5) / nx * an, z = z0 + (j + .5) / nz * fo, e = co.e[q], ar = co.a[q], h0 = M[q] + M[q] * (cdCr(X[q] * 6 + 2, Y[q] * 6 + 2) - .5) * .15 + N[q] * .03, bosque = ar && e > .16 && h0 < .5 ? ar * (1 - cdPaso(.25, .5, h0) * .5) : 0, h = clamp(h0 * cdPaso(0, .3, e) + bosque, 0, CD_HM * .999), v = Math.round(h / CD_HM * 65535); M[q] = h; if (e <= 0) W[q] = 254; else if (e < .15 && h0 < .3) W[q] = 251; else if (h0 < .05) W[q] = bosque > .02 ? 252 : 255; else if (bosque > .02 && W[q] === 253) W[q] = 252; px[q * 4] = v >> 8; px[q * 4 + 1] = v & 255; px[q * 4 + 2] = W[q]; px[q * 4 + 3] = Math.round(clamp(e <= 0 ? Math.exp(e / .3) : bosque > .02 ? .55 + bosque * 3 : cdRu(x * 9, z * 9), 0, 1) * 255); }
    /* la cumbre real de cada cerro: ahí van el botón y la bandera */
    pos.forEach((p) => { const ci = (p[0] - x0) / an * nx | 0, cj = (p[1] - z0) / fo * nz | 0; let m = -1; for (let j = Math.max(0, cj - 18); j < Math.min(nz, cj + 18); j++) for (let i = Math.max(0, ci - 18); i < Math.min(nx, ci + 18); i++) if (M[j * nx + i] > m) { m = M[j * nx + i]; p[3] = x0 + (i + .5) / nx * an; p[4] = z0 + (j + .5) / nz * fo; } p[2] = m; });
    const c = new Float32Array(112).fill(2); D.forEach((d, i) => c.set([...(d.hoy ? CD_AZUL : cdTono(d.p)), d.hoy && d.p < .995 ? d.p * pos[i][2] : 2], i * 4)); this.L[id] = { id, E, k, M, W, px, pos, c, tx: null, cam: null };
  }
  /* la orilla (tierra adentro es positivo) y los pinos de cada relieve. No dependen de los datos: se calculan una sola vez */
  costas(E, id) {
    if (E.co) return E.co; const [x0, z0, an, fo] = E.B, [nx, nz] = E.n, e = new Float32Array(nx * nz), a = new Float32Array(nx * nz), s = id === 'mes' ? 1 : 2;
    for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++, q++) { const x = x0 + (i + .5) / nx * an, z = z0 + (j + .5) / nz * fo, r = (cdRu(x * 1.1 + 13, z * 1.1 + 28) - .5) * .62 + (cdRu(x * 3.2 + 40, z * 3.2 + 9) - .5) * .26; let v = E.costa(x, z) + r; for (const [a, b, c] of E.islas) v = Math.max(v, (c - Math.hypot(x - a, z - b)) + r * .35); e[q] = v; }
    for (let n = 0; n < E.arboles; n++) { const x = -2.6 + cdAzar(n, 81) * 13, z = -2.4 + cdAzar(n, 82) * (fo - 2), v = cdRu(x * 1.5 + 60, z * 1.5 + 31); if (v < .36) continue; const r = .045 + .03 * cdAzar(n, 83), al = (.1 + .09 * cdAzar(n, 84)) / s, ci = (x - x0) / an * nx, cj = (z - z0) / fo * nz, ri = r / an * nx, rj = r / fo * nz;
      for (let j = Math.max(0, Math.floor(cj - rj)); j <= Math.min(nz - 1, cj + rj); j++) for (let i = Math.max(0, Math.floor(ci - ri)); i <= Math.min(nx - 1, ci + ri); i++) { const d = Math.hypot((i + .5 - ci) / ri, (j + .5 - cj) / rj); if (d < 1) a[j * nx + i] = Math.max(a[j * nx + i], al * (1 - d * .85)); } }
    return (E.co = { e, a });
  }
  /* la cámara: a qué mira, de cuán lejos, con qué giro e inclinación, y en qué punto de la pantalla queda lo que mira */
  ejes(c) { const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pit), cp = Math.cos(c.pit), Z = [sy * cp, -sp, cy * cp], X = [cy, 0, -sy], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]; return { X, Y, Z, O: c.T.map((v, i) => v - Z[i] * c.d) }; }
  proyL(c, e, x, y, z) { const r = [x - e.O[0], y - e.O[1], z - e.O[2]], p = (v) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2], w = Math.max(.01, p(e.Z)); return [c.x + c.F * p(e.X) / w, c.y - c.F * p(e.Y) / w, c.F / w]; }
  /* la pose final: la distancia justa para que todas las cumbres quepan en el área libre, en cualquier tamaño */
  ajustar(q) {
    if (q.cam) return q.cam; const { E, pos } = q, mo = this.w < 640, x0 = mo ? 20 : this.w * .055 * (E.lado || 1), x1 = this.w - (mo ? x0 : this.w * (E.der || .05)), y0 = this.techo + (this.lam ? this.lam.y : mo ? 108 : 86 - (E.cerca ? E.cerca[0] : 0)) + (E.baja || 0) * (this.G[0] - this.techo), y1 = this.G[0] - (mo ? 24 : 26 - (E.cerca ? E.cerca[1] : 0)), P = [], A = this.lam ? this.lam[E === LEJOS.mes ? 'mes' : 'anio'] : mo ? E.mo : E; let c = { yaw: A.yaw, pit: A.pit, F: A.foco * (x1 - x0), d: 9, x: 0, y: 0, T: [prom(pos.map((p) => p[0])), .25, prom(pos.map((p) => p[1]))] };
    pos.forEach((p) => P.push([p[3], p[2] * E.sv, p[4]], [p[0] - .5, 0, p[1] - .45], [p[0] + .5, 0, p[1] - .45])); let b;
    for (let i = 0; i < 40; i++) { const e = this.ejes(c); b = [1e9, 1e9, -1e9, -1e9];  P.forEach((p) => { const [x, y] = this.proyL(c, e, ...p); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }); if (i < 39) c.d *= clamp(Math.max((b[2] - b[0]) / (x1 - x0), (b[3] - b[1]) / (y1 - y0)), .6, 1.6) ** .45; }
    c.x = (x0 + x1) / 2 - (b[0] + b[2]) / 2; c.y = (y0 + y1) / 2 - (b[1] + b[3]) / 2; return (q.cam = c);
  }
  mezclaCam(a, b, u, v = u) { const m = mezcla; return { yaw: m(a.yaw, b.yaw, v), pit: m(a.pit, b.pit, v), F: m(a.F, b.F, u), d: Math.exp(m(Math.log(a.d), Math.log(b.d), u)), x: m(a.x, b.x, u), y: m(a.y, b.y, u), T: a.T.map((t, i) => m(t, b.T[i], u)) }; }
  /* en qué va el viaje: 0 a 1 la semana se aleja y sube hasta el mes; 1 a 2 el mes se achica hasta ser un cerro del año */
  viaje() {
    const l = this.le, me = this.L.mes, an = this.L.anio, [su, , , D] = this.G; this.Ca = [1, 0, 0]; this.se = 1 - cdPaso(.06, .42, l); this.al = { mes: 0, anio: 0 }; this.cams = {}; const pa = this.par * .035;
    if (l > .001 && me) { const f = this.ajustar(me), sp = this.C[1] * D, cerca = { yaw: 0, pit: .17, F: f.F, d: f.F / sp, x: this.C[0] + 2.5 * sp, y: this.crx, T: [2.5, 0, 0] }, u = Math.min(1, l), c = l <= 1 ? this.mezclaCam(cerca, f, u, u * u * (3 - 2 * u)) : { ...f, d: f.d * Math.exp((l - 1) * 2.3), pit: mezcla(f.pit, .3, l - 1) }; c.yaw += pa * u; this.cams.mes = c; this.al.mes = cdPaso(.03, .36, l) * (1 - cdPaso(1.22, 1.62, l));
      if (this.se > 0) { const e = this.ejes(c), a = this.proyL(c, e, 0, 0, 0), b = this.proyL(c, e, 5, 0, 0), k = (b[0] - a[0]) / (5 * sp); this.Ca = [k, a[0] - this.C[0] * k, a[1] - this.crx * k]; } }
    if (l > 1.001 && an) { const f = this.ajustar(an), p = an.pos[this.foco] || an.pos[11], cerca = { ...f, d: f.d * .2, pit: .3, T: [p[3], p[2] * .4, p[4]], x: this.w / 2, y: this.G[0] * .6 }, c = this.mezclaCam(cerca, f, clamp(l - 1, 0, 1)); c.yaw += pa; this.cams.anio = c; this.al.anio = cdPaso(1.2, 1.6, l); }
    if (this.zo) { const { k, x, y, e } = this.zo, z = 1 + (k - 1) * e; const [a, b, c] = this.Ca; this.Ca = [a * z, b + x * e * a, c + y * e * a]; }
  }
  dibujarLejos() {
    const { g, K, w, d } = this, U = K.j.u; ['mes', 'anio'].forEach((id) => { const al = this.al[id] * clamp(this.fo * 1.6 - .4, 0, 1), q = this.L[id]; if (al < .004 || !q) return; const c = this.cams[id], e = this.ejes(c), E = q.E, hor = c.y - c.F * Math.tan(c.pit);
      if (!q.tx) { q.tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, q.tx); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, ...E.n, 0, g.RGBA, g.UNSIGNED_BYTE, q.px); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach((k) => g.texParameteri(g.TEXTURE_2D, k, g.NEAREST)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((k) => g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)); }
      g.useProgram(K.j.p); g.bindTexture(g.TEXTURE_2D, q.tx); g.uniform1i(U.mapa, 0); g.bindBuffer(g.ARRAY_BUFFER, K.b); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); ['O', 'X', 'Y', 'Z'].forEach((k) => g.uniform3f(U[k], ...e[k]));
      g.uniform4f(U.K, c.x, c.y, c.F, c.d); g.uniform4f(U.B, ...E.B); g.uniform4f(U.R, ...this.R); g.uniform4f(U.S, w * .3, hor - 26, Math.max(18, w * .02), hor); g.uniform4fv(U.C, q.c); g.uniform2f(U.W, w, this.h); g.uniform2f(U.N, ...E.n); g.uniform2f(U.V, this.G[0] + 6, this.techo);
      g.uniform1f(U.px, d * this.e * 1.12); g.uniform1f(U.t, this.t); g.uniform1f(U.al, al); g.uniform1f(U.mi, (this.leM === 1) === (id === 'mes') ? this.mi : -1); g.uniform1f(U.sv, E.sv); g.uniform1f(U.br, E.br); g.drawArrays(g.POINTS, 0, K.n); });
  }
  /* dónde queda cada cerro en la vista ya quieta: para los botones, las letras y la tarjeta */
  lugares(id) { const q = this.L[id]; if (!q || !this.w) return []; const c = this.ajustar(q), e = this.ejes(c); return q.pos.map((p) => { const a = this.proyL(c, e, p[3], p[2] * q.E.sv, p[4]), b = this.proyL(c, e, p[0], 0, p[1] - (id === 'mes' ? .5 : .75)), i = this.proyL(c, e, p[0] - .5, 0, p[1]), d = this.proyL(c, e, p[0] + .5, 0, p[1]); return { x: a[0], y: a[1], bx: b[0], by: b[1], w: d[0] - i[0] }; }); }
  /* en Mes, una bandera chica marca el día que se está viendo */
  bandera(p) {
    const q = this.L.mes, al = this.al.mes; if (!q || al < .02 || !this.mono) return; const i = q.k.split(',').findIndex((k) => k.endsWith('h')); if (i < 0) return; const c = this.cams.mes, e = this.ejes(c), P = q.pos[i], [x, y] = this.proyL(c, e, P[3], P[2] * q.E.sv, P[4]), k = clamp(this.w / 900, .75, 1.35) * 1.5, C = this.mono.o.f >= 1 ? MO_C.oro : MO_C.tela;
    for (let j = 0; j < 16; j++) p(x, y - j * k, k * .5, al, CD_ESPUMA); for (let j = 0; j < 5; j++) for (let a = 1; a < 9 - Math.abs(j - 2); a++) p(x + a * k, y - (15 - j) * k + Math.sin(this.t * 4 - a * .8) * a * .1 * k, k * .5, al, C);
  }
  /* veleros que se mecen y gaviotas, sobre el mar de Mes y Año */
  mar(p) {
    ['mes', 'anio'].forEach((id) => { const al = this.al[id], q = this.L[id], c = this.cams[id]; if (!(al > .02) || !q || !c) return; const e = this.ejes(c), t = this.t, f = al * clamp(this.fo * 2 - 1, 0, 1);
      q.E.botes.forEach(([x, z, s], n) => { const [X, Y, k0] = this.proyL(c, e, x + Math.sin(t * .05 + n * 2) * .3 * s, 0, z), k = clamp(k0 * .0125, .8, 2.6), g = Math.sin(t * 1.1 + n * 2.3) * .07, pon = (a, b, C, o = 1) => p(X + (a * Math.cos(g) - b * Math.sin(g)) * k * s, Y + (a * Math.sin(g) + b * Math.cos(g)) * k, k * .56, f * o, C); if (X < 30 || X > this.w - 30 || Y > this.G[0] - 16) return;
        for (let a = -5; a <= 5; a++) { pon(a, 0, [.95, .96, 1]); if (Math.abs(a) < 5) pon(a, 1.1, [.9, .36, .26]); if (Math.abs(a) < 4) pon(a, 2.2, [.6, .22, .18]); } for (let b = 2; b < 14; b++) { for (let a = 0; a <= (14 - b) * .42; a++) pon(a + .8, -b, [1, .95 - a * .03, .86 - a * .04]); if (b < 11) for (let a = 0; a <= (11 - b) * .3; a++) pon(-a - .8, -b, [.78, .85, .95]); }
        for (let i = 1; i < 9; i++) p(X + Math.sin(t * 1.6 + i) * k * 1.6, Y + (3 + i * 1.5) * k, k * .5, f * (.42 - i * .045), [1, .95, .86]); });
      const [X, Y] = this.proyL(c, e, ...(id === 'mes' ? [-1.2, .9, -1.2] : [2.4, 1.1, -2]));
      for (let n = 0; n < 6; n++) { const a = t * (.16 + .02 * n) + n * 1.9, x = X + Math.cos(a) * (60 + n * 16), y = Y + Math.sin(a) * 15 + n * 5, w = 1.2 + 1.1 * Math.sin(t * 5 + n * 1.6); for (let j = -3; j <= 3; j++) p(x + j * 1.7, y - Math.abs(j) * w * .62 + (Math.abs(j) > 1 ? .8 : 0), .85, f * .9, [.95, .97, 1]); } });
  }
  /* sin WebGL: el mismo rayo, calculado aquí y con menos puntos */
  planoLejos(c, id, al) {
    const q = this.L[id], k = this.cams[id], e = this.ejes(k), { E, M, W } = q, [x0, z0, an, fo] = E.B, [nx, nz] = E.n, s = this.e * 1.7, alt = (x, z) => { const i = (x - x0) / an * nx | 0, j = (z - z0) / fo * nz | 0; return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
    for (let y = this.techo, f = 0; y < this.G[0]; y += s * .87, f++) for (let x = (f % 2) * s / 2; x < this.w; x += s) { const a = (x - k.x) / k.F, b = (k.y - y) / k.F, D = [0, 1, 2].map((i) => e.X[i] * a + e.Y[i] * b + e.Z[i]); let t = Math.max(.05, D[1] < 0 ? (E.sv * CD_HM - e.O[1]) / D[1] : 0), h = -1; for (let i = 0; i < 160; i++, t += k.d * .014) { const Y = e.O[1] + D[1] * t; if (Y < 0) break; const g = alt(e.O[0] + D[0] * t, e.O[2] + D[2] * t); if (g >= 0 && Y < M[g] * E.sv) { h = g; break; } } if (h < 0) continue;
      const w = W[h], l = clamp(.55 + (M[h] - M[Math.min(M.length - 1, h + 3)]) * -5, .25, 1), C = w < 28 ? (M[h] > q.c[w * 4 + 3] ? CD_NEGRO : [q.c[w * 4], q.c[w * 4 + 1], q.c[w * 4 + 2]]) : w === 254 ? [.16, .34, .5] : w === 252 ? [.2, .4, .24] : w === 251 ? [.86, .74, .55] : [.36, .4, .46]; c.fillStyle = `rgba(${C.map((v) => Math.round(v * l * 255)).join()},${al})`; c.beginPath(); c.arc(x, y, s * .36, 0, 7); c.fill(); }
  }
  /* sin WebGL: los mismos puntos y colores, planos */
  plano(n) {
    const c = this.cv.getContext('2d'); if (!c) return; const { d, C, G, w } = this, rgb = (q, a) => `rgba(${q.map((v) => Math.round(v * 255)).join(',')},${a})`, P = this.pts || []; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, this.h);
    if (this.plK !== this.ptsK) { this.plK = this.ptsK; this.pl = []; for (let i = 0; i < P.length; i += 2) { const h = this.relieve(P[i], P[i + 1], this.Hm), u = (P[i] - C[0]) / G[3], k = Math.abs(u - C[2]) < 1.5 ? 6 : clamp(Math.round(u / C[1]), 0, 5); this.pl.push([...this.proy(P[i], P[i + 1], h), h / (k === 6 ? CD_HOY : 1), h < .03 ? -1 : P[i + 1] > .47 ? 7 + clamp(Math.round((u + 1) / C[3]), 0, 6) : 14 + k]); } }
    ['mes', 'anio'].forEach((id) => { if (this.al[id] > .02) this.planoLejos(c, id, this.al[id]); });
    if (this.se > .5) for (const [x, y, h, i] of this.pl) { const z = i < 0 ? null : this.D[i], e = z ? z.n - h : 0, q = !z ? this.c.roca : e < 0 ? z.a : e < .06 ? cdClaro(z.c, .7) : z.c, b = clamp(Math.min(x, w - x) / (w * .05), 0, 1); c.fillStyle = rgb(q, (i < 14 ? .3 : .35 + .5 * h) * b); c.beginPath(); c.arc(x, y, this.e * .33, 0, 7); c.fill(); }
    for (let i = 0; i < n; i++) { const j = i * 7, B = this.buf; c.fillStyle = rgb([B[j + 4], B[j + 5], B[j + 6]], B[j + 3]); c.beginPath(); c.arc(B[j], B[j + 1], B[j + 2], 0, 7); c.fill(); }
  }
}
