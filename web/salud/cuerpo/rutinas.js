'use strict';
/* ============================================================
   RUTINAS: semana y balance, tarjetas con «Activa en Hoy», predeterminadas, catálogo en cajón, constructor, generador y sesión en vivo
   rutina = { id, n, desc, nivel 0–3, eq, dias, min, img?, trazo, tono, ej: [{ id, s, r, kg|null, d, ss? }], cal?: [{ id, s, r, en: ini|fin }], hoy?, fav?, pre? }
   d = descanso en segundos · ss = superserie con el siguiente · cal = calentamiento, aparte del conteo · pre = plantilla de la que salió
   ============================================================ */
const e4 = (id, s, r, kg = null, d = 90) => ({ id, s, r, kg, d });
function rutinasDemo() {
  return [
    { id: 'ru-a', n: 'Calistenia Upper A', desc: 'Tirón y empuje con el peso del cuerpo.', nivel: 1, eq: 'C', dias: 'L · V', min: 52, trazo: 'anillas', tono: ['#143036', '#0f171c'], ej: [e4('domi', 4, 8, null, 120), e4('flex', 4, 12), e4('fondo', 4, 10), e4('remo-i', 3, 10), e4('pike', 3, 8), e4('holl', 3, 30, null, 60)] },
    { id: 'ru-l', n: 'Piernas en gimnasio', desc: 'Sentadilla y bisagra pesadas.', nivel: 1, eq: 'G', dias: 'M', min: 58, trazo: 'sentadilla', tono: ['#33271a', '#17130f'], ej: [e4('sent', 4, 8, 67.5, 150), e4('pmr', 4, 10, 24, 120), e4('zanc-m', 3, 10, 12), e4('thrust', 4, 10, 60, 120), e4('pant', 4, 18, null, 60)] },
    { id: 'ru-g', n: 'Empuje con mancuernas', desc: 'Pecho, hombros y tríceps.', nivel: 1, eq: 'M', dias: 'J', min: 50, trazo: 'barra', tono: ['#1d2838', '#121820'], ej: [e4('incl', 4, 10, 20, 120), e4('mili-m', 4, 10, 14), e4('aper', 3, 12, 10), e4('later', 3, 14, 7, 60), e4('tri-c', 3, 12, 12, 60)] },
    { id: 'ru-c', n: 'Cardio y core', desc: 'Corta e intensa, sin equipo.', nivel: 1, eq: 'D', dias: 'S', min: 35, trazo: 'correr', tono: ['#2f1f22', '#171114'], ej: [e4('jack', 3, 40, null, 45), e4('escal', 3, 30, null, 45), e4('burp', 4, 10, null, 75), e4('planc', 3, 45, null, 45), e4('trote', 1, 12, null, 0)] },
    { id: 'ru-m', n: 'Movilidad suave', desc: 'Para un día liviano.', nivel: 0, eq: 'V', dias: 'Cualquiera', min: 15, trazo: 'hoja', tono: ['#1c2b24', '#111815'], ej: [e4('gato', 2, 10, null, 20), e4('cuello', 2, 8, null, 20), e4('pinza', 2, 8, null, 20)] },
  ];
}
const serie = (r, kg = null) => ({ r, kg, ok: true });
function sesionesDemo() {
  return [
    { id: 'se1', k: '2026-12-17', rid: 'ru-g', n: 'Empuje con mancuernas', min: 68, rpe: 8, nota: 'Subí el press.', ej: [{ id: 'incl', s: [serie(10, 20), serie(10, 20), serie(9, 20), serie(8, 20)] }, { id: 'mili-m', s: [serie(10, 14), serie(10, 14), serie(9, 14), serie(8, 14)] }] },
    { id: 'se2', k: '2026-12-15', rid: 'ru-l', n: 'Piernas en gimnasio', min: 50, rpe: 7, nota: '', ej: [{ id: 'sent', s: [serie(8, 65), serie(8, 65), serie(8, 65), serie(7, 65)] }, { id: 'pmr', s: [serie(10, 24), serie(10, 24), serie(10, 24)] }] },
    { id: 'se3', k: '2026-12-14', rid: 'ru-a', n: 'Calistenia Upper A', min: 72, rpe: 7, nota: '', ej: [{ id: 'domi', s: [serie(9), serie(8), serie(8), serie(7)] }, { id: 'flex', s: [serie(12), serie(12), serie(12), serie(11)] }, { id: 'fondo', s: [serie(11), serie(10), serie(10), serie(9)] }, { id: 'remo-i', s: [serie(10), serie(10), serie(9)] }, { id: 'pike', s: [serie(8), serie(7), serie(7)] }] },
  ];
}
const rutina = (id) => C().rutinas.find((r) => r.id === id);
/* última vez que se hizo un ejercicio (para «Últ.») */
function anteriorDe(ejId) { const s = C().sesiones.slice().sort((a, b) => b.k.localeCompare(a.k)).find((x) => x.ej.some((e) => e.id === ejId)); return s ? { k: s.k, rpe: s.rpe || 0, s: s.ej.find((e) => e.id === ejId).s } : null; }
const kgT = (kg) => (kg == null ? 'PC' : `${kgF(kg)} kg`);
const FIL = { eq: '', m: '', dif: '', q: '' };
Object.assign(ICONOS, { puntos: 'M5 12h.01M12 12h.01M19 12h.01', lupa: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20', enlace: 'M9.500 12h5M10 7.500H8a4.500 4.500 0 000 9h2M14 7.500h2a4.500 4.500 0 010 9h-2' });

/* ---------- qué rutinas se ven en Hoy ----------
   r.hoy: true / false si tocaste el interruptor. Sin tocar, cada rutina se enciende sola el día que le toca.
   C().principal = { k, id }: la que fijaste como principal ese día. */
const asignada = (k) => { const v = C().semanaR[(fecha(k).getDay() + 6) % 7]; return (v && v !== 'descanso' && rutina(v)) || null; };
const activaHoy = (r) => r.hoy ?? asignada(K_HOY) === r;
const activasHoy = () => C().rutinas.filter(activaHoy);
function activarHoy(id, si) { conDeshacer(si ? `«${rutina(id).n}» se ve en Hoy` : `«${rutina(id).n}» ya no se ve en Hoy`, () => { rutina(id).hoy = si; if (!si && C().principal && C().principal.id === id) delete C().principal; }); }
function fijarPrincipal(id) { const ya = tocaEl(K_HOY).fija && tocaEl(K_HOY).r.id === id; conDeshacer(ya ? 'Hoy vuelve a mandar tu semana' : `«${rutina(id).n}» es la principal de hoy`, () => { if (ya) delete C().principal; else { rutina(id).hoy = true; C().principal = { k: K_HOY, id }; } }); }
function asignar(i, v) { conDeshacer(v === 'descanso' ? `${DIAS7[i]}: descanso` : v ? `${DIAS7[i]}: ${rutina(v).n}` : `${DIAS7[i]} sin rutina`, () => { if (v) { C().semanaR[i] = v; if (v !== 'descanso' && rutina(v).hoy === false) delete rutina(v).hoy; } else delete C().semanaR[i]; }); }

/* ---------- lo que se calcula de una rutina ---------- */
const ENT_C = { G: 'Gym', C: 'Casa', M: 'Mancuernas', B: 'Bandas', D: 'Deportes', V: 'Movilidad' };
const ESTATICO = ['planc', 'holl'];   // se miden en segundos
const segRep = (id, r) => (ESTATICO.includes(id) ? r : id === 'trote' ? r * 60 : id === 'pique' ? r * 20 : id === 'jack' || id === 'escal' ? r * 1.2 : r * 3.5);
const minutosDe = (r) => Math.max(5, Math.round((r.ej.reduce((a, e) => a + e.s * (segRep(e.id, e.r) + e.d + 8), 0) + (r.cal || []).reduce((a, e) => a + e.s * (segRep(e.id, e.r) + 10), 0)) / 60));
const cuantoTxt = (id, s, r) => `${s}×${r}${ESTATICO.includes(id) ? ' s' : id === 'trote' ? ' min' : ''}`;
/* los grupos que más pesan: el principal vale 1 y los que ayudan 0,4, por serie */
function focoDe(r, max = 3) { const T = {}; r.ej.forEach((e) => EJ[e.id].m.forEach((m, i) => { if (m !== 'fb') T[m] = (T[m] || 0) + e.s * (i ? .4 : 1); })); const L = Object.entries(T).sort((a, b) => b[1] - a[1]); return L.filter(([, v]) => v >= L[0][1] * .4).slice(0, max).map(([m]) => m); }
/* A1 y A2 van juntas; si la rutina no tiene superseries no se marca nada */
function etiquetas(ej) { if (!ej.some((e) => e.ss)) return ej.map(() => ''); let n = 0; return ej.map((e, i) => { const seg2 = i && ej[i - 1].ss; if (!seg2) n++; return `${String.fromCharCode(64 + Math.min(n, 26))}${e.ss ? 1 : seg2 ? 2 : ''}`; }); }
function limpiaSS(ej) { ej.forEach((e, i) => { if (e.ss && (i === ej.length - 1 || (i && ej[i - 1].ss))) delete e.ss; }); return ej; }
function equipoDe(r) { const L = new Set(); r.ej.forEach((x) => { const e = EJ[x.id], p = PATRON[e.pat] || {}; if (p.polea) L.add('Polea'); else if (e.carga) L.add({ barra: 'Barra y discos', manc: 'Mancuernas', banda: 'Banda', kb: 'Pesa rusa' }[e.carga]); if (p.barraFija) L.add('Barra de dominadas'); if (p.paralela) L.add('Paralelas'); if (p.banco) L.add('Banco'); }); return [...L]; }
const haceDias = (k) => { const n = Math.round((fecha(K_HOY) - fecha(k)) / 864e5); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; };
function usoDe(id) { const L = C().sesiones.filter((s) => s.rid === id).map((s) => s.k).sort(), mes = L.filter((k) => k > suma(K_HOY, -30)).length; return L.length ? `Últ. ${haceDias(L[L.length - 1])} · ${mes}× mes` : 'Sin usar todavía'; }
const metaR = (r) => `${r.ej.length} ej. · ~${r.min} min · ${NIVELES[r.nivel]}`;

/* ---------- balance: series por grupo en los últimos 7 días (hoy incluido) ---------- */
const GRUPOS = [['Pierna', 'cu is gl pa', 'cu'], ['Espalda', 'es', 'es'], ['Pecho', 'pe', 'pe'], ['Hombros', 'ho', 'ho'], ['Brazos', 'bi tr', 'bi'], ['Core', 'co', 'co']].map(([n, m, v]) => ({ n, m: m.split(' '), v }));
function balance7() {
  const T = GRUPOS.map(() => 0), U = GRUPOS.map(() => null), ini = suma(K_HOY, -6);
  dias(K_INI, K_HOY).forEach((k) => {
    const S1 = C().sesiones.filter((s) => s.k === k), a = asignada(k);   // un día completado sin detalle cuenta lo que pedía su rutina
    const L = S1.length ? S1.flatMap((s) => s.ej.map((e) => [e.id, e.s.length])) : dia(k).tr === 'si' && a ? a.ej.map((e) => [e.id, e.s]) : [];
    L.forEach(([id, n]) => { const e = EJ[id]; if (e) GRUPOS.forEach((g, i) => { const v = g.m.includes(e.m[0]) ? 1 : e.m.some((m) => g.m.includes(m)) ? .5 : 0; if (!v) return; if (k >= ini) T[i] += n * v; U[i] = k; }); });
  });
  return GRUPOS.map((g, i) => ({ ...g, t: Math.round(T[i]), u: U[i], d: U[i] ? Math.round((fecha(K_HOY) - fecha(U[i])) / 864e5) : null }));
}

/* ---------- vista ---------- */
const RU = { f: '', q: '', ej: null, busca: false };
const FILTROS_R = [['', 'Todas'], ['hoy', 'En Hoy'], ['casa', 'Casa'], ['gym', 'Gym'], ['mov', 'Movilidad'], ['fav', 'Favoritas']];
const pasaR = (r) => ({ '': true, hoy: activaHoy(r), casa: 'CBD'.includes(r.eq), gym: 'GM'.includes(r.eq), mov: r.eq === 'V', fav: !!r.fav }[RU.f]) && (!RU.ej || r.ej.some((e) => e.id === RU.ej)) && (!RU.q || [r.n, r.desc, ...focoDe(r).map((m) => MUSCULOS[m])].some((t) => sinTilde(t || '').includes(sinTilde(RU.q.trim()))));
const EASE = 'cubic-bezier(.22,1,.36,1)';

VISTAS.rutinas = {
  montar(el) {
    Object.assign(RU, { f: '', q: '', ej: null, busca: false });
    el.innerHTML = `<div class="ru-h"><section class="cp-s ru-cal" aria-label="Semana de rutinas"><div class="ru-sem"><div class="cp-cab"><h2>Semana de rutinas</h2><span class="nota ru-ay">Arrastra una rutina a un día, o tócalo</span><span class="hueco"></span><span class="nota ru-res"></span></div><div class="ru-7"></div></div><div class="ru-ba" role="group" aria-label="Balance de los últimos 7 días"></div></section>
      <div class="ru-ac"><h2>Mis rutinas <span class="num ru-n"></span></h2><div class="ru-fi" role="group" aria-label="Filtrar rutinas"></div><span class="ru-lu"><button class="ico-b" data-cp="ru-lupa" data-fk="ru-lupa" aria-label="Buscar en mis rutinas" aria-expanded="false">${ic('lupa')}</button><input class="ru-q" placeholder="Nombre o músculo" aria-label="Buscar en mis rutinas" hidden></span><span class="hueco"></span>
        <div class="ru-bo"><button class="btn prim" data-cp="ru-pre" data-fk="ru-pre" aria-haspopup="dialog">Rutinas predeterminadas</button><button class="btn" data-cp="ru-gen" data-fk="ru-gen" aria-haspopup="dialog">Generar con IA</button><button class="btn" data-cp="ru-cat" data-fk="ru-cat" aria-haspopup="dialog">Catálogo · ${EJERCICIOS.length}</button><button class="btn" data-cp="ru-nueva" data-fk="ru-nueva" aria-haspopup="dialog">${ic('mas')} Nueva</button></div></div>
      <div class="ru-cu"><div class="ru-g" role="list" aria-label="Mis rutinas"></div><div class="ru-en">${htmlFuerza()}</div></div></div><div class="ses" hidden></div>`; montarFuerza(el);
    const g = $('.ru-g', el), s7 = $('.ru-7', el), q = $('.ru-q', el);
    q.addEventListener('input', () => { RU.q = q.value; this.tarjetas(); }); q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); ACC['ru-lupa'](); } });
    g.addEventListener('click', (e) => { const c = e.target.closest('[data-rid]'); if (c && !e.target.closest('button')) abrirVista(c.dataset.rid); });
    g.addEventListener('dragstart', (e) => { const c = e.target.closest('[data-rid]'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.rid); e.dataTransfer.effectAllowed = 'copy'; s7.classList.add('recibe'); });
    g.addEventListener('dragend', () => { s7.classList.remove('recibe'); $$('.encima', s7).forEach((x) => x.classList.remove('encima')); });
    s7.addEventListener('dragover', (e) => { const d = e.target.closest('[data-i]'); if (!d) return; e.preventDefault(); $$('.encima', s7).forEach((x) => x !== d && x.classList.remove('encima')); d.classList.add('encima'); });
    s7.addEventListener('drop', (e) => { const d = e.target.closest('[data-i]'), id = e.dataTransfer.getData('text/plain'); if (!d || !rutina(id)) return; e.preventDefault(); asignar(+d.dataset.i, id); });
  },
  pintar(que) {
    const el = $('#cp-rutinas'), ses = C().enCurso; $('.ru-h', el).hidden = !!ses; $('.ses', el).hidden = !ses; if (ses) { pintarSesion(); return; }
    const ks = semDe(VER), s7 = $('.ru-7', el); let hechas = 0;
    const h = ks.map((k, i) => {
      const t = tocaEl(k), as = asignada(k), r = t.r || as, x = k <= K_HOY && k >= K_INI ? dia(k).tr : null, est = x === 'si' ? 'Completada' : x === 'descanso' || (t.descanso && !r) ? 'Descanso' : 'Pendiente'; if (x === 'si') hechas++;
      const ses1 = C().sesiones.find((s) => s.k === k), min = ses1 ? ses1.min : x === 'si' ? dia(k).min : 0, apagada = k === K_HOY && !t.r && as && x !== 'si', dice = x === 'si' ? `✓ ${min} min` : apagada ? 'Apagada' : r || est === 'Descanso' ? est : '';
      return `<button class="d7 e-${est.toLowerCase()}${k === K_HOY ? ' hoy' : ''}" data-cp="ru-dia" data-i="${i}" data-k="${k}" data-fk="d7-${i}" aria-haspopup="dialog" aria-label="${DIAS7[i]} ${fecha(k).getDate()}: ${r ? esc(r.n) : est === 'Descanso' ? 'descanso' : 'sin rutina'}, ${est.toLowerCase()}"><span class="d7-d">${L7[i]} <small>${fecha(k).getDate()}</small><em>${dice}</em></span><b>${r ? esc(r.n) : est === 'Descanso' ? 'Descanso' : 'Sin rutina'}</b><span class="d7-f">${r ? focoDe(r, 2).map((m) => MUSCULOS[m]).join(' · ') : est === 'Descanso' ? 'Recuperación' : 'Toca para elegir'}</span></button>`;
    }).join(''); if (s7.dataset.h !== h) { s7.innerHTML = h; s7.dataset.h = h; }
    if (que === 'entra' && movil()) { const d = $('.d7.hoy', s7); if (d) s7.scrollLeft = d.offsetLeft - 20; }
    $('.ru-res', el).textContent = `${hechas} ${pl(hechas, 'completada', 'completadas')} esta semana`;
    this.balance(que); this.tarjetas(que === 'entra'); pintarFuerza(que);
  },
  balance(que) {
    const B = balance7(), max = Math.max(12, ...B.map((g) => g.t)), falta = B.filter((g) => g.d == null || g.d > 5).sort((a, b) => (b.d ?? 99) - (a.d ?? 99)), g = falta[0], e = $('.ru-ba');
    const h = `<div class="cp-cab"><h2>Balance 7 días</h2><span class="hueco"></span>${g ? `<button class="ru-av" data-cp="ru-pre" data-m="${g.v}" data-fk="ru-av" aria-haspopup="dialog" title="Ver rutinas para ${g.n.toLowerCase()}">${g.n}: ${g.d == null ? 'sin registro' : `${g.d} días sin trabajar`}${ic('de')}</button>` : '<span class="nota">Sin grupos atrasados</span>'}</div><ul>${B.map((x) => `<li class="${falta.includes(x) ? 'falta' : ''}"><span>${x.n}</span><i style="--f:${Math.min(1, x.t / max)}"></i><b class="num">${x.t}</b><span class="sr">series</span></li>`).join('')}</ul>`;
    if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; } if (que === 'entra' && !reducido()) $$('i', e).forEach((i, j) => i.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: 60 + j * 40, easing: EASE, fill: 'backwards' }));
  },
  /* las tarjetas se conservan entre repintados: así el interruptor se desliza y no se pierde el foco */
  tarjetas(entra) {
    const el = $('#cp-rutinas'), g = $('.ru-g', el), T = C().rutinas, L = T.filter(pasaR), viejas = new Map($$('[data-rid]', g).map((c) => [c.dataset.rid, c])), nuevas = [];
    $('.ru-n', el).textContent = L.length === T.length ? T.length : `${L.length} de ${T.length}`;
    const fh = FILTROS_R.map(([v, t]) => `<button class="chip" data-cp="ru-filtro" data-v="${v}" data-fk="rf-${v}" aria-pressed="${RU.f === v}">${t}</button>`).join('') + (RU.ej ? `<button class="chip ru-con" data-cp="ru-con" aria-pressed="true" aria-label="Quitar el filtro ${esc(EJ[RU.ej].n)}">Con ${esc(EJ[RU.ej].n)} ${ic('x')}</button>` : ''), F = $('.ru-fi', el);
    if (F.dataset.h !== fh) { const ae = document.activeElement, fk = F.contains(ae) ? ae.dataset.fk : null; F.innerHTML = fh; F.dataset.h = fh; if (fk) { const b = $(`[data-fk="${fk}"]`, F); if (b) b.focus({ preventScroll: true }); } }
    const vacio = $('.ru-no', g); if (vacio) vacio.remove(); viejas.forEach((c, id) => { if (!L.some((r) => r.id === id)) c.remove(); });
    L.forEach((r, i) => {
      let c = viejas.get(r.id); const h = tarjetaR(r); if (!c) { c = document.createElement('article'); c.className = 'ru-t'; c.draggable = true; c.dataset.rid = r.id; c.setAttribute('role', 'listitem'); nuevas.push(c); }
      if (c.dataset.h !== h) { const ae = document.activeElement, fk = c.contains(ae) ? ae.dataset.fk : null; c.innerHTML = h; c.dataset.h = h; if (fk) { const b = $(`[data-fk="${fk}"]`, c); if (b) b.focus({ preventScroll: true }); } }
      if (g.children[i] !== c) g.insertBefore(c, g.children[i] || null); this.estado(c, r);
    });
    if (!L.length) g.insertAdjacentHTML('beforeend', `<div class="ru-no"><b>${T.length ? RU.f === 'hoy' ? 'Ninguna rutina activa en Hoy' : 'Nada con ese filtro' : 'Aún no tienes rutinas'}</b><span>${T.length ? RU.f === 'fav' ? 'Marca una con la estrella y aparecerá aquí.' : 'Enciende una con su interruptor, o parte de una lista.' : 'Guarda una de las predeterminadas y edítala a tu gusto.'}</span><div class="fila">${T.length ? '<button class="btn" data-cp="ru-filtro" data-v="">Ver todas</button>' : ''}<button class="btn prim" data-cp="ru-pre" aria-haspopup="dialog">Rutinas predeterminadas</button></div></div>`);
    cargarPortadas(g); const A = entra ? $$('[data-rid]', g) : nuevas; if (!reducido()) A.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: Math.min(i, 8) * 35, easing: EASE, fill: 'backwards' }));
  },
  estado(c, r) { const on = activaHoy(r), t = tocaEl(K_HOY), f = on && t.r && t.r.id === r.id && t.otras.length, s = $('.ru-sw', c); s.setAttribute('aria-checked', String(on)); $('span', s).textContent = f ? 'Principal hoy' : 'Activa en Hoy'; c.classList.toggle('on', on); $('[data-cp="ru-fav"]', c).setAttribute('aria-pressed', String(!!r.fav)); $('[data-cp="ru-entrar"]', c).textContent = C().pausada && C().pausada.rid === r.id ? 'Seguir' : 'Entrar'; },
};
function tarjetaR(r) {
  const [a, b] = r.tono || TONOS[0];
  return `<div class="ru-p" style="--pa:${a};--pb:${b}"${r.img ? ` data-img="${r.img}"` : ''}><span class="ru-e">${ENT_C[r.eq]}</span><span class="ru-fg" aria-hidden="true">${[...new Set(r.ej.map((e) => e.id))].slice(0, 4).map((id) => miniPalito(EJ[id])).join('')}</span><button class="ru-i" data-cp="ru-fav" data-id="${r.id}" data-fk="rv-${r.id}" aria-label="Favorita: ${esc(r.n)}">${ic('estrella')}</button><button class="ru-i" data-cp="ru-menu" data-id="${r.id}" data-fk="rm-${r.id}" aria-haspopup="menu" aria-label="Más acciones para ${esc(r.n)}">${ic('puntos')}</button></div>
    <button class="ru-c" data-cp="ru-ver" data-id="${r.id}" data-fk="rc-${r.id}" aria-haspopup="dialog" aria-label="Vista previa de ${esc(r.n)}"><b>${esc(r.n)}</b><span class="ru-m">${focoDe(r).map((m) => `<i>${MUSCULOS[m]}</i>`).join('')}</span><span class="ru-d">${metaR(r)}</span><span class="ru-u">${usoDe(r.id)}</span></button>
    <div class="ru-pie"><button class="ru-sw" role="switch" aria-checked="false" data-cp="ru-hoy" data-id="${r.id}" data-fk="rh-${r.id}" aria-label="Activa en Hoy: ${esc(r.n)}"><i></i><span>Activa en Hoy</span></button><button class="btn prim" data-cp="ru-entrar" data-id="${r.id}" data-fk="re-${r.id}"></button></div>`;
}

