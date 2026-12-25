'use strict';
/* ============================================================
   RUTINAS: calendario semanal, constructor, catálogo, generador y sesión en vivo
   rutina = { id, n, desc, nivel 0–3, eq, dias, min, img?, trazo, tono, ej: [{ id, s, r, kg|null, d }] }   (d = descanso en segundos)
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
/* última vez que se hizo un ejercicio (para «Anterior») */
function anteriorDe(ejId) { const s = C().sesiones.slice().sort((a, b) => b.k.localeCompare(a.k)).find((x) => x.ej.some((e) => e.id === ejId)); return s ? { k: s.k, s: s.ej.find((e) => e.id === ejId).s } : null; }
const kgT = (kg) => (kg == null ? 'PC' : `${kgF(kg)} kg`);
const FIL = { eq: '', m: '', dif: '', q: '' };

VISTAS.rutinas = {
  montar(el) {
    el.innerHTML = `<div class="ru-h"><section class="cp-s ru-cal" aria-label="Calendario semanal"><div class="cp-cab"><h2>Semana de rutinas</h2><span class="nota">Arrastra una rutina a un día, o tócalo para elegir</span><span class="hueco"></span><span class="nota ru-res"></span></div><div class="ru-7"></div></section>
      <div class="ru-2"><section class="cp-s ru-mis" aria-label="Mis rutinas"><div class="cp-cab"><h2>Mis rutinas</h2><span class="hueco"></span><button class="mini" data-cp="ru-gen" data-fk="ru-gen" aria-haspopup="dialog">Generar rutina con IA</button><button class="mini" data-cp="ru-nueva" data-fk="ru-nueva" aria-haspopup="dialog">${ic('mas')} Nueva</button></div><div class="ru-g"></div></section>
      <section class="cp-s ru-cat" aria-label="Catálogo de ejercicios"><div class="cp-cab"><h2>Catálogo</h2><span class="nota ca-n"></span></div>${filtrosHTML()}<div class="ca-l"></div></section></div></div><div class="ses" hidden></div>`;
    const cat = $('.ru-cat', el); conectarFiltros(cat, () => pintarCatalogo(cat));
    const g = $('.ru-g', el), s7 = $('.ru-7', el);
    g.addEventListener('dragstart', (e) => { const c = e.target.closest('[data-rid]'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.rid); e.dataTransfer.effectAllowed = 'copy'; s7.classList.add('recibe'); });
    g.addEventListener('dragend', () => { s7.classList.remove('recibe'); $$('.encima', s7).forEach((x) => x.classList.remove('encima')); });
    s7.addEventListener('dragover', (e) => { const d = e.target.closest('[data-i]'); if (!d) return; e.preventDefault(); $$('.encima', s7).forEach((x) => x !== d && x.classList.remove('encima')); d.classList.add('encima'); });
    s7.addEventListener('drop', (e) => { const d = e.target.closest('[data-i]'), id = e.dataTransfer.getData('text/plain'); if (!d || !rutina(id)) return; e.preventDefault(); asignar(+d.dataset.i, id); });
  },
  pintar() {
    const el = $('#cp-rutinas'), ses = C().enCurso; $('.ru-h', el).hidden = !!ses; $('.ses', el).hidden = !ses; if (ses) { pintarSesion(); return; }
    const ks = semDe(VER); let hechas = 0;
    $('.ru-7', el).innerHTML = ks.map((k, i) => { const t = tocaEl(k), x = k <= K_HOY && k >= K_INI ? dia(k).tr : null, est = x === 'si' ? 'Completada' : x === 'descanso' || t.descanso ? 'Descanso' : 'Pendiente'; if (x === 'si') hechas++; const ses1 = C().sesiones.find((s) => s.k === k); return `<button class="d7 e-${est.toLowerCase()}${k === K_HOY ? ' hoy' : ''}" data-cp="ru-dia" data-i="${i}" data-k="${k}" data-fk="d7-${i}" aria-haspopup="dialog" aria-label="${DIAS7[i]} ${fecha(k).getDate()}: ${t.r ? t.r.n : t.descanso ? 'descanso' : 'sin rutina'}, ${est.toLowerCase()}"><span class="d7-d">${L7[i]} <small>${fecha(k).getDate()}</small></span><b>${t.r ? esc(t.r.n) : t.descanso ? 'Descanso' : 'Sin rutina'}</b><span class="d7-e">${est}${x === 'si' ? ` · ${ses1 ? ses1.min : dia(k).min} min` : ''}</span></button>`; }).join('');
    $('.ru-res', el).textContent = `${hechas} ${pl(hechas, 'completada', 'completadas')} esta semana`;
    $('.ru-g', el).innerHTML = C().rutinas.map((r) => `<article class="tj" draggable="true" data-rid="${r.id}">${portadaHTML(r)}<div class="tj-b"><b>${esc(r.n)}</b><span class="nota">${NIVELES[r.nivel]} · ${ENTORNOS[r.eq]} · ${r.ej.length} ejercicios · ~${r.min} min</span><p class="nota tj-d">${esc(r.desc || '')}</p><div class="fila"><button class="btn prim" data-cp="ru-entrar" data-id="${r.id}" data-fk="re-${r.id}">${C().pausada && C().pausada.rid === r.id ? 'Seguir' : 'Entrar'}</button><button class="btn" data-cp="ru-editar" data-id="${r.id}" data-fk="rd-${r.id}" aria-haspopup="dialog">Editar</button></div></div></article>`).join('') || '<p class="nota">Aún no tienes rutinas. Crea una o pide una propuesta.</p>';
    cargarPortadas(el); pintarCatalogo($('.ru-cat', el));
  },
};
function asignar(i, v) { conDeshacer(v === 'descanso' ? `${DIAS7[i]}: descanso` : v ? `${DIAS7[i]}: ${rutina(v).n}` : `${DIAS7[i]} sin rutina`, () => { if (v) C().semanaR[i] = v; else delete C().semanaR[i]; }); }

