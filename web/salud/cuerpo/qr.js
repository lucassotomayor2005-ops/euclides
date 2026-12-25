'use strict';
/* ============================================================
   QR y códigos de barra sin librerías ni internet: se crean y se leen aquí mismo.
   QR.crear(texto) → { n, on(x, y) } · QR.svg(texto) · QR.leer(ImageData) → texto o null
   EAN.valido(codigo) · EAN.pintar(ctx, codigo, x, y, ancho, alto) · EAN.leer(ImageData) → codigo o null
   ============================================================ */
const QR = (() => {
  /* tablas de la norma: códigos de corrección por bloque y número de bloques, para los niveles L y M */
  const ECC = { L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28], Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] };
  const NB = { L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25], M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49], Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68], H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81] };
  const NIV = ['M', 'L', 'H', 'Q'], BITN = { M: 0, L: 1, H: 2, Q: 3 };
  const crudos = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return Math.floor(r / 8); };
  /* campo de Galois de 256 elementos */
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256); for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = x << 1 ^ (x & 128 ? 0x11d : 0); }
  const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0, inv = (a) => EXP[255 - LOG[a]];
  const MASC = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const formato = (niv, k) => { const d = BITN[niv] << 3 | k; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; return (d << 10 | r) ^ 0x5412; };
  const posAli = (v) => { if (v === 1) return []; const a = Math.floor(v / 7) + 2, n = v * 4 + 17, p = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, r = [6]; for (let q = n - 7; r.length < a; q -= p) r.splice(1, 0, q); return r; };
  /* esqueleto: buscadores, alineación, sincronía y versión (f marca lo que no es dato) */
  function armazon(v) {
    const n = v * 4 + 17, m = new Uint8Array(n * n), f = new Uint8Array(n * n), pon = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y * n + x] = on ? 1 : 0; f[y * n + x] = 1; } };
    for (let i = 0; i < n; i++) { pon(6, i, i % 2 === 0); pon(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); pon(cx + x, cy + y, d !== 2 && d !== 4); } });
    const A = posAli(v), u = A.length - 1; A.forEach((a, i) => A.forEach((b, j) => { if ((!i && !j) || (!i && j === u) || (i === u && !j)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) pon(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3), on = b >>> i & 1; pon(a, c, on); pon(c, a, on); } }
    lugFormato(n).forEach((L) => L.forEach(([x, y]) => pon(x, y, 0))); pon(8, n - 8, 1);
    return { n, m, f, pon };
  }
  const lugFormato = (n) => [Array.from({ length: 15 }, (_, i) => (i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8])), Array.from({ length: 15 }, (_, i) => (i < 8 ? [n - 1 - i, 8] : [8, n - 15 + i]))];
  function recorrer(n, f, al) { for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? n - 1 - v : v; if (!f[y * n + x]) al(x, y); } } }

  function crear(texto, niv = 'L') {
    const by = new TextEncoder().encode(texto); let v = 1; const cap = (q) => crudos(q) - ECC[niv][q] * NB[niv][q];
    while (v <= 40 && 4 + (v < 10 ? 8 : 16) + by.length * 8 > cap(v) * 8) v++; if (v > 40) throw new Error('El contenido no cabe en un QR');
    const bits = [], mete = (x, k) => { for (let i = k - 1; i >= 0; i--) bits.push(x >>> i & 1); }, C1 = cap(v) * 8;
    mete(4, 4); mete(by.length, v < 10 ? 8 : 16); by.forEach((b) => mete(b, 8)); mete(0, Math.min(4, C1 - bits.length)); while (bits.length % 8) bits.push(0);
    const D = []; for (let i = 0; i < bits.length; i += 8) D.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0)); for (let p = 0xec; D.length < cap(v); p ^= 0xec ^ 0x11) D.push(p);
    /* bloques y corrección Reed-Solomon */
    const nb = NB[niv][v], ne = ECC[niv][v], tot = crudos(v), cortos = nb - tot % nb, lc = Math.floor(tot / nb), g = new Uint8Array(ne); g[ne - 1] = 1; for (let i = 0, r = 1; i < ne; i++) { for (let j = 0; j < ne; j++) { g[j] = mul(g[j], r); if (j + 1 < ne) g[j] ^= g[j + 1]; } r = mul(r, 2); }
    const B = []; for (let i = 0, k = 0; i < nb; i++) { const d = D.slice(k, k + lc - ne + (i < cortos ? 0 : 1)); k += d.length; const r = new Uint8Array(ne); d.forEach((b) => { const x = b ^ r[0]; r.copyWithin(0, 1); r[ne - 1] = 0; g.forEach((c, j) => { r[j] ^= mul(c, x); }); }); B.push({ d, r }); }
    const cw = []; for (let i = 0; i <= lc - ne; i++) B.forEach((b) => { if (i < b.d.length) cw.push(b.d[i]); }); for (let i = 0; i < ne; i++) B.forEach((b) => cw.push(b.r[i]));
    const { n, m, f, pon } = armazon(v); let i = 0; recorrer(n, f, (x, y) => { if (i < cw.length * 8) { m[y * n + x] = cw[i >>> 3] >>> 7 - (i & 7) & 1; i++; } });
    let mejor = null, menos = Infinity; for (let k = 0; k < 8; k++) { const q = m.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y * n + x] && MASC[k](x, y) === 0) q[y * n + x] ^= 1; const b = formato(niv, k); lugFormato(n).forEach((L) => L.forEach(([x, y], j) => { q[y * n + x] = b >>> j & 1; })); q[(n - 8) * n + 8] = 1; const c = castigo(q, n); if (c < menos) { menos = c; mejor = q; } }
    void pon; return { n, v, on: (x, y) => mejor[y * n + x] === 1 };
  }
  function castigo(q, n) {
    let c = 0, neg = 0; const linea = (at) => { let ant = -1, k = 0, h = ''; for (let i = 0; i < n; i++) { const b = at(i); h += b; if (b === ant) { k++; if (k === 5) c += 3; else if (k > 5) c++; } else { ant = b; k = 1; } } let p = -1; while ((p = h.indexOf('1011101', p + 1)) >= 0) if (h.slice(Math.max(0, p - 4), p) === '0000' || h.slice(p + 7, p + 11) === '0000') c += 40; };
    for (let i = 0; i < n; i++) { linea((x) => q[i * n + x]); linea((y) => q[y * n + i]); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const b = q[y * n + x]; neg += b; if (x < n - 1 && y < n - 1 && b === q[y * n + x + 1] && b === q[(y + 1) * n + x] && b === q[(y + 1) * n + x + 1]) c += 3; }
    return c + Math.floor(Math.abs(neg * 20 - n * n * 10) / (n * n)) * 10;
  }
  /* siempre negro sobre blanco: así lo lee cualquier teléfono, también en modo noche */
  function svg(texto, niv) { const q = crear(texto, niv); let d = ''; for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) if (q.on(x, y)) { let w = 1; while (x + w < q.n && q.on(x + w, y)) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } const t = q.n + 8; return `<svg class="qr" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><path fill="#fff" d="M0 0h${t}v${t}H0z"/><path fill="#000" d="${d}"/></svg>`; }
  function pintar(ctx, texto, x0, y0, lado) { const q = crear(texto), k = lado / (q.n + 8); ctx.fillStyle = '#fff'; ctx.fillRect(x0, y0, lado, lado); ctx.fillStyle = '#000'; for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) if (q.on(x, y)) ctx.fillRect(Math.round(x0 + (x + 4) * k), Math.round(y0 + (y + 4) * k), Math.ceil(k), Math.ceil(k)); }

  /* ---------- lectura: umbral, los 3 cuadrados de las esquinas, perspectiva, corrección y texto ---------- */
  function grises(im) { const n = im.width * im.height, g = new Uint8Array(n), d = im.data; for (let i = 0; i < n; i++) g[i] = d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28 >> 8; return g; }
  function binario(g, w, h, modo) {
    const b = new Uint8Array(w * h);
    if (!modo) { const H = new Uint32Array(256); g.forEach((v) => H[v]++); let s = 0, sb = 0, nb = 0, mx = -1, u = 127; for (let i = 0; i < 256; i++) s += i * H[i]; for (let i = 0; i < 256; i++) { nb += H[i]; if (!nb || nb === g.length) continue; sb += i * H[i]; const mb = sb / nb, mf = (s - sb) / (g.length - nb), va = nb * (g.length - nb) * (mb - mf) * (mb - mf); if (va > mx) { mx = va; u = i; } } for (let i = 0; i < b.length; i++) b[i] = g[i] <= u ? 1 : 0; return b; }
    const I = new Float64Array((w + 1) * (h + 1)), W = w + 1; for (let y = 0; y < h; y++) { let f = 0; for (let x = 0; x < w; x++) { f += g[y * w + x]; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + f; } }
    const r = Math.max(8, Math.round(Math.max(w, h) / modo / 2)); for (let y = 0; y < h; y++) { const y1 = Math.max(0, y - r), y2 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x1 = Math.max(0, x - r), x2 = Math.min(w, x + r + 1); b[y * w + x] = g[y * w + x] * (x2 - x1) * (y2 - y1) < (I[y2 * W + x2] - I[y1 * W + x2] - I[y2 * W + x1] + I[y1 * W + x1]) * .9 ? 1 : 0; } } return b;
  }
  const razon = (r) => { const t = r[0] + r[1] + r[2] + r[3] + r[4]; if (t < 7) return 0; const m = t / 7, o = m * .6; return Math.abs(r[0] - m) < o && Math.abs(r[1] - m) < o && Math.abs(r[2] - 3 * m) < 3 * o && Math.abs(r[3] - m) < o && Math.abs(r[4] - m) < o ? m : 0; };
  /* desde el centro de un posible buscador, mide las 5 franjas en una dirección y devuelve el centro corregido */
  function cruz(b, w, h, x, y, dx, dy) { const at = (i) => { const a = Math.round(x + dx * i), c = Math.round(y + dy * i); return a < 0 || c < 0 || a >= w || c >= h ? -1 : b[c * w + a]; }, r = [0, 0, 0, 0, 0]; let i = 0; while (at(i) === 1) { r[2]++; i++; } const fin = i; while (at(i) === 0) { r[3]++; i++; } while (at(i) === 1) { r[4]++; i++; } i = -1; let ini = 0; while (at(i) === 1) { r[2]++; i--; } ini = i + 1; while (at(i) === 0) { r[1]++; i--; } while (at(i) === 1) { r[0]++; i--; } const m = razon(r); return m ? { m, c: (ini + fin - 1) / 2 } : null; }
  function buscadores(b, w, h) {
    const F = [], paso = Math.max(1, Math.floor(h / 400));
    for (let y = 0; y < h; y += paso) {
      const r = [0, 0, 0, 0, 0]; let col = 0, k = 0;
      for (let x = 0; x <= w; x++) {
        const v = x < w ? b[y * w + x] : -1; if (v === col) { k++; continue; }
        r.shift(); r.push(k); k = 1; const era = col; col = v;
        if (era === 1 && razon(r)) {
          let cx = x - r[4] - r[3] - r[2] / 2, cy = y; const ve = cruz(b, w, h, cx, cy, 0, 1); if (!ve) continue; cy += ve.c; const ho = cruz(b, w, h, cx, cy, 1, 0); if (!ho || Math.abs(ve.m - ho.m) > (ve.m + ho.m) * .22) continue; cx += ho.c; const m = (ve.m + ho.m) / 2; if (!cruz(b, w, h, cx, cy, .7071, .7071) || !cruz(b, w, h, cx, cy, .7071, -.7071)) continue;
          const f = F.find((q) => Math.hypot(q.x - cx, q.y - cy) < q.m * 2.500); if (f) { f.x = (f.x * f.n + cx) / (f.n + 1); f.y = (f.y * f.n + cy) / (f.n + 1); f.m = (f.m * f.n + m) / (f.n + 1); f.n++; } else F.push({ x: cx, y: cy, m, n: 1 });
        }
      }
    }
    return F.sort((a, c) => c.n / c.m - a.n / a.m).slice(0, 10);
  }
  function trios(F) {
    const T = []; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) for (let k = j + 1; k < F.length; k++) {
      const p = [F[i], F[j], F[k]], d = (a, c) => Math.hypot(a.x - c.x, a.y - c.y), l = [[d(p[1], p[2]), 0], [d(p[0], p[2]), 1], [d(p[0], p[1]), 2]].sort((a, c) => c[0] - a[0]), a = p[l[0][1]]; let [b1, c1] = p.filter((q) => q !== a); if ((b1.x - a.x) * (c1.y - a.y) - (b1.y - a.y) * (c1.x - a.x) < 0) [b1, c1] = [c1, b1];
      const m = (p[0].m + p[1].m + p[2].m) / 3, e = Math.abs(l[1][0] - l[2][0]) / l[1][0] + Math.abs(l[0][0] - Math.hypot(l[1][0], l[2][0])) / l[0][0] + p.reduce((s, q) => s + Math.abs(q.m - m) / m, 0); if (l[2][0] > m * 10) T.push({ a, b: b1, c: c1, m, e });
    } return T.sort((x, y) => x.e - y.e).slice(0, 6);
  }
  function homografia(de, a) {   // 4 puntos → 4 puntos, por eliminación de Gauss
    const M = []; de.forEach(([x, y], i) => { const [u, v] = a[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-9) return null; for (let j = 0; j < 8; j++) { if (j === i) continue; const q = M[j][i] / M[i][i]; for (let k = i; k < 9; k++) M[j][k] -= q * M[i][k]; } }
    const h = M.map((r, i) => r[8] / r[i]); return (x, y) => { const z = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / z, (h[3] * x + h[4] * y + h[5]) / z]; };
  }
  function corrige(b, ne) {   // Reed-Solomon: síndromes, Berlekamp-Massey, Chien y Forney
    const s = []; let mal = false; for (let i = 0; i < ne; i++) { let v = 0; for (const c of b) v = mul(v, EXP[i]) ^ c; s.push(v); if (v) mal = true; } if (!mal) return true;
    let C0 = [1], B0 = [1], L = 0, m = 1, bb = 1; for (let i = 0; i < ne; i++) { let d = s[i]; for (let j = 1; j <= L; j++) d ^= mul(C0[j] || 0, s[i - j]); if (!d) { m++; continue; } const T = C0.slice(), q = mul(d, inv(bb)); B0.forEach((x, k) => { C0[k + m] = (C0[k + m] || 0) ^ mul(q, x); }); for (let k = 0; k < C0.length; k++) C0[k] = C0[k] || 0; if (2 * L <= i) { L = i + 1 - L; B0 = T; bb = d; m = 1; } else m++; }
    if (2 * L > ne) return false; const pos = [], ev = (P, x) => { let v = 0; for (let k = P.length - 1; k >= 0; k--) v = mul(v, x) ^ P[k]; return v; }; for (let i = 0; i < b.length; i++) if (!ev(C0, EXP[(255 - i) % 255])) pos.push(i); if (pos.length !== L) return false;
    const O = []; for (let i = 0; i < ne; i++) { let v = 0; for (let j = 0; j <= i; j++) v ^= mul(s[i - j], C0[j] || 0); O.push(v); }
    pos.forEach((i) => { const xi = EXP[(255 - i) % 255]; let de = 0; for (let j = 1; j < C0.length; j += 2) { let p = 1; for (let k = 1; k < j; k++) p = mul(p, xi); de ^= mul(C0[j], p); } b[b.length - 1 - i] ^= mul(EXP[i], mul(ev(O, xi), inv(de))); }); return true;
  }
  function descifrar(q, v) {   // módulos leídos → texto
    const n = v * 4 + 17, { f } = armazon(v); let niv = null, k = 0, menor = 4;
    lugFormato(n).forEach((L) => { let b = 0; L.forEach(([x, y], i) => { b |= q[y * n + x] << i; }); NIV.forEach((e) => { for (let j = 0; j < 8; j++) { let d = b ^ formato(e, j), c = 0; while (d) { c += d & 1; d >>>= 1; } if (c < menor) { menor = c; niv = e; k = j; } } }); }); if (!niv) return null;
    const cw = new Uint8Array(crudos(v)); let i = 0; recorrer(n, f, (x, y) => { if (i < cw.length * 8) { cw[i >>> 3] |= (q[y * n + x] ^ (MASC[k](x, y) === 0 ? 1 : 0)) << 7 - (i & 7); i++; } });
    const nb = NB[niv][v], ne = ECC[niv][v], cortos = nb - cw.length % nb, lc = Math.floor(cw.length / nb), B = Array.from({ length: nb }, () => []); let p = 0; for (let j = 0; j <= lc - ne; j++) for (let c = 0; c < nb; c++) if (j < lc - ne || c >= cortos) B[c].push(cw[p++]); for (let j = 0; j < ne; j++) for (let c = 0; c < nb; c++) B[c].push(cw[p++]);
    const D = []; for (const b of B) { if (!corrige(b, ne)) return null; D.push(...b.slice(0, b.length - ne)); }
    let o = 0; const lee = (c) => { let x = 0; for (let j = 0; j < c; j++, o++) x = x << 1 | (D[o >>> 3] >>> 7 - (o & 7) & 1); return x; }, gr = v < 10 ? 0 : v < 27 ? 1 : 2, AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'; let t = '';
    while (o + 4 <= D.length * 8) { const m = lee(4); if (!m) break; if (m === 4) { const c = lee(gr ? 16 : 8), y = new Uint8Array(c); if (o + c * 8 > D.length * 8) return null; for (let j = 0; j < c; j++) y[j] = lee(8); t += new TextDecoder().decode(y); } else if (m === 2) { let c = lee([9, 11, 13][gr]); for (; c > 1; c -= 2) { const x = lee(11); t += AL[Math.floor(x / 45)] + AL[x % 45]; } if (c) t += AL[lee(6)]; } else if (m === 1) { let c = lee([10, 12, 14][gr]); for (; c > 2; c -= 3) t += String(lee(10)).padStart(3, '0'); if (c === 2) t += String(lee(7)).padStart(2, '0'); else if (c) t += lee(4); } else if (m === 7) lee(8); else return t || null; }
    return t || null;
  }
  function leerTrio(b, w, h, T) {
    const d = (Math.hypot(T.b.x - T.a.x, T.b.y - T.a.y) + Math.hypot(T.c.x - T.a.x, T.c.y - T.a.y)) / 2 / T.m, v0 = Math.round((d + 7 - 17) / 4);
    for (const v of [v0, v0 + 1, v0 - 1, v0 + 2, v0 - 2]) {
      if (v < 1 || v > 40) continue; const n = v * 4 + 17, s = n - 7, ux = [(T.b.x - T.a.x) / s, (T.b.y - T.a.y) / s], uy = [(T.c.x - T.a.x) / s, (T.c.y - T.a.y) / s], at = (x, y) => { const a = Math.round(x), c = Math.round(y); return a < 0 || c < 0 || a >= w || c >= h ? 0 : b[c * w + a]; };
      let cuarto = [T.b.x + T.c.x - T.a.x, T.b.y + T.c.y - T.a.y], pt = [n - 3.500, n - 3.500];
      if (v > 1) {   // cuadrito de alineación: corrige la perspectiva
        const k = s - 3, ex = T.a.x + ux[0] * k + uy[0] * k, ey = T.a.y + ux[1] * k + uy[1] * k, R = Math.max(4, v * .5) * T.m, q = Math.max(1, T.m / 3); let me = 0, md = 1e9, mp = null;
        for (let dy = -R; dy <= R; dy += q) for (let dx = -R; dx <= R; dx += q) { let p = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (at(ex + dx + ux[0] * x + uy[0] * y, ey + dy + ux[1] * x + uy[1] * y) === (Math.max(Math.abs(x), Math.abs(y)) !== 1 ? 1 : 0)) p++; const ds = dx * dx + dy * dy; if (p > me || (p === me && ds < md)) { me = p; md = ds; mp = [ex + dx, ey + dy]; } }
        if (me >= 23) { cuarto = mp; pt = [n - 6.500, n - 6.500]; }
      }
      const H = homografia([[3.500, 3.500], [n - 3.500, 3.500], [3.500, n - 3.500], pt], [[T.a.x, T.a.y], [T.b.x, T.b.y], [T.c.x, T.c.y], cuarto]); if (!H) continue;
      const q = new Uint8Array(n * n), dl = .22; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let c = 0;[[0, 0], [dl, 0], [-dl, 0], [0, dl], [0, -dl]].forEach(([a, e]) => { const [px, py] = H(x + .5 + a, y + .5 + e); c += at(px, py); }); q[y * n + x] = c >= 3 ? 1 : 0; }
      const t = descifrar(q, v); if (t) return t;
    } return null;
  }
  function leer(im, rapido) { const g = grises(im), w = im.width, h = im.height; for (const modo of rapido ? [8] : [0, 8, 4]) { const b = binario(g, w, h, modo); for (const T of trios(buscadores(b, w, h)).slice(0, rapido ? 2 : 6)) { const t = leerTrio(b, w, h, T); if (t) return t; } } return null; }
  return { crear, svg, pintar, leer, grises };
})();

