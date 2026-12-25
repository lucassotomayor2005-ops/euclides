'use strict';
/* ============================================================
   AMIGOS: buscar, agregar por código o QR, solicitudes, rival activo y privacidad por amigo.
   Y el Semáforo de Privacidad (también se abre desde Ajustes de Salud).
   ============================================================ */
const inicial = (a) => `<span class="av" aria-hidden="true">${esc([...a.n][0] || '?').toUpperCase()}</span>`;
VISTAS.amigos = {
  montar(el) {
    el.innerHTML = `<div class="am-iz"><section class="cp-s am-l" aria-label="Mis amigos"><div class="cp-cab"><h2>Mis amigos</h2><span class="nota am-n"></span><span class="hueco"></span><button class="mini" data-cp="duo-sem" data-fk="am-sem" aria-haspopup="dialog">${ic('ojo')} Semáforo de privacidad</button></div><ul class="am-u"></ul></section><section class="cp-s" aria-label="Tabla de la semana"><div class="cp-cab"><h2>Tabla de la semana</h2><span class="nota">puntos del Índice de Cuerpo, de lunes a hoy</span></div><ol class="am-t"></ol></section></div>
      <div class="am-d"><section class="cp-s" aria-label="Agregar amigo"><h2>Agregar amigo</h2><label class="am-b"><span class="sr">Buscar por @usuario</span><input data-am-q placeholder="Buscar por @usuario" autocomplete="off" spellcheck="false"></label><ul class="am-r"></ul>
        <form class="am-c"><input name="c" placeholder="Código, ej.: NSR-4821" maxlength="8" autocomplete="off" aria-label="Código de invitación"><button class="btn">Agregar</button></form><p class="am-y"><span>Tu código</span><b class="num"></b><button class="mini" data-cp="am-copia" data-fk="am-copia">Copiar</button><button class="mini" data-cp="am-qr" data-fk="am-qr" aria-haspopup="dialog">Generar QR</button></p><div class="am-qg"><div class="cm-q"></div><p class="nota">Tu invitación. Lleva solo tu código: quien lo lea puede mandarte una solicitud.</p></div></section>
      <section class="cp-s" aria-label="Solicitudes"><h2>Solicitudes</h2><h3>Recibidas</h3><ul class="am-s re"></ul><h3>Enviadas</h3><ul class="am-s en"></ul></section></div>`;
    $('[data-am-q]', el).addEventListener('input', () => this.busca(el));
    $('.am-c', el).addEventListener('submit', async (e) => { e.preventDefault(); const i = e.target.c; try { const n = await friendsService.porCodigo(i.value); i.value = ''; avisar(`Solicitud enviada a ${n}`); } catch (er) { avisar(er.message); i.focus(); } });
    $('.am-u', el).addEventListener('change', (e) => { const i = e.target.closest('[data-am-n]'); if (i) friendsService.renombrar(i.dataset.amN, i.value.trim()); });
  },
  async busca(el) {
    const q = $('[data-am-q]', el).value, L = await friendsService.buscar(q);
    $('.am-r', el).innerHTML = L.map((x) => `<li>${inicial(x)}<div><b>${esc(x.n)}</b><span>${esc(x.u)}</span></div>${x.ya ? `<span class="nota">${{ amigo: 'Ya es tu amigo', enviada: 'Solicitud enviada', recibida: 'Te escribió: acepta abajo' }[x.ya]}</span>` : `<button class="mini" data-cp="am-pide" data-u="${esc(x.u)}" data-n="${esc(x.n)}">Enviar solicitud</button>`}</li>`).join('') || (q.trim() ? '<li class="nota">Nadie con ese usuario. Prueba con su código.</li>' : '');
  },
  pintar() {
    const el = $('#cp-amigos'), F = FR(), ae = document.activeElement; $('.am-n', el).textContent = `${F.amigos.length} · datos de ejemplo`; $('.am-y b', el).textContent = F.yo.cod; const qg = $('.am-qg .cm-q', el); if (qg.dataset.c !== F.yo.cod) { qg.dataset.c = F.yo.cod; qg.innerHTML = QR.svg(F.yo.cod); }
    if (!(ae && ae.matches && ae.matches('[data-am-n]'))) $('.am-u', el).innerHTML = F.amigos.map((a) => { const s = duoSyncService.estado(a.id), act = a.id === F.activo; return `<li class="${act ? 'act' : ''}">${inicial(a)}<div class="am-q"><input data-am-n="${a.id}" value="${esc(a.n)}" maxlength="20" aria-label="Nombre de ${esc(a.n)}"><span>${esc(a.u)} · ${a.pausa ? `en pausa hasta el ${dm(a.pausa.hasta)}` : a.linea ? '<i class="on"></i>en línea' : 'desconectado'}</span></div>
      <p class="am-k"><b class="num">${s.n} d</b><span>Fuego Cruzado</span></p><p class="am-k"><b class="num">${a.h2h.yo}–${a.h2h.el}</b><span>H2H</span></p><div class="fila"><button class="btn${act ? '' : ' prim'}" data-cp="am-comp" data-id="${a.id}" data-fk="ac-${a.id}" aria-pressed="${act}">${act ? 'Rival activo' : 'Competir'}</button><button class="btn" data-cp="am-chat" data-id="${a.id}" data-fk="ah-${a.id}">Chat${sinLeer(a.id) ? ` <i class="cuenta">${sinLeer(a.id)}</i>` : ''}</button><button class="btn" data-cp="am-priv" data-id="${a.id}" data-fk="ap-${a.id}" aria-haspopup="dialog">Privacidad</button><button class="chip" data-cp="am-borra" data-id="${a.id}" data-fk="ab-${a.id}">Eliminar</button></div></li>`; }).join('') || '<li class="nota">Todavía no tienes amigos aquí. Busca a alguien o comparte tu código.</li>';
    const T = [{ n: 'Tú', c: 'yo', d: (k) => ptsDia(k, 'yo') }, ...F.amigos.map((a) => ({ n: a.n, c: a.id === F.activo ? 'act' : '', d: (k) => (a.id === F.activo ? ptsDia(k, 'el') : amDia(a, k).pts) }))].map((x) => ({ ...x, v: diasSem().reduce((s, k) => s + x.d(k), 0) })).sort((x, y) => y.v - x.v), mx = Math.max(1, T[0].v); $('.am-t', el).innerHTML = T.map((x, i) => `<li class="${x.c}"><span>${i + 1}</span><b>${esc(x.n)}</b><span class="am-7" role="img" aria-label="Puntos por día: ${diasSem().map((k) => x.d(k)).join(', ')}">${semDe(hoyD()).map((k) => `<span><i style="--h:${k <= hoyD() ? Math.min(1, x.d(k) / 150) : 0}"></i>${LETRA[fecha(k).getDay()]}</span>`).join('')}</span><i style="--f:${x.v / mx}"></i><b class="num">${n0(x.v)}</b></li>`).join('');
    $('.re', el).innerHTML = F.recibidas.map((x) => `<li>${inicial(x)}<div><b>${esc(x.n)}</b><span>${esc(x.u)}</span></div><button class="mini ok" data-cp="am-resp" data-u="${esc(x.u)}" data-v="1">Aceptar</button><button class="mini" data-cp="am-resp" data-u="${esc(x.u)}">Rechazar</button></li>`).join('') || '<li class="nota">Ninguna pendiente</li>';
    $('.en', el).innerHTML = F.enviadas.map((x) => `<li>${inicial(x)}<div><b>${esc(x.n)}</b><span>${esc(x.u)}</span></div><button class="mini" data-cp="am-canc" data-u="${esc(x.u)}">Cancelar</button></li>`).join('') || '<li class="nota">Ninguna enviada</li>'; this.busca(el);
  },
};
/* ---------- semáforo: qué ve cada amigo y qué se queda aquí ---------- */
function abrirSemaforo(id = amigoAct().id) {
  const html = () => {
    const F = FR(), a = amigo(id) || amigoAct(), sw = (k) => { const [n, d] = PERMISOS[k], on = !!a.permisos[k], real = F.estricto ? k === 'entreno' : on; return `<label class="cp-sw se-${real ? 'si' : 'no'}"><input type="checkbox" data-pm="${k}"${real ? ' checked' : ''}${F.estricto ? ' disabled' : ''}> <span>${n}<small>${d}${real ? '' : ' · solo tuyo'}</small></span></label>`; }, N = Object.keys(PERMISOS).filter((k) => !EXACTOS.includes(k));
    return `<label class="cp-sw se-m"><input type="checkbox" data-pm-e${F.estricto ? ' checked' : ''}> <span>Modo Privacidad Estricto<small>Todos tus amigos ven solo ✓ y puntos, pase lo que pase abajo</small></span></label>
      ${F.amigos.length > 1 ? `<div class="seg" role="group" aria-label="Amigo">${F.amigos.map((x) => `<button data-pa="${x.id}" aria-pressed="${x.id === a.id}">${esc(x.n)}</button>`).join('')}</div>` : ''}
      <div class="se-2"><div><h3>Público para Dúo</h3>${N.map(sw).join('')}</div><div><h3>Datos exactos</h3>${EXACTOS.map(sw).join('')}</div></div>
      <div class="se-fi"><h3>Siempre solo tuyo</h3><p class="nota">Notas de sesiones y del día, bóveda de Fotos, ánimo, sueño, hábitos, Filtro de 48 h y todo lo de Finanzas. No tienen interruptor: nunca salen a Dúo.</p></div>`;
  };
  abrirPanel({ ancla: null, clase: 'centro se-pan', ancho: 620, titulo: 'Semáforo de privacidad', html: html(), montar: (p) => {
    const re = (f) => { $('.p-cuerpo', p).innerHTML = html(); const x = $(f, p); if (x) x.focus(); };
    p.addEventListener('change', async (e) => { const k = e.target.dataset.pm; if (e.target.dataset.pmE !== undefined) { await friendsService.estricto(e.target.checked); re('[data-pm-e]'); } else if (k) { await friendsService.permiso(id, k, e.target.checked); re(`[data-pm="${k}"]`); if (e.target.checked && EXACTOS.includes(k)) avisar(`${amigo(id).n} podrá ver: ${PERMISOS[k][0].toLowerCase()}`); } });
    p.addEventListener('click', (e) => { const b = e.target.closest('[data-pa]'); if (b) { id = b.dataset.pa; re(`[data-pa="${id}"]`); } });
  } });
}
Object.assign(ACC, {
  'am-pide': async (b) => { await friendsService.solicitar(b.dataset.u, b.dataset.n); avisar(`Solicitud enviada a ${b.dataset.n}`); }, 'am-resp': async (b) => { const n = (FR().recibidas.find((x) => x.u === b.dataset.u) || {}).n; await friendsService.responder(b.dataset.u, !!b.dataset.v); avisar(b.dataset.v ? `${n} ya es tu amigo` : 'Solicitud rechazada'); }, 'am-canc': (b) => friendsService.cancelar(b.dataset.u),
  'am-comp': async (b) => { await friendsService.activar(b.dataset.id); irSub('arena'); }, 'am-chat': (b) => abrirChat(b.dataset.id), 'am-priv': (b) => abrirSemaforo(b.dataset.id),
  'am-borra': (b) => { const a = amigo(b.dataset.id); abrirPanel({ ancla: b, ancho: 340, titulo: `Eliminar a ${a.n}`, html: '<p>Sale de tu lista y dejan de competir. Su chat queda en este equipo.</p><div class="fila fin"><button class="chip" data-acc="cerrar">Cancelar</button><button class="btn prim" data-ok>Eliminar</button></div>', montar: (p) => $('[data-ok]', p).addEventListener('click', () => { const t = friendsStore.copia(); cerrarPanel(true); friendsService.eliminar(a.id); avisar(`${a.n} ya no está en tu lista`, () => friendsStore.volver(t)); }) }); },
  'am-copia': async (b) => { const t = document.createElement('textarea'); t.value = FR().yo.cod; t.className = 'sr'; b.after(t); avisar((await copiar(t.value, t)) ? 'Código copiado' : 'No pude copiar'); t.remove(); },
  'am-qr': (b) => abrirPanel({ ancla: b, ancho: 300, titulo: 'Tu invitación', html: `<div class="cm-q">${QR.svg(FR().yo.cod)}</div><p class="am-gr num">${FR().yo.cod}</p><p class="nota">Lleva solo tu código. Quien lo lea puede mandarte una solicitud.</p>` }),
});