/* ---------- catálogo con filtros (también se usa dentro del editor) ---------- */
function filtrosHTML() { return `<div class="ca-f"><input class="ca-q" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio"><select data-f="m" aria-label="Grupo muscular"><option value="">Todos los músculos</option>${Object.entries(MUSCULOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><select data-f="dif" aria-label="Dificultad"><option value="">Toda dificultad</option>${NIVELES.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select><div class="ca-e" role="group" aria-label="Entorno">${[['', 'Todos'], ...Object.entries(ENTORNOS)].map(([k, n]) => `<button type="button" class="chip" data-f-eq="${k}" aria-pressed="${k === ''}">${n}</button>`).join('')}</div></div>`; }
function conectarFiltros(raiz, al, F = FIL) {
  Object.assign(F, { eq: '', m: '', dif: '', q: '' });
  $('.ca-f', raiz).addEventListener('input', (e) => { if (e.target.dataset.f) F[e.target.dataset.f] = e.target.value; else F.q = e.target.value; al(); });
  $('.ca-e', raiz).addEventListener('click', (e) => { const b = e.target.closest('[data-f-eq]'); if (!b) return; F.eq = b.dataset.fEq; $$('[data-f-eq]', raiz).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); al(); });
}
const filtrar = (F = FIL) => { const q = sinTilde(F.q.trim()); return EJERCICIOS.filter((e) => (!F.eq || e.eq.includes(F.eq)) && (!F.m || e.m.includes(F.m)) && (F.dif === '' || e.dif === +F.dif) && (!q || sinTilde(e.n).includes(q) || e.m.some((m) => sinTilde(MUSCULOS[m]).includes(q)))); };
const filaEj = (e, accion, txt) => `<div class="ca-i"><button class="ca-a" data-cp="ej-ver" data-id="${e.id}" data-fk="ej-${e.id}" aria-haspopup="dialog">${miniPalito(e)}<span><b>${esc(e.n)}</b><small>${e.m.map((m) => MUSCULOS[m]).join(', ')} · ${NIVELES[e.dif]}</small></span></button>${accion ? `<button class="mini" ${accion}="${e.id}">${txt}</button>` : ''}</div>`;
function pintarCatalogo(raiz) { const L = filtrar(); $('.ca-n', raiz).textContent = `${L.length} de ${EJERCICIOS.length} ejercicios`; $('.ca-l', raiz).innerHTML = L.map((e) => filaEj(e)).join('') || '<p class="nota">Nada con esos filtros. Prueba con «Todos».</p>'; }
function abrirEjercicio(id, ancla) {
  const e = EJ[id], an = anteriorDe(id);
  abrirPanel({ ancla, clase: 'centro ej-p', ancho: 560, titulo: e.n, sub: `${e.m.map((m) => MUSCULOS[m]).join(' · ')} · ${NIVELES[e.dif]}`, html: `<div class="ej-g"><div class="ej-v"></div><div><h3>Postura</h3><ol class="cues">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol><p class="nota">${e.eq.map((q) => ENTORNOS[q]).join(' · ')} · sugerido ${e.s}×${e.r}</p>${an ? `<p class="nota">Última vez (${dm(an.k)}): ${an.s.map((s) => `${s.r}×${kgT(s.kg)}`).join(', ')}</p>` : ''}</div></div>
    <div class="fila fin"><label class="ej-s">Agregar a <select>${C().rutinas.map((r) => `<option value="${r.id}">${esc(r.n)}</option>`).join('')}</select></label><button class="btn prim" data-a>Agregar</button></div>`, montar: (p) => {
    new VisorPalitos($('.ej-v', p), e);
    $('[data-a]', p).addEventListener('click', () => { const r = $('select', p).value; if (!r) return; cerrarPanel(); conDeshacer(`${e.n} agregado a ${rutina(r).n}`, () => { rutina(r).ej.push(e4(e.id, e.s, e.r, usaKg(e) ? 10 : null)); }); });
  } });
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
function editarRutina(orig, esNueva) {
  const r = JSON.parse(JSON.stringify(orig)), F = { eq: '', m: '', dif: '', q: '' }; let busca = !r.ej.length, cambia = null;
  abrirPanel({ ancla: null, clase: 'centro ed-p', ancho: 1060, titulo: esNueva ? 'Nueva rutina' : 'Editar rutina', html: '<div class="ed-g"><div class="ed-i"></div><div class="ed-d"></div></div>', montar: (p) => {
    const I = $('.ed-i', p), D = $('.ed-d', p);
    const pintaI = () => { I.innerHTML = `${campoPortada(r)}<div class="cp-form"><label>Nombre<input data-r="n" value="${esc(r.n)}" maxlength="40" placeholder="Ej.: Calistenia Upper B" data-foco></label><label>Descripción<input data-r="desc" value="${esc(r.desc)}" maxlength="90"></label><div class="g2"><label>Nivel<select data-r="nivel">${NIVELES.map((n, i) => `<option value="${i}"${i === r.nivel ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Entorno<select data-r="eq">${Object.entries(ENTORNOS).map(([k, n]) => `<option value="${k}"${k === r.eq ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Minutos<input type="number" min="5" max="240" data-r="min" value="${r.min}"></label><label>Días sugeridos<input data-r="dias" value="${esc(r.dias)}" maxlength="24" placeholder="L · J"></label></div></div>
      <div class="fila fin">${esNueva ? '' : '<button class="chip" data-a="borrar">Eliminar</button>'}<span class="hueco"></span><button class="btn prim" data-a="guardar">Guardar rutina</button></div>${r.aviso ? `<p class="nota">${esc(r.aviso)}</p>` : ''}`; cargarPortadas(I); };
    const pintaD = () => {
      D.innerHTML = `<div class="cp-cab"><h3>Ejercicios · ${r.ej.length}</h3><span class="hueco"></span><button class="mini" data-a="reco">Recomendar ejercicio</button><button class="mini" data-a="busca" aria-expanded="${busca}">${busca ? 'Cerrar catálogo' : `${ic('mas')} Agregar`}</button></div>${busca ? `<div class="ed-ca">${cambia != null ? `<p class="nota">Elige con qué reemplazar «${esc(EJ[r.ej[cambia].id].n)}»</p>` : ''}${filtrosHTML()}<div class="ca-l"></div></div>` : ''}
        <ol class="ed-l">${r.ej.map((x, i) => { const e = EJ[x.id]; return `<li data-i="${i}">${miniPalito(e)}<div class="ed-n"><b>${esc(e.n)}</b><span class="fila"><label><input type="number" min="1" max="12" data-x="s" value="${x.s}" aria-label="Series"> series</label><label><input type="number" min="1" max="200" data-x="r" value="${x.r}" aria-label="Repeticiones"> reps</label>${usaKg(e) ? `<label><input type="number" min="0" max="400" step="0.5" data-x="kg" value="${x.kg ?? ''}" aria-label="Kilos"> kg</label>` : '<span class="nota">peso corporal</span>'}<label><input type="number" min="0" max="600" step="15" data-x="d" value="${x.d}" aria-label="Descanso"> s desc.</label></span></div><div class="ed-b"><button class="x" data-m="-1" aria-label="Subir"${i ? '' : ' disabled'}>${ic('arriba')}</button><button class="x" data-m="1" aria-label="Bajar"${i < r.ej.length - 1 ? '' : ' disabled'}>${ic('abajo')}</button><button class="x" data-a="cambiar" aria-label="Reemplazar ${esc(e.n)}" title="Reemplazar">${ic('repetir')}</button><button class="x" data-a="quitar" aria-label="Quitar ${esc(e.n)}">${ic('x')}</button></div></li>`; }).join('')}</ol>`;
      if (busca) { const L = $('.ca-l', D), pi = () => { L.innerHTML = filtrar(F).map((e) => filaEj(e, 'data-pon', cambia != null ? 'Elegir' : 'Agregar')).join('') || '<p class="nota">Nada con esos filtros.</p>'; }; conectarFiltros(D, pi, F); if (cambia != null) { F.m = EJ[r.ej[cambia].id].m[0]; $('[data-f="m"]', D).value = F.m; } pi(); }
    };
    pintaI(); pintaD(); conectarPortada(p, r, pintaI);
    I.addEventListener('input', (e) => { const k = e.target.dataset.r; if (k) r[k] = ['nivel', 'min'].includes(k) ? +e.target.value : e.target.value; });
    D.addEventListener('change', (e) => { const k = e.target.dataset.x; if (!k) return; const x = r.ej[+e.target.closest('li').dataset.i]; x[k] = k === 'kg' && e.target.value === '' ? null : Math.max(k === 'kg' || k === 'd' ? 0 : 1, +e.target.value || 0); });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const li = b.closest('.ed-l li'), i = li ? +li.dataset.i : -1;
      if (b.dataset.pon) { e.stopPropagation(); const x = EJ[b.dataset.pon]; if (cambia != null) { r.ej[cambia] = { ...r.ej[cambia], id: x.id, kg: usaKg(x) ? r.ej[cambia].kg ?? 10 : null }; cambia = null; busca = false; } else r.ej.push(e4(x.id, x.s, x.r, usaKg(x) ? 10 : null)); pintaD(); }
      else if (b.dataset.m) { const [x] = r.ej.splice(i, 1); r.ej.splice(i + +b.dataset.m, 0, x); pintaD(); }
      else if (b.dataset.a === 'quitar') { r.ej.splice(i, 1); pintaD(); }
      else if (b.dataset.a === 'cambiar') { cambia = i; busca = true; pintaD(); $('.ca-q', D).focus(); }
      else if (b.dataset.a === 'busca') { busca = !busca; cambia = null; pintaD(); }
      else if (b.dataset.a === 'reco') {   // el grupo muscular que menos aparece, con el equipo de la rutina
        const cuenta = Object.keys(MUSCULOS).filter((m) => m !== 'fb').map((m) => [m, r.ej.filter((x) => EJ[x.id].m.includes(m)).length]), foco = [...new Set(r.ej.flatMap((x) => EJ[x.id].m))], pool = cuenta.filter(([m]) => !foco.length || foco.includes(m)).sort((a, c) => a[1] - c[1]);
        const x = pool.map(([m]) => recomendar({ m, eq: r.eq, dif: r.nivel, sin: r.ej.map((q) => q.id) })[0]).find(Boolean); if (!x) { avisar('No encontré otro ejercicio con ese equipo'); return; } r.ej.push(e4(x.id, x.s, x.r, usaKg(x) ? 10 : null)); pintaD(); avisar(`${x.n}: suma ${MUSCULOS[x.m[0]].toLowerCase()} con lo que tienes`);
      }
      else if (b.dataset.a === 'borrar') { cerrarPanel(); conDeshacer(`«${orig.n}» eliminada`, () => { C().rutinas = C().rutinas.filter((x) => x.id !== r.id); Object.keys(C().semanaR).forEach((k) => { if (C().semanaR[k] === r.id) delete C().semanaR[k]; }); }); }
      else if (b.dataset.a === 'guardar') { if (!r.n.trim()) { $('[data-r="n"]', p).focus(); avisar('Ponle un nombre a la rutina'); return; } if (!r.ej.length) { avisar('Agrega al menos un ejercicio'); return; } delete r.aviso; r.min = clamp(r.min || 45, 5, 240); cerrarPanel(); conDeshacer(`«${r.n}» guardada`, () => { const j = C().rutinas.findIndex((x) => x.id === r.id); if (j >= 0) C().rutinas[j] = r; else C().rutinas.unshift(r); }); }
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
let DESC = null;   // cronómetro de descanso { fin, total }
function abrirSesion(id) {
  const r = rutina(id); if (!r) return; if (panel) cerrarPanel(true);
  if (C().pausada && C().pausada.rid === id) { C().enCurso = C().pausada; delete C().pausada; guardar(); avisar('Retomaste la sesión en pausa'); }
  if (!C().enCurso || C().enCurso.rid !== id) { C().enCurso = { rid: id, n: r.n, t0: Date.now(), k: VER, rpe: 0, nota: '', ej: r.ej.map((x) => { const a = anteriorDe(x.id); return { id: x.id, d: x.d, pc: !usaKg(EJ[x.id]) || x.kg == null, s: Array.from({ length: x.s }, (_, i) => ({ r: x.r, kg: x.kg ?? (a && a.s[i] ? a.s[i].kg : null), ok: false })) }; }) }; guardar(); }
  if (PEST !== 'cuerpo') mostrarPestana('cuerpo'); if (SUB === 'rutinas') VISTAS.rutinas.pintar(); else irSub('rutinas'); $('#cuerpo').scrollTop = 0; if (movil()) scrollTo(0, 0);
}
function pintarSesion() {
  const s = C().enCurso, el = $('#cp-rutinas .ses'); const tot = s.ej.reduce((a, e) => a + e.s.length, 0), ok = s.ej.reduce((a, e) => a + e.s.filter((x) => x.ok).length, 0), abiertos = new Set($$('.se-e.abierto', el).map((x) => x.dataset.i)), ae = document.activeElement, fk = ae && el.contains(ae) ? ae.dataset.fk : null;
  el.innerHTML = `<div class="cp-s se-cab"><button class="mini" data-cp="se-salir">${ic('iz')} Salir</button><div><h2>${esc(s.n)}</h2><span class="nota">Tus series quedan guardadas aunque salgas</span></div><span class="hueco"></span><p class="se-t"><b class="num" data-crono></b><small>tiempo</small></p><p class="se-t"><b class="num">${ok}/${tot}</b><small>series</small></p><button class="btn prim" data-cp="se-fin" data-fk="se-fin">Finalizar rutina</button><i class="se-p" style="--f:${tot ? ok / tot : 0}"></i></div>
    <div class="se-g"><div class="se-l">${s.ej.map((e, i) => { const x = EJ[e.id], a = anteriorDe(e.id); return `<article class="cp-s se-e${abiertos.has(String(i)) ? ' abierto' : ''}" data-i="${i}"><header><button class="se-v" data-cp="se-ver" data-i="${i}" data-fk="sv${i}" aria-expanded="${abiertos.has(String(i))}" aria-label="Ver la demostración de ${esc(x.n)}">${miniPalito(x)}</button><div><b>${esc(x.n)}</b><span class="nota">${a ? `Anterior (${dm(a.k)}): ${a.s.map((q) => `${q.r}×${kgT(q.kg)}`).join(' · ')}` : 'Primera vez'}</span></div><span class="hueco"></span>${usaKg(x) ? `<button class="mini" data-cp="se-pc" data-i="${i}" data-fk="sp${i}" aria-pressed="${e.pc}">PC</button>` : '<span class="nota">Peso corporal</span>'}</header><div class="se-de" ${abiertos.has(String(i)) ? '' : 'hidden'}></div>
        <ul>${e.s.map((q, j) => `<li class="${q.ok ? 'ok' : ''}"><span class="mono">${j + 1}</span><label class="st"><button type="button" data-cp="se-m" data-v="-1" data-c="r" data-i="${i}" data-j="${j}" aria-label="Una repetición menos">−</button><input type="number" inputmode="numeric" min="0" max="500" value="${q.r}" data-c="r" data-i="${i}" data-j="${j}" data-fk="r${i}-${j}" aria-label="Repeticiones, serie ${j + 1}"><button type="button" data-cp="se-m" data-v="1" data-c="r" data-i="${i}" data-j="${j}" aria-label="Una repetición más">+</button><small>reps</small></label>${e.pc ? '<span class="nota se-pcn">PC</span>' : `<label class="st"><button type="button" data-cp="se-m" data-v="-2.5" data-c="kg" data-i="${i}" data-j="${j}" aria-label="2,5 kilos menos">−</button><input type="number" inputmode="decimal" min="0" max="500" step="0.5" value="${q.kg ?? ''}" data-c="kg" data-i="${i}" data-j="${j}" data-fk="k${i}-${j}" aria-label="Kilos, serie ${j + 1}"><button type="button" data-cp="se-m" data-v="2.5" data-c="kg" data-i="${i}" data-j="${j}" aria-label="2,5 kilos más">+</button><small>kg</small></label>`}<button class="se-ok" data-cp="se-ok" data-i="${i}" data-j="${j}" data-fk="o${i}-${j}" aria-pressed="${q.ok}" aria-label="Serie ${j + 1} ${q.ok ? 'completada' : 'sin completar'}">${ic('ok')}</button></li>`).join('')}</ul><button class="mini" data-cp="se-mas" data-i="${i}">${ic('mas')} Serie</button></article>`; }).join('')}</div>
    <aside class="se-a"><div class="cp-s"><h3>Descanso</h3><p class="se-c"><b class="num" data-desc>0:00</b></p><i class="se-p" data-dp style="--f:0"></i><div class="fila">${[60, 90, 120, 180].map((n) => `<button class="mini" data-cp="se-desc" data-v="${n}">${n < 120 ? `${n} s` : `${n / 60} min`}</button>`).join('')}<button class="mini" data-cp="se-desc" data-v="0">Parar</button></div></div>
      <div class="cp-s"><h3>¿Cuánto te costó?</h3><div class="rpe" role="radiogroup" aria-label="Esfuerzo percibido, de 1 a 10">${Array.from({ length: 10 }, (_, i) => `<button role="radio" aria-checked="${s.rpe === i + 1}" data-cp="se-rpe" data-v="${i + 1}" data-fk="rpe${i}" class="z${i < 3 ? 1 : i < 6 ? 2 : i < 8 ? 3 : 4}">${i + 1}</button>`).join('')}</div><p class="nota">${s.rpe ? `${s.rpe} · ${ESFUERZO(s.rpe)}` : '1–3 Fácil · 4–6 Justo · 7–8 Exigente · 9–10 Al límite'}</p><label class="cp-form"><span>Nota de la sesión</span><textarea rows="3" maxlength="240" data-nota placeholder="Cómo te sentiste, qué subir la próxima">${esc(s.nota)}</textarea></label></div></aside></div>`;
  $$('.se-e.abierto', el).forEach((a) => new VisorPalitos($('.se-de', a), EJ[s.ej[+a.dataset.i].id]));
  el.onchange = (e) => { const c = e.target.dataset.c; if (c) { const q = s.ej[+e.target.dataset.i].s[+e.target.dataset.j]; q[c] = c === 'kg' && e.target.value === '' ? null : Math.max(0, +e.target.value || 0); guardar(); } if (e.target.dataset.nota !== undefined) { s.nota = e.target.value; guardar(); } };
  if (fk) { const f = $(`[data-fk="${fk}"]`, el); if (f) f.focus({ preventScroll: true }); } crono();
}
const reloj = (seg0) => `${Math.floor(seg0 / 60)}:${String(Math.floor(seg0 % 60)).padStart(2, '0')}`;
function crono() {
  clearTimeout(crono.t); const s = C().enCurso, el = $('#cp-rutinas .ses'); if (!s || !el || el.hidden) return;
  const c = $('[data-crono]', el); if (c) c.textContent = reloj((Date.now() - s.t0) / 1000);
  const d = $('[data-desc]', el), dp = $('[data-dp]', el); if (d) { const q = DESC ? Math.max(0, (DESC.fin - Date.now()) / 1000) : 0; d.textContent = reloj(Math.ceil(q)); dp.style.setProperty('--f', DESC && DESC.total ? q / DESC.total : 0); if (DESC && !q) { DESC = null; anunciar('Descanso terminado'); d.closest('.cp-s').classList.add('ya'); setTimeout(() => d.closest('.cp-s') && d.closest('.cp-s').classList.remove('ya'), 1600); } }
  crono.t = setTimeout(crono, 250);
}
function finalizarSesion(b) {
  const s = C().enCurso, hechas = s.ej.reduce((a, e) => a + e.s.filter((x) => x.ok).length, 0), min = clamp(Math.round((Date.now() - s.t0) / 60000), 0, 240), r = rutina(s.rid);
  if (!hechas) { avisar('Marca al menos una serie antes de finalizar'); return; }
  abrirPanel({ ancla: b, ancho: 400, titulo: 'Finalizar rutina', html: `<form class="cp-form"><p class="nota">${hechas} ${pl(hechas, 'serie hecha', 'series hechas')}${s.rpe ? ` · esfuerzo ${s.rpe}/10 (${ESFUERZO(s.rpe).toLowerCase()})` : ' · sin esfuerzo marcado'}</p><label>Minutos entrenados<input type="number" min="5" max="240" name="min" value="${min >= 10 ? min : r ? r.min : 45}" data-foco></label><p class="nota">Suma 1 a la racha, 1 disco y los minutos a la semana.</p><div class="fila fin"><button type="button" class="chip" data-des>Descartar sesión</button><button class="btn prim">Finalizar</button></div></form>`, montar: (p) => {
    $('[data-des]', p).addEventListener('click', () => { cerrarPanel(); conDeshacer('Sesión descartada', () => { delete C().enCurso; }); });
    $('form', p).addEventListener('submit', (e) => { e.preventDefault(); const m = clamp(+e.target.min.value || 45, 5, 240), ya = dia(s.k).tr === 'si'; cerrarPanel(true); DESC = null;
      conDeshacer(ya ? 'Sesión guardada' : `+1 racha · +1 disco · ${n0(total(s.k) + 1)} en total`, () => { const d = dia(s.k); d.tr = 'si'; d.min = ya ? Math.max(d.min || 0, m) : m; C().sesiones.push({ id: nid('se'), k: s.k, rid: s.rid, n: s.n, min: m, rpe: s.rpe, nota: s.nota, ej: s.ej.map((x) => ({ id: x.id, s: x.s.filter((q) => q.ok).map((q) => ({ r: q.r, kg: x.pc ? null : q.kg, ok: true })) })).filter((x) => x.s.length) }); delete C().enCurso; feedDuo('Completaste tu entreno · +40 pts', true); });
      irSub('hoy'); pintarCuerpo('montar');
      abrirPanel({ ancla: null, clase: 'centro', ancho: 380, titulo: 'Rutina completada', html: `<p>${esc(s.n)}: ${hechas} ${pl(hechas, "serie", "series")} en ${m} minutos. ${trio(s.k).completo ? 'Con esto cerraste el Trío de hoy.' : `Trío de hoy: ${trio(s.k).pts}/100.`}</p><div class="fila fin"><button class="chip" data-acc="cerrar">Ahora no</button><button class="btn prim" data-cp="subir-foto" data-foco>Subir foto de progreso</button></div>` });
    });
  } });
}
Object.assign(ACC, {
  'ru-nueva': () => editarRutina(rutinaNueva(), true), 'ru-editar': (b) => editarRutina(rutina(b.dataset.id)), 'ru-entrar': (b) => abrirSesion(b.dataset.id), 'ru-gen': (b) => abrirGenerador(b),
  'ej-ver': (b) => { if (b.closest('.ed-p')) { const li = b.closest('.ca-i'); let v = $('.visor', li); if (v) { v.remove(); return; } v = document.createElement('div'); li.append(v); new VisorPalitos(v, EJ[b.dataset.id]); } else abrirEjercicio(b.dataset.id, b); },
  'ru-dia': (b) => {
    const i = +b.dataset.i, k = b.dataset.k, fut = k > K_HOY || k < K_INI, act = C().semanaR[i], est = !fut ? dia(k).tr : null;
    abrirPanel({ ancla: b, ancho: 340, titulo: `${DIAS7[i]} ${fecha(k).getDate()}`, html: `<div class="cp-form"><label>Rutina de los ${DIAS7[i].toLowerCase()}<select data-rs data-foco><option value="">Sin rutina</option><option value="descanso"${act === 'descanso' ? ' selected' : ''}>Descanso</option>${C().rutinas.map((r) => `<option value="${r.id}"${act === r.id ? ' selected' : ''}>${esc(r.n)}</option>`).join('')}</select></label></div><h3>Estado</h3>${fut ? '<p class="nota">Se marca cuando llegue el día.</p>' : `<div class="fila" role="radiogroup" aria-label="Estado">${[['si', 'Completada'], ['descanso', 'Descanso'], ['', 'Pendiente']].map(([v, t]) => `<button class="chip" role="radio" data-es="${v}" aria-checked="${(est === 'si' || est === 'descanso' ? est : '') === v}">${t}</button>`).join('')}</div>`}`, montar: (p) => {
      $('[data-rs]', p).addEventListener('change', (e) => { cerrarPanel(); asignar(i, e.target.value); });
      p.addEventListener('click', (e) => { const q = e.target.closest('[data-es]'); if (!q) return; cerrarPanel(); const v = q.dataset.es, t = tocaEl(k); conDeshacer(v === 'si' ? `${DIAS7[i]} completado · ${n0(total(K_HOY) + (est === 'si' ? 0 : 1))} en total` : v ? `${DIAS7[i]}: descanso` : `${DIAS7[i]}: pendiente`, () => { const d = dia(k); d.tr = v || null; if (v === 'si' && !d.min) d.min = t.r ? t.r.min : 60; }); });
    } });
  },
  'se-salir': () => { const s = C().enCurso; C().pausada = s; delete C().enCurso; guardar(); pintarCuerpo(); avisar('Sesión en pausa', () => { C().enCurso = C().pausada; delete C().pausada; guardar(); pintarCuerpo(); }); },
  'se-fin': (b) => finalizarSesion(b), 'se-ok': (b) => { const e = C().enCurso.ej[+b.dataset.i], q = e.s[+b.dataset.j]; q.ok = !q.ok; if (q.ok && e.d) DESC = { fin: Date.now() + e.d * 1000, total: e.d }; guardar(); pintarSesion(); },
  'se-m': (b) => { const q = C().enCurso.ej[+b.dataset.i].s[+b.dataset.j], c = b.dataset.c; q[c] = Math.max(0, (q[c] || 0) + +b.dataset.v); guardar(); const inp = $(`#cp-rutinas input[data-c="${c}"][data-i="${b.dataset.i}"][data-j="${b.dataset.j}"]`); inp.value = q[c]; },
  'se-mas': (b) => { const s = C().enCurso.ej[+b.dataset.i].s, u = s[s.length - 1] || { r: 10, kg: null }; s.push({ r: u.r, kg: u.kg, ok: false }); guardar(); pintarSesion(); },
  'se-pc': (b) => { const e = C().enCurso.ej[+b.dataset.i]; e.pc = !e.pc; guardar(); pintarSesion(); }, 'se-rpe': (b) => { C().enCurso.rpe = +b.dataset.v; guardar(); pintarSesion(); },
  'se-desc': (b) => { const n = +b.dataset.v; DESC = n ? { fin: Date.now() + n * 1000, total: n } : null; crono(); },
  'se-ver': (b) => { const a = b.closest('.se-e'), d = $('.se-de', a), ab = d.hidden; a.classList.toggle('abierto', ab); d.hidden = !ab; b.setAttribute('aria-expanded', String(ab)); d.innerHTML = ''; if (ab) { const v = document.createElement('div'); d.append(v); new VisorPalitos(v, EJ[C().enCurso.ej[+b.dataset.i].id]); d.insertAdjacentHTML('beforeend', `<ol class="cues">${EJ[C().enCurso.ej[+b.dataset.i].id].cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>`); } },
  'subir-foto': () => { cerrarPanel(true); abrirBitacora('nuevo'); },
});