/* ---------- lista de ejercicios con sus figuras (vista previa y predeterminadas) ---------- */
function listaEj(r, kilos) {
  const E = etiquetas(r.ej), una = (e, i) => `<li class="${e.ss ? 'ss1' : i && r.ej[i - 1].ss ? 'ss2' : ''}"><svg class="pl" data-an="${e.id}" viewBox="${encuadre(EJ[e.id])}" aria-hidden="true">${escenaPalitos(EJ[e.id], .46)}</svg><span><b>${E[i] ? `<em>${E[i]}</em> ` : ''}${esc(EJ[e.id].n)}</b><small>${EJ[e.id].m.map((m) => MUSCULOS[m]).join(', ')}</small></span><span class="le-n"><b class="num">${cuantoTxt(e.id, e.s, e.r)}</b><small>${[kilos ? kgT(e.kg) : '', e.ss ? 'sin pausa' : e.d ? `${e.d} s` : ''].filter(Boolean).join(' · ')}</small></span></li>`;
  const cal = (en, t) => { const L = (r.cal || []).filter((c) => c.en === en); return L.length ? `<p class="le-c"><b>${t}</b> ${L.map((c) => `${esc(EJ[c.id].n)} ${cuantoTxt(c.id, c.s, c.r)}`).join(' · ')}</p>` : ''; };
  return `${cal('ini', 'Calentamiento')}<ol class="le">${r.ej.map(una).join('')}</ol>${cal('fin', 'Al terminar')}`;
}
/* anima todas las figuras de una lista mientras esté a la vista */
function animarFilas(raiz) {
  if (reducido()) return; const L = $$('[data-an]', raiz).map((s, i) => ({ s, e: EJ[s.dataset.an], u: (.46 + i * .13) % 1 })); let t0 = 0;
  const f = (t, dt) => { if (!raiz.isConnected) { LATEN.delete(f); return; } L.forEach((q) => { const p = PATRON[q.e.pat] || {}; q.u = (q.u + dt * (p.vel || 1) / (p.p && p.p.length > 3 && !p.ciclo ? 4.2 : p.ciclo ? 1.9 : 2.6)) % 1; }); if (t - t0 < 30 || !raiz.offsetParent) return; t0 = t; L.forEach((q) => { if (q.s.isConnected) q.s.innerHTML = escenaPalitos(q.e, q.u); }); };
  LATEN.add(f); arrancar();
}