const EAN = (() => {
  const A = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'], PAR = ['000000', '001011', '001101', '001110', '010011', '011001', '011100', '010101', '010110', '011010'];   // 0 = juego A, 1 = juego B
  const control = (c) => { let s = 0; for (let i = c.length - 2, p = 3; i >= 0; i--, p = 4 - p) s += +c[i] * p; return (10 - s % 10) % 10 === +c[c.length - 1]; };
  const valido = (c) => /^(\d{8}|\d{12,14})$/.test(c) && control(c);
  function franjas(c) { let r = '111'; const par = PAR[+c[0]]; for (let i = 0; i < 6; i++) { const a = A[+c[i + 1]]; r += par[i] === '1' ? [...a].reverse().join('') : a; } r += '11111'; for (let i = 7; i < 13; i++) r += A[+c[i]]; return `${r}111`; }
  function pintar(ctx, c, x, y, w, h) { const k = w / 113; let q = x + 9 * k, negro = true; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#000'; for (const a of franjas(c)) { if (negro) ctx.fillRect(q, y + h * .08, +a * k, h * .72); q += +a * k; negro = !negro; } ctx.font = `${Math.round(h * .15)}px monospace`; ctx.textAlign = 'center'; ctx.fillText(c.replace(/^(\d)(\d{6})(\d{6})$/, '$1 $2 $3'), x + w / 2, y + h * .96); }
  /* una línea de píxeles → código: anchos relativos de 4 franjas por dígito */
  function digito(r, i) { const t = r[i] + r[i + 1] + r[i + 2] + r[i + 3]; let me = .75, di = -1, ju = 0; for (let d = 0; d < 10; d++) for (let j = 0; j < 2; j++) { let e = 0; for (let k = 0; k < 4; k++) e = Math.max(e, Math.abs(r[i + k] * 7 / t - +A[d][j ? 3 - k : k])); if (e < me) { me = e; di = d; ju = j; } } return di < 0 ? null : { d: di, j: ju, t }; }
  function linea(L) {
    const n = L.length, r = [], ini = [], R = Math.max(12, Math.round(n / 24)); let col = 0, k = 0;
    for (let i = 0; i < n; i++) { let lo = 255, hi = 0; for (let j = Math.max(0, i - R); j < Math.min(n, i + R); j += 2) { if (L[j] < lo) lo = L[j]; if (L[j] > hi) hi = L[j]; } const v = hi - lo > 34 && L[i] < (lo + hi) / 2 ? 1 : 0; if (v === col) k++; else { r.push(k); ini.push(col); col = v; k = 1; } } r.push(k); ini.push(col);
    for (let i = 1; i + 58 < r.length; i++) {
      if (ini[i] !== 1) continue; const u = (r[i] + r[i + 1] + r[i + 2]) / 3; if ([0, 1, 2].some((j) => Math.abs(r[i + j] - u) > u * .7) || r[i - 1] < u * 4) continue;
      let p = i + 3, c = '', par = '', ok = true; for (let q = 0; q < 6 && ok; q++, p += 4) { const x = digito(r, p); if (!x || Math.abs(x.t / 7 - u) > u * .6) ok = false; else { c += x.d; par += x.j; } } if (!ok) continue; p += 5; for (let q = 0; q < 6 && ok; q++, p += 4) { const x = digito(r, p); if (!x || x.j) ok = false; else c += x.d; } if (!ok) continue;
      const pr = PAR.indexOf(par); if (pr < 0) continue; const t = `${pr}${c}`; if (control(t)) return t;
    } return null;
  }
  function leer(im) { const g = QR.grises(im), w = im.width, h = im.height, un = (n, al) => { for (let i = 0; i < 31; i++) { const f = .5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 31 * .82, L = al(Math.floor(f * n)), t = linea(L) || linea([...L].reverse()); if (t) return t; } return null; }; return un(h, (y) => Array.from(g.subarray(y * w, y * w + w))) || un(w, (x) => Array.from({ length: h }, (_, y) => g[y * w + x])); }
  return { valido, pintar, leer };
})();
