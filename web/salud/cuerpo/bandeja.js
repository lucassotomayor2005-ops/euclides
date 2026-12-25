'use strict';
/* ============================================================
   BANDEJA DE ACTIVIDAD (la campana) y MODO PAUSA / VIAJE JUSTO.
   En Dúo la bandeja muestra solo lo de Dúo: ni comidas, ni Forja, ni check-ins personales.
   ============================================================ */
function avisosTodos() {
  const L = [], a = (t, ico, x, d, f, n = 1) => L.push({ t, ico, x, d, f, n }), P = DU().pausa;
  if (!P) {
    FR().recibidas.forEach((s) => a('Invitaciones', 'mas', `${s.n} quiere ser tu amigo`, s.u, () => irDuo('amigos'))); FR().amigos.forEach((x) => { const n = sinLeer(x.id); if (n) { const m = hilo(x.id).filter((y) => y.de === 'el').slice(-1)[0]; a('Mensajes', m.t === 'foto' ? 'imagen' : 'coach', `${x.n}: ${m.t === 'txt' ? m.x : RESUMEN_M[m.t]}`, `${n} sin leer · ${hace(m.ts)}`, () => abrirChat(x.id), n); } });
    DU().duelos.filter((d) => d.est === 'pendiente' && d.de === 'el').forEach((d) => a('Duelos', 'rayo', `${(amigo(d.am) || { n: 'Un amigo' }).n} te reta: ${DUELOS[d.tipo][0]}, ${d.h} h`, hace(d.ts), () => irDuo('arena'))); DU().sesiones.filter((s) => s.t0 || s.k === hoyD()).forEach((s) => a('Sesiones', 'repetir', `${s.tipo} con ${(amigo(s.am) || { n: 'tu amigo' }).n}`, s.t0 ? 'Ambos activos ahora' : `hoy, ${s.h}`, () => irDuo('arena')));
    DU().avisos.slice(0, 8).forEach((v) => a('Toques y resultados', v.t === 'duelo' ? 'estrella' : 'rayo', v.x, hace(v.ts), () => irDuo('arena'), v.v ? 0 : 1));
  }
  if (!enDuo()) {
    const e = Rituales.e, t = Date.now(); e.filtro.items.filter((x) => Rituales.estadoItem(x, t) === 'listo').forEach((x) => a('Recordatorios', 'ok', `Listo para decidir: ${x.n}`, 'pasaron 48 h', () => abrirForja('filtro'))); if (e.dorada.reloj && t >= e.dorada.reloj + e.dorada.min * 6e4) a('Recordatorios', 'sol', 'Confirma tu Hora Dorada', 'el tiempo ya pasó', () => abrirForja('dorada')); if (minutosAhora() >= 20 * 60 && !Rituales.sellada(e, K_HOY)) a('Recordatorios', 'luna', 'Deja lista la noche', '3 preparativos para mañana', () => abrirForja('noche'));
    const c = pendientes().filter((p) => !p.ok); if (c.length) a('Check-ins', 'ok', `Faltan ${c.length} registros de hoy`, c.slice(0, 3).map((p) => p.t.toLowerCase()).join(', '), () => abrirCheckin(null), minutosAhora() >= 21 * 60 ? 1 : 0);
  } return L;
}
function irDuo(s) { if (PEST !== 'cuerpo') mostrarPestana('cuerpo'); if (!enDuo()) { C().subD = s; ponerModo('duo'); } else irSub(s); }
const htmlCampana = () => '<button class="ico-b campana" data-cp="bandeja" data-fk="bandeja" aria-haspopup="dialog" title="Actividad"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4"/></svg><i class="cuenta" hidden></i></button>';
function pintarCampana() { const n = avisosTodos().reduce((s, x) => s + x.n, 0); $$('.campana').forEach((b) => { const i = $('.cuenta', b); i.hidden = !n; i.textContent = n > 9 ? '9+' : n; b.setAttribute('aria-label', `Actividad${n ? `: ${n} sin ver` : ''}`); }); if (panel && $('.ba-l', panel)) $('.ba-l', panel).innerHTML = htmlBandeja(); }
let BA = [];
function htmlBandeja() { BA = avisosTodos(); const P = DU().pausa, g = [...new Set(BA.map((x) => x.t))]; return `${P ? `<p class="nota">En pausa hasta el ${dm(P.hasta)}: las alertas de Dúo están en silencio.</p>` : ''}${g.map((t) => `<h3>${t}</h3><ul>${BA.map((x, i) => (x.t !== t ? '' : `<li><button data-ba="${i}"${x.n ? ' class="nv"' : ''}>${ic(x.ico)}<span><b>${esc(x.x)}</b><small>${esc(x.d)}</small></span></button></li>`)).join('')}</ul>`).join('') || (P ? '' : '<p class="nota">Nada nuevo. Aquí llegan toques, mensajes, duelos y recordatorios.</p>')}`; }
function abrirBandeja() { abrirPanel({ ancla: null, clase: 'cajon ba-p', ancho: 400, titulo: 'Actividad', cab: '<button class="mini" data-vis>Marcar vistos</button>', html: `<div class="ba-l">${htmlBandeja()}</div>`, montar: (p) => p.addEventListener('click', (e) => { const b = e.target.closest('[data-ba]'); if (b) { const f = BA[+b.dataset.ba].f; cerrarPanel(true); f(); return; } if (e.target.closest('[data-vis]')) { duoStateService.vistos(); FR().amigos.forEach((a) => duoChatService.leer(a.id)); } }) }); }
/* ---------- pausa: el amigo solo ve hasta cuándo; el motivo es tuyo ---------- */
function abrirPausa() {
  const P = DU().pausa; abrirPanel({ ancla: null, clase: 'centro', ancho: 440, titulo: 'Pausa / Viaje justo', html: P ? `<p>En pausa hasta el <b>${dm(P.hasta)}</b>${P.motivo ? ` · ${esc(P.motivo)}` : ''}.</p><p class="nota">Los plazos de duelos están congelados, no llegan alertas de Dúo y tus amigos ven «En pausa hasta el ${dm(P.hasta)}».</p><div class="fila fin"><button class="chip" data-acc="cerrar">Seguir en pausa</button><button class="btn prim" data-fin data-foco>Terminar pausa</button></div>` : `<form class="cp-form"><p class="nota">Congela duelos y alertas mientras no puedes competir parejo. No corta el Fuego Cruzado.</p><div class="g2"><label>Hasta<input name="k" type="date" min="${hoyD()}" value="${suma(hoyD(), 3)}" required data-foco></label><label>Motivo (solo tú lo ves)<select name="m"><option value="">Sin decir</option><option>Viaje</option><option>Salud</option><option>Exámenes</option></select></label></div><div class="fila fin"><button class="btn prim">Pausar</button></div></form>`, montar: (p) => {
    const f = $('form', p), b = $('[data-fin]', p); if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const k = e.target.k.value, m = e.target.m.value; cerrarPanel(true); await duoStateService.pausar({ hasta: k, motivo: m }); avisar(`En pausa hasta el ${dm(k)}`); }); if (b) b.addEventListener('click', async () => { cerrarPanel(true); await duoStateService.pausar(null); avisar('Volviste: los duelos siguen donde quedaron'); });
  } });
}
Object.assign(ACC, { bandeja: () => abrirBandeja() });