/* ---------- vista previa rápida ---------- */
function abrirVista(id, sub) {
  const r0 = rutina(id); if (!r0) return;
  const pie = () => { const r = rutina(id), on = activaHoy(r); return `<button class="ru-sw" role="switch" aria-checked="${on}" data-v="hoy"><i></i><span>Activa en Hoy</span></button><span class="hueco"></span><button class="btn" data-v="editar">Editar</button><button class="btn prim" data-v="va" data-foco>${C().pausada && C().pausada.rid === id ? 'Seguir' : 'Empezar ahora'}</button>`; };
  const eq = equipoDe(r0); abrirPanel({ ancla: null, clase: 'cajon ru-v', ancho: 460, titulo: r0.n, sub: `${ENT_C[r0.eq]} · ${metaR(r0)}`, html: `${sub ? `<p class="nota">${esc(sub)}</p>` : r0.desc ? `<p class="ru-vd">${esc(r0.desc)}</p>` : ''}<p class="ru-eq"><b>Necesitas</b> ${eq.length ? eq.join(', ').toLowerCase() : 'nada, solo tu cuerpo'}</p>${listaEj(r0, true)}<p class="nota">${usoDe(id)}</p>`, montar: (p) => {
    const f = document.createElement('div'); f.className = 'ru-vp'; f.innerHTML = pie(); p.append(f); animarFilas($('.p-cuerpo', p));
    f.addEventListener('click', (e) => { const v = (e.target.closest('[data-v]') || { dataset: {} }).dataset.v; if (v === 'hoy') { const r = rutina(id); activarHoy(id, !activaHoy(r)); $('.ru-sw', f).setAttribute('aria-checked', String(activaHoy(rutina(id)))); } else if (v === 'editar') editarRutina(rutina(id)); else if (v === 'va') abrirSesion(id); });
  } });
}

/* ---------- menú ⋯ de cada tarjeta ---------- */
function menuRutina(b) {
  const id = b.dataset.id, r = rutina(id), aCasa = 'GM'.includes(r.eq), t = tocaEl(K_HOY), fija = t.fija && t.r.id === id, L = [['editar', 'lapiz', 'Editar'], ['duplicar', 'mas', 'Duplicar'], ['adaptar', 'repetir', aCasa ? 'Adaptar a casa' : 'Adaptar a gym'], ['duo', 'compartir', 'Compartir en Dúo'], ['principal', 'estrella', fija ? 'Quitar de principal' : 'Principal hoy']];
  abrirPanel({ ancla: b, clase: 'ru-me', ancho: 292, titulo: r.n, html: `<div class="ru-ml" role="menu">${L.map(([v, i, n]) => `<button role="menuitem" data-v="${v}">${ic(i)}${n}</button>`).join('')}</div><div class="ru-md"><span>Asignar día</span><div role="group" aria-label="Asignar día">${DIAS7.map((d, i) => `<button data-d="${i}" aria-pressed="${C().semanaR[i] === id}" aria-label="${d}">${L7[i]}</button>`).join('')}</div></div><div class="ru-ml"><button role="menuitem" data-v="borrar" class="mal">${ic('basura')}Eliminar</button></div>`, montar: (p) => p.addEventListener('click', (e) => {
    const d = e.target.closest('[data-d]'); if (d) { const i = +d.dataset.d, ya = C().semanaR[i] === id; asignar(i, ya ? '' : id); d.setAttribute('aria-pressed', String(!ya)); return; }
    const v = (e.target.closest('[data-v]') || { dataset: {} }).dataset.v; if (!v) return; cerrarPanel(v === 'editar' || v === 'duo');
    if (v === 'editar') editarRutina(rutina(id)); else if (v === 'duo') abrirCompartir('rutina', id); else if (v === 'principal') fijarPrincipal(id); else if (v === 'borrar') borrarRutina(id);
    else if (v === 'duplicar') sumarRutina({ ...copiaR(r), n: `${r.n.slice(0, 32)} (copia)` }, id, `«${r.n}» duplicada`);
    else adaptarRutina(id);
  }) });
}
const copiaR = (r) => { const x = JSON.parse(JSON.stringify(r)); x.id = nid('ru'); delete x.hoy; delete x.fav; delete x.pre; return x; };
function sumarRutina(x, tras, texto) { conDeshacer(texto, () => { const L = C().rutinas, i = L.findIndex((q) => q.id === tras); L.splice(i + 1, 0, x); }); const c = $(`[data-rid="${x.id}"]`); if (c) c.scrollIntoView({ block: 'nearest', behavior: reducido() ? 'auto' : 'smooth' }); }
function borrarRutina(id) { conDeshacer(`«${rutina(id).n}» eliminada`, () => { const c = C(); c.rutinas = c.rutinas.filter((x) => x.id !== id); Object.keys(c.semanaR).forEach((k) => { if (c.semanaR[k] === id) delete c.semanaR[k]; }); if (c.principal && c.principal.id === id) delete c.principal; if (c.pausada && c.pausada.rid === id) delete c.pausada; }); }
/* kilos de partida: los de tu última sesión o, si es la primera vez, según el nivel */
function kgIni(id, nivel = 1) { const e = EJ[id]; if (!usaKg(e)) return null; const a = anteriorDe(id); if (a && a.s[0].kg) return a.s[0].kg; const paso = e.carga === 'barra' ? 2.5 : 1; return Math.max(paso, Math.round((KG0[id] || 10) * [.6, 1, 1.4, 1.8][nivel] / paso) * paso); }
/* de gimnasio a casa o al revés: cambia cada ejercicio por su equivalente y conserva series, reps y descansos */
function adaptarRutina(id) {
  const r = rutina(id), aCasa = 'GM'.includes(r.eq); if (r.eq === 'V') { avisar('La movilidad no necesita equipo: sirve igual en los dos lados'); return; }
  const M = aCasa ? GYM_CASA : CASA_GYM, usados = new Set(), ej = []; let quita = 0;
  r.ej.forEach((e) => {
    const sirve = aCasa ? EJ[e.id].eq.includes('C') : !M[e.id], op = sirve ? [e.id] : M[e.id] || [], n = op.find((x) => !usados.has(x)) || (recomendar({ m: EJ[e.id].m[0], eq: aCasa ? 'C' : 'G', dif: r.nivel, sin: [...usados] })[0] || {}).id; if (!n) { quita++; return; }
    usados.add(n); const igual = n === e.id, reps = igual ? e.r : ESTATICO.includes(n) || EJ[n].dif > r.nivel || EJ[n].r > e.r * 1.6 ? EJ[n].r : e.r; ej.push({ ...e, id: n, r: reps, kg: igual ? e.kg : kgIni(n, r.nivel) });
  });
  const base = r.n.replace(/ (en gimnasio|en gym|con mancuernas|en casa|· casa|· gym)$/i, ''), x = { ...copiaR(r), n: `${base.slice(0, 32)} ${aCasa ? 'en casa' : 'en gym'}`, eq: aCasa ? 'C' : 'G', dias: '', desc: aCasa ? 'Versión sin gimnasio.' : 'Versión para el gimnasio.', ej: limpiaSS(ej) }; delete x.img; x.min = minutosDe(x);
  sumarRutina(x, id, `Creada «${x.n}»`); abrirVista(x.id, `Adaptada desde «${r.n}». La original queda igual.${quita ? ` ${quita} sin equivalente.` : ''}`);
}

