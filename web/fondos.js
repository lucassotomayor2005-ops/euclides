/* Fondos del chat (E-030, igual a «theme for Claude Code»): papeles tapiz hechos con cuadraditos que llevan una letra adentro.
   Motor del 25-dic («ultra mega fluidos a 120fps»): las figuras se guardan una vez en la tarjeta gráfica y ella
   las mueve; en cada cuadro solo se le manda la hora. Corre en un hilo aparte, así escribir o abrir paneles no lo traba, y va a
   la velocidad de la pantalla (60, 120 o 144 Hz). Nada avanza de casilla en casilla: todo se desliza.
   Al pasar el mouse, una onda cambia las letras . Sin cuadrícula fina: W-08 la veta.
   Para sumar un fondo: una entrada en FONDOS (nombre y degradado) y otra en ESCENAS con `arma` (las piezas, una sola vez) y
   `mueve` (cómo se mueve cada pieza en el segundo t, en GLSL). Todo hecho aquí, sin imágenes. */
(function () {
  'use strict';
  const R = window.R6, ic = R.ic;
  const reducir = () => document.documentElement.dataset.reducir === '1';

  /* ================== lo que corre en el hilo: escenas y motor. No usa nada de afuera, porque se copia entero al hilo ================== */
  function fabrica() {
    const LETRAS = '$%&#*+=tsSo@x8~', MAS = 5, AST = 4, OLA = 14, BURB = 10, NADA = 255;
    const azar = (sem) => { let a = sem >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const le = (a, b, k = 0) => Math.abs((a * 7 + b * 13 + k * 5) | 0) % 14;
    const hasta = (n, f) => { for (let i = 0; i < n; i++) f(i); };

    function nube(r, w, h) {        // celdas de una nube: base ancha y dos o tres lomas arriba
      const cs = [], lomas = [[.3, .55], [.58, .8], [.8, .45]].slice(0, 2 + Math.floor(r() * 2));
      for (let y = -h; y <= 1; y++) for (let x = 0; x < w; x++) {
        const u = x / (w - 1); let dentro = y >= 0 && y <= 1 && u > .04 && u < .96;
        if (y === 1 && (u < .12 || u > .88)) dentro = false;
        lomas.forEach(([c, a]) => { const rx = w * .22, ry = h * a, dx = (x - c * w) / rx, dy = (y + .5) / ry; if (y < 0 && dx * dx + dy * dy <= 1) dentro = true; });
        if (dentro) cs.push([x, y]);
      }
      return cs;
    }

    /* pon(x, y, color, color de letra, letra, opacidad, A, B): una pieza. A y B son cuatro números cada uno, los que esa figura necesite.
       `solido`: donde dos figuras se cruzan, la de adelante tapa a la de atrás (sin eso se transparentan los huecos entre cuadraditos).
       En `mueve` se leen como aP (x, y), aA y aB; D es el tamaño en celdas y t la hora. B.w dice qué clase de pieza es.
       az(k) entrega un azar propio y fijo para cada lista: al cambiar el tamaño de la ventana, las figuras no saltan de lugar. */
    const ESCENAS = {
      aurora: {
        arma(W, H, az, pon) {
          const r = az(1); hasta(Math.round(W * H / 260), () => pon(r() * W, r() * H * .7, null, '#cfe9e0', MAS, 1, [r() * 6]));
          [['#51bd62', '#0d3a1a'], ['#2fd0c4', '#063a36'], ['#6ea6c8', '#0f2c40']].forEach((c, b) => {
            for (let x = -1; x <= W; x++) for (let k = 0; k < 7; k++) if ((x * 31 + k * 17 + b * 7 + 44) % 11 > 2) pon(x, k, c[0], c[1], le(x, k, b), .5 + .14 * b, [b, .3 + .11 * b], [0, 0, 0, 1]);   // huecos: que se vea tramado, no macizo
          });
        },
        mueve: `if (aB.w < .5) { pos = aP; al *= .15 + .35 * max(0., sin(t * .9 + aA.x)); return; }
          float x = aP.x, b = aA.x, largo = 3.6 + 1.6 * sin(x * .05 + t * .6 + b);
          pos = vec2(x, D.y * (aA.y + .07 * sin(x * .085 + t * .45 + b * 1.7) + .05 * sin(x * .03 - t * .22 + b)) + aP.y);
          al *= max(0., 1. - aP.y / (largo + 1.)) * (.8 + .2 * sin(x * .21 - t * .9 + b * 2.));`
      },
      nubes: {
        solido: true,
        arma(W, H, az, pon) {
          const r = az(1); hasta(Math.round(W * H / 220), () => pon(r() * W, r() * H, null, '#ffffff', MAS, 1, [r() * 6]));
          const n = Math.max(6, Math.round(W * H / 420)), filas = Math.min(n, Math.max(3, Math.floor(H / 6.6))), vuelta = W + 36;   // unas 20 nubes en el PC: el cielo se ve lleno, como la referencia
          hasta(n, (i) => {
            const q = az(50 + i), k = i % filas, c = az(30 + k), w = 10 + Math.floor(q() * 14), cs = nube(q, w, 2 + Math.floor(q() * 3)), enFila = Math.ceil((n - k) / filas);
            const A = [c() * vuelta + Math.floor(i / filas) * vuelta / enFila, H * (k + .75) / filas, .6 + c() * 1.1, 24], B = [q() * 6, 0, 0, 1];   // cada fila va a su velocidad: las nubes de una fila no se alcanzan
            cs.forEach(([x, y]) => pon(x, y, y === 1 ? '#dce8f3' : '#f5f9fd', '#9fb3c9', le(x, y, i), .95, A, B));
          });
        },
        mueve: `if (aB.w < .5) { pos = aP; al *= .1 + .3 * max(0., sin(t * .8 + aA.x)); return; }
          pos = vec2(mod(aA.x + t * aA.z, D.x + aA.w + 12.) - aA.w - 6., aA.y) + aP;
          pos.y += .3 * sin(t * .5 + aB.x) + .1 * sin(t * .9 + aP.x * .45 + aB.x);`
      },
      koi: {
        solido: true,
        arma(W, H, az, pon) {
          const r = az(1); hasta(Math.round(W * H / 200), () => pon(r() * W, r() * H, null, '#7fd6c4', OLA, 1, [r() * 6]));
          hasta(7, (i) => {
            const q = az(50 + i), A = [q() * W, q() * H, (q() - .5) * .5, 0], rad = 2 + Math.floor(q() * 3), m = q() * 6, B = [m, 0, 0, 1];
            for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
              if (x * x + y * y > rad * rad + 1) continue;
              const dif = Math.atan2(y, x) - (m - 3.14); if (Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))) < .45 && x * x + y * y > 1) continue;   // la muesca de la hoja
              pon(x, y, (x + y) % 3 ? '#3f9b4f' : '#58b360', '#1c5427', le(x, y, i), .95, A, B);
            }
          });
          const CUERPO = [[3, 0], [2, 0], [1, 0], [0, 0], [-1, 0], [-2, 0], [2, -1], [1, -1], [0, -1], [-1, -1], [2, 1], [1, 1], [0, 1], [-1, 1], [-3, -.5], [-3, .5], [-4, -1.25], [-4, 1.25]], m = Math.min(W, H * 1.6);
          hasta(6, (i) => {
            const q = az(80 + i), c = [['#f0a860', '#f3efe6'], ['#f3efe6', '#ff7a4d'], ['#ff7a4d', '#f3efe6']][i % 3], ax = m * (.16 + .14 * q()), A = [W * (.2 + .6 * q()), H * (.22 + .56 * q()), ax, ax * (.6 + .45 * q())], B = [(.13 + q() * .13) * (i % 2 ? -1 : 1), q() * 6, i, 2];
            CUERPO.forEach(([x, y], k) => pon(x, y, (k * 7 + i) % 4 === 0 ? c[1] : c[0], '#5a2a10', le(x, y, i), x < -2 ? .75 : .97, A, B));
          });
        },
        /* el pez sigue su propia estela: cada parte del cuerpo pasa por donde pasó la cabeza, y la cola ondula más que el resto */
        mueve: `if (aB.w < .5) { pos = aP + vec2(.5 * sin(t * .5 + aA.x), 0.); al *= .08 + .22 * max(0., sin(t * .7 + aA.x)); return; }
          if (aB.w < 1.5) { giro = .35 * sin(t * .2 + aB.x); pos = vec2(mod(aA.x + t * aA.z + 5., D.x + 10.) - 5., aA.y + .25 * sin(t * .6 + aB.x)) + gira(aP, giro); return; }
          float s = sign(aB.x), a = t * aB.x + aB.y; a += .3 * sin(a * 2.3);
          a += s * aP.x / length(vec2(aA.z * sin(a), aA.w * cos(a)));
          vec2 v = s * normalize(vec2(-aA.z * sin(a), aA.w * cos(a)));
          float cola = .85 * smoothstep(2.5, -4., aP.x), f = t * 5.5 + aP.x * .85 + aB.z;
          pos = aA.xy + vec2(aA.z * cos(a), aA.w * sin(a)) + vec2(-v.y, v.x) * (aP.y + cola * sin(f)); giro = atan(v.y, v.x) + .5 * cola * cos(f);`
      },
      medusas: {
        solido: true,
        arma(W, H, az, pon) {
          const r = az(1); hasta(26, (i) => pon(r() * W, 0, null, '#9fc4ff', BURB, .35, [r() * H, .8 + r() * 1.6, i]));
          hasta(7, (i) => {
            const q = az(50 + i), c = [['#ff9fb4', '#6b2034'], ['#f7c493', '#6b3c12'], ['#b9a7ff', '#2d2366']][i % 3], s = 3 + Math.floor(q() * 3), A = [W * (.08 + .84 * q()), q() * (H + 24), .7 + q() * 1.1, s], f = q() * 6;
            for (let y = 0; y < s; y++) { const hw = Math.round(s * Math.sqrt(1 - ((s - y) / (s + .6)) ** 2)); for (let x = -hw; x <= hw; x++) pon(x, y, c[0], c[1], le(x, y, i), .95, A, [f, 0, 0, 1]); }
            for (let k = -1; k <= 1; k++) for (let y = 0; y < s + 3; y++) pon(k * 2, y, c[0], c[1], le(k, y, i), .7 - y * .06, A, [f, 0, 0, 2]);
          });
        },
        mueve: `if (aB.w < .5) { pos = vec2(aP.x + .7 * sin(t * 1.1 + aA.z), mod(aA.x - t * aA.y, D.y + 4.) - 2.); return; }
          float s = aA.w, f = t * 2.2 + aB.x, p = sin(f);
          vec2 c = vec2(aA.x + 1.3 * sin(t * .35 + aB.x), mod(aA.y - t * aA.z, D.y + 2. * s + 8.) - 2. * s - 6. + .45 * cos(f));
          if (aB.w < 1.5) pos = c + vec2(aP.x * (1. + .15 * p * (aP.y + 1.) / s), aP.y * (1. - .07 * p));
          else pos = c + vec2(aP.x * (1. + .15 * p) + (.2 + .17 * aP.y) * sin(t * 2.6 - aP.y * .7 + aP.x + aB.x), s + aP.y * (1. - .05 * p) - .07 * p * s);`
      },
      barcos: {
        solido: true,
        arma(W, H, az, pon) {
          const mar = Math.round(H * .52), L = Math.ceil((W + 9) / 7) * 7;   // el mar empieza bajo el saludo, para que todo el saludo quede sobre el cielo
          for (let y = mar + 2; y < H; y += 3) for (let x = 0; x < L; x++) if ((x + y) % 7 < 2) pon(x, y, null, '#c6eef0', OLA, .45, [1 + (y % 4), L]);
          const r = az(1); hasta(6, (i) => {
            const A = [r() * W, Math.round(H * (.59 + .36 * (i / 6))), .5 + r() * .8, r() * 6], cs = [[0, -3], [-1, -2], [0, -2], [1, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1]];
            for (let x = -4; x <= 4; x++) cs.push([x, 0]);
            for (let x = -3; x <= 3; x++) cs.push([x, 1]);
            cs.forEach(([x, y]) => pon(x, y, y < 0 ? '#ffffff' : '#eef4f6', '#8fa9b6', le(x, y, i), .97, A, [0, 0, 0, 1]));
          });
        },
        mueve: `if (aB.w < .5) { pos = vec2(mod(aP.x - t * aA.x, aA.y) - 4., aP.y); pos.y += .4 * sin(pos.x * .13 + t * 1.2 + aP.y); return; }
          giro = .075 * sin(t * 1.05 + aA.w + .8); pos = vec2(mod(aA.x + t * aA.z, D.x + 14.) - 7., aA.y + .5 * sin(t * 1.3 + aA.w)) + gira(aP, giro);`
      },
      luciernagas: {
        arma(W, H, az, pon) {
          const r = az(1), q = az(2);
          for (let x = 0; x < W; x++) { const h = 3 + Math.round(1.6 * Math.sin(x * .4) + 1.2 * Math.sin(x * 1.7) + r() * 1.5), alto = x % 5 === 0 ? h + 3 : h; for (let k = 0; k < alto; k++) pon(x, k, k > h - 2 ? '#1a4a28' : '#123a20', '#0a2414', le(x, k), .95, [alto, x % 5 ? .45 : 1.2]); }
          hasta(30, (i) => { const A = [q() * W, H * (.15 + .65 * q()), 3 + q() * 8, 2 + q() * 5], B = [.15 + q() * .35, q() * 6, 0, 1]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => pon(x, y, '#c8e66a', '#41520c', NADA, .22, A, B)); pon(0, 0, '#e9f78c', '#55650e', le(i, 3), 1, A, B); });
        },
        mueve: `if (aB.w < .5) { float k = aP.y / aA.x; pos = vec2(aP.x + k * k * aA.y * (sin(t * 1.1 + aP.x * .3) + .4 * sin(t * 2.3 + aP.x * .8)), D.y - 1. - aP.y); return; }
          float b = max(0., sin(t * 1.7 + aB.y * 3.)); al *= b * b;
          pos = aA.xy + aP + aA.zw * vec2(sin(t * aB.x + aB.y), cos(t * aB.x * .8 + aB.y));`
      },
      luna: {
        solido: true,
        arma(W, H, az, pon) {
          const r = az(1); hasta(Math.round(W * H / 90), () => pon(r() * W, r() * H * .8, null, '#dfe4ff', r() < .5 ? MAS : AST, 1, [r() * 6]));
          const R0 = Math.max(4, Math.round(Math.min(W, H) * .1)), cx = Math.round(W * .74), cy = Math.round(H * .2);
          for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) if (x * x + y * y <= R0 * R0 && (x - R0 * .55) ** 2 + (y + R0 * .25) ** 2 > (R0 * .82) ** 2) pon(cx + x, cy + y, '#efe6c8', '#9e8f62', le(x, y), .97, [], [0, 0, 0, 1]);
          hasta(5, (i) => {
            const q = az(50 + i), w = 10 + Math.floor(q() * 12), cs = nube(q, w, 2), A = [q() * W, H * (.2 + .6 * (i / 5)) + q() * 3, .45 + q() * .6, w], B = [q() * 6, 0, 0, 2];
            cs.forEach(([x, y]) => pon(x, y, y === -2 ? '#6a7ac0' : '#3c4a86', '#26306a', le(x, y, i), .9, A, B));
          });
        },
        mueve: `pos = aP; if (aB.w < .5) { al *= .12 + .5 * max(0., sin(t * 1.1 + aA.x)); return; } if (aB.w < 1.5) return;
          pos += vec2(D.x + 6. - mod(aA.x + t * aA.z, D.x + aA.w + 12.), aA.y + .3 * sin(t * .5 + aB.x) + .1 * sin(t * .9 + aP.x * .45 + aB.x));`
      }
    };

    /* ---------- los programas de la tarjeta gráfica ---------- */
    const COMUN = `#version 300 es
      precision highp float;
      uniform float t, cel, nace, hayCal, letra, filo, total; uniform vec2 D, px; uniform vec4 cal, ondas[5];
      out vec2 vU; flat out vec4 vC, vG; flat out float vA;
      vec2 gira(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
      float radio(float e) { return 22. * e * (1.6 - .6 * e); }                 // la onda sale rápido y se va frenando
      float tapa(vec2 p) {                                                       // detrás del saludo casi no se ven las figuras: el texto se lee siempre
        vec2 d = max(max(cal.xy - p, p - cal.zw), 0.); float s = min(max(d.x, d.y) / 3., 1.); return mix(1., .08 + .92 * s * s, hayCal); }
      void coloca(vec2 pos, float giro, float al) {
        if (al < .01) { gl_Position = vec4(2., 2., 2., 1.); return; }
        vU = (vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5) * (cel + filo); vA = al * nace;
        vec2 p = ((pos + .5) * cel + gira(vU, giro)) / px; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 1. - 2. * float(gl_InstanceID + 1) / total, 1.); }`;
    const figura = (mueve) => COMUN + `
      layout(location = 0) in vec2 aP; layout(location = 1) in vec4 aA; layout(location = 2) in vec4 aB; layout(location = 3) in float aO; layout(location = 4) in vec4 aC; layout(location = 5) in vec4 aG;
      void mueve(out vec2 pos, inout float al, inout float giro) { ${mueve} }
      void main() {
        vec2 pos; float al = aO, giro = 0.; mueve(pos, al, giro); al *= tapa(pos); vC = aC; vG = aG;
        if (letra < .5 && aC.a < .5) vC = vec4(aG.rgb, 1.);
        if (al > .01) for (int i = 0; i < 5; i++) { vec4 o = ondas[i]; if (o.w < .5) continue;   // la onda del mouse: el anillo cambia las letras, las ilumina y las empuja apenas
          vec2 d = pos - o.xy; float l = length(d), k = (1. - smoothstep(0., 1.9, abs(l - radio(o.z)))) * (1. - smoothstep(.7, 1., o.z)); if (k <= 0.) continue;
          if (k > .35 && vG.a < .9) vG.a = mod(floor(aP.x * 3. + aP.y * 5.) + floor(o.z * 9.), 14.) / 255.;
          al = min(1., al + .25 * k); pos += d / max(l, .5) * k * .4; break; }
        coloca(pos, giro, al); }`;
    const SUELTAS = COMUN + `
      uniform vec3 tinta; uniform int ancho;
      void main() {                                                              // donde no hay figura la onda igual se ve: letras sueltas que se apagan
        vec2 p = vec2(gl_InstanceID % ancho, gl_InstanceID / ancho); float al = 0.;
        for (int i = 0; i < 5; i++) { vec4 o = ondas[i]; if (o.w > .5) al = max(al, .45 * (1. - o.z) * (1. - smoothstep(.2, 1., abs(length((p - o.xy) * vec2(1., 1.1)) - radio(o.z))))); }
        vC = vec4(0.); vG = vec4(tinta, mod(p.x + p.y * 3., 14.) / 255.); coloca(p, 0., al * tapa(p)); }`;
    const PINTA = `#version 300 es
      precision highp float;
      in vec2 vU; flat in vec4 vC, vG; flat in float vA; uniform float cel, letra; uniform sampler2D sig; out vec4 o;
      void main() {
        float r = max(1., cel * .2); vec2 d = abs(vU) - (cel * .5 - max(1., cel * .08) - r);
        float f = vC.a * clamp(.5 - (length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r), 0., 1.);
        int k = int(vG.a * 255. + .5); vec2 u = clamp(vU / cel + .5, 0., 1.);
        float g = texture(sig, (vec2(k & 3, k >> 2) + u) * .25, -.5).a * (k < 16 ? letra : 0.);
        o = vec4(vG.rgb * g + vC.rgb * f * (1. - g), g + f * (1. - g)) * vA; }`;
    const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const lienzo = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

    /* ---------- el motor: un lienzo, una escena, una llamada de dibujo por cuadro ---------- */
    function motor(cv) {
      const g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: true, stencil: false, powerPreference: 'high-performance' }); if (!g) return null;
      const BYTES = 52; let PR = {}, vao, buf, tex, texDe = 0;
      let tam = null, id = null, tinta = '#ffffff', piezas = 0, hecha = '', T = 8, vel = 0, meta = 0, nace = 1, ult = 0, pedido = 0, letra = 1, muestra = null;
      const cal = [0, 0, 0, 0]; let calMeta = null, hayCal = 0, ondas = [];
      function programa(k, vs) {
        if (PR[k]) return PR[k];
        const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, PINTA]].forEach(([c, s]) => { const h = g.createShader(c); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); }); g.linkProgram(p);
        if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error('fondo ' + k + ': ' + g.getAttachedShaders(p).map((h) => g.getShaderInfoLog(h)).join(' '));
        const u = {}; ['t', 'cel', 'nace', 'hayCal', 'letra', 'filo', 'total', 'D', 'px', 'cal', 'ondas', 'tinta', 'ancho'].forEach((n) => { u[n] = g.getUniformLocation(p, n); });
        return (PR[k] = { p, u });
      }
      function base() {
        PR = {}; texDe = 0; hecha = ''; vao = g.createVertexArray(); buf = g.createBuffer(); tex = g.createTexture();
        g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); let b = 0;
        [2, 4, 4, 1].forEach((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, BYTES, b); g.vertexAttribDivisor(i, 1); b += n * 4; });
        [4, 5].forEach((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.UNSIGNED_BYTE, true, BYTES, b); g.vertexAttribDivisor(i, 1); b += 4; });
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
      }
      function letras() {              // las 15 letras en una sola lámina, al doble del tamaño en que se ven
        const a = tam.cd <= 16 ? 32 : tam.cd <= 32 ? 64 : 128; if (texDe === a) return; texDe = a;
        const c = lienzo(a * 4, a * 4), x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = `600 ${Math.round(a * .6)}px "Cascadia Mono", Consolas, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
        [...LETRAS].forEach((l, i) => x.fillText(l, (i % 4 + .5) * a, ((i >> 2) + .55) * a));
        g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((w) => g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE));
      }
      function armar() {               // solo al elegir el fondo o cambiar el tamaño: las piezas quedan guardadas en la tarjeta
        const k = [id, tam.W, tam.H].join(); if (k === hecha) return; hecha = k;
        const f = [], b = [], sem = id.length * 977;
        ESCENAS[id].arma(tam.W, tam.H, (n) => azar(sem + n * 7919), (x, y, col, let_, l, al, A = [], B = []) => { f.push(x, y, A[0] || 0, A[1] || 0, A[2] || 0, A[3] || 0, B[0] || 0, B[1] || 0, B[2] || 0, B[3] || 0, al); b.push(...(col ? rgb(col) : [0, 0, 0]), col ? 255 : 0, ...rgb(let_), l); });
        piezas = f.length / 11; const m = new ArrayBuffer(piezas * BYTES), F = new Float32Array(m), U = new Uint8Array(m);
        for (let i = 0; i < piezas; i++) { for (let j = 0; j < 11; j++) F[i * 13 + j] = f[i * 11 + j]; for (let j = 0; j < 8; j++) U[i * BYTES + 44 + j] = b[i * 8 + j]; }
        g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, m, g.STATIC_DRAW);
      }
      const onU = new Float32Array(20);
      function usa({ p, u }) {
        g.useProgram(p); g.uniform1f(u.t, T); g.uniform1f(u.cel, tam.cd); g.uniform1f(u.nace, nace); g.uniform1f(u.hayCal, hayCal); g.uniform1f(u.letra, letra); g.uniform1f(u.filo, 2); g.uniform1f(u.total, Math.max(piezas, tam.W * tam.H) + 1);
        g.uniform2f(u.D, tam.W, tam.H); g.uniform2f(u.px, tam.w, tam.h); g.uniform4fv(u.cal, cal); g.uniform4fv(u.ondas, onU); return u;
      }
      function pinta() {
        if (!tam || g.isContextLost()) return;
        if (cv.width !== tam.w || cv.height !== tam.h) { cv.width = tam.w; cv.height = tam.h; }
        g.viewport(0, 0, tam.w, tam.h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if (!id) return;
        letras(); armar(); onU.fill(0); ondas.forEach((o, i) => onU.set([o[0], o[1], o[2], 1], i * 4));
        if (ondas.length) { const u = usa(programa('sueltas', SUELTAS)); g.uniform1i(u.ancho, tam.W); g.uniform3fv(u.tinta, rgb(tinta).map((v) => v / 255)); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, tam.W * tam.H); }
        const u = usa(programa(id, figura(ESCENAS[id].mueve))), va = () => g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, piezas);
        if (ESCENAS[id].solido) {        // primera pasada sin color: solo anota qué casilla queda adelante en cada punto
          g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.colorMask(false, false, false, false); g.uniform1f(u.filo, 0); va();
          g.colorMask(true, true, true, true); g.depthMask(false); g.uniform1f(u.filo, 2); va(); g.disable(g.DEPTH_TEST); g.depthMask(true);
        } else va();
      }
      function paso(ah) {
        pedido = 0; const a0 = performance.now(), real = ult ? (ah - ult) / 1000 : 0, dt = Math.min(.05, real); ult = ah;
        vel += (meta - vel) * (1 - Math.exp(-dt * 6)); if (!meta && vel < .01) vel = 0;       // parte y se detiene de a poco
        T += dt * vel; nace = Math.min(1, nace + dt / .45);
        const k = vel ? 1 - Math.exp(-dt * 7) : 1; if (calMeta) { const junto = hayCal < .02; for (let i = 0; i < 4; i++) cal[i] += (calMeta[i] - cal[i]) * (junto ? 1 : k); } hayCal += ((calMeta ? 1 : 0) - hayCal) * k;
        ondas = ondas.filter((o) => (o[2] += dt / .9) < 1);
        pinta();
        if (muestra) { if (real) muestra.d.push(real * 1000); muestra.ms += performance.now() - a0; muestra.n++; if (ah > muestra.fin) { const d = muestra.d.sort((x, y) => x - y); muestra.ok({ fps: Math.round(1000 / (d.reduce((s, v) => s + v, 0) / d.length)), p95_ms: +d[Math.floor(d.length * .95)].toFixed(2), peor_ms: +d[d.length - 1].toFixed(2), ms_por_cuadro: +(muestra.ms / muestra.n).toFixed(3), piezas }); muestra = null; } }
        if (id && (meta || vel || nace < 1 || ondas.length)) pide(); else ult = 0;
      }
      const pide = () => { if (!pedido) pedido = requestAnimationFrame(paso); };
      base();
      cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { base(); pide(); });
      return {
        talla(v) { tam = v; pide(); },
        escena(v) { id = v && v.id; if (v) tinta = v.tinta; nace = meta === 1 ? 0 : 1; ondas = []; pide(); },
        anda(v) { meta = v === 1 ? 1 : 0; if (v === 2) { T = 8; vel = 0; nace = 1; ondas = []; } pide(); },   // 1 se mueve, 0 se detiene, 2 quieto en un cuadro fijo («Reducir movimiento»)
        calma(v) { calMeta = v; pide(); },
        onda(v) { ondas.push([v[0], v[1], 0]); if (ondas.length > 5) ondas.shift(); pide(); },
        mide(ok) { muestra = { d: [], ms: 0, n: 0, fin: performance.now() + 2000, ok }; pide(); },
        mini(v) { tam = { w: 208, h: 120, cd: 4, W: 52, H: 30 }; id = v; letra = 0; T = 6; pinta(); },
        fin() { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
      };
    }
    return { motor, lienzo };
  }

  /* recibe los pedidos y los reparte a cada motor; es el mismo en el hilo y, si no se puede usar un hilo, en la página */
  function portero(F, responde, enHilo) {
    const M = {}; let mm = null, mc = null, adios = 0;
    return ({ n, k, v }) => {
      if (k === 'nace') M[n] = F.motor(v);
      else if (k === 'mini') {
        if (!mm) { mc = F.lienzo(208, 120); mm = F.motor(mc); } if (!mm) return;
        mm.mini(v); const img = enHilo ? mc.transferToImageBitmap() : mc; responde({ k, v, img }, enHilo ? [img] : []);
        clearTimeout(adios); adios = setTimeout(() => { mm.fin(); mm = null; }, 1500);
      } else if (M[n]) { if (k === 'mide') M[n].mide((r) => responde({ k, v: r })); else M[n][k](v); } else if (k === 'mide') responde({ k, v: null });
    };
  }

  /* ---------- un solo hilo para todos los fondos de la página; se enciende con el primero que haga falta ---------- */
  const HILO = (() => {
    let modo = '', w = null, local = null, cola = [], medida = null; const minis = {}, esperan = {};
    const llega = (m) => {
      if (m.k === 'mide') { if (medida) medida(m.v); medida = null; return; }
      const c = minis[m.v] = document.createElement('canvas'); c.width = m.img.width; c.height = m.img.height; c.getContext('2d').drawImage(m.img, 0, 0); if (m.img.close) m.img.close();
      (esperan[m.v] || []).forEach((l) => copia(l, c)); delete esperan[m.v];
    };
    const copia = (l, c) => { l.width = c.width; l.height = c.height; l.getContext('2d').drawImage(c, 0, 0); };
    const envia = (m) => { if (modo === 'pagina') { local(m); return; } if (m.k === 'nace') { const o = m.v.transferControlToOffscreen(); w.postMessage({ n: m.n, k: m.k, v: o }, [o]); } else w.postMessage(m); };
    const abre = (m) => { modo = m; const c = cola; cola = []; c.forEach(envia); };
    const enPagina = () => { if (modo !== 'espera') return; if (w) w.terminate(); w = null; local = portero(fabrica(), llega, false); abre('pagina'); };
    function enciende() {
      modo = 'espera';
      try {
        if (!HTMLCanvasElement.prototype.transferControlToOffscreen) throw new Error('sin hilo');
        const u = URL.createObjectURL(new Blob([`'use strict'; const p = (${portero})((${fabrica})(), (m, t) => postMessage(m, t), true); onmessage = (e) => p(e.data); postMessage(typeof requestAnimationFrame === 'function' && new OffscreenCanvas(1, 1).getContext('webgl2') ? 'si' : 'no');`], { type: 'text/javascript' }));
        w = new Worker(u); w.onmessage = (e) => { if (e.data === 'si') { if (modo === 'espera') abre('hilo'); URL.revokeObjectURL(u); } else if (e.data === 'no') enPagina(); else llega(e.data); };
        w.onerror = enPagina; setTimeout(enPagina, 3000);
      } catch (e) { enPagina(); }
    }
    return {
      manda(m) { if (!modo) enciende(); if (modo === 'espera') cola.push(m); else envia(m); },
      mini(l, id) { if (minis[id]) copia(l, minis[id]); else if (esperan[id]) esperan[id].push(l); else { esperan[id] = [l]; this.manda({ k: 'mini', v: id }); } },
      mide(n) { return new Promise((ok) => { medida = (r) => ok(r && { modo, ...r }); this.manda({ n, k: 'mide' }); }); }
    };
  })();

  /* ---------- los fondos: nombre y degradado de atrás (el movimiento de cada uno está en ESCENAS) ---------- */
  const FONDOS = [
    { id: 'base', nombre: 'MONA', vivo: false },
    { id: 'aurora', nombre: 'Aurora', vivo: true, onda: '#9dd5da', fondo: 'radial-gradient(120% 70% at 70% 115%, #10301e 0%, transparent 62%), linear-gradient(180deg, #06080a 0%, #0a110e 100%)' },
    { id: 'nubes', nombre: 'Nubes', vivo: true, claro: true, onda: '#ffffff', fondo: 'linear-gradient(180deg, #5b98d4 0%, #8cc1ea 55%, #cfe5f6 100%)' },   // claro: cielo claro detrás del saludo, que va en letra oscura
    { id: 'koi', nombre: 'Koi', vivo: true, onda: '#a8efe0', fondo: 'radial-gradient(90% 70% at 50% 42%, #1c6c62 0%, #0f4744 62%, #093030 100%)' },
    { id: 'medusas', nombre: 'Medusas', vivo: true, onda: '#b9d1ff', fondo: 'linear-gradient(180deg, #07142a 0%, #0d2850 60%, #13386b 100%)' },
    { id: 'barcos', nombre: 'Barquitos', vivo: true, claro: true, onda: '#e6fbfc', fondo: 'linear-gradient(180deg, #a3d8de 0%, #74c2c8 51%, #2d8d99 52%, #1d6c79 100%)' },
    { id: 'luciernagas', nombre: 'Luciérnagas', vivo: true, onda: '#e7f58a', fondo: 'linear-gradient(180deg, #040a07 0%, #08170e 60%, #0e2416 100%)' },
    { id: 'luna', nombre: 'Luna', vivo: true, onda: '#cfd6ff', fondo: 'linear-gradient(180deg, #060a22 0%, #0e1946 55%, #1a2d74 100%)' },
    { id: 'liso', nombre: 'Liso', vivo: false }
  ];
  const POR_ID = Object.fromEntries(FONDOS.map(f => [f.id, f]));

  /* degradados de atrás: van como estilo, así la miniatura y el fondo grande usan el mismo */
  (function estilos() {
    const st = document.createElement('style');
    st.dataset.sinTinte = '';   // cada fondo que se mueve conserva sus colores (paletas.js no lo tiñe)
    st.textContent = FONDOS.filter(f => f.fondo).map(f => `.marco[data-fondo="${f.id}"]:not([data-vista="otra"]) > .fondo, .fz-${f.id} { background: ${f.fondo} !important; }`).join('\n') +
      '\n.marco[data-fondo="liso"]:not([data-vista="otra"]) > .fondo, .fz-liso { background: var(--fondo) !important; }\n.marco[data-fondo]:not([data-fondo="base"]):not([data-vista="otra"]) > .fondo::after { display: none; }';
    document.head.appendChild(st);
  })();

  /* ---------- cada marco: le avisa al motor el tamaño, dónde está el saludo, el mouse y cuándo moverse ---------- */
  let cuantos = 0, activo = 0;
  function iniciar(marco) {
    const capa = marco.querySelector(':scope > .fondo'); if (!capa) return null;
    const n = ++cuantos, movil = () => marco.classList.contains('movil');
    let F = null, cv = null, caja = null, W = 0, H = 0, tallaDe = '', calmaDe = '', anda = -1, seVe = true, reloj = 0, tOnda = 0, ox = -99, oy = -99;
    const vivo = () => F && F.vivo, di = (k, v) => { if (cv) HILO.manda({ n, k, v }); };
    function medir() {
      const r = capa.getBoundingClientRect(); if (!r.width || !r.height) return; caja = r;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), esc = r.width / (capa.offsetWidth || 1) || 1;    // el marco puede ir achicado en la página de las dos vistas
      const cd = Math.max(4, Math.round((movil() ? 11 : 14) * dpr * esc)), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr)); W = Math.ceil(w / cd); H = Math.ceil(h / cd);
      const k = [w, h, cd].join(); if (cv && k !== tallaDe) { tallaDe = k; di('talla', { w, h, cd, W, H }); }
    }
    const rango = document.createRange();
    function textoDe(s) {            // la caja justa del texto del saludo (no la columna entera, que apagaba media luna)
      const r = [...s.children].map((h) => { rango.selectNodeContents(h); return rango.getBoundingClientRect(); }).filter((q) => q.width && q.height); if (!r.length) return null;
      return { left: Math.min(...r.map((q) => q.left)), top: Math.min(...r.map((q) => q.top)), right: Math.max(...r.map((q) => q.right)), bottom: Math.max(...r.map((q) => q.bottom)) };
    }
    function calmar() {              // celdas detrás del saludo: ahí las figuras casi no se ven
      medir(); const s = marco.querySelector('.saludo'), b = s && caja && textoDe(s); let v = null;
      if (b) { const kx = W / caja.width, ky = H / caja.height; v = [(b.left - caja.left) * kx, (b.top - caja.top) * ky, (b.right - caja.left) * kx, (b.bottom - caja.top) * ky].map((x) => Math.round(x * 4) / 4); }
      const k = String(v); if (k !== calmaDe) { calmaDe = k; di('calma', v); }
    }
    function estado() {
      if (!vivo()) return;
      // mientras MONA trabaja ya se mueven el orbe, el borde y el plan: el fondo se va deteniendo (tope de 3 animaciones)
      const a = reducir() ? 2 : seVe && marco.dataset.trabajando !== '1' ? 1 : 0; calmar();
      if (a !== anda) { anda = a; di('anda', a); }
      if (a === 1) activo = n; clearTimeout(reloj); if (a === 1) reloj = setTimeout(estado, 400);
    }
    new MutationObserver(estado).observe(marco, { attributes: true, attributeFilter: ['data-trabajando', 'data-fase', 'data-vista'] });
    new MutationObserver(estado).observe(document.documentElement, { attributes: true, attributeFilter: ['data-reducir'] });
    if (window.ResizeObserver) new ResizeObserver(() => { if (vivo()) calmar(); }).observe(capa);
    const io = window.IntersectionObserver && new IntersectionObserver((es) => { seVe = es[es.length - 1].isIntersecting; estado(); });
    marco.addEventListener('pointermove', (e) => {
      if (!vivo() || anda !== 1 || !caja || movil()) return;
      const gx = (e.clientX - caja.left) / caja.width * W, gy = (e.clientY - caja.top) / caja.height * H, ah = e.timeStamp;
      if (Math.hypot(gx - ox, gy - oy) < 4 && ah - tOnda < 250) return;
      ox = gx; oy = gy; tOnda = ah; di('onda', [gx, gy]);
    }, { passive: true });
    function poner(id) {
      F = POR_ID[id] || POR_ID.base; marco.dataset.fondo = F.id; marco.dataset.fondoVivo = F.vivo ? '1' : '0'; marco.dataset.fondoClaro = F.claro ? '1' : '0';
      if (vivo() && !cv) { cv = document.createElement('canvas'); cv.className = 'fondo-cv'; capa.appendChild(cv); di('nace', cv); if (io) io.observe(cv); }
      if (!cv) return; cv.style.display = vivo() ? '' : 'none'; clearTimeout(reloj);
      if (!vivo()) { anda = -1; di('escena', null); di('anda', 0); return; }
      calmar(); estado(); di('escena', { id: F.id, tinta: F.onda });
      // quieto («Reducir movimiento» o capturas): se vuelve a mirar cuando el saludo ya tomó su lugar
      const otraVez = () => { if (vivo()) calmar(); }; setTimeout(otraVez, 350); if (document.fonts) document.fonts.ready.then(otraVez);
    }
    /* miniatura: el mismo fondo en una rejilla chica, quieto, dibujado una vez */
    function mini(lienzo, id) { const f = POR_ID[id]; if (!f || !f.vivo || lienzo._hecha) return; lienzo._hecha = 1; HILO.mini(lienzo, id); }
    return { poner, mini, actual: () => (F ? F.id : 'base') };
  }

  /* ---------- el panel para elegir: «/fondo» con miniaturas en fila ---------- */
  R.fondos = {
    LISTA: FONDOS.map(({ id, nombre, vivo }) => ({ id, nombre, vivo })),
    iniciar,
    medida: () => HILO.mide(activo),   // para probar la fluidez desde la consola: await R6.fondos.medida()
    panelHTML: () => `<div class="fdp" role="dialog" aria-label="Fondos del chat" data-abierto="0">
      <div class="fdp-cab"><span class="fdp-cmd">/fondo</span><b>Fondos que se mueven</b><span class="fdp-ay"><kbd>↵</kbd> aplicar · <kbd>esc</kbd> cerrar</span></div>
      <div class="fdp-l" role="radiogroup" aria-label="Fondo del chat">${FONDOS.map((f, i) => `<button class="fdp-b" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-r6="fondo" data-v="${f.id}" style="--k:${i}"><span class="fdp-m fz-${f.id}">${f.vivo ? '<canvas class="fdp-cv" aria-hidden="true"></canvas>' : ''}</span><span class="fdp-n">${f.nombre}${ic('check', 'i-s fdp-ok')}</span></button>`).join('')}</div>
      ${R.paletas ? R.paletas.panelHTML() : ''}
    </div>`
  };
})();
