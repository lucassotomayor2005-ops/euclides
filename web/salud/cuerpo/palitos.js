'use strict';
/* ============================================================
   Palitos: motor paramétrico de figuras articuladas (cabeza, torso, hombros, codos, muñecas, caderas, rodillas y tobillos)
   Cada patrón son poses clave: cadera (c), ángulo del torso (t: 0 arriba, 90 a la derecha), manos (m, n) y pies (p, q).
   Codos y rodillas salen de cinemática inversa, así los huesos nunca cambian de largo.
   Lienzo 160 × 120, suelo en y = 108.   sc / sk: hacia dónde dobla el codo / la rodilla (1 o −1).   cu: curva de la espalda.
   ============================================================ */
const HUESO = { torso: 32, brazo: 16, ante: 15.5, muslo: 21.5, canilla: 21.5, cab: 7 };
const DEPIE = { c: [78, 64], t: 0, p: [76, 106], q: [82, 106], m: [80, 64], n: [82, 64], sc: 1, sk: -1 };
const de = (o, b = DEPIE) => ({ ...b, ...o });
const COLG = { c: [80, 77], t: 0, m: [80, 14], n: [83, 14], p: [66, 111], q: [68, 112], sc: 1, sk: -1 };
const TABLA = { c: [73, 88.4], t: 68, m: [104, 106], n: [106, 106], p: [34, 104], q: [35, 105], sc: 1, sk: 1 };
const SUPINO = { c: [92, 82], t: -90, m: [60, 51], n: [62, 51], p: [122, 106], q: [124, 106], sc: 1, sk: -1 };
const TUMBADO = { c: [86, 103], t: -90, p: [120, 106], q: [122, 106], m: [64, 98], n: [66, 98], sc: 1, sk: -1 };
const PATRON = {
  flexion: { p: [TABLA, de({ c: [75.5, 99.5], t: 85 }, TABLA)] },
  flexRodillas: { p: [de({ c: [70, 90], t: 62, p: [40, 96], q: [42, 97], m: [101, 106], n: [103, 106] }, TABLA), de({ c: [73, 99], t: 82, p: [40, 96], q: [42, 97], m: [101, 106], n: [103, 106] }, TABLA)] },
  pica: { p: [de({ c: [70, 63.5], t: 128, m: [105, 106], n: [107, 106], p: [55, 104], q: [57, 105] }, TABLA), de({ c: [72, 65], t: 143, m: [105, 106], n: [107, 106], p: [55, 104], q: [57, 105] }, TABLA)] },
  pino: { pared: 1, p: [{ c: [80, 45], t: 180, m: [80, 106], n: [82, 106], p: [84, 3], q: [86, 3], sc: -1, sk: 1 }, { c: [80, 61], t: 180, m: [80, 106], n: [82, 106], p: [85, 19], q: [87, 19], sc: -1, sk: 1 }] },
  dominada: { barraFija: 14, p: [COLG, de({ c: [78, 55], t: 4, p: [62, 88], q: [64, 90] }, COLG)] },
  muscle: { barraFija: 38, vel: .8, p: [{ ...COLG, c: [78, 100], m: [80, 38], n: [83, 38], p: [58, 106], q: [60, 107] }, { ...COLG, c: [72, 76], t: 8, m: [80, 38], n: [83, 38], p: [52, 98], q: [54, 100] }, { ...COLG, c: [78, 39], t: 4, m: [82, 38], n: [84, 38], p: [68, 80], q: [70, 82] }] },
  fondo: { paralela: 62, p: [{ c: [78, 63], t: 2, m: [82, 62], n: [84, 62], p: [62, 98], q: [64, 100], sc: 1, sk: -1 }, { c: [74, 80], t: 16, m: [82, 62], n: [84, 62], p: [56, 112], q: [58, 113], sc: 1, sk: -1 }] },
  fondoBanco: { banco: [36, 62, 78], p: [{ c: [72, 80], t: 0, m: [58, 78], n: [60, 78], p: [112, 106], q: [114, 106], sc: 1, sk: -1 }, { c: [72, 97], t: 0, m: [58, 78], n: [60, 78], p: [112, 106], q: [114, 106], sc: 1, sk: -1 }] },
  remoInv: { barraFija: 52, p: [{ c: [66, 97], t: 77, m: [98, 52], n: [100, 52], p: [24, 104], q: [25, 105], sc: 1, sk: 1, cabeza: -30 }, { c: [63, 86], t: 62, m: [98, 52], n: [100, 52], p: [24, 104], q: [25, 105], sc: 1, sk: 1, cabeza: -30 }] },
  pressBanca: { banco: [46, 104, 88], p: [de({ m: [62, 72], n: [64, 72] }, SUPINO), SUPINO] },
  apertura: { banco: [46, 104, 88], p: [de({ m: [44, 66], n: [82, 66] }, SUPINO), de({ m: [59, 52], n: [63, 52] }, SUPINO)] },
  pressInclinado: { banco: [62, 108, 90, -48], p: [{ c: [96, 84], t: -50, m: [80, 56], n: [82, 56], p: [126, 106], q: [128, 106], sc: 1, sk: -1 }, { c: [96, 84], t: -50, m: [79, 33], n: [81, 33], p: [126, 106], q: [128, 106], sc: 1, sk: -1 }] },
  pressMilitar: { p: [de({ m: [87, 31], n: [89, 31] }), de({ m: [80, 2], n: [82, 2] })] },
  elevLateral: { frente: 1, p: [{ c: [80, 64], t: 0, m: [66, 63], n: [94, 63], p: [73, 106], q: [87, 106], sc: -1, sk: -1 }, { c: [80, 64], t: 0, m: [42, 33], n: [118, 33], p: [73, 106], q: [87, 106], sc: -1, sk: -1 }] },
  remo: { p: [de({ c: [64, 72], t: 62, m: [94, 87], n: [96, 87], p: [72, 106], q: [78, 106] }), de({ c: [64, 72], t: 62, m: [84, 67], n: [86, 67], p: [72, 106], q: [78, 106] })] },
  remoSentado: { p: [{ c: [58, 103], t: 6, m: [92, 80], n: [94, 80], p: [100, 106], q: [101, 106], sc: 1, sk: -1 }, { c: [58, 103], t: -4, m: [66, 82], n: [68, 82], p: [100, 106], q: [101, 106], sc: 1, sk: -1 }] },
  jalon: { polea: 1, asiento: [58, 86, 84], p: [{ c: [72, 82], t: -4, m: [80, 20], n: [83, 20], p: [92, 106], q: [94, 106], sc: 1, sk: -1 }, { c: [72, 82], t: -12, m: [80, 50], n: [83, 50], p: [92, 106], q: [94, 106], sc: 1, sk: -1 }] },
  curl: { p: [de({ m: [82, 63], n: [84, 63] }), de({ m: [91, 39], n: [93, 39] })] },
  extTriceps: { polea: 1, p: [de({ t: 8, m: [98, 44], n: [100, 44] }), de({ t: 8, m: [90, 63], n: [92, 63] })] },
  extCabeza: { p: [de({ m: [66, 20], n: [68, 20], sc: -1 }), de({ m: [80, 2], n: [82, 2], sc: -1 })] },
  sentadilla: { p: [de({ m: [104, 38], n: [106, 38] }), de({ c: [60, 88], t: 34, m: [106, 54], n: [108, 54] })], hombro: 1 },
  pistol: { p: [de({ m: [104, 38], n: [106, 38], q: [90, 100] }), de({ c: [62, 90], t: 36, m: [106, 56], n: [108, 56], q: [104, 88] })] },
  zancada: { p: [de({ m: [80, 64], n: [82, 64] }), de({ c: [74, 80], t: 2, p: [98, 106], q: [50, 104], m: [75, 78], n: [77, 78] })] },
  bisagra: { p: [de({ m: [83, 64], n: [85, 64] }), de({ c: [62, 70], t: 70, m: [92, 90], n: [94, 90], p: [76, 106], q: [80, 106] })] },
  swing: { vel: 1.35, p: [de({ c: [60, 72], t: 62, m: [70, 86], n: [72, 86], p: [74, 106], q: [80, 106] }), de({ m: [109, 36], n: [111, 36] })] },
  puente: { p: [de({ p: [112, 106], q: [114, 106], m: [78, 106], n: [80, 106], sc: -1 }, TUMBADO), de({ c: [83, 88], t: -117, p: [112, 106], q: [114, 106], m: [78, 106], n: [80, 106], sc: -1 }, TUMBADO)], cadera: 1 },
  pantorrilla: { p: [de({}), de({ c: [79, 58], p: [77, 100], q: [83, 100], m: [81, 58], n: [83, 58] })], puntillas: 1 },
  plancha: { vel: .5, p: [{ c: [69, 95.5], t: 80, m: [116, 106], n: [118, 106], p: [28, 104], q: [29, 105], sc: 1, sk: 1 }, { c: [69, 93.500], t: 78, m: [116, 106], n: [118, 106], p: [28, 104], q: [29, 105], sc: 1, sk: 1, cu: -2 }] },
  hollow: { vel: .5, p: [{ c: [84, 102], t: -76, m: [24, 82], n: [26, 82], p: [125, 90], q: [126, 91], sc: 1, sk: 1, cu: 3 }, { c: [84, 102], t: -70, m: [27, 76], n: [29, 76], p: [125, 93], q: [126, 94], sc: 1, sk: 1, cu: 3 }] },
  crunch: { p: [TUMBADO, de({ t: -58, m: [70, 78], n: [72, 78], cu: 5, cabeza: 16 }, TUMBADO)] },
  elevPiernas: { barraFija: 14, p: [de({ p: [78, 119], q: [80, 119] }, COLG), de({ c: [78, 77], t: 4, p: [118, 66], q: [119, 68], sk: 1 }, COLG)] },
  escalador: { vel: 1.8, p: [de({ p: [80, 104], q: [35, 105] }, TABLA), de({ p: [34, 104], q: [82, 104] }, TABLA)] },
  jack: { frente: 1, vel: 1.7, p: [{ c: [80, 64], t: 0, m: [67, 63], n: [93, 63], p: [77, 106], q: [83, 106], sc: -1, sk: -1 }, { c: [80, 60], t: 0, m: [68, 2], n: [92, 2], p: [58, 99], q: [102, 99], sc: -1, sk: -1 }] },
  burpee: { vel: .55, p: [de({ m: [82, 63], n: [84, 63] }), de({ c: [62, 90], t: 62, m: [98, 106], n: [100, 106], p: [70, 104], q: [72, 104] }), de({}, TABLA), de({ c: [62, 90], t: 62, m: [98, 106], n: [100, 106], p: [70, 104], q: [72, 104] }), de({ c: [80, 54], m: [80, 0], n: [82, 0], p: [78, 95], q: [83, 95] })] },
  correr: { vel: 2.1, ciclo: 1, p: [de({ c: [78, 62], t: 9, p: [100, 88], q: [48, 92], m: [70, 56], n: [102, 48] }), de({ c: [78, 65], t: 9, p: [84, 106], q: [60, 86], m: [82, 58], n: [90, 54] }), de({ c: [78, 62], t: 9, q: [100, 88], p: [48, 92], n: [70, 56], m: [102, 48] }), de({ c: [78, 65], t: 9, q: [84, 106], p: [60, 86], n: [82, 58], m: [90, 54] })] },
  gato: { vel: .6, p: [{ c: [58, 85], t: 88, m: [90, 106], n: [92, 106], p: [38, 106], q: [40, 107], sc: 1, sk: 1, cu: 9, cabeza: -26 }, { c: [58, 85], t: 88, m: [90, 106], n: [92, 106], p: [38, 106], q: [40, 107], sc: 1, sk: 1, cu: -10, cabeza: 34 }] },
  cuello: { frente: 1, vel: .6, p: [{ c: [80, 64], t: 0, m: [67, 63], n: [93, 63], p: [73, 106], q: [87, 106], sc: -1, sk: -1, cabeza: -32 }, { c: [80, 64], t: 0, m: [67, 63], n: [93, 63], p: [73, 106], q: [87, 106], sc: -1, sk: -1, cabeza: 32 }] },
  pinza: { vel: .6, p: [de({ m: [80, 4], n: [82, 4] }), de({ c: [68, 65], t: 138, m: [86, 103], n: [88, 103], cu: -4 })] },
};
/* articulación intermedia entre a y b, con huesos de largo l1 y l2, doblando hacia el lado s */
function rodilla(a, b, l1, l2, s) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01; const mx = l1 + l2 - .05;
  if (d > mx) { b = [a[0] + dx / d * mx, a[1] + dy / d * mx]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = mx; }
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u));
  return { j: [a[0] + dx * u / d - s * dy * h / d, a[1] + dy * u / d + s * dx * h / d], b };
}
const mezclaP = (a, b, u) => { const r = {}; ['c', 'm', 'n', 'p', 'q'].forEach((k) => { r[k] = [mezcla(a[k][0], b[k][0], u), mezcla(a[k][1], b[k][1], u)]; }); r.t = mezcla(a.t, b.t, u); r.cu = mezcla(a.cu || 0, b.cu || 0, u); r.cabeza = mezcla(a.cabeza || 0, b.cabeza || 0, u); r.sc = a.sc; r.sk = u < .5 ? a.sk : b.sk; return r; };
/* la pose en el instante u (0 a 1): inicio → ejecución → retorno, con una pausa corta en cada extremo */
function poseEn(pat, u) {
  const P = pat.p, n = P.length;
  if (n === 2) { const x = u < .4 ? u / .4 : u < .52 ? 1 : u < .92 ? 1 - (u - .52) / .4 : 0; return mezclaP(P[0], P[1], suave(x)); }
  if (pat.ciclo || n > 3) { const f = u * n, i = Math.floor(f) % n, r = f - Math.floor(f); return mezclaP(P[i], P[(i + 1) % n], suave(clamp(pat.ciclo ? r : r * 1.3 - .15, 0, 1))); }
  const f = u < .5 ? u * 2 : 2 - u * 2, g = f * (n - 1), i = Math.min(n - 2, Math.floor(g)); return mezclaP(P[i], P[i + 1], suave(g - i));
}
function huesos(o, frente) {
  const r = o.t * Math.PI / 180, L = HUESO, dir = [Math.sin(r), -Math.cos(r)], cue = [o.c[0] + dir[0] * L.torso, o.c[1] + dir[1] * L.torso], ab = frente ? 8 : 0, cb = frente ? 4.5 : 0;
  const h1 = [cue[0] - ab, cue[1] + (frente ? 1.5 : 0)], h2 = [cue[0] + ab, h1[1]], k1 = [o.c[0] - cb, o.c[1]], k2 = [o.c[0] + cb, o.c[1]], e = frente ? -1 : 1;
  const b1 = rodilla(h1, o.m, L.brazo, L.ante, o.sc), b2 = rodilla(h2, o.n, L.brazo, L.ante, o.sc * e), l1 = rodilla(k1, o.p, L.muslo, L.canilla, o.sk), l2 = rodilla(k2, o.q, L.muslo, L.canilla, o.sk * e);
  const rc = r + (o.cabeza || 0) * Math.PI / 180, cab = [cue[0] + Math.sin(rc) * (L.cab + 3.5), cue[1] - Math.cos(rc) * (L.cab + 3.5)];
  const med = [(o.c[0] + cue[0]) / 2 + dir[1] * (o.cu || 0) * 2, (o.c[1] + cue[1]) / 2 - dir[0] * (o.cu || 0) * 2];
  return { cue, cab, med, h1, h2, k1, k2, b1, b2, l1, l2 };
}
const Pt = (a) => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
/* escena completa como texto SVG (para el visor y para las miniaturas quietas) */
function escenaPalitos(e, u) {
  const pat = PATRON[e.pat] || PATRON.sentadilla, o = poseEn(pat, u), h = huesos(o, pat.frente), linea = (a, b, c) => `M${Pt(a)}L${Pt(b)}L${Pt(c)}`; let s = '';
  const M = pat.hombro && e.carga ? [h.cue[0] + (e.carga === 'barra' ? -1 : 9), h.cue[1] + (e.carga === 'barra' ? 2 : 6)] : pat.cadera ? [o.c[0], o.c[1] - 7] : h.b1.b;
  if (pat.hombro && e.carga) { const ob = rodilla(h.cue, [M[0] + 5, M[1] + 2], HUESO.brazo, HUESO.ante, 1); h.b1 = ob; h.b2 = ob; }
  if (!pat.barraFija || pat.barraFija > 30) s += '<path class="pl-suelo" d="M-60 108.500H220"/>';
  if (pat.barraFija) s += `<path class="pl-eq" d="M58 ${pat.barraFija}H104M60 ${pat.barraFija}V${pat.barraFija > 30 ? 108 : 4}M102 ${pat.barraFija}V${pat.barraFija > 30 ? 108 : 4}"/>`;
  if (pat.paralela) s += `<path class="pl-eq" d="M66 ${pat.paralela}H102M70 ${pat.paralela}V108M98 ${pat.paralela}V108"/>`;
  if (pat.banco) { const [a, b, y, g] = pat.banco; s += g ? `<path class="pl-eq" d="M${b} ${y}H88M88 ${y}L64 62M96 ${y}V108M80 78V108"/>` : `<path class="pl-eq" d="M${a} ${y}H${b}M${a + 5} ${y}V108M${b - 5} ${y}V108"/>`; }
  if (pat.asiento) { const [a, b, y] = pat.asiento; s += `<path class="pl-eq" d="M${a} ${y}H${b}M${(a + b) / 2} ${y}V108"/>`; }
  if (pat.pared) s += '<path class="pl-eq" d="M96 0V108"/>';
  if (pat.polea) s += `<path class="pl-cable" d="M${pat.asiento ? 82 : 104} 2L${Pt(h.b1.b)}"/>`;
  if (e.carga === 'banda') s += pat.barraFija ? `<path class="pl-banda" d="M80 ${pat.barraFija}L${Pt(h.l1.b)}"/>` : pat.frente ? `<path class="pl-banda" d="M${Pt(o.p)}L${Pt(h.b1.b)}M${Pt(o.q)}L${Pt(h.b2.b)}"/>` : !pat.polea ? `<path class="pl-banda" d="M${Pt(o.p)}L${Pt(h.b1.b)}"/>` : '';
  const lj = pat.frente ? '' : ' lejos'; s += `<path class="pl-l${lj}" d="${linea(h.k2, h.l2.j, h.l2.b)}M${Pt(h.l2.b)}l5 1.500"/><path class="pl-l${lj}" d="${linea(h.h2, h.b2.j, h.b2.b)}"/>`;
  s += `<path class="pl-l tronco" d="M${Pt(o.c)}Q${Pt(h.med)} ${Pt(h.cue)}${pat.frente ? `M${Pt(h.h1)}L${Pt(h.h2)}M${Pt(h.k1)}L${Pt(h.k2)}` : ''}"/><path class="pl-l" d="${linea(h.k1, h.l1.j, h.l1.b)}M${Pt(h.l1.b)}l${pat.frente ? -5 : 5} ${pat.puntillas ? (106 - h.l1.b[1]).toFixed(1) : 1.5}"/>`;
  s += `<circle class="pl-cab" cx="${h.cab[0].toFixed(1)}" cy="${h.cab[1].toFixed(1)}" r="${HUESO.cab}"/><path class="pl-l brazo" d="${linea(h.h1, h.b1.j, h.b1.b)}"/>`;
  s += [h.b1.j, h.l1.j, o.c, h.h1].map((a) => `<circle class="pl-j" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="1.900"/>`).join('');
  if (e.carga === 'barra') s += pat.polea ? `<path class="pl-peso" d="M${(M[0] - 9).toFixed(1)} ${M[1].toFixed(1)}h18"/>` : `<circle class="pl-disco" cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="10"/><circle class="pl-j" cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="2"/>`;
  if (e.carga === 'manc') s += (pat.frente || e.pat === 'apertura' ? [h.b1.b, h.b2.b] : [h.b1.b]).map((a) => `<path class="pl-manc" d="M${(a[0] - 5).toFixed(1)} ${a[1].toFixed(1)}h10M${(a[0] - 5).toFixed(1)} ${(a[1] - 3.5).toFixed(1)}v7M${(a[0] + 5).toFixed(1)} ${(a[1] - 3.5).toFixed(1)}v7"/>`).join('');
  if (e.carga === 'kb') s += `<path class="pl-kb" d="M${(M[0] - 3).toFixed(1)} ${(M[1] + 1).toFixed(1)}h6l2 4a5 5 0 1 1-10 0z"/>`;
  return s;
}
/* encuadre: el cuadro más chico (4:3) donde cabe todo el movimiento, para que la figura se vea grande */
const ENCUADRE = new Map();
function encuadre(e) {
  if (ENCUADRE.has(e.id)) return ENCUADRE.get(e.id); const pat = PATRON[e.pat] || PATRON.sentadilla; let a = 1e3, b = -1e3, c = 1e3, d = pat.barraFija && pat.barraFija <= 30 ? 0 : 110; const ve = ([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); };
  for (let i = 0; i < 10; i++) { const h = huesos(poseEn(pat, i / 10), pat.frente); [h.cue, h.cab, h.h1, h.b1.j, h.b1.b, h.b2.j, h.b2.b, h.l1.j, h.l1.b, h.l2.j, h.l2.b].forEach(ve); }
  if (pat.barraFija) ve([58, pat.barraFija]), ve([104, pat.barraFija]); if (pat.polea) ve([90, 3]); if (pat.pared) ve([98, 40]); const m = e.carga ? 13 : 10; a -= m; b += m; c -= m; d += 4; let w = b - a, h = d - c; if (w / h < 4 / 3) { const q = h * 4 / 3; a -= (q - w) / 2; w = q; } else { const q = w * .75; c -= q - h; h = q; }
  const v = [a, c, w, h].map((x) => x.toFixed(1)).join(' '); ENCUADRE.set(e.id, v); return v;
}
const miniPalito = (e, u = .46) => `<svg class="pl" viewBox="${encuadre(e)}" aria-hidden="true">${escenaPalitos(e, u)}</svg>`;
/* visor animado con pausa y velocidad */
class VisorPalitos {
  constructor(el, e) {
    this.el = el; this.e = e; this.u = 0; this.vel = 1; this.va = !reducido();
    el.classList.add('visor'); el.innerHTML = `<svg class="pl" viewBox="${encuadre(e)}" role="img" aria-label="Demostración: ${esc(e.n)}"></svg><div class="visor-c"><button class="mini" data-vp="play" aria-label="Pausar la animación"></button><div class="seg" role="group" aria-label="Velocidad"><button data-vp=".5" aria-pressed="false">0,5×</button><button data-vp="1" aria-pressed="true">1×</button></div></div>`;
    this.svg = $('svg', el); this.latir = (t, dt) => this.paso(dt);
    el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-vp]'); if (!b) return; if (b.dataset.vp === 'play') this.jugar(!this.va); else { this.vel = +b.dataset.vp; $$('[data-vp]', el).forEach((x) => x.dataset.vp !== 'play' && x.setAttribute('aria-pressed', String(x === b))); } });
    this.jugar(this.va); this.pintar();
  }
  jugar(si) { this.va = si; const b = $('[data-vp="play"]', this.el); b.textContent = si ? 'Pausa' : 'Reproducir'; b.setAttribute('aria-label', si ? 'Pausar la animación' : 'Reproducir la animación'); if (si && !reducido()) { LATEN.add(this.latir); arrancar(); } else if (si) { this.u = this.u > .4 ? 0 : .46; this.pintar(); this.va = false; b.textContent = 'Siguiente pose'; } else LATEN.delete(this.latir); }
  paso(dt) { if (!this.el.isConnected) { LATEN.delete(this.latir); return; } if (!this.el.offsetParent) return; const p = PATRON[this.e.pat] || {}; this.u = (this.u + dt * this.vel * (p.vel || 1) / (p.p && p.p.length > 3 && !p.ciclo ? 4.2 : p.ciclo ? 1.9 : 2.6)) % 1; this.pintar(); }
  pintar() { this.svg.innerHTML = escenaPalitos(this.e, this.u); }
}
