'use strict';
/* ============================================================
   ENTRENAMIENTO (barra con discos, rutina del día y semana) y PESO CORPORAL (la regla va siempre a la vista en la tarjeta)
   ============================================================ */
const htmlFuerza = () => `
    <section class="cp-s cp-fue" id="m1" aria-label="Entrenamiento">
      <div class="cp-cab"><h2>Entrenamiento</h2><span class="nota fu-to"></span><span class="hueco"></span><button class="mini" data-acc="fotos" data-fk="fotos" aria-haspopup="dialog">${ic('imagen')} Fotos</button><button class="mini" data-cp="poster" data-fk="poster" aria-haspopup="dialog">Póster semanal</button></div>
      <div class="fu-1"><div class="fu-r"><p class="fu-n"><b class="num"></b><span></span></p><p class="nota fu-re">1 día entrenado = +1 disco</p></div><svg class="bar-svg" viewBox="82 8 556 110" preserveAspectRatio="xMidYMid meet" role="img"></svg></div>
      <ul class="fu-ley" aria-label="Niveles de disco">${[['negro', 'Mate', '1–6 d'], ['verde', 'Verde', '7–29 d'], ['ambar', 'Ámbar', '30–99 d'], ['oro', 'Dorado', '100+ d']].map(([k, n, r]) => `<li data-n="${k}"><i></i>${n} <span>${r}</span></li>`).join('')}</ul>
      <button class="fu-b" data-cp="rut" data-fk="rut" aria-haspopup="dialog" aria-expanded="false"><span class="fu-fl" aria-hidden="true"></span><span class="fu-h"><b class="fu-hn"></b><span class="nota fu-hd"></span></span><span class="fu-ve" aria-hidden="true"></span></button>
      <div class="fu-ot" role="group" aria-label="Otras rutinas activas en Hoy" hidden></div>
      <div class="fu-a"><button class="btn prim" data-cp="abrir-hoy" data-fk="abrir-hoy"></button><button class="btn montar" data-cp="completar" data-fk="completar"></button><button class="btn chip-frio" data-cp="descanso" data-fk="descanso">Descanso</button><button class="btn fu-br" data-cp="brasa" data-fk="brasa">Brasa 2:00</button></div>
      <div class="fu-s"><div class="rack" role="group" aria-label="Entrenamientos de la semana"></div><p class="fu-mi"><b class="num"></b><small>min</small></p><div class="nav"><button data-cp="sem1" data-v="-1" data-fk="sem1a" aria-label="Semana anterior">${ic('iz')}</button><span class="nota sem1-t"></span><button data-cp="sem1" data-v="1" data-fk="sem1b" aria-label="Semana siguiente">${ic('de')}</button></div></div>
    </section>${htmlRutina()}`;
const htmlPeso = () => `<section class="hy cp-pes" id="m6" aria-label="Peso corporal">${hyCab('Peso', 'pes')}<div class="pe-f"><p class="pe-n"><b class="num p6-n"></b><small>kg</small></p><div class="pe-t"><span class="dpill"></span><div class="tend6" role="img"><svg aria-hidden="true"></svg></div></div></div><div class="regla" role="slider" tabindex="0" aria-label="Peso en kilos" aria-valuemin="30" aria-valuemax="250" data-fk="peso-regla"><svg aria-hidden="true"></svg><span class="lupa" aria-hidden="true"></span></div><div class="pe-pie"><p class="nota pe-p"></p><button class="mini" data-cp="peso-ed" data-fk="peso-ed">Editar</button><div class="pe-ac" hidden><button class="mini" data-pe="-0.1" aria-label="Restar 0,1 kg">−0,1</button><button class="mini" data-pe="0.1" aria-label="Sumar 0,1 kg">+0,1</button><span class="hueco"></span><button class="mini ok" data-pe="ok">Guardar</button></div></div></section>`;
let M1sem = null, M1firma = '';