/* ---------- rutinas predeterminadas ---------- */
const pre = (id) => PLANTILLAS.find((p) => p.id === id), guardadaDe = (pid) => C().rutinas.find((r) => r.pre === pid);
const TONO_PRE = { G: 1, C: 0, M: 2, B: 2, D: 3, V: 4 };
function desdePlantilla(p) { const x = rutinaNueva({ n: p.n, desc: p.desc, nivel: p.nivel, eq: p.eq, pre: p.id, tono: TONOS[TONO_PRE[p.eq]], trazo: { G: 'sentadilla', C: 'anillas', M: 'barra', B: 'barra', D: 'correr', V: 'hoja' }[p.eq], ej: p.ej.map((e) => ({ ...e, kg: kgIni(e.id, p.nivel) })) }); if (p.cal.length) x.cal = p.cal.map((c) => ({ ...c })); x.min = minutosDe(x); return x; }
function guardarPlantilla(pid, activa) {
  const ya = guardadaDe(pid), p = pre(pid); if (ya) { if (!activa) avisar(`«${ya.n}» ya está en Mis rutinas`); else if (activaHoy(ya)) avisar(`«${ya.n}» ya se ve en Hoy`); else activarHoy(ya.id, true); return; }
  conDeshacer(activa ? `«${p.n}» guardada y activa en Hoy` : `«${p.n}» guardada en Mis rutinas`, () => { const x = desdePlantilla(p); if (activa) x.hoy = true; C().rutinas.unshift(x); });
}
function abrirPredeterminadas(ancla, m = '') {
  const o = { modo: m ? 'musculo' : 'dia', cat: m, eq: '', nivel: '', q: '', ab: null }, min = new Map(PLANTILLAS.map((p) => [p.id, minutosDe(p)]));
  const pasa = (p, cat = o.cat) => (!cat || (o.modo === 'dia' ? p.dias : p.foco).includes(cat)) && (!o.eq || p.eqs.includes(o.eq) || (o.eq === 'C' && p.eqs.includes('V'))) && (o.nivel === '' || p.nivel === +o.nivel) && (!o.q || [p.n, p.desc, ...p.foco.map((f) => FOCOS[f]), ...p.ej.map((e) => EJ[e.id].n)].some((t) => sinTilde(t).includes(sinTilde(o.q.trim()))));
  abrirPanel({ ancla: null, clase: 'centro pre-p', ancho: 1120, titulo: 'Rutinas predeterminadas', cab: '<div class="seg pre-m" role="group" aria-label="Ordenar por"><button data-mo="dia">Por día / Split</button><button data-mo="musculo">Por músculo</button></div>', html: `<div class="pre-f"><div class="pre-e" role="group" aria-label="Entorno">${[['', 'Todos'], ['G', 'Gym'], ['C', 'Casa / Calistenia'], ['M', 'Mancuernas'], ['B', 'Bandas'], ['D', 'Deportes']].map(([v, t]) => `<button class="chip" data-eq="${v}">${t}</button>`).join('')}</div><span class="hueco"></span><select data-ni aria-label="Nivel"><option value="">Todos los niveles</option>${NIVELES.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select><input data-q placeholder="Buscar rutina o ejercicio" aria-label="Buscar rutina o ejercicio"></div><div class="pre-g"><nav class="pre-c" aria-label="Categorías"></nav><div class="pre-l" aria-live="polite"></div></div>`, montar: (p) => {
    const N = $('.pre-c', p), L = $('.pre-l', p);
    const cabeza = () => { $$('[data-mo]', p).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mo === o.modo))); $$('[data-eq]', p).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.eq === o.eq))); const K = o.modo === 'dia' ? SPLITS : FOCOS; N.innerHTML = [['', 'Todas'], ...Object.entries(K)].map(([v, t]) => { const n = PLANTILLAS.filter((x) => pasa(x, v)).length; return `<button data-cat="${v}" aria-pressed="${o.cat === v}"${n ? '' : ' class="nada"'}>${t}<small class="num">${n}</small></button>`; }).join(''); };
    const botones = (x) => { const g = guardadaDe(x.id), on = g && activaHoy(g); return `<button class="btn${g ? ' ya' : ''}" data-gu="${x.id}">${g ? `${ic('ok')} Ya guardada` : 'Guardar en Mis rutinas'}</button><button class="btn prim" data-ac="${x.id}">${on ? `${ic('ok')} Activa en Hoy` : g ? 'Activar en Hoy' : 'Guardar y activar en Hoy'}</button>`; };
    const lista = (entra) => {
      const X = PLANTILLAS.filter((x) => pasa(x)); if (!X.some((x) => x.id === o.ab)) o.ab = null;
      L.innerHTML = X.map((x) => { const ab = o.ab === x.id; return `<article class="pre-t${ab ? ' abierta' : ''}" data-pid="${x.id}"><button class="pre-h" data-ab="${x.id}" aria-expanded="${ab}"><span class="pre-n"><b>${x.n}</b><small>${ENT_C[x.eq]} · ${NIVELES[x.nivel]} · ~${min.get(x.id)} min · ${x.ej.length} ej.</small></span><span class="ru-m">${x.foco.map((f) => `<i>${FOCOS[f]}</i>`).join('')}</span>${ab ? '' : `<span class="pre-s" aria-hidden="true">${x.ej.map((e) => miniPalito(EJ[e.id])).join('')}</span><span class="pre-r">${x.ej.map((e) => EJ[e.id].n).join(', ')}</span>`}</button>${ab ? `<div class="pre-d"><p class="nota">${x.desc}</p>${listaEj(x)}</div>` : ''}<div class="pre-b">${botones(x)}</div></article>`; }).join('') || '<div class="ru-no"><b>Nada con esos filtros</b><span>Prueba otro entorno o nivel.</span><button class="btn" data-li>Quitar filtros</button></div>';
      if (o.ab) animarFilas($('.abierta .pre-d', L)); if (entra) { L.scrollTop = 0; if (!reducido()) $$('.pre-t', L).slice(0, 10).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: i * 25, easing: EASE, fill: 'backwards' })); }
    };
    const todo = (sel) => { cabeza(); lista(true); if (sel) { const b = $(sel, p); if (b) b.focus({ preventScroll: true }); } };
    $('[data-ni]', p).addEventListener('change', (e) => { o.nivel = e.target.value; todo(); }); $('[data-q]', p).addEventListener('input', (e) => { o.q = e.target.value; cabeza(); lista(); });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.mo) { if (d.mo === o.modo) return; o.modo = d.mo; o.cat = ''; todo(`[data-mo="${d.mo}"]`); } else if (d.eq !== undefined) { o.eq = d.eq; todo(`[data-eq="${d.eq}"]`); } else if (d.cat !== undefined) { o.cat = d.cat; todo(`[data-cat="${d.cat}"]`); }
      else if (d.li !== undefined) { Object.assign(o, { eq: '', nivel: '', q: '', cat: '' }); $('[data-ni]', p).value = $('[data-q]', p).value = ''; todo('[data-cat=""]'); }
      else if (d.ab) { o.ab = o.ab === d.ab ? null : d.ab; lista(); const c = $(`[data-pid="${d.ab}"]`, L); $('.pre-h', c).focus({ preventScroll: true }); if (o.ab) { c.scrollIntoView({ block: 'nearest' }); if (!reducido()) $('.pre-d', c).animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE }); } }
      else if (d.gu || d.ac) { const id = d.gu || d.ac; guardarPlantilla(id, !!d.ac); const q = $(`[data-pid="${id}"] .pre-b`, L); q.innerHTML = botones(pre(id)); $(d.gu ? '[data-gu]' : '[data-ac]', q).focus({ preventScroll: true }); }
    });
    todo(); if (movil()) { const c = $('[aria-pressed="true"]', N); if (c) N.scrollLeft = c.offsetLeft - 16; }
  } });
  const c = $('.pre-p [data-mo][aria-pressed="true"]'); if (c) c.focus({ preventScroll: true });
}

/* ---------- catálogo con filtros (también se usa dentro del editor) ---------- */
function filtrosHTML() { return `<div class="ca-f"><input class="ca-q" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio"><select data-f="m" aria-label="Grupo muscular"><option value="">Todos los músculos</option>${Object.entries(MUSCULOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><select data-f="dif" aria-label="Dificultad"><option value="">Toda dificultad</option>${NIVELES.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select><div class="ca-e" role="group" aria-label="Entorno">${[['', 'Todos'], ...Object.entries(ENTORNOS)].map(([k, n]) => `<button type="button" class="chip" data-f-eq="${k}" aria-pressed="${k === ''}">${n}</button>`).join('')}</div></div>`; }
function conectarFiltros(raiz, al, F = FIL) {
  Object.assign(F, { eq: '', m: '', dif: '', q: '' });
  $('.ca-f', raiz).addEventListener('input', (e) => { if (e.target.dataset.f) F[e.target.dataset.f] = e.target.value; else F.q = e.target.value; al(); });
  $('.ca-e', raiz).addEventListener('click', (e) => { const b = e.target.closest('[data-f-eq]'); if (!b) return; F.eq = b.dataset.fEq; $$('[data-f-eq]', raiz).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); al(); });
}
const filtrar = (F = FIL) => { const q = sinTilde(F.q.trim()); return EJERCICIOS.filter((e) => (!F.eq || e.eq.includes(F.eq)) && (!F.m || e.m.includes(F.m)) && (F.dif === '' || e.dif === +F.dif) && (!q || sinTilde(e.n).includes(q) || e.m.some((m) => sinTilde(MUSCULOS[m]).includes(q)))); };
const filaEj = (e, accion, txt) => `<div class="ca-i"><button class="ca-a" data-cp="ej-ver" data-id="${e.id}" data-fk="ej-${e.id}">${miniPalito(e)}<span><b>${esc(e.n)}</b><small>${e.m.map((m) => MUSCULOS[m]).join(', ')} · ${NIVELES[e.dif]}</small></span></button>${accion ? `<button class="mini" ${accion}="${e.id}"${accion === 'data-mas' ? ` aria-expanded="false" aria-label="Agregar ${esc(e.n)} a una rutina"` : ''}>${txt}</button>` : ''}</div>`;
/* cajón del catálogo: la lista y, encima, el detalle de un ejercicio */
let CAT = null;
function abrirCatalogo(id) {
  const destinos = (e) => `<div class="ca-de" role="group" aria-label="Agregar a">${C().rutinas.map((r) => { const ya = r.ej.some((x) => x.id === e); return `<button class="chip${ya ? ' ya' : ''}" data-en="${r.id}" data-ej="${e}"${ya ? ' disabled' : ''}>${ya ? ic('ok') : ic('mas')}${esc(r.n)}</button>`; }).join('') || '<span class="nota">Primero crea una rutina.</span>'}</div>`;
  abrirPanel({ ancla: null, clase: 'cajon cat-p', ancho: 480, titulo: 'Catálogo', sub: `${EJERCICIOS.length} ejercicios`, html: `<div class="cat-l">${filtrosHTML()}<p class="nota ca-n" aria-live="polite"></p><div class="ca-l"></div></div><div class="cat-d" hidden></div>`, montar: (p) => {
    const A = $('.cat-l', p), D = $('.cat-d', p), pinta = () => { const L = filtrar(); $('.ca-n', p).textContent = L.length === EJERCICIOS.length ? 'Toca un ejercicio para ver cómo se hace' : `${L.length} de ${EJERCICIOS.length}`; $('.ca-l', p).innerHTML = L.map((e) => filaEj(e, 'data-mas', 'Agregar')).join('') || '<p class="nota">Nada con esos filtros. Prueba con «Todos».</p>'; };
    conectarFiltros(A, pinta); pinta();
    const ver = (x) => {
      const e = EJ[x], an = anteriorDe(x), en = C().rutinas.filter((r) => r.ej.some((q) => q.id === x)); A.hidden = true; D.hidden = false;
      D.innerHTML = `<button class="mini" data-vuelve>${ic('iz')} Catálogo</button><h2>${esc(e.n)}</h2><p class="nota">${e.m.map((m) => MUSCULOS[m]).join(' · ')} · ${NIVELES[e.dif]} · ${e.eq.map((q) => ENTORNOS[q]).join(' · ')}</p><div class="ej-v"></div><h3>Postura</h3><ol class="cues">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol><p class="nota">Sugerido ${cuantoTxt(x, e.s, e.r)}${an ? ` · última vez (${dm(an.k)}): ${an.s.map((s) => `${s.r}×${kgT(s.kg)}`).join(', ')}` : ''}</p><h3>Agregar a una rutina</h3>${destinos(x)}${en.length ? `<button class="btn" data-con="${x}">Ver ${en.length === 1 ? 'la rutina que lo tiene' : `las ${en.length} rutinas que lo tienen`}</button>` : '<p class="nota">Todavía no está en ninguna de tus rutinas.</p>'}`;
      new VisorPalitos($('.ej-v', D), e); $('.p-cuerpo', p).scrollTop = 0; $('[data-vuelve]', D).focus({ preventScroll: true }); if (!reducido()) D.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE });
    }; CAT = { ver }; let de = 0;
    p.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.mas) { const f = b.closest('.ca-i'), v = $('.ca-de', f); $$('.ca-de', A).forEach((x) => { const m = $('[data-mas]', x.closest('.ca-i')); m.setAttribute('aria-expanded', 'false'); x.remove(); }); if (!v) { f.insertAdjacentHTML('beforeend', destinos(d.mas)); b.setAttribute('aria-expanded', 'true'); f.scrollIntoView({ block: 'nearest' }); } }
      else if (d.en) { const e = EJ[d.ej]; conDeshacer(`${e.n} agregado a ${rutina(d.en).n}`, () => { const r = rutina(d.en); r.ej.push(e4(e.id, e.s, e.r, kgIni(e.id, r.nivel))); r.min = Math.max(r.min, minutosDe(r)); }); b.outerHTML = `<button class="chip ya" disabled>${ic('ok')}${esc(rutina(d.en).n)}</button>`; }
      else if (d.con) { cerrarPanel(true); Object.assign(RU, { ej: d.con, f: '', q: '', busca: false }); if (SUB !== 'rutinas') irSub('rutinas'); else VISTAS.rutinas.tarjetas(true); }
      else if (d.vuelve !== undefined) { D.hidden = true; A.hidden = false; D.innerHTML = ''; pinta(); $('.p-cuerpo', p).scrollTop = de; const x = $(`[data-fk="ej-${CAT.id}"]`, p); if (x) x.focus({ preventScroll: true }); }
    });
    CAT.ver = (x) => { if (!A.hidden) de = $('.p-cuerpo', p).scrollTop; CAT.id = x; ver(x); }; if (id) CAT.ver(id);
  }, cerrar: () => { CAT = null; } });
}

/* ---------- constructor ---------- */
const TONOS = [['#143036', '#0f171c'], ['#33271a', '#17130f'], ['#1d2838', '#121820'], ['#2f1f22', '#171114'], ['#1c2b24', '#111815']];
function rutinaNueva(o = {}) { return { id: nid('ru'), n: '', desc: '', nivel: 1, eq: 'C', dias: '', min: 45, trazo: 'barra', tono: TONOS[C().rutinas.length % TONOS.length], ej: [], ...o }; }
function campoPortada(x) { return `<div class="po-c">${portadaHTML(x, 'gr')}<div class="fila"><label class="mini po-s">Subir imagen<input type="file" accept="image/*" hidden></label>${Object.keys(TRAZOS).map((t) => `<button type="button" class="po-t" data-tr="${t}" aria-label="Portada ${t}" aria-pressed="${!x.img && x.trazo === t}"><svg viewBox="0 0 200 120">${TRAZOS[t]}</svg></button>`).join('')}</div></div>`; }
/* conecta la portada de una rutina o de un plan (sube a IndexedDB a 1200 px) */
function conectarPortada(raiz, x, repinta) {
  raiz.addEventListener('change', async (e) => { if (!e.target.matches('.po-c input[type="file"]') || !e.target.files[0]) return; try { x.img = await IMG.guardar(e.target.files[0]); repinta(); } catch (er) { avisar(er.message || 'No pude guardar la imagen'); } });
  raiz.addEventListener('click', (e) => { const b = e.target.closest('[data-tr]'); if (b && b.closest('.po-c')) { x.trazo = b.dataset.tr; delete x.img; repinta(); } });
}
const DESCANSOS = [0, 20, 30, 45, 60, 90, 120, 150, 180, 240], descT = (d) => (d ? `${d} s` : 'Sin pausa');
const selDescanso = (d, at) => `<select ${at} aria-label="Descanso">${[...new Set([...DESCANSOS, d])].sort((a, b) => a - b).map((n) => `<option value="${n}"${n === d ? ' selected' : ''}>${descT(n)}</option>`).join('')}</select>`;
const CAL_IDS = ['gato', 'cuello', 'pinza', 'jack', 'puente', 'sent-l', 'flex-r', 'escal'];   // activación y estiramientos cortos
/* une o separa un ejercicio con el que sigue */
const puedeUnir = (ej, i) => i < ej.length - 1 && !(i && ej[i - 1].ss) && !ej[i + 1].ss;
function unir(ej, i) { const e = ej[i]; if (e.ss) { delete e.ss; if (!e.d) e.d = ej[i + 1] ? ej[i + 1].d || 60 : 60; } else if (puedeUnir(ej, i)) { e.ss = true; e.d = 0; if (!ej[i + 1].d) ej[i + 1].d = 60; } }
function editarRutina(orig, esNueva) {
  const r = JSON.parse(JSON.stringify(orig)), F = { eq: '', m: '', dif: '', q: '' }; let busca = !r.ej.length, cambia = null, calA = !!(r.cal && r.cal.length); r.cal = r.cal || [];
  abrirPanel({ ancla: null, clase: 'centro ed-p', ancho: 1060, titulo: esNueva ? 'Nueva rutina' : 'Editar rutina', html: '<div class="ed-g"><div class="ed-i"></div><div class="ed-d"></div></div>', montar: (p) => {
    const I = $('.ed-i', p), D = $('.ed-d', p);
    const pintaI = () => { I.innerHTML = `${campoPortada(r)}<div class="cp-form"><label>Nombre<input data-r="n" value="${esc(r.n)}" maxlength="40" placeholder="Ej.: Calistenia Upper B" data-foco></label><label>Descripción<input data-r="desc" value="${esc(r.desc)}" maxlength="90"></label><div class="g2"><label>Nivel<select data-r="nivel">${NIVELES.map((n, i) => `<option value="${i}"${i === r.nivel ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Entorno<select data-r="eq">${Object.entries(ENTORNOS).map(([k, n]) => `<option value="${k}"${k === r.eq ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Minutos<input type="number" min="5" max="240" data-r="min" value="${r.min}"></label><label>Días sugeridos<input data-r="dias" value="${esc(r.dias)}" maxlength="24" placeholder="L · J"></label></div></div>
      <div class="fila fin">${esNueva ? '' : '<button class="chip" data-a="borrar">Eliminar</button>'}<span class="hueco"></span><button class="btn prim" data-a="guardar">Guardar rutina</button></div>${r.aviso ? `<p class="nota">${esc(r.aviso)}</p>` : ''}`; cargarPortadas(I); };
    const calHTML = () => `<details class="ed-cal"${calA ? ' open' : ''}><summary><b>Calentamiento / Postura</b><span class="nota">${r.cal.length ? `${r.cal.length} ${pl(r.cal.length, 'ejercicio', 'ejercicios')}, aparte del conteo` : 'De 1 a 3 ejercicios cortos, aparte del conteo'}</span></summary>${r.cal.map((c, i) => `<div class="ed-ci" data-c="${i}">${miniPalito(EJ[c.id])}<b>${esc(EJ[c.id].n)}</b><label><input type="number" min="1" max="5" data-k="s" value="${c.s}" aria-label="Series"> ×</label><label><input type="number" min="1" max="90" data-k="r" value="${c.r}" aria-label="Repeticiones"></label><select data-k="en" aria-label="Cuándo"><option value="ini"${c.en === 'ini' ? ' selected' : ''}>Al inicio</option><option value="fin"${c.en === 'fin' ? ' selected' : ''}>Al final</option></select><button class="x" data-a="calx" aria-label="Quitar ${esc(EJ[c.id].n)}">${ic('x')}</button></div>`).join('')}${r.cal.length < 3 ? `<div class="fila">${CAL_IDS.filter((x) => !r.cal.some((c) => c.id === x)).map((x) => `<button class="chip" data-cal="${x}">${ic('mas')}${esc(EJ[x].n)}</button>`).join('')}</div>` : ''}</details>`;
    const pintaD = () => {
      const E = etiquetas(r.ej);
      D.innerHTML = `<div class="cp-cab"><h3>Ejercicios · ${r.ej.length}</h3><span class="nota">~${minutosDe(r)} min estimados</span><span class="hueco"></span><button class="mini" data-a="reco">Recomendar ejercicio</button><button class="mini" data-a="busca" aria-expanded="${busca}">${busca ? 'Cerrar catálogo' : `${ic('mas')} Agregar`}</button></div>${busca ? `<div class="ed-ca">${cambia != null ? `<p class="nota">Elige con qué reemplazar «${esc(EJ[r.ej[cambia].id].n)}»</p>` : ''}${filtrosHTML()}<div class="ca-l"></div></div>` : ''}${calHTML()}
        <ol class="ed-l">${r.ej.map((x, i) => { const e = EJ[x.id], s2 = i && r.ej[i - 1].ss; return `<li data-i="${i}" class="${x.ss ? 'ss1' : s2 ? 'ss2' : ''}">${miniPalito(e)}<div class="ed-n"><b>${E[i] ? `<em>${E[i]}</em> ` : ''}${esc(e.n)}</b><span class="fila"><label><input type="number" min="1" max="12" data-x="s" value="${x.s}" aria-label="Series"> series</label><label><input type="number" min="1" max="200" data-x="r" value="${x.r}" aria-label="Repeticiones"> reps</label>${usaKg(e) ? `<label><input type="number" min="0" max="400" step="0.5" data-x="kg" value="${x.kg ?? ''}" aria-label="Kilos"> kg</label>` : '<span class="nota">peso corporal</span>'}${x.ss ? '<span class="nota">sigue sin pausa</span>' : `<label class="ed-de">${selDescanso(x.d, 'data-x="d"')} descanso</label>`}</span></div><div class="ed-b"><button class="x" data-a="ss" aria-pressed="${!!x.ss}" aria-label="${x.ss ? 'Separar la superserie' : `Superserie: unir ${esc(e.n)} con el siguiente`}" title="${x.ss ? 'Separar la superserie' : 'Superserie con el siguiente'}"${x.ss || puedeUnir(r.ej, i) ? '' : ' disabled'}>${ic('enlace')}</button><button class="x" data-m="-1" aria-label="Subir"${i ? '' : ' disabled'}>${ic('arriba')}</button><button class="x" data-m="1" aria-label="Bajar"${i < r.ej.length - 1 ? '' : ' disabled'}>${ic('abajo')}</button><button class="x" data-a="cambiar" aria-label="Reemplazar ${esc(e.n)}" title="Reemplazar">${ic('repetir')}</button><button class="x" data-a="quitar" aria-label="Quitar ${esc(e.n)}">${ic('x')}</button></div></li>`; }).join('')}</ol>`;
      $('.ed-cal', D).addEventListener('toggle', (e) => { calA = e.target.open; });
      if (busca) { const L = $('.ca-l', D), pi = () => { L.innerHTML = filtrar(F).map((e) => filaEj(e, 'data-pon', cambia != null ? 'Elegir' : 'Agregar')).join('') || '<p class="nota">Nada con esos filtros.</p>'; }; conectarFiltros(D, pi, F); if (cambia != null) { F.m = EJ[r.ej[cambia].id].m[0]; $('[data-f="m"]', D).value = F.m; } pi(); }
    };
    pintaI(); pintaD(); conectarPortada(p, r, pintaI);
    I.addEventListener('input', (e) => { const k = e.target.dataset.r; if (k) r[k] = ['nivel', 'min'].includes(k) ? +e.target.value : e.target.value; });
    D.addEventListener('change', (e) => {
      const q = e.target.dataset.k; if (q) { const c = r.cal[+e.target.closest('[data-c]').dataset.c]; c[q] = q === 'en' ? e.target.value : clamp(+e.target.value || 1, 1, q === 's' ? 5 : 90); return; }
      const k = e.target.dataset.x; if (!k) return; const x = r.ej[+e.target.closest('li').dataset.i]; x[k] = k === 'kg' && e.target.value === '' ? null : Math.max(k === 'kg' || k === 'd' ? 0 : 1, +e.target.value || 0); $('.cp-cab .nota', D).textContent = `~${minutosDe(r)} min estimados`;
    });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const li = b.closest('.ed-l li'), i = li ? +li.dataset.i : -1;
      if (b.dataset.pon) { e.stopPropagation(); const x = EJ[b.dataset.pon]; if (cambia != null) { r.ej[cambia] = { ...r.ej[cambia], id: x.id, kg: usaKg(x) ? r.ej[cambia].kg ?? kgIni(x.id, r.nivel) : null }; cambia = null; busca = false; } else r.ej.push(e4(x.id, x.s, x.r, kgIni(x.id, r.nivel))); pintaD(); }
      else if (b.dataset.cal) { const x = EJ[b.dataset.cal]; r.cal.push({ id: x.id, s: 1, r: Math.min(x.r, 30), en: x.eq.includes('V') && r.cal.length ? 'fin' : 'ini' }); calA = true; pintaD(); }
      else if (b.dataset.a === 'calx') { r.cal.splice(+b.closest('[data-c]').dataset.c, 1); pintaD(); }
      else if (b.dataset.a === 'ss') { unir(r.ej, i); pintaD(); const f = $(`.ed-l [data-i="${i}"] [data-a="ss"]`, D); if (f) f.focus({ preventScroll: true }); }
      else if (b.dataset.m) {   // al mover, una superserie se conserva solo si las dos siguen juntas
        const j = i + +b.dataset.m, a = Math.min(i, j), par = r.ej[a].ss, L = r.ej; if (!par) [a - 1, a + 1].forEach((q) => { if (L[q] && L[q].ss) unir(L, q); });
        const d = L[a + 1].d; [L[a], L[a + 1]] = [L[a + 1], L[a]]; if (par) { delete L[a + 1].ss; L[a].ss = true; L[a].d = 0; L[a + 1].d = d || 60; } pintaD(); const f = $(`.ed-l [data-i="${j}"] [data-m="${b.dataset.m}"]`, D); if (f && !f.disabled) f.focus({ preventScroll: true });
      }
      else if (b.dataset.a === 'quitar') { if (r.ej[i].ss) unir(r.ej, i); if (i && r.ej[i - 1].ss) unir(r.ej, i - 1); r.ej.splice(i, 1); pintaD(); }
      else if (b.dataset.a === 'cambiar') { cambia = i; busca = true; pintaD(); $('.ca-q', D).focus(); }
      else if (b.dataset.a === 'busca') { busca = !busca; cambia = null; pintaD(); }
      else if (b.dataset.a === 'reco') {   // el grupo muscular que menos aparece, con el equipo de la rutina
        const cuenta = Object.keys(MUSCULOS).filter((m) => m !== 'fb').map((m) => [m, r.ej.filter((x) => EJ[x.id].m.includes(m)).length]), foco = [...new Set(r.ej.flatMap((x) => EJ[x.id].m))], pool = cuenta.filter(([m]) => !foco.length || foco.includes(m)).sort((a, c) => a[1] - c[1]);
        const x = pool.map(([m]) => recomendar({ m, eq: r.eq, dif: r.nivel, sin: r.ej.map((q) => q.id) })[0]).find(Boolean); if (!x) { avisar('No encontré otro ejercicio con ese equipo'); return; } r.ej.push(e4(x.id, x.s, x.r, kgIni(x.id, r.nivel))); pintaD(); avisar(`${x.n}: suma ${MUSCULOS[x.m[0]].toLowerCase()} con lo que tienes`);
      }
      else if (b.dataset.a === 'borrar') { cerrarPanel(); borrarRutina(r.id); }
      else if (b.dataset.a === 'guardar') { if (!r.n.trim()) { $('[data-r="n"]', p).focus(); avisar('Ponle un nombre a la rutina'); return; } if (!r.ej.length) { avisar('Agrega al menos un ejercicio'); return; } delete r.aviso; if (!r.cal.length) delete r.cal; limpiaSS(r.ej); r.min = clamp(r.min || 45, 5, 240); cerrarPanel(); conDeshacer(`«${r.n}» guardada`, () => { const j = C().rutinas.findIndex((x) => x.id === r.id); if (j >= 0) C().rutinas[j] = r; else C().rutinas.unshift(r); }); }
    });
  } });
}

/* ---------- generador: pregunta 5 cosas y arma una rutina editable ----------
   Con servidor: POST /coach { tipo: 'rutina', ... }. Sin servidor: reglas locales con el catálogo. */
const aiRutinas = {
  local({ nivel, eq, dias: nd, foco, min }) {
    const n = clamp(Math.round(min / 9), 3, 9), usados = [], M = foco.length ? foco : ['pe', 'es', 'cu', 'gl', 'co', 'ho']; let i = 0, vuelta = 0;
    while (usados.length < n && vuelta < 60) { const x = recomendar({ m: M[i % M.length], eq, dif: Math.min(nivel, 3), sin: usados }).filter((e) => e.dif <= nivel + (vuelta > 12 ? 1 : 0))[0]; if (x) usados.push(x.id); i++; vuelta++; }
    if (usados.length < n) recomendar({ eq, dif: nivel, sin: usados }).slice(0, n - usados.length).forEach((x) => usados.push(x.id));
    const S0 = [3, 4, 4, 5][nivel], nom = foco.length && foco.length < 4 ? foco.map((m) => MUSCULOS[m]).join(' y ') : 'Cuerpo completo';
    return rutinaNueva({ n: `${nom} · ${NIVELES[nivel]}`, desc: `${nd} ${pl(nd, 'día', 'días')} por semana, ${ENTORNOS[eq].toLowerCase()}.`, nivel, eq, min, dias: `${nd} por semana`, ej: usados.map((id) => { const e = EJ[id], an = anteriorDe(id); return e4(id, e.s === 1 ? 1 : S0, Math.round(e.r * [.85, 1, 1, 1.1][nivel]), usaKg(e) ? (an && an.s[0].kg) || [8, 14, 24, 36][nivel] : null, [90, 90, 120, 150][nivel]); }) });
  },
  async generar(o) { if (SERVICIOS.base) { try { const r = await SERVICIOS.pedir('/coach', { tipo: 'rutina', ...o, catalogo: EJERCICIOS.map((e) => e.id) }); if (r && r.rutina) { r.rutina.ej = r.rutina.ej.filter((x) => EJ[x.id]); return rutinaNueva({ ...r.rutina, id: nid('ru') }); } } catch (e) { /* sigue local */ } } const r = this.local(o); r.aviso = 'Propuesta armada en este equipo con el catálogo; el servidor de IA no está conectado. Puedes cambiar todo antes de guardar.'; return r; },
};
function abrirGenerador(ancla) {
  const o = { nivel: 1, eq: 'C', dias: 3, foco: [], min: 45 }, g = (k, L) => `<div class="fila" role="group" aria-label="${k}">${L.map(([v, t]) => `<button type="button" class="chip" data-g="${k}" data-v="${v}" aria-pressed="${Array.isArray(o[k]) ? o[k].includes(v) : String(o[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  const html = () => `<div class="ge"><h3>Nivel</h3>${g('nivel', NIVELES.map((n, i) => [i, n]))}<h3>Entorno</h3>${g('eq', Object.entries(ENTORNOS))}<h3>Días por semana</h3>${g('dias', [1, 2, 3, 4, 5, 6].map((n) => [n, n]))}<h3>Músculos foco <span class="nota">vacío = cuerpo completo</span></h3>${g('foco', Object.entries(MUSCULOS).filter(([k]) => k !== 'fb'))}<h3>Duración</h3>${g('min', [[20, '20 min'], [30, '30'], [45, '45'], [60, '60'], [75, '75']])}</div><div class="fila fin"><button class="btn prim" data-ok>Armar rutina</button></div>`;
  abrirPanel({ ancla, ancho: 520, titulo: 'Generar rutina con IA', html: html(), montar: (p) => p.addEventListener('click', async (e) => { const b = e.target.closest('[data-g]'); if (b) { const k = b.dataset.g, v = b.dataset.v; if (k === 'foco') o.foco = o.foco.includes(v) ? o.foco.filter((x) => x !== v) : [...o.foco, v]; else o[k] = k === 'eq' ? v : +v; const f = `[data-g="${k}"][data-v="${v}"]`; $('.p-cuerpo', p).innerHTML = html(); $(f, p).focus(); return; } if (e.target.closest('[data-ok]')) { e.target.closest('[data-ok]').disabled = true; const r = await aiRutinas.generar(o); cerrarPanel(true); editarRutina(r, true); } }) });
}

/* ---------- sesión en vivo ---------- */
const ESFUERZO = (n) => (n <= 3 ? 'Fácil' : n <= 6 ? 'Justo' : n <= 8 ? 'Exigente' : 'Al límite');
let DESC = null;   // descanso en marcha { fin, total, sigue }
function abrirSesion(id) {
  const r = rutina(id); if (!r) return; if (panel) cerrarPanel(true); const av = $('.aviso'); if (av) av.remove();   // un «Deshacer» de otra sesión ya no corresponde
  if (C().pausada && C().pausada.rid === id) { C().enCurso = C().pausada; delete C().pausada; guardar(); avisar('Retomaste la sesión en pausa'); }
  if (!C().enCurso || C().enCurso.rid !== id) { C().enCurso = { rid: id, n: r.n, t0: Date.now(), k: VER, rpe: 0, nota: '', ...(r.cal && r.cal.length ? { cal: r.cal.map((c) => ({ ...c, ok: false })) } : {}), ej: r.ej.map((x) => { const a = anteriorDe(x.id); return { id: x.id, d: x.d, ...(x.ss ? { ss: true } : {}), r0: x.r, pc: !usaKg(EJ[x.id]) || x.kg == null, s: Array.from({ length: x.s }, (_, i) => ({ r: x.r, kg: x.kg ?? (a && a.s[i] ? a.s[i].kg : null), ok: false })) }; }) }; guardar(); }
  if (PEST !== 'cuerpo') mostrarPestana('cuerpo'); if (SUB === 'rutinas') VISTAS.rutinas.pintar(); else irSub('rutinas'); $('#cuerpo').scrollTop = 0; if (movil()) scrollTo(0, 0);
}
/* sobrecarga progresiva: qué intentar hoy según la sesión anterior y lo que costó (RPE) */
function pistaDe(e) {
  const a = anteriorDe(e.id); if (!a || !a.s.length) return null; const x = EJ[e.id], R = a.s.map((q) => q.r), lo = Math.min(...R), hi = Math.max(...R), n = a.s.length, kg = e.pc ? null : a.s[0].kg, paso = ESTATICO.includes(x.id) ? 5 : 1, meta = e.r0 || e.s[0].r;
  let r = hi, k = kg, v = 'Iguala'; if (a.rpe >= 9) { r = lo; v = 'Repite'; } else if (a.rpe && a.rpe <= 7) { v = 'Prueba'; if (kg != null && lo >= meta) { k = kg + (x.carga === 'barra' ? 2.5 : 1); r = meta; } else r = lo + paso; }
  return { ult: `Últ: ${n}×${lo === hi ? lo : `${lo}–${hi}`} ${kgT(kg)}${a.rpe ? ` · RPE ${a.rpe}` : ''}`, prueba: `${v} ${e.s.length}×${r}${k != null ? ` · ${kgF(k)} kg` : ''}`, r, kg: k, s: a.s };
}
function ejSesion(s, i, E, abiertos) {
  const e = s.ej[i], x = EJ[e.id], p = pistaDe(e), ab = abiertos.has(String(i)), s2 = i && s.ej[i - 1].ss;
  return `<article class="cp-s se-e${ab ? ' abierto' : ''}" data-i="${i}"><header><button class="se-v" data-cp="se-ver" data-i="${i}" data-fk="sv${i}" aria-expanded="${ab}" aria-label="Ver la demostración de ${esc(x.n)}">${miniPalito(x)}</button><div><b>${E[i] ? `<em>${E[i]}</em> ` : ''}${esc(x.n)}</b>${p ? `<span class="se-pi">${p.ult} <button data-cp="se-pista" data-i="${i}" data-fk="pi${i}" title="Poner estos números en las series que faltan">${p.prueba}</button></span>` : '<span class="nota">Primera vez: anota lo que hagas</span>'}</div></header><div class="se-de" ${ab ? '' : 'hidden'}></div>
    <ul>${e.s.map((q, j) => { const u = p && p.s[j]; return `<li class="${q.ok ? 'ok' : ''}"><span class="mono">${j + 1}</span><label class="st"><button type="button" data-cp="se-m" data-v="-1" data-c="r" data-i="${i}" data-j="${j}" aria-label="Una repetición menos">−</button><input type="number" inputmode="numeric" min="0" max="500" value="${q.r}" data-c="r" data-i="${i}" data-j="${j}" data-fk="r${i}-${j}" aria-label="Repeticiones, serie ${j + 1}"><button type="button" data-cp="se-m" data-v="1" data-c="r" data-i="${i}" data-j="${j}" aria-label="Una repetición más">+</button><small>reps</small></label>${e.pc ? '<span class="nota se-pcn">PC</span>' : `<label class="st"><button type="button" data-cp="se-m" data-v="-2.5" data-c="kg" data-i="${i}" data-j="${j}" aria-label="2,5 kilos menos">−</button><input type="number" inputmode="decimal" min="0" max="500" step="0.5" value="${q.kg ?? ''}" data-c="kg" data-i="${i}" data-j="${j}" data-fk="k${i}-${j}" aria-label="Kilos, serie ${j + 1}"><button type="button" data-cp="se-m" data-v="2.5" data-c="kg" data-i="${i}" data-j="${j}" aria-label="2,5 kilos más">+</button><small>kg</small></label>`}<span class="se-an">${u ? `Últ. ${u.r}${u.kg != null ? `×${kgF(u.kg)}` : ''}` : ''}</span><button class="se-ok" data-cp="se-ok" data-i="${i}" data-j="${j}" data-fk="o${i}-${j}" aria-pressed="${q.ok}" aria-label="Serie ${j + 1} ${q.ok ? 'completada' : 'sin completar'}">${ic('ok')}</button></li>`; }).join('')}</ul>
    <footer><button class="mini" data-cp="se-mas" data-i="${i}" data-fk="sm${i}">${ic('mas')} Serie</button>${usaKg(x) ? `<button class="mini" data-cp="se-pc" data-i="${i}" data-fk="sp${i}" aria-pressed="${e.pc}" title="Peso corporal">PC</button>` : ''}${e.ss || puedeUnir(s.ej, i) ? `<button class="mini" data-cp="se-ss" data-i="${i}" data-fk="ss${i}" aria-pressed="${!!e.ss}">${ic('enlace')} ${e.ss ? 'Separar' : 'Superserie'}</button>` : ''}<span class="hueco"></span>${e.ss ? '<span class="nota">Sigue sin pausa</span>' : `<label class="se-dl">Descanso ${selDescanso(e.d, `data-d="${i}" data-fk="sd${i}"`)}</label>`}</footer></article>`;
}
const calSesion = (s, en, t) => { const L = (s.cal || []).map((c, i) => [c, i]).filter(([c]) => c.en === en), ok = L.filter(([c]) => c.ok).length; return L.length ? `<details class="cp-s se-ca"${ok < L.length ? ' open' : ''}><summary><b>${t}</b><span class="nota">${ok} de ${L.length} · no cuenta como serie</span></summary><div>${L.map(([c, i]) => `<button data-cp="se-cal" data-i="${i}" data-fk="ca${i}" aria-pressed="${c.ok}">${miniPalito(EJ[c.id])}<span><b>${esc(EJ[c.id].n)}</b><small>${cuantoTxt(c.id, c.s, c.r)}</small></span>${ic('ok')}</button>`).join('')}</div></details>` : ''; };
function pintarSesion() {
  const s = C().enCurso, el = $('#cp-rutinas .ses'); const tot = s.ej.reduce((a, e) => a + e.s.length, 0), ok = s.ej.reduce((a, e) => a + e.s.filter((x) => x.ok).length, 0), abiertos = new Set($$('.se-e.abierto', el).map((x) => x.dataset.i)), ae = document.activeElement, fk = ae && el.contains(ae) ? ae.dataset.fk : null, E = etiquetas(s.ej), H = [];
  for (let i = 0; i < s.ej.length; i++) if (s.ej[i].ss && s.ej[i + 1]) { H.push(`<section class="se-ss" aria-label="Superserie ${E[i][0]}"><p><b>Superserie ${E[i][0]}</b><span class="nota">Una serie de cada uno y ahí descansas</span></p>${ejSesion(s, i, E, abiertos)}${ejSesion(s, i + 1, E, abiertos)}</section>`); i++; } else H.push(ejSesion(s, i, E, abiertos));
  el.innerHTML = `<div class="cp-s se-cab"><button class="mini" data-cp="se-salir">${ic('iz')} Salir</button><div><h2>${esc(s.n)}</h2><span class="nota">Tus series quedan guardadas aunque salgas</span></div><span class="hueco"></span><p class="se-t"><b class="num" data-crono></b><small>tiempo</small></p><p class="se-t"><b class="num">${ok}/${tot}</b><small>series</small></p><button class="btn prim" data-cp="se-fin" data-fk="se-fin">Finalizar rutina</button><i class="se-p" style="--f:${tot ? ok / tot : 0}"></i></div>
    <div class="se-g"><div class="se-l">${calSesion(s, 'ini', 'Calentamiento')}${H.join('')}${calSesion(s, 'fin', 'Para terminar')}</div>
    <aside class="se-a"><div class="cp-s"><h3>Descanso</h3><p class="se-c"><b class="num" data-desc>0:00</b></p><i class="se-p" data-dp style="--f:0"></i><div class="fila">${[45, 60, 90, 120].map((n) => `<button class="mini" data-cp="se-desc" data-v="${n}">${n} s</button>`).join('')}<button class="mini" data-cp="se-desc" data-v="0">Parar</button></div></div>
      <div class="cp-s"><h3>¿Cuánto te costó?</h3><div class="rpe" role="radiogroup" aria-label="Esfuerzo percibido (RPE), de 1 a 10">${Array.from({ length: 10 }, (_, i) => `<button role="radio" aria-checked="${s.rpe === i + 1}" data-cp="se-rpe" data-v="${i + 1}" data-fk="rpe${i}" class="z${i < 3 ? 1 : i < 6 ? 2 : i < 8 ? 3 : 4}">${i + 1}</button>`).join('')}</div><p class="nota">${s.rpe ? `RPE ${s.rpe} · ${ESFUERZO(s.rpe)}` : 'Con este número la próxima sesión te dice si subir o repetir'}</p><label class="cp-form"><span>Nota de la sesión</span><textarea rows="3" maxlength="240" data-nota placeholder="Cómo te sentiste, qué subir la próxima">${esc(s.nota)}</textarea></label></div></aside></div>`;
  $$('.se-e.abierto', el).forEach((a) => new VisorPalitos($('.se-de', a), EJ[s.ej[+a.dataset.i].id]));
  el.onchange = (e) => { const c = e.target.dataset.c; if (c) { const q = s.ej[+e.target.dataset.i].s[+e.target.dataset.j]; q[c] = c === 'kg' && e.target.value === '' ? null : Math.max(0, +e.target.value || 0); guardar(); } if (e.target.dataset.d !== undefined) { s.ej[+e.target.dataset.d].d = +e.target.value; guardar(); } if (e.target.dataset.nota !== undefined) { s.nota = e.target.value; guardar(); } };
  if (fk) { const f = $(`[data-fk="${fk}"]`, el); if (f) f.focus({ preventScroll: true }); } crono();
}
const reloj = (seg0) => `${Math.floor(seg0 / 60)}:${String(Math.floor(seg0 % 60)).padStart(2, '0')}`;
/* el descanso flota sobre la página y sigue ahí aunque cambies de pestaña */
function flotante(q) {
  let f = $('.de-f'); if (!DESC) { if (f && !f.dataset.fin) f.remove(); return; }
  if (!f || f.dataset.fin) { if (f) f.remove(); f = document.createElement('div'); f.className = 'de-f'; f.setAttribute('role', 'timer'); f.setAttribute('aria-label', 'Descanso'); f.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="va" cx="22" cy="22" r="19" pathLength="1"/></svg><p><b class="num"></b><small></small></p><button data-cp="de-mas" data-v="-15" aria-label="15 segundos menos">−15</button><button data-cp="de-mas" data-v="15" aria-label="15 segundos más">+15</button><button class="de-s" data-cp="se-desc" data-v="0">Saltar</button>'; APP().append(f); if (!reducido()) f.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE }); }
  $('b', f).textContent = reloj(Math.ceil(q)); $('small', f).textContent = DESC.sigue || 'Descanso'; $('.va', f).style.strokeDashoffset = 1 - clamp(q / DESC.total, 0, 1);
}
function crono() {
  clearTimeout(crono.t); const s = C().enCurso, el = $('#cp-rutinas .ses'), ve = s && el && !el.hidden; if (!ve && !DESC) { flotante(0); return; }
  const q = DESC ? Math.max(0, (DESC.fin - Date.now()) / 1000) : 0;
  if (ve) { const c = $('[data-crono]', el); if (c) c.textContent = reloj((Date.now() - s.t0) / 1000); const d = $('[data-desc]', el); if (d) { d.textContent = reloj(Math.ceil(q)); $('[data-dp]', el).style.setProperty('--f', DESC && DESC.total ? q / DESC.total : 0); } }
  if (DESC && !q) { const sig = DESC.sigue; DESC = null; anunciar('Descanso terminado'); if (navigator.vibrate) navigator.vibrate(180); const f = $('.de-f'); if (f) { f.dataset.fin = '1'; $('b', f).textContent = 'Vamos'; $('small', f).textContent = sig || 'Siguiente serie'; $('.va', f).style.strokeDashoffset = 1; setTimeout(() => f.remove(), 2200); } } else flotante(q);
  crono.t = setTimeout(crono, 250);
}
function finalizarSesion(b) {
  const s = C().enCurso, hechas = s.ej.reduce((a, e) => a + e.s.filter((x) => x.ok).length, 0), min = clamp(Math.round((Date.now() - s.t0) / 60000), 0, 240), r = rutina(s.rid);
  if (!hechas) { avisar('Marca al menos una serie antes de finalizar'); return; }
  abrirPanel({ ancla: b, ancho: 400, titulo: 'Finalizar rutina', html: `<form class="cp-form"><p class="nota">${hechas} ${pl(hechas, 'serie hecha', 'series hechas')}${s.rpe ? ` · esfuerzo ${s.rpe}/10 (${ESFUERZO(s.rpe).toLowerCase()})` : ' · sin esfuerzo marcado'}</p><label>Minutos entrenados<input type="number" min="5" max="240" name="min" value="${min >= 10 ? min : r ? r.min : 45}" data-foco></label><p class="nota">Suma 1 a la racha, 1 disco y los minutos a la semana.</p><div class="fila fin"><button type="button" class="chip" data-des>Descartar sesión</button><button class="btn prim">Finalizar</button></div></form>`, montar: (p) => {
    $('[data-des]', p).addEventListener('click', () => { cerrarPanel(); DESC = null; flotante(0); conDeshacer('Sesión descartada', () => { delete C().enCurso; }); });
    $('form', p).addEventListener('submit', (e) => { e.preventDefault(); const m = clamp(+e.target.min.value || 45, 5, 240), ya = dia(s.k).tr === 'si'; cerrarPanel(true); DESC = null; flotante(0);
      conDeshacer(ya ? 'Sesión guardada' : `+1 racha · +1 disco · ${n0(total(s.k) + 1)} en total`, () => { const d = dia(s.k); d.tr = 'si'; d.min = ya ? Math.max(d.min || 0, m) : m; C().sesiones.push({ id: nid('se'), k: s.k, rid: s.rid, n: s.n, min: m, rpe: s.rpe, nota: s.nota, ej: s.ej.map((x) => ({ id: x.id, s: x.s.filter((q) => q.ok).map((q) => ({ r: q.r, kg: x.pc ? null : q.kg, ok: true })) })).filter((x) => x.s.length) }); delete C().enCurso; feedDuo('Completaste tu entreno · +40 pts', true); });
      irSub('hoy'); pintarCuerpo('montar');
      abrirPanel({ ancla: null, clase: 'centro', ancho: 380, titulo: 'Rutina completada', html: `<p>${esc(s.n)}: ${hechas} ${pl(hechas, "serie", "series")} en ${m} minutos. ${trio(s.k).completo ? 'Con esto cerraste el Trío de hoy.' : `Trío de hoy: ${trio(s.k).pts}/100.`}</p><div class="fila fin"><button class="chip" data-acc="cerrar">Ahora no</button><button class="btn prim" data-cp="subir-foto" data-foco>Subir foto de progreso</button></div>` });
    });
  } });
}
/* al marcar una serie: en superserie se pasa al compañero sin pausa; con las dos hechas, descansa */
function trasSerie(i, j) {
  const E = C().enCurso.ej, e = E[i], a = e.ss ? i : i && E[i - 1].ss ? i - 1 : -1, et = etiquetas(E), par = a < 0 ? null : E[a === i ? i + 1 : a];
  if (par && par.s[j] && !par.s[j].ok) { DESC = null; anunciar(`Sigue ${EJ[par.id].n}`); return; }
  const d = par ? Math.max(e.d || 0, par.d || 0) : e.d, L = a < 0 ? [i] : [a, a + 1], n = L.concat(E.map((_, q) => q).filter((q) => q > L[L.length - 1]), E.map((_, q) => q).filter((q) => q < L[0])).map((q) => [q, E[q].s.findIndex((x) => !x.ok)]).find(([, q]) => q >= 0);
  DESC = d && n ? { fin: Date.now() + d * 1000, total: d, sigue: `Sigue ${et[n[0]] ? `${et[n[0]]} ` : ''}${EJ[E[n[0]].id].n}, serie ${n[1] + 1}` } : null;
}
Object.assign(ACC, {
  'ru-nueva': () => editarRutina(rutinaNueva(), true), 'ru-editar': (b) => editarRutina(rutina(b.dataset.id)), 'ru-entrar': (b) => abrirSesion(b.dataset.id), 'ru-gen': (b) => abrirGenerador(b),
  'ru-ver': (b) => abrirVista(b.dataset.id), 'ru-menu': (b) => menuRutina(b), 'ru-hoy': (b) => activarHoy(b.dataset.id, !activaHoy(rutina(b.dataset.id))), 'ru-principal': (b) => fijarPrincipal(b.dataset.id),
  'ru-fav': (b) => { const r = rutina(b.dataset.id); r.fav = !r.fav; guardar(); VISTAS.rutinas.tarjetas(); if (!reducido()) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 220, easing: EASE }); },
  'ru-filtro': (b) => { RU.f = b.dataset.v; if (!RU.f) { RU.ej = null; RU.q = ''; } VISTAS.rutinas.tarjetas(true); }, 'ru-con': () => { RU.ej = null; VISTAS.rutinas.tarjetas(true); },
  'ru-lupa': () => { const q = $('.ru-q'), b = $('[data-cp="ru-lupa"]'); RU.busca = q.hidden; q.hidden = !RU.busca; b.setAttribute('aria-expanded', String(RU.busca)); if (RU.busca) q.focus(); else { q.value = RU.q = ''; b.focus({ preventScroll: true }); VISTAS.rutinas.tarjetas(); } },
  'ru-pre': (b) => abrirPredeterminadas(b, b.dataset.m || ''), 'ru-cat': () => abrirCatalogo(),
  'ej-ver': (b) => { if (b.closest('.ed-p')) { const li = b.closest('.ca-i'); let v = $('.visor', li); if (v) { v.remove(); return; } v = document.createElement('div'); li.append(v); new VisorPalitos(v, EJ[b.dataset.id]); } else if (CAT) CAT.ver(b.dataset.id); else abrirCatalogo(b.dataset.id); },
  'ru-dia': (b) => {
    const i = +b.dataset.i, k = b.dataset.k, fut = k > K_HOY || k < K_INI, act = C().semanaR[i], est = !fut ? dia(k).tr : null;
    abrirPanel({ ancla: b, ancho: 340, titulo: `${DIAS7[i]} ${fecha(k).getDate()}`, html: `<div class="cp-form"><label>Rutina de los ${DIAS7[i].toLowerCase()}<select data-rs data-foco><option value="">Sin rutina</option><option value="descanso"${act === 'descanso' ? ' selected' : ''}>Descanso</option>${C().rutinas.map((r) => `<option value="${r.id}"${act === r.id ? ' selected' : ''}>${esc(r.n)}</option>`).join('')}</select></label></div><h3>Estado</h3>${fut ? '<p class="nota">Se marca cuando llegue el día.</p>' : `<div class="fila" role="radiogroup" aria-label="Estado">${[['si', 'Completada'], ['descanso', 'Descanso'], ['', 'Pendiente']].map(([v, t]) => `<button class="chip" role="radio" data-es="${v}" aria-checked="${(est === 'si' || est === 'descanso' ? est : '') === v}">${t}</button>`).join('')}</div>`}`, montar: (p) => {
      $('[data-rs]', p).addEventListener('change', (e) => { cerrarPanel(); asignar(i, e.target.value); });
      p.addEventListener('click', (e) => { const q = e.target.closest('[data-es]'); if (!q) return; cerrarPanel(); const v = q.dataset.es, t = tocaEl(k); conDeshacer(v === 'si' ? `${DIAS7[i]} completado · ${n0(total(K_HOY) + (est === 'si' ? 0 : 1))} en total` : v ? `${DIAS7[i]}: descanso` : `${DIAS7[i]}: pendiente`, () => { const d = dia(k); d.tr = v || null; if (v === 'si' && !d.min) d.min = t.r ? t.r.min : 60; }); });
    } });
  },
  'se-salir': () => {
    const s = C().enCurso, vacia = !s.ej.some((e) => e.s.some((q) => q.ok)), otra = C().pausada; if (vacia && otra && otra.rid !== s.rid) { delete C().enCurso; DESC = null; flotante(0); guardar(); pintarCuerpo(); avisar(`Sigue en pausa «${otra.n}»`); return; }   // salir sin anotar nada no borra la que ya tenías en pausa
    C().pausada = s; delete C().enCurso; DESC = null; flotante(0); guardar(); pintarCuerpo(); avisar('Sesión en pausa', () => { C().enCurso = C().pausada; delete C().pausada; guardar(); pintarCuerpo(); }); },
  'se-fin': (b) => finalizarSesion(b), 'se-ok': (b) => { const i = +b.dataset.i, j = +b.dataset.j, q = C().enCurso.ej[i].s[j]; q.ok = !q.ok; if (q.ok) trasSerie(i, j); guardar(); pintarSesion(); },
  'se-m': (b) => { const q = C().enCurso.ej[+b.dataset.i].s[+b.dataset.j], c = b.dataset.c; q[c] = Math.max(0, (q[c] || 0) + +b.dataset.v); guardar(); const inp = $(`#cp-rutinas input[data-c="${c}"][data-i="${b.dataset.i}"][data-j="${b.dataset.j}"]`); inp.value = q[c]; },
  'se-mas': (b) => { const s = C().enCurso.ej[+b.dataset.i].s, u = s[s.length - 1] || { r: 10, kg: null }; s.push({ r: u.r, kg: u.kg, ok: false }); guardar(); pintarSesion(); },
  'se-pc': (b) => { const e = C().enCurso.ej[+b.dataset.i]; e.pc = !e.pc; guardar(); pintarSesion(); }, 'se-rpe': (b) => { C().enCurso.rpe = +b.dataset.v; guardar(); pintarSesion(); },
  'se-ss': (b) => { unir(C().enCurso.ej, +b.dataset.i); guardar(); pintarSesion(); }, 'se-cal': (b) => { const c = C().enCurso.cal[+b.dataset.i]; c.ok = !c.ok; guardar(); pintarSesion(); },
  'se-pista': (b) => { const e = C().enCurso.ej[+b.dataset.i], p = pistaDe(e); e.s.forEach((q) => { if (!q.ok) { q.r = p.r; if (!e.pc) q.kg = p.kg; } }); guardar(); pintarSesion(); anunciar(`${EJ[e.id].n}: ${p.prueba}`); },
  'se-desc': (b) => { const n = +b.dataset.v; DESC = n ? { fin: Date.now() + n * 1000, total: n } : null; crono(); }, 'de-mas': (b) => { if (!DESC) return; const v = +b.dataset.v; DESC.fin = Math.max(Date.now() + 1000, DESC.fin + v * 1000); DESC.total = Math.max(DESC.total, (DESC.fin - Date.now()) / 1000); crono(); },
  'se-ver': (b) => { const a = b.closest('.se-e'), d = $('.se-de', a), ab = d.hidden; a.classList.toggle('abierto', ab); d.hidden = !ab; b.setAttribute('aria-expanded', String(ab)); d.innerHTML = ''; if (ab) { const v = document.createElement('div'); d.append(v); new VisorPalitos(v, EJ[C().enCurso.ej[+b.dataset.i].id]); d.insertAdjacentHTML('beforeend', `<ol class="cues">${EJ[C().enCurso.ej[+b.dataset.i].id].cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>`); } },
  'subir-foto': () => { cerrarPanel(true); abrirBitacora('nuevo'); },
});