function montarFuerza(el) {
  $('.bar-svg', el).addEventListener('pointerdown', () => { if (!reducido()) $('#m1 .bar-juego').animate([{ transform: 'none' }, { transform: 'scale(.97)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(-1px)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); });
  RT.fija = new TableroRutina($('#rut .rt', el), true); if (ro) ro.observe($('#rut', el));
}
function pintarFuerza(q) {
  const M = $('#m1'); if (!M) return; M1sem = M1sem || lunes(VER);
  const r = racha(), d = dia(), hoy = VER === K_HOY, antesF = M1firma, br = esBrasa(VER);
  $('.fu-n b', M).textContent = r.n; $('.fu-n span', M).textContent = pl(r.n, 'disco', 'discos'); $('.fu-r', M).classList.toggle('pausa', r.pausa);
  $('.fu-to', M).textContent = r.pausa ? 'Barra en pausa: tus discos siguen' : d.tr === 'descanso' ? 'Descanso: tus discos siguen' : br && d.tr !== 'si' ? 'Brasa: salva la racha, sin disco' : `${n0(total())} en total`;
  const nivel = r.n >= 100 ? 'oro' : r.n >= 30 ? 'ambar' : r.n >= 7 ? 'verde' : 'negro'; $$('.fu-ley li', M).forEach((l) => l.classList.toggle('on', l.dataset.n === nivel && r.n > 0));
  const svg = $('.bar-svg', M), g = barraSVG(), giroA = +(svg.dataset.giro || 0);
  svg.innerHTML = g.html; svg.dataset.giro = g.giro; svg.setAttribute('aria-label', $('title', svg).textContent); M1firma = g.mio.join();
  if (!reducido()) { if (giroA !== g.giro) $('.bar-todo', M).animate([{ transform: `rotate(${giroA}deg)` }, { transform: `rotate(${g.giro}deg)` }], { duration: 700, easing: 'cubic-bezier(.25,.9,.25,1)' }); if (q === 'montar') montaje(antesF.split(',').filter(Boolean), g.mio); }
  /* lo que toca hoy según el calendario semanal */
  const t = tocaEl(VER), hecho = d.tr === 'si', ses = t.r && C().sesiones.find((s) => s.k === VER && s.rid === t.r.id);
  $('.fu-hn', M).textContent = t.r ? t.r.n : t.descanso ? 'Descanso programado' : 'Sin rutina asignada'; $('.fu-hd', M).textContent = hecho && ses ? `Hecha · ${ses.min} min · esfuerzo ${ses.rpe || '—'}/10` : t.r ? `${hoy ? 'Hoy' : `${DSEM[fecha(VER).getDay()]} ${fecha(VER).getDate()}`} · ${t.r.ej.length} ${pl(t.r.ej.length, 'ejercicio', 'ejercicios')} · ~${t.r.min} min${t.fija ? ' · fijada por ti' : ''}` : t.descanso ? 'La racha no se corta' : 'Activa una desde Rutinas';
  const fb = $('.fu-b', M); fb.disabled = !t.r; $('.fu-fl', fb).textContent = t.r ? t.r.ej.length : '–'; $('.fu-ve', fb).innerHTML = t.r ? C().rutFija ? `${PIN} Fijada` : `Ver rutina ${ic('de')}` : ''; pintarRutina();
  const ab = $('[data-cp="abrir-hoy"]', M); ab.textContent = t.r ? 'Empezar rutina' : hoy ? 'Elegir o activar rutina' : 'Elegir rutina'; pintarOtras(M, t); const co = $('.montar', M); co.classList.toggle('hecho', hecho); co.innerHTML = hecho ? `${ic('ok')} Completada` : 'Completar'; co.title = hecho ? 'Editar el entrenamiento de ese día' : 'Suma 1 a la racha y 1 disco'; $('.chip-frio', M).setAttribute('aria-pressed', String(d.tr === 'descanso')); const bb = $('.fu-br', M); bb.hidden = !hoy || hecho; bb.setAttribute('aria-pressed', String(br)); bb.title = 'Si hoy no alcanzas a entrenar: 2 minutos salvan la racha, sin sumar disco';
  /* semana: una ranura por día, una placa cada 15 min */
  const ks = semDe(M1sem); $('.rack', M).innerHTML = ks.map((k, i) => { const fut = k > K_HOY, x = k >= K_INI && !fut ? dia(k) : null, tr = x ? x.tr : null, min = tr === 'si' ? x.min : 0, nb = Math.min(6, Math.ceil(min / 15)); const bv = tr !== 'si' && x && esBrasa(k), est = fut ? 'fut' : tr === 'si' ? 'si' : bv ? 'brasa' : tr === 'descanso' ? 'descanso' : k < K_HOY ? 'no' : '', txt = fut ? 'por venir' : tr === 'si' ? `entrenado, ${min} minutos` : bv ? 'Brasa, 2 minutos' : tr === 'descanso' ? 'descanso' : k === K_HOY ? 'pendiente' : 'sin entrenar'; return `<button class="slot ${est}${k === VER ? ' hoy' : ''}" data-cp="slot" data-k="${k}" data-fk="slot${i}" ${fut || k < K_INI ? 'disabled' : ''} aria-label="${DSEM[fecha(k).getDay()]} ${fecha(k).getDate()}: ${txt}"><span class="placas">${'<i></i>'.repeat(nb)}</span><span class="base">${L7[i]}</span></button>`; }).join('');
  $('.fu-mi b', M).textContent = ks.reduce((s, k) => s + (k >= K_INI && k <= K_HOY && dia(k).tr === 'si' ? dia(k).min : 0), 0); $('.sem1-t', M).textContent = semTxt(M1sem); pintarBrasa();
  $('[data-cp="sem1"][data-v="-1"]', M).disabled = M1sem <= K_INI; $('[data-cp="sem1"][data-v="1"]', M).disabled = M1sem >= lunes(K_HOY);
}
/* qué toca un día: una rutina, descanso o nada. Hoy manda la que fijaste como principal, después la de tu semana y después la primera activa */
function tocaEl(k = VER) {
  const a = asignada(k), descanso = C().semanaR[(fecha(k).getDay() + 6) % 7] === 'descanso'; const s = C().sesiones.find((x) => x.k === k), h = s && C().rutinas.find((x) => x.id === s.rid);   // si ya entrenaste, cuenta la rutina que hiciste de verdad
  if (k !== K_HOY) return { r: h || a, descanso, otras: [], fija: false };
  const p = C().principal, act = activasHoy(), f = p && p.k === K_HOY ? act.find((x) => x.id === p.id) : null, r = f || h || act.find((x) => x === a) || act[0] || null; return { r, descanso, otras: act.filter((x) => x !== r), fija: !!f };
}
/* las demás rutinas activas, a un toque: el nombre abre la vista previa y la estrella la deja de principal */
function pintarOtras(M, t) {
  const e = $('.fu-ot', M), L = t.otras.slice(0, 3), h = L.map((r) => `<span><button data-cp="ru-ver" data-id="${r.id}" data-fk="ot-${r.id}" aria-haspopup="dialog">${esc(r.n)}</button><button data-cp="ru-principal" data-id="${r.id}" data-fk="op-${r.id}" aria-label="Dejar ${esc(r.n)} como principal hoy" title="Principal hoy">${ic('estrella')}</button></span>`).join('') + (t.otras.length > 3 ? `<button class="fu-om" data-cp="sub" data-v="rutinas">+${t.otras.length - 3}</button>` : '');
  e.hidden = !L.length; M.classList.toggle('con-ot', !!L.length); if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; }
}

/* ---------- discos: se comprimen por valor, nunca más de cuatro por lado ---------- */
const DISCO = { negro: { w: 9, h: 58, g: 'gNegro' }, verde: { w: 13, h: 76, g: 'gVerde' }, ambar: { w: 15, h: 88, g: 'gAmbar' }, oro: { w: 17, h: 96, g: 'gOro' } };
const DNOM = { negro: 'negro', verde: 'verde de 7 días', ambar: 'ámbar de 30 días', oro: 'dorado de 100 días' };
/* se comprimen por valor: nunca más de cuatro por lado */
function discos(n) {
  if (n <= 1) return [];
  const d = []; let r = n;
  if (r >= 100) { d.push('oro'); r %= 100; }
  for (; r >= 30 && d.length < 4; r -= 30) d.push('ambar');
  const g = Math.floor(r / 7); r -= g * 7; for (let i = 0; i < g; i++) d.push('verde');
  const sueltos = n < 7 ? n - 1 : r;
  if (!sueltos) return d.slice(0, 4);
  if (d.length + sueltos <= 4) return d.concat(Array(sueltos).fill('negro'));
  const base = d.slice(0, 3), solos = 3 - base.length, resto = sueltos - solos;   // no caben: un paquete que engorda cada día
  return base.concat(Array(solos).fill('negro'), resto > 1 ? `paq${resto}` : 'negro');
}
const disco = (t) => t.startsWith('paq') ? { w: 5 + 2 * +t.slice(3), h: 58, g: 'gNegro', n: +t.slice(3) } : DISCO[t];
const nombreDisco = (t) => t.startsWith('paq') ? `paquete negro de ${t.slice(3)} días` : DNOM[t];
const DEFS = `<defs>
  <linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--metal-a)"/><stop offset=".5" style="stop-color:var(--metal-b)"/><stop offset="1" style="stop-color:var(--goma-a)"/></linearGradient>
  <linearGradient id="gNegro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--goma-a)"/><stop offset=".45" style="stop-color:var(--goma-a)"/><stop offset="1" style="stop-color:var(--goma-b)"/></linearGradient>
  <linearGradient id="gVerde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--esmeralda)"/><stop offset="1" style="stop-color:var(--esmeralda-d)"/></linearGradient>
  <linearGradient id="gAmbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ambar)"/><stop offset="1" style="stop-color:var(--ambar-d)"/></linearGradient>
  <linearGradient id="gOro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--oro)"/><stop offset="1" style="stop-color:var(--oro-d)"/></linearGradient>
  <pattern id="moleteado" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" style="stroke:var(--goma-b);stroke-width:1"/></pattern>
  <radialGradient id="gDestello"><stop offset="0" style="stop-color:var(--oro);stop-opacity:.9"/><stop offset="1" style="stop-color:var(--oro);stop-opacity:0"/></radialGradient>
</defs>`;
function ladoSVG(lista, dir, roto) {   // dir: -1 izquierda, +1 derecha; los más grandes van por dentro
  let borde = dir < 0 ? 199 : 521, h = '';
  lista.forEach((t, i) => {
    const d = disco(t), x = dir < 0 ? borde - d.w : borde, cae = roto && i === lista.length - 1;
    borde += dir * (d.w + 1.5);
    const giro = cae ? ` transform="translate(${dir * 9} 3) rotate(${dir * 11} ${x + d.w / 2} ${62 + d.h / 2})"` : '';
    h += `<g class="disco" data-i="${i}"><g${giro}><g class="${cae ? 'disco apoyado' : ''}"><rect x="${x}" y="${62 - d.h / 2}" width="${d.w}" height="${d.h}" rx="3.5" fill="url(#${d.g})"/>
      <rect x="${x + 1.5}" y="${62 - d.h / 2 + 4}" width="1.5" height="${d.h - 8}" rx=".7" style="fill:var(--metal-a);opacity:.22"/>${t === 'ambar' || t === 'oro' ? `<rect x="${x + d.w / 2 - .5}" y="${62 - d.h / 2 + 7}" width="1" height="${d.h - 14}" style="fill:var(--goma-b);opacity:.45"/>` : ''}${d.n ? Array.from({ length: d.n - 1 }, (_, j) => `<rect x="${x + (j + 1) * d.w / d.n - .5}" y="${62 - d.h / 2 + 2}" width="1" height="${d.h - 4}" style="fill:var(--metal-b);opacity:.6"/>`).join('') : ''}
      <rect class="brillo" x="${x}" y="${62 - d.h / 2}" width="${d.w}" height="${d.h}" rx="3.5" style="fill:var(--txt);opacity:0"/></g></g></g>`;
  });
  const cx = dir < 0 ? borde - 9 : borde, fuera = roto ? dir * 16 : 0;
  h += `<g class="seguro"><g transform="translate(${fuera} 0)"><rect x="${cx}" y="50" width="9" height="24" rx="3" fill="url(#gMetal)"/><rect x="${cx + 3}" y="44" width="3" height="8" rx="1.5" style="fill:var(--metal-b)"/></g></g>`;
  return h;
}
/* ambos = mostrar siempre los dos lados (vista Dúo) */
function barraSVG(ambos) {
  const d = dia(), r = racha(), duo = ambos || S.modo === 'duo';
  const mio = discos(r.n), sc = rachaComp(), suyo = duo ? discos(sc) : mio;
  const descanso = d.tr === 'descanso';
  /* en Dúo la barra se inclina hacia quien lleva ventaja; si hay empate, hacia quien ya cumplió hoy */
  const yo = d.tr === 'si', el = compEntreno(VER), dif = r.n - sc, giro = !duo ? 0 : dif ? -Math.sign(dif) * Math.min(6, 2.5 + Math.abs(dif) * .6) : yo === el ? 0 : yo ? -3 : 3;
  const rot = r.pausa;
  const texto = duo ? `Barra compartida: tú ${r.n} discos, ${amigoAct().n} ${sc} discos` : `Barra con ${mio.length ? 'discos ' + mio.map(nombreDisco).join(', ') + ' por lado' : 'el eje vacío'}${rot ? ', en pausa' : ''}${descanso ? ', en descanso' : ''}`;
  return { giro, mio, suyo, html: `${DEFS}<title>${esc(texto)}</title>
    <g class="bar-todo" style="transform:rotate(${giro}deg)"><g class="bar-juego">
      ${descanso ? '<path d="M232 68v30h-12v8h36v-8h-12V68M488 68v30h-12v8h36v-8h-12V68" style="fill:var(--goma-a);stroke:var(--pizarra);stroke-width:1"/>' : ''}
      <rect x="92" y="58.5" width="536" height="7" rx="3.5" fill="url(#gMetal)"/>
      <rect x="240" y="58.5" width="76" height="7" fill="url(#moleteado)"/><rect x="404" y="58.5" width="76" height="7" fill="url(#moleteado)"/>
      <path d="M300 57v10M420 57v10" style="stroke:var(--goma-b);stroke-width:2"/>
      <rect x="92" y="55" width="108" height="14" rx="3" fill="url(#gMetal)"/><rect x="520" y="55" width="108" height="14" rx="3" fill="url(#gMetal)"/>
      <rect x="200" y="48" width="9" height="28" rx="2.5" fill="url(#gMetal)"/><rect x="511" y="48" width="9" height="28" rx="2.5" fill="url(#gMetal)"/>
      <g data-lado="i">${ladoSVG(mio, -1, rot)}</g><g data-lado="d">${ladoSVG(suyo, 1, rot && !duo)}</g>
      ${descanso ? '<rect x="92" y="58.5" width="536" height="7" rx="3.5" style="fill:var(--pizarra);opacity:.35"/>' : ''}
    </g></g>
    <circle class="destello" cx="360" cy="62" r="54" fill="url(#gDestello)" style="opacity:0"/>` };
}
const brillar = (els, espera) => els.forEach((r, i) => r.animate([{ opacity: 0 }, { opacity: .22 }, { opacity: 0 }], { duration: 650, delay: espera + i * 55, easing: 'ease-in-out' }));
/* coreografía: preparar (~100 ms), deslizar y golpear, la barra cede, el seguro cierra */
function montaje(antesL, ahoraL, lado) {
  const lados = lado ? [1] : S.modo === 'duo' ? [-1] : [-1, 1];
  const fusion = ahoraL.length < antesL.length || (antesL.length && ahoraL.join() !== antesL.join() && ahoraL.length === antesL.length && !/^(negro|paq)/.test(ahoraL[ahoraL.length - 1]));
  lados.forEach((dir) => {
    const g = $(`#m1 [data-lado="${dir < 0 ? 'i' : 'd'}"]`); if (!g) return;
    const ds = $$(':scope > .disco', g); if (!ds.length) return;
    const nuevo = ds[ds.length - 1];
    if (fusion) ds.forEach((x) => x.animate([{ transform: `translateX(${dir * 22}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 300, delay: 100, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' }));
    else nuevo.animate([{ transform: `translateX(${dir * 40}px)`, opacity: 0, offset: 0 }, { transform: `translateX(${dir * 34}px)`, opacity: 1, offset: .3 }, { transform: 'translateX(0)', opacity: 1, offset: 1 }], { duration: 330, easing: 'cubic-bezier(.5,0,.85,.45)', fill: 'backwards' });
    const seg = $('.seguro', g); if (seg) seg.animate([{ transform: `translateX(${dir * 14}px)` }, { transform: `translateX(${-dir * 2}px)`, offset: .75 }, { transform: 'translateX(0)' }], { duration: 180, delay: 450, fill: 'backwards', easing: 'ease-in' });
    brillar($$('.brillo', nuevo), 560);
  });
  $('#m1 .bar-juego').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(3.5px)' }, { transform: 'translateY(-1px)' }, { transform: 'translateY(0)' }], { duration: 170, delay: 320, easing: 'ease-out' });
}


/* completar el día: +1 racha, +1 disco, +1 total y los minutos a la semana */
function entrenar(min) { const d = dia(); if (d.tr === 'si') return; const t = tocaEl(); conDeshacer(`+1 racha · +1 disco · ${n0(total() + 1)} en total`, () => { d.tr = 'si'; d.min = min || d.min || (t.r ? t.r.min : 60); }); pintarCuerpo('montar'); }
function descansar() { const d = dia(); conDeshacer(d.tr === 'descanso' ? 'Descanso quitado' : 'Descanso programado: la racha no se corta', () => { d.tr = d.tr === 'descanso' ? null : 'descanso'; }); }
function abrirSlot(k, ancla) {
  const cuerpo = () => { const d = dia(k); return `<div class="fila" role="radiogroup" aria-label="Qué pasó ese día">${[['si', 'Entrené'], ['descanso', 'Descanso'], ['no', 'No entrené']].map(([v, t]) => `<button class="chip" role="radio" aria-checked="${d.tr === v}" data-tr="${v}">${t}</button>`).join('')}</div><div class="fila"><button class="btn" data-m="-5" aria-label="Quitar 5 minutos">${ic('menos')}</button><b class="num sl-m">${d.tr === 'si' ? d.min : 0} min</b><button class="btn" data-m="5" aria-label="Sumar 5 minutos">${ic('mas')}</button></div>`; };
  abrirPanel({ ancla, ancho: 330, titulo: `${DSEM[fecha(k).getDay()]} ${fecha(k).getDate()} ${MESC[fecha(k).getMonth()]}`, html: cuerpo(), montar: (p) => p.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tr]'), m = e.target.closest('[data-m]'); if (!t && !m) return; const d = dia(k);
    if (t) { d.tr = t.dataset.tr; if (d.tr === 'si' && !d.min) d.min = 60; } else { d.tr = 'si'; d.min = clamp((d.min || 0) + +m.dataset.m, 5, 240); }
    guardar(); pintarTodo(); $('.p-cuerpo', p).innerHTML = cuerpo(); $(t ? `[data-tr="${t.dataset.tr}"]` : `[data-m="${m.dataset.m}"]`, p).focus();
  }) });
}
Object.assign(ACC, {
  'abrir-hoy': () => { const t = tocaEl(); if (t.r) abrirSesion(t.r.id); else irSub('rutinas'); },
  completar: (b) => { if (dia().tr === 'si') abrirSlot(VER, b); else entrenar(); }, descanso: () => descansar(),
  slot: (b) => abrirSlot(b.dataset.k, b), sem1: (b) => { M1sem = suma(M1sem, 7 * +b.dataset.v); pintarFuerza(); },
  'peso-ed': () => editarPeso(!M6.edita),
});

/* ================== peso: regla micrométrica y curva de 14 días ================== */
const PPK = 80, REGLA = { h: 38, o: 0 };   // píxeles por kilo · alto · dónde parten las marcas
const M6 = { edita: false, v: 0, vel: 0, arr: false, imanT: 0 };
const metaP = () => S.metaPasos || META.pasos;
const pesoDe = (k) => k >= K_INI ? dia(k).peso : null;
function refPeso(k = VER) { const xs = dias(suma(k, -14), suma(k, -1)).filter((x) => x >= K_INI).map(pesoDe).filter((v) => v != null); return xs.length ? prom(xs) : null; }
const pesoAhora = () => M6.edita ? M6.v : dia().peso;
function montarPeso(el) {
  const M = $('#m6', el), tn = $('.tend6', M); conectarRegla($('.regla', M));
  M.addEventListener('click', (e) => { const b = e.target.closest('[data-pe]'); if (!b) return; if (b.dataset.pe === 'ok') guardarPeso(); else { M6.v = Math.round((M6.v + +b.dataset.pe) * 10) / 10; pintarRegla(); } });
  tn.addEventListener('pointermove', (e) => { const q = enEl(e, tn), ks = dias(suma(VER, -14), VER), k = ks[clamp(Math.round(q.x / q.w * 14), 0, 14)], v = pesoDe(k); if (v == null) { sinGlobo(M); return; } const p = enEl(e, M); globo(M, p.x, p.y - 12, `<b>${dm(k)} · ${n1(v)} kg</b>`); });
  tn.addEventListener('pointerleave', () => sinGlobo(M));
}
function conectarRegla(rg) {
  rg.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); rg.setPointerCapture(e.pointerId); M6.arr = true; M6.vel = 0; const x0 = enEl(e, rg).x; let ya = M6.edita, v0 = M6.v, tl = performance.now(), xl = x0;
    const mv = (ev) => { const x = enEl(ev, rg).x, t = performance.now(); if (!ya) { if (Math.abs(x - x0) < 4) return; editarPeso(true); ya = true; v0 = M6.v; } M6.v = clamp(v0 - (x - x0) / PPK, 30, 250); M6.vel = mezcla(M6.vel, -(x - xl) / PPK / (Math.max(1, t - tl) / 1000), .5); tl = t; xl = x; pintarRegla(); };
    const up = (ev) => { rg.removeEventListener('pointermove', mv); rg.removeEventListener('pointerup', up); rg.removeEventListener('pointercancel', up); M6.arr = false; if (!ya) { if (ev.type === 'pointerup') editarPeso(true); return; } if (performance.now() - tl > 80) M6.vel = 0; inercia(); };
    rg.addEventListener('pointermove', mv); rg.addEventListener('pointerup', up); rg.addEventListener('pointercancel', up);
  });
  rg.addEventListener('wheel', (e) => { const h = Math.abs(e.deltaX) > Math.abs(e.deltaY), baja = [$('#cuerpo'), document.scrollingElement].some((c) => c.scrollHeight > c.clientHeight + 2), d = h ? e.deltaX : e.deltaY; if (!M6.edita) { if (!h && baja) return; editarPeso(true); } e.preventDefault(); M6.v = clamp(M6.v + d / PPK * .6, 30, 250); M6.vel = 0; pintarRegla(); clearTimeout(M6.imanT); M6.imanT = setTimeout(inercia, 140); }, { passive: false });
  rg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (M6.edita) guardarPeso(); else editarPeso(true); return; } const d = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1 }[e.key]; if (!d) return; e.preventDefault(); if (!M6.edita) editarPeso(true); M6.v = Math.round((M6.v + d) * 10) / 10; pintarRegla(); });
}
function inercia() {   // sigue de largo y frena; al final, imán al 0,1 más cercano
  const s = resorte(M6.v, 210, 30, (x) => { M6.v = x; pintarRegla(); });
  if (reducido() || Math.abs(M6.vel) < .4) { s.ir(Math.round(M6.v * 10) / 10); return; }
  let t0 = performance.now();
  const f = (t) => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; M6.v = clamp(M6.v + M6.vel * dt, 30, 250); M6.vel *= Math.exp(-5.5 * dt); pintarRegla(); if (Math.abs(M6.vel) < .4 || M6.arr) { LATEN.delete(f); if (!M6.arr) { s.fijar(M6.v); s.ir(Math.round(M6.v * 10) / 10); } } };
  LATEN.add(f); arrancar();
}
function editarPeso(si) {
  const M = $('#m6'); clearTimeout(M6.imanT); M6.edita = !!(si && M); if (!M) return; if (si) alReal(); if (si) M6.v = dia().peso ?? Math.round((refPeso() ?? 75) * 10) / 10;
  pintarPeso(); if (si) $('.regla', M).focus({ preventScroll: true });
}
function guardarPeso() { const v = Math.round(M6.v * 10) / 10; M6.edita = false; clearTimeout(M6.imanT); conDeshacer(`Peso guardado · ${n1(v)} kg`, () => { const d = dia(); d.peso = v; if (VER === K_HOY) d.pesoH = ahoraHM(); }); pintarPeso(); }
function cancelarPeso() { if (M6.edita) editarPeso(false); }
function pastilla(dp, v, ref) { dp.hidden = v == null || ref == null; if (dp.hidden) return; const df = Math.round((v - ref) * 10) / 10; dp.classList.toggle('sube', df > 0); dp.textContent = df < 0 ? `▼ −${n1(-df)} · 14 d` : df > 0 ? `▲ +${n1(df)} · 14 d` : '= igual · 14 d'; dp.title = `Kilos frente al promedio de los 14 días anteriores (${n1(ref)} kg)`; }
function pintarRegla() {
  const p = $('#m6'); if (!p || !p.offsetParent) return; const v = FJ.prev && FJ.prev.kg != null ? FJ.prev.kg : pesoAhora(), ref = refPeso(), rg = $('.regla', p), w = rg.clientWidth || 200, { h: H, o: O } = REGLA; $('.p6-n', p).textContent = v != null ? n1(v) : '—'; pastilla($('.dpill', p), v, ref);
  const c = v ?? ref ?? 75, a = c - w / 2 / PPK - .2, b = c + w / 2 / PPK + .2, X = (k) => w / 2 + (k - c) * PPK; let s = '';
  for (let t = Math.ceil(a * 10); t <= Math.floor(b * 10); t++) { const x = X(t / 10), may = t % 10 === 0, med = t % 5 === 0; s += `<path d="M${x.toFixed(1)} ${O + 3}v${may ? 15 : med ? 10 : 5.5}" class="${may ? 'may' : med ? 'med' : 'min'}"/>`; if (may && x > 12 && x < w - 12) s += `<text x="${x.toFixed(1)}" y="${O + 32}" text-anchor="middle">${t / 10}</text>`; }
  /* el promedio de 14 días: una línea punteada; el número está en la pastilla de arriba */
  if (ref != null) { const xr = X(ref); if (xr > 6 && xr < w - 6) s += `<path d="M${xr.toFixed(1)} 0V${O + 21}" class="ref"/>`; }
  const sv = $('svg', rg); sv.setAttribute('viewBox', `0 0 ${w} ${H}`); sv.innerHTML = s;
  rg.setAttribute('aria-valuenow', v ?? ''); rg.setAttribute('aria-valuetext', v != null ? `${n1(v)} kilos${ref != null ? `; promedio de 14 días ${n1(ref)}` : ''}. Flechas para ajustar, Enter para guardar` : 'sin registro'); if (M6.edita) pintarMono();
}
function pintarPeso() {
  const M = $('#m6'); if (!M || !M.offsetParent) return; pintarRegla(); const si = M6.edita; $('.regla', M).classList.toggle('edit', si); $('.pe-ac', M).hidden = !si; $('.pe-p', M).hidden = si; if (!si) pintarMono(); $('[data-fk="peso-ed"]', M).textContent = si ? 'Cancelar' : 'Editar';
  const tn = $('.tend6', M), TW = tn.clientWidth || 200, TH = Math.max(24, tn.clientHeight || 28), ks = dias(suma(VER, -14), VER), ps = ks.map((k, i) => ({ i, v: pesoDe(k) })).filter((p) => p.v != null);
  if (ps.length > 1) { const lo = Math.min(...ps.map((p) => p.v)) - .2, hi = Math.max(...ps.map((p) => p.v)) + .2, x = (i) => 4 + i / 14 * (TW - 8), y = (q) => TH - 4 - (q - lo) / (hi - lo) * (TH - 8), pts = ps.map((p, j) => [x(p.i), y(prom(ps.slice(Math.max(0, j - 1), j + 2).map((q) => q.v)))]), f = pts[pts.length - 1]; $('svg', tn).setAttribute('viewBox', `0 0 ${TW} ${TH}`); $('svg', tn).innerHTML = ps.map((p) => `<circle class="pt" cx="${x(p.i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="1.700"/>`).join('') + `<path class="cu" d="${curva(pts, false)}"/><circle class="fi" cx="${f[0].toFixed(1)}" cy="${f[1].toFixed(1)}" r="2.800"/>`; tn.setAttribute('aria-label', `Tendencia de 14 días: de ${n1(ps[0].v)} a ${n1(ps[ps.length - 1].v)} kilos`); $('.pe-p', M).textContent = dia().pesoH ? `${VER === K_HOY ? 'Hoy, ' : ''}${dia().pesoH}` : dia().peso != null ? '' : 'Sin registro hoy'; } else { $('svg', tn).innerHTML = ''; $('.pe-p', M).textContent = 'La curva aparece con 2 registros'; }
}

/* ============================================================
   RUTINA DE HOY: un tablero de fichas que giran, como el de una estación, y una figura de puntos que hace el ejercicio elegido.
   Se abre desde el botón de Entrenamiento; con «Fijar» queda a la vista en Rutinas, bajo Entrenamiento (id «rut»)
   ============================================================ */
const RT = { fija: null, abierta: null };
const PIN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6M10 4v5.500L7 13v1.500h10V13l-3-3.500V4M12 14.500V20"/></svg>';
const FICHAS = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚ0123456789×,.-/';
const htmlRutina = () => `<section class="cp-s cp-rut" id="rut" aria-label="Rutina de hoy" hidden><div class="cp-cab"><h2></h2><span class="nota"></span><span class="hueco"></span><button class="mini rt-pag" data-rt="pag" hidden></button><button class="mini rt-pin" data-cp="rut-soltar" data-fk="rut-soltar" aria-pressed="true" title="Quitar de la página">${PIN} Fijada</button></div><div class="rt"></div></section>`;
const cuandoRut = () => (VER === K_HOY ? 'Hoy' : `${DSEM[fecha(VER).getDay()]} ${fecha(VER).getDate()}`);

class TableroRutina {
  constructor(el, fija) {
    Object.assign(this, { el, fija, sel: 0, pag: 0, pags: 1, c: [], k: '', hojas: new Map(), va: !reducido(), u: 0, vueltas: 0, tp: 0, act: new Set(), ve: true });
    el.innerHTML = '<div class="rt-t"><canvas aria-hidden="true"></canvas><ol></ol></div><div class="rt-f"><button data-rt="fig"><canvas aria-hidden="true"></canvas></button><p class="rt-p"><b></b><span></span></p></div>';
    this.tab = $('.rt-t', el); this.lz = $('canvas', this.tab); this.g = this.lz.getContext('2d'); this.fig = $('.rt-f canvas', el); this.gf = this.fig.getContext('2d');
    this.mini = document.createElement('canvas'); this.gm = this.mini.getContext('2d', { willReadFrequently: true });
    let espera = 0; const fila = (e) => { const b = e.target.closest('[data-i]'); return b ? +b.dataset.i : -1; };
    el.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(espera); const i = fila(e); if (i >= 0) espera = setTimeout(() => this.elegir(i), 90); });
    el.addEventListener('pointerleave', () => clearTimeout(espera)); el.addEventListener('focusin', (e) => { const i = fila(e); if (i >= 0 && e.target.matches(':focus-visible')) this.elegir(i); });
    el.addEventListener('click', (e) => { const i = fila(e); if (i >= 0) this.elegir(i, true); else if (e.target.closest('[data-rt="fig"]')) this.jugar(!this.va); });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { this.ve = es[es.length - 1].isIntersecting; if (this.ve && this.r) this.despertar(); }).observe(el);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { this.hojas.clear(); this.pintar(); });
  }
  /* ---------- qué dice el tablero ---------- */
  poner() {
    const t = tocaEl(VER), r = t.r, ses = r && (C().sesiones.find((s) => s.k === VER && s.rid === r.id) || (C().enCurso && C().enCurso.k === VER && C().enCurso.rid === r.id ? C().enCurso : null)), si = dia().tr === 'si' && !C().sesiones.some((s) => s.k === VER);
    const hechos = r ? r.ej.map((e) => { const x = ses && ses.ej.find((q) => q.id === e.id); return ses ? !!x && x.s.filter((q) => q.ok).length >= e.s : si; }) : [];
    const k = JSON.stringify([VER, r && [r.n, r.min, r.ej], t.descanso, t.r ? 0 : C().semanaR, hechos, document.documentElement.dataset.tema, movil()]); if (k === this.k) return; this.k = k;
    const otra = !this.r || !r || this.r.id !== r.id; Object.assign(this, { r, hechos, descanso: t.descanso }); if (otra) { this.sel = 0; this.pag = 0; } if (r) this.sel = Math.min(this.sel, r.ej.length - 1);
    const s = this.el.closest('.cp-rut'); if (s) { $('h2', s).textContent = r ? r.n : 'Rutina'; $('.nota', s).textContent = r && !movil() ? `${cuandoRut()} · ~${r.min} min` : cuandoRut(); }
    this.hojas.clear(); this.medir(); this.verFigura();
  }
  lineas() { return this.r ? this.r.ej.map((e) => ({ n: EJ[e.id].n, d: `${e.s}×${e.r}`, kg: e.kg ? `${kgF(e.kg)} KG` : '' })) : [this.descanso ? 'Descanso' : 'Sin rutina', ...this.sigue()].map((n) => ({ n, d: '', kg: '' })); }
  sigue() { for (let i = 1; i < 8; i++) { const k = suma(VER, i), t = tocaEl(k); if (t.r) return [i === 1 && VER === K_HOY ? 'Mañana toca' : `El ${DSEM[fecha(k).getDay()].toLowerCase()} toca`, t.r.n]; } return []; }   // en descanso dice cuál viene
  medir() {
    const el = this.el, W = el.clientWidth, H = el.clientHeight; if (!W || !el.offsetParent) return; const tel = movil(), libre = tel || !this.fija, L = this.lineas(), q = this.tab;
    el.dataset.forma = !this.r ? 'solo' : tel ? 'alta' : libre ? 'ancha' : W < 430 && H < 330 ? 'solo' : H > W * .72 ? 'alta' : 'ancha';
    if (this.fija && !tel) this.fig.parentNode.style.width = el.dataset.forma === 'alta' ? `${Math.floor(Math.min(W * .56, H * .5, 420))}px` : '';
    const pm = tel ? 42 : libre ? 46 : 26; q.style.height = libre ? `${Math.max(2, L.length) * pm}px` : ''; const w = q.clientWidth, h = q.clientHeight, caben = Math.max(1, Math.floor(h / pm));
    this.pags = Math.max(1, Math.ceil(L.length / caben)); this.pag = Math.min(this.pag, this.pags - 1); const R = this.pags > 1 ? caben : Math.max(L.length, Math.floor(h / 60)), al = h / R, dpr = Math.min(2, devicePixelRatio || 1) * Math.max(1, Z);
    /* columnas: las que pide la rutina, y las que sobran quedan como fichas en blanco entre el nombre y las series */
    const mx = (f) => Math.max(0, ...L.map(f)), kg = mx((x) => x.kg.length), lado = 16; let der = mx((x) => x.d.length), N = mx((x) => x.n.length) + 1 + der, conKg = false; if (kg && (w - lado) / (N + kg + 1) >= 10.4) { conKg = true; N += kg + 1; der += kg + 1; }
    N = Math.max(N, Math.floor((w - lado) / clamp(al * .5, 11, 19))); if ((w - lado) / N < 9.6) N = Math.floor((w - lado) / 9.6); const an = (w - lado) / N, fh = Math.min(al - (al > 34 ? 9 : 4), an * 1.95);
    const G = { w, h, R, al, N, an, fh, lado, dpr, der, conKg, kg }, igual = this.G && ['w', 'h', 'R', 'N', 'dpr'].every((x) => this.G[x] === G[x]); this.G = G;
    if (!igual) { this.lz.width = Math.round(w * dpr); this.lz.height = Math.round(h * dpr); this.hojas.clear(); this.c = []; }
    this.leerColores(); this.escribir(!igual); this.panel(); const pg = this.fija && $('.rt-pag', el.closest('.cp-rut')); if (pg) { pg.hidden = this.pags < 2; pg.textContent = `${this.pag + 1} de ${this.pags}`; pg.setAttribute('aria-label', `Página ${this.pag + 1} de ${this.pags}. Ver la siguiente`); pg.onclick = () => { this.pag = (this.pag + 1) % this.pags; this.sel = this.pag * this.G.R; this.medir(); this.verFigura(); }; }
  }
  leerColores() { const e = getComputedStyle(this.el), v = (n) => e.getPropertyValue(`--rt-${n}`).trim(); this.col = Object.fromEntries(['caja', 'f1', 'f2', 'tinta', 'luz', 'pto', 'eq', 'ok'].map((n) => [n, v(n)])); }
  /* reparte las letras en las fichas; las que cambian giran en orden de abecedario hasta llegar a la suya */
  escribir(nuevo) {
    const { R, N, der, conKg, kg } = this.G, L = this.lineas(), d0 = this.pag * R, quieto = reducido(), t = performance.now(), filas = [];
    for (let f = 0; f < R; f++) {
      const x = L[d0 + f]; let s = ''; if (x) { const fin = conKg ? `${x.d.padStart(der - kg - 1)} ${x.kg.padStart(kg)}` : x.d, cab = N - (fin ? Math.max(der, fin.length) + 1 : 0); let n = x.n.toUpperCase(); if (n.length > cab) n = `${n.slice(0, cab - 1).trimEnd()}.`; s = n.padEnd(N - fin.length) + fin; } s = s.padEnd(N);
      for (let i = 0; i < N; i++) { const j = f * N + i, q = Math.max(0, FICHAS.indexOf(s[i])), o = !!x && this.r && d0 + f === this.sel ? 1 : 0, c = this.c[j] || (this.c[j] = { q: 0, o: 0, n: 0 }); this.girarFicha(c, q, o, t + i * 13 + f * 55 + (nuevo ? Math.random() * 60 : 0), quieto); }
      if (x && this.r) filas.push(`<li style="height:${this.G.al}px"><button data-i="${d0 + f}" aria-pressed="${d0 + f === this.sel}" aria-label="${esc(x.n)}, ${esc(x.d.replace('×', ' por '))}${x.kg ? `, ${esc(x.kg.toLowerCase())}` : ''}${this.hechos[d0 + f] ? ', hecho' : ''}"></button></li>`);
    }
    this.c.length = R * N; const ol = $('ol', this.tab), h = filas.join(''); if (ol.dataset.h !== h) { const ae = document.activeElement, i = ol.contains(ae) ? ae.dataset.i : null; ol.innerHTML = h; ol.dataset.h = h; if (i != null) { const b = $(`[data-i="${i}"]`, ol); if (b) b.focus({ preventScroll: true }); } }
    this.pintar(); if (!quieto) { LATEN.add(this.girar); arrancar(); }
  }
  girarFicha(c, q, o, t0, quieto) {
    if (c.q === q && c.o === o && !c.n) return; if (quieto) { Object.assign(c, { q, o, n: 0 }); return; } if (c.n && c.q === q && c.o === o) return;
    const letra = c.q !== q, n = !letra ? 1 : q ? 3 + Math.floor(Math.random() * 4) : 2; c.de = { q: c.q, o: c.o }; Object.assign(c, { q, o, n, t0, ms: letra ? 64 : 150 });
  }
  hoja(q, o) {   // cada ficha se dibuja una sola vez y después se copia
    const k = q * 2 + o; let h = this.hojas.get(k); if (h) return h; const { an, fh, dpr } = this.G, w = Math.max(2, Math.floor((an - (an < 12 ? 1 : 1.5)) * dpr)), a = Math.max(2, Math.floor(fh * dpr / 2) * 2), c = this.col;
    h = document.createElement('canvas'); h.width = w; h.height = a; const g = h.getContext('2d'), r = Math.min(3 * dpr, w / 5); g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, a, r); else g.rect(0, 0, w, a); g.clip(); g.fillStyle = c.f1; g.fillRect(0, 0, w, a / 2); g.fillStyle = c.f2; g.fillRect(0, a / 2, w, a / 2);
    if (q) { const p = Math.min(a * .66, w * 1.32); g.font = `600 ${p}px "Space Grotesk", "Segoe UI", sans-serif`; g.textAlign = 'center'; g.fillStyle = o ? c.luz : c.tinta; const acento = 'ÁÉÍÓÚÑ'.includes(FICHAS[q]); g.fillText(FICHAS[q], w / 2, a / 2 + p * (acento ? .4 : .35), w - 1.5 * dpr); }
    g.globalAlpha = .5; g.fillStyle = c.caja; g.fillRect(0, a / 2, w, Math.max(1, Math.round(dpr / 2))); this.hojas.set(k, h); return h;
  }
  ficha(j, t) {   // devuelve si sigue girando
    const c = this.c[j], { N, an, fh, al, lado, dpr } = this.G, h = this.hoja(c.q, c.o), w = h.width, a = h.height, x = Math.round((lado + (j % N) * an) * dpr), y = Math.round((Math.floor(j / N) * al + (al - fh) / 2) * dpr), g = this.g, m = a / 2;
    const p = c.n ? (t - c.t0) / c.ms : 0; if (c.n && p >= c.n) c.n = 0;
    if (!c.n) { g.clearRect(x, y, w, a); g.drawImage(h, x, y); return false; }
    const i = Math.max(0, Math.floor(p)), u = clamp(p - i, 0, 1), L = FICHAS.length, en = (k) => (k <= 0 ? this.hoja(c.de.q, c.de.o) : k >= c.n ? h : this.hoja(((c.q - (c.n - k)) % L + L) % L || 1, c.o)), A = en(i), B = en(i + 1); if (p < 0) { g.clearRect(x, y, w, a); g.drawImage(A, x, y); return true; }
    const s = Math.abs(Math.cos(u * Math.PI)), alto = m * s; g.clearRect(x, y, w, a); g.drawImage(B, 0, 0, w, m, x, y, w, m); g.drawImage(A, 0, m, w, m, x, y + m, w, m);
    if (u < .5) g.drawImage(A, 0, 0, w, m, x, y + m - alto, w, alto); else g.drawImage(B, 0, m, w, m, x, y + m, w, alto);
    g.fillStyle = `rgba(0,0,0,${(.4 * (1 - s)).toFixed(2)})`; g.fillRect(x, u < .5 ? y + m - alto : y + m, w, alto); return true;
  }
  luces() {   // a la izquierda de cada fila: ámbar la elegida, verde la que ya hiciste
    const { R, al, dpr } = this.G, d0 = this.pag * R, g = this.g; for (let f = 0; f < R; f++) { const i = d0 + f, hay = this.r && i < this.r.ej.length; g.clearRect(0, Math.round(f * al * dpr), 12 * dpr, Math.round(al * dpr)); if (!hay) continue; g.beginPath(); g.arc(5 * dpr, (f + .5) * al * dpr, 3.5 * dpr, 0, 7); g.fillStyle = this.hechos[i] ? this.col.ok : i === this.sel ? this.col.luz : this.col.pto; g.fill(); }
  }
  pintar() { if (!this.G || !this.c.length) return; const t = performance.now(); this.g.clearRect(0, 0, this.lz.width, this.lz.height); this.luces(); for (let j = 0; j < this.c.length; j++) this.ficha(j, t); }
  girar = (t) => { if (!this.el.isConnected) { LATEN.delete(this.girar); return; } let vivo = false; for (let j = 0; j < this.c.length; j++) if (this.c[j].n && this.ficha(j, t)) vivo = true; if (!vivo) LATEN.delete(this.girar); };
  rodar() { if (reducido() || !this.G) return; const t = performance.now(), N = this.G.N; this.c.forEach((c, j) => { if (c.q) { c.de = { q: 0, o: c.o }; Object.assign(c, { n: 3 + Math.floor(Math.random() * 4), t0: t + (j % N) * 13 + Math.floor(j / N) * 55, ms: 64 }); } }); LATEN.add(this.girar); arrancar(); }
  /* ---------- el ejercicio elegido ---------- */
  elegir(i, toca) {
    if (!this.r || i === this.sel) { if (toca && this.r) this.jugar(true); return; } this.sel = i; $$('[data-i]', this.tab).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    const { N, R } = this.G, t = performance.now(), q = reducido(); this.c.forEach((c, j) => this.girarFicha(c, c.q, this.pag * R + Math.floor(j / N) === i ? 1 : 0, t + (j % N) * 9, q)); this.luces(); if (q) this.pintar(); else { LATEN.add(this.girar); arrancar(); } this.verFigura();
  }
  verFigura() {
    if (!this.r) return; const x = this.r.ej[this.sel], e = EJ[x.id], m = e.m.map((k) => MUSCULOS[k]); this.e = e; $('.rt-p b', this.el).textContent = m.length > 1 ? `${m[0]}${m.slice(1, -1).map((x) => `, ${x.toLowerCase()}`).join('')} y ${m[m.length - 1].toLowerCase()}` : m[0]; $('.rt-p span', this.el).textContent = [x.kg && !this.G?.conKg ? kgT(x.kg) : '', x.d ? `Descanso ${x.d}\u00a0s` : ''].filter(Boolean).join(' · ');
    this.u = reducido() ? .46 : 0; this.jugar(!reducido(), true); this.cuadro(performance.now(), true);
  }
  jugar(si, nuevo) {
    if (reducido()) { if (!nuevo) { this.u = this.u > .4 ? 0 : .46; this.cuadro(performance.now()); } this.va = false; } else { this.va = si; this.vueltas = 0; if (si) this.despertar(); }
    const b = $('[data-rt="fig"]', this.el), n = this.e ? this.e.n.toLowerCase() : ''; b.setAttribute('aria-label', reducido() ? `Ver la otra pose de ${n}` : this.va ? `Pausar la figura de ${n}` : `Ver cómo se hace ${n}`); b.dataset.va = this.va ? '1' : '0';
  }
  despertar() { if (!reducido() && (this.va || this.act.size)) { LATEN.add(this.mover); arrancar(); } }
  /* ---------- la figura: discos que se dan vuelta, encendidos donde pasa el cuerpo ---------- */
  panel() {
    const f = this.el.dataset.forma, bt = this.fig.parentNode; bt.style.width = this.fija && !movil() && f !== 'solo' ? `${Math.floor(f === 'alta' ? Math.min(this.el.clientWidth * .56, this.el.clientHeight * .5, 420) : Math.min(bt.parentNode.clientWidth, (this.el.clientHeight - 50) * 4 / 3))}px` : '';   // la figura nunca pisa su texto
    const w = this.fig.clientWidth; if (!w || this.el.dataset.forma === 'solo') { this.P = null; return; } const { dpr } = this.G, nx = w > 215 ? 64 : 52, ny = nx * .75, p = Math.round(w * dpr / nx * 100) / 100; if (this.P && this.P.p === p && this.P.nx === nx) { this.discos(); return; }
    this.mini.width = nx; this.mini.height = ny; this.act.clear(); this.fig.width = Math.round(nx * p); this.fig.height = Math.round(ny * p); this.P = { nx, ny, p, a: new Uint8Array(nx * ny), b: new Uint8Array(nx * ny), t: new Float64Array(nx * ny) }; this.discos(); if (this.r) { this.e = EJ[this.r.ej[this.sel].id]; this.cuadro(performance.now(), true); }
  }
  disco(i, t) {
    const P = this.P, { nx, p } = P, x = i % nx, y = Math.floor(i / nx), g = this.gf, u = clamp((t - P.t[i]) / 130, 0, 1), v = u < .5 ? P.a[i] : P.b[i], s = u < 1 ? Math.max(.12, Math.abs(Math.cos(u * Math.PI))) : 1, c = this.col;
    g.clearRect(x * p, y * p, p, p); g.fillStyle = v === 0 ? c.pto : v === 1 ? c.eq : v === 2 ? c.luz : c.tinta; g.beginPath(); g.ellipse((x + .5) * p, (y + .5) * p, p * .43 * s, p * .43, 0, 0, 7); g.fill(); return u < 1;
  }
  discos() { this.gf.clearRect(0, 0, this.fig.width, this.fig.height); const t = performance.now(); for (let i = 0; i < this.P.b.length; i++) this.disco(i, t); }
  /* la escena de palitos.js, dibujada en 64 × 48: rojo = apoyos y lado lejano, verde = cuerpo, azul = peso */
  cuadro(t, ola) {
    const P = this.P, g = this.gm, e = this.e; if (!P || !e) return; const [x0, y0, vw, vh] = encuadre(e).split(' ').map(Number), k = P.nx / vw; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, P.nx, P.ny); g.globalCompositeOperation = 'lighter'; g.setTransform(k, 0, 0, P.ny / vh, -x0 * k, -y0 * P.ny / vh); g.lineCap = g.lineJoin = 'round';
    for (const [, tipo, cl, at] of escenaPalitos(e, this.u).matchAll(/<(path|circle) class="([^"]*)"([^>]*)\/>/g)) {
      const n = (a) => +(at.match(new RegExp(` ${a}="([^"]*)"`)) || [])[1], cuerpo = /pl-l|pl-cab/.test(cl) && !/lejos/.test(cl), peso = /disco|manc|peso|kb|banda/.test(cl); if (/pl-j|cable/.test(cl)) continue;
      const f = tipo === 'path' ? new Path2D((at.match(/ d="([^"]*)"/) || [])[1]) : new Path2D(); if (tipo === 'circle') f.arc(n('cx'), n('cy'), n('r'), 0, 7); g.fillStyle = g.strokeStyle = cuerpo ? '#0f0' : peso ? '#00f' : '#f00';
      if (/pl-cab|pl-kb/.test(cl)) g.fill(f); else { g.lineWidth = /tronco/.test(cl) ? 6 : /pl-l/.test(cl) ? 4.6 : /suelo/.test(cl) ? 2 : 3.2; g.stroke(f); }
    }
    const d = g.getImageData(0, 0, P.nx, P.ny).data, quieto = reducido(); for (let i = 0; i < P.b.length; i++) { const v = d[i * 4 + 1] > 105 ? 2 : d[i * 4 + 2] > 105 ? 3 : d[i * 4] > 105 ? 1 : 0; if (v === P.b[i]) continue; P.a[i] = P.b[i]; P.b[i] = v; P.t[i] = quieto ? -1e6 : ola ? t + (i % P.nx) * 7 : t; this.act.add(i); }
    if (quieto) { this.act.clear(); this.discos(); } else if (this.act.size) this.despertar();
  }
  mover = (t, dt) => {
    if (!this.el.isConnected) { LATEN.delete(this.mover); return; } if (!this.P || !this.ve) { LATEN.delete(this.mover); return; }
    if (this.va) { const p = PATRON[this.e.pat] || {}, antes = this.u; this.u = (this.u + dt * (p.vel || 1) / (p.p && p.p.length > 3 && !p.ciclo ? 4.2 : p.ciclo ? 1.9 : 2.6)) % 1; if (this.u < antes) this.vueltas++; if (t - this.tp > 45) { this.tp = t; this.cuadro(t); } if (this.fija && this.vueltas >= 3 && this.u >= .45) this.jugar(false); }   // fijada: tres repeticiones y descansa, para no gastar batería
    this.act.forEach((i) => { if (!this.disco(i, t)) this.act.delete(i); }); if (!this.va && !this.act.size) LATEN.delete(this.mover);
  };
}
AL_CAMBIAR.rut = () => { if (RT.fija && C().rutFija) { RT.fija.poner(); RT.fija.medir(); } };
addEventListener('resize', () => { if (RT.abierta) RT.abierta.medir(); });
function pintarRutina() { const m = $('#rut'); if (m) m.hidden = !C().rutFija; if (RT.fija && C().rutFija) RT.fija.poner(); if (RT.abierta) RT.abierta.poner(); }

function abrirRutina(b) {
  const r = tocaEl().r; if (!r) return; const en = C().pausada && C().pausada.rid === r.id;
  const p = abrirPanel({ ancla: b, clase: 'rut-p', ancho: 760, titulo: r.n, sub: `${cuandoRut()} · ${r.ej.length} ${pl(r.ej.length, 'ejercicio', 'ejercicios')} · ~${r.min} min`, html: `<div class="rt"></div><div class="rt-pie"><button class="btn prim" data-cp="abrir-hoy">${en ? 'Retomar rutina' : 'Empezar rutina'}</button><button class="btn" data-cp="rut-fijar">${PIN} Fijar en la página</button></div>`, montar: (q) => { RT.abierta = new TableroRutina($('.rt', q)); RT.abierta.poner(); }, cerrar: () => { RT.abierta = null; const x = $('.fu-b'); if (x) x.setAttribute('aria-expanded', 'false'); } });
  b.setAttribute('aria-expanded', 'true'); if (reducido()) return;
  /* se despliega desde el botón, como una ficha más */
  const a = b.getBoundingClientRect(), z = p.getBoundingClientRect(); p.style.transformOrigin = movil() ? '50% 100%' : `${(a.left + a.width / 2 - z.left) / Z}px 0`;
  p.animate(movil() ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'perspective(1400px) rotateX(-82deg) scale(.8)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: movil() ? 340 : 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
/* fijada, la rutina queda bajo Entrenamiento y crece desde donde estaba el panel */
function volar(m, a, alReves, fin) {   // «m» crece desde el rectángulo «a», o se va hacia él
  const b = m.getBoundingClientRect(); if (reducido() || !a || !b.width) { if (fin) fin(); return; } const s = `translate(${(a.left - b.left) / Z}px, ${(a.top - b.top) / Z}px) scale(${a.width / b.width}, ${a.height / b.height})`, k = [{ transform: s, opacity: .3 }, { transform: 'none', opacity: 1 }]; m.style.zIndex = 9; m.style.transformOrigin = '0 0';
  m.animate(alReves ? k.reverse() : k, { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => { m.style.zIndex = m.style.transformOrigin = ''; if (fin) fin(); };
}
function fijarRutina() {
  const p = $('.rut-p'), a = p && p.getBoundingClientRect(); if (panel) cerrarPanel(true); if (SUB !== 'rutinas') irSub('rutinas'); const m = $('#rut'); if (C().rutFija || !m) return; C().rutFija = true; guardar(); pintarFuerza(); RT.fija.k = ''; RT.fija.c = []; RT.fija.G = null; RT.fija.poner(); m.scrollIntoView({ block: 'nearest' }); volar(m, a);
  anunciar('Rutina de hoy fijada en Rutinas'); avisar('Rutina fijada', () => { delete C().rutFija; guardar(); pintarCuerpo(); });
}
function soltarRutina() {
  const m = $('#rut'), b = $('.fu-b'); if (!C().rutFija) return; volar(m, b ? b.getBoundingClientRect() : null, true, () => { delete C().rutFija; guardar(); pintarFuerza(); if (b) b.focus({ preventScroll: true }); });
  anunciar('La rutina volvió a su botón en Entrenamiento'); avisar('La rutina volvió a su botón', () => { C().rutFija = true; guardar(); pintarCuerpo(); });
}
Object.assign(ACC, {
  rut: (b) => { if (!C().rutFija) { abrirRutina(b); return; } $('#rut').scrollIntoView({ block: 'nearest', behavior: reducido() ? 'auto' : 'smooth' }); RT.fija.rodar(); },
  'rut-fijar': () => fijarRutina(), 'rut-soltar': () => soltarRutina(),
});
