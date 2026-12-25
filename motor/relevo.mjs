#!/usr/bin/env node
// Motor de relevo del chat de MONA: Claude → Antigravity → Respaldo.
// Llama solo a los programas oficiales (claude, agy) y a OmniRoute con claves de API.
// Nunca usa el inicio de sesión de Antigravity fuera de su CLI oficial.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ORDEN = ['claude', 'agy', 'resp'];
export const NOMBRE = { claude: 'Claude', agy: 'Antigravity', resp: 'Respaldo' };
const UNA_HORA = 3600e3;
const MAX_TURNO = 1200;      // caracteres por turno dentro de un traspaso
const MAX_TURNOS = 10;       // turnos recientes que viajan en un traspaso

// ---------- utilidades ----------
export function correr(cmd, args, { cwd, entrada, timeoutMs = 30 * 60e3, sinShell = false } = {}) {
  // Con shell (Windows) cada argumento tiene que ser simple: así nadie cuela otro comando por el modelo o el id.
  const conShell = process.platform === 'win32' && !sinShell;
  const raro = [cmd, ...args].find(x => !/^[\w.:/@=-]+$/.test(x));
  if (conShell && raro !== undefined) throw new Error(`argumento no permitido: ${raro}`);
  return new Promise((resolve) => {
    const out = [], err = [];
    let p;
    try {
      // En Windows claude/agy/omniroute son .cmd: hace falta shell. Ningún texto del usuario va en args (va por stdin).
      // sinShell: un .exe real (agy) recibe los argumentos tal cual, sin pasar por cmd (así el texto del usuario no se interpreta).
      p = conShell
        ? spawn([cmd, ...args].join(' '), { cwd, shell: true, windowsHide: true })
        : spawn(cmd, args, { cwd, windowsHide: true });
    } catch (e) { resolve({ codigo: -1, out: '', err: String(e) }); return; }
    const t = setTimeout(() => { err.push(Buffer.from('\n[tiempo agotado]')); p.kill(); }, timeoutMs);
    p.stdout.on('data', d => out.push(d));
    p.stderr.on('data', d => err.push(d));
    p.on('error', e => err.push(Buffer.from(String(e))));
    p.on('close', codigo => {
      clearTimeout(t);
      resolve({ codigo, out: Buffer.concat(out).toString('utf8'), err: Buffer.concat(err).toString('utf8') });
    });
    p.stdin.on('error', () => {});
    p.stdin.end(entrada ?? '', 'utf8');
  });
}

export function esLimite(texto) {
  return /usage limit|rate limit|hit your( \w+)? limit|limit reached|out of (usage|credits)|quota|resource[_ ]exhausted|\b429\b|l[ií]mite de uso|sin cupo/i
    .test(texto || '');
}

// Hora a la que vuelve el cupo, sacada del mensaje de error. null si no se puede saber.
export function parseRecarga(texto, ahora = new Date()) {
  if (!texto) return null;
  const ep = texto.match(/\|(\d{10})\b/);
  if (ep) return new Date(+ep[1] * 1000);
  const m = texto.match(/(?:resets?|se recarga|reinicia)[^0-9|]{0,12}(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (m) {
    let h = +m[1];
    const min = +(m[2] || 0), ap = (m[3] || '').toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (h > 23 || min > 59) return null;
    const d = new Date(ahora);
    d.setHours(h, min, 0, 0);
    if (d <= ahora) d.setDate(d.getDate() + 1);
    return d;
  }
  const r = texto.match(/(?:in|en)\s+(\d+)\s*(h|hours?|horas?|min|minutes?|minutos?)\b/i);
  if (r) return new Date(ahora.getTime() + +r[1] * (/^h/i.test(r[2]) ? UNA_HORA : 60e3));
  return null;
}

const limpiarRuido = s => s.split(/\r?\n/)
  .filter(l => !/Loaded env|STORAGE_ENCRYPTION|DeprecationWarning|DEP0190|trace-deprecation/.test(l))
  .join('\n').trim();

// `agy usage` da líneas «Gemini Models<TAB>Five Hour Limit Remaining<TAB>0%<TAB>2026-12-09T07:38:14Z».
// Si un límite está en 0 %, la recarga es la fecha más tardía de los que están en 0 %.
export function leerUsoAgy(texto) {
  const filas = texto.split(/\r?\n/).map(l => l.split('\t')).filter(c => c.length >= 4 && /%$/.test(c[2].trim()))
    .map(c => ({ grupo: c[0].trim(), limite: c[1].trim(), queda: parseFloat(c[2]), recarga: new Date(c[3].trim()) }));
  const agotadas = filas.filter(f => f.queda <= 0 && f.recarga.getFullYear() > 2000);
  return { filas, recarga: agotadas.length ? new Date(Math.max(...agotadas.map(f => f.recarga.getTime()))) : null };
}
async function recargaAgy(cmd) {
  const r = await correr(cmd, ['usage'], { sinShell: true, timeoutMs: 30e3 });
  return leerUsoAgy(r.out).recarga;
}

// ---------- adaptadores reales ----------
export const adaptadoresReales = {
  claude: {
    conMemoria: true, tocaArchivos: true,
    async enviar({ prompt, carpeta, idPrevio, opciones }) {
      const args = ['-p', '--output-format', 'stream-json', '--verbose'];
      if (idPrevio) args.push('--resume', idPrevio);
      if (opciones.modeloClaude) args.push('--model', opciones.modeloClaude);
      // Por defecto no edita sin permiso; con --permisos acceptEdits puede cambiar archivos de la carpeta.
      args.push('--permission-mode', opciones.permisos || 'default');
      const r = await correr('claude', args, { cwd: carpeta, entrada: prompt });
      let final = null;
      const archivos = new Set();
      for (const linea of r.out.split(/\r?\n/)) {
        if (!linea.trim().startsWith('{')) continue;
        let j;
        try { j = JSON.parse(linea); } catch { continue; }
        if (j.type === 'result') final = j;
        if (j.type === 'assistant') {
          for (const c of j.message?.content || []) {
            if (c.type === 'tool_use' && /^(Edit|Write|NotebookEdit|MultiEdit)$/.test(c.name) && c.input?.file_path) archivos.add(c.input.file_path);
          }
        }
      }
      if (!final) return { error: (r.err || r.out || `claude terminó con código ${r.codigo} sin respuesta`).trim().slice(0, 600) };
      const texto = String(final.result ?? '');
      if (final.is_error) {
        if (esLimite(texto)) return { limite: true, recarga: parseRecarga(texto), detalle: texto };
        if (/authenticate|not logged in|log ?in|OAuth|credentials/i.test(texto)) {
          return { noDisponible: true, error: 'Claude no tiene la sesión iniciada en la terminal: abre una terminal, escribe «claude» y luego /login.' };
        }
        return { error: texto || final.terminal_reason || 'error de Claude' };
      }
      return { texto, id: final.session_id, archivos: [...archivos] };
    }
  },

  // CLI oficial de Antigravity 1.5.26 (usa la sesión del Antigravity instalado).
  // El mensaje va como valor de -p (agy no lo lee de stdin en modo texto); se llama al .exe sin shell.
  agy: {
    conMemoria: true, tocaArchivos: true,
    async enviar({ prompt, carpeta, idPrevio, opciones }) {
      const cmd = process.env.RELEVO_AGY_CMD || 'agy';
      const modo = { acceptEdits: 'accept-edits', plan: 'plan', auto: 'auto' }[opciones.permisos];
      const args = ['--output-format', 'json'];
      if (modo) args.push('--mode', modo);
      if (idPrevio) args.push('--conversation', idPrevio);
      if (opciones.modeloAgy) args.push('--model', opciones.modeloAgy);
      args.push('-p', prompt);
      const r = await correr(cmd, args, { cwd: carpeta, sinShell: true });
      const todo = `${r.out}\n${r.err}`.trim();
      const linea = r.out.split(/\r?\n/).filter(l => l.trim().startsWith('{')).at(-1);
      let j = null;
      try { j = linea ? JSON.parse(linea) : null; } catch { j = null; }
      if (j && j.status === 'SUCCESS') return { texto: String(j.response ?? '').trim(), id: j.conversation_id };
      const detalle = j ? JSON.stringify(j).slice(0, 600) : todo.slice(0, 600);
      if (esLimite(detalle)) return { limite: true, recarga: await recargaAgy(cmd) || parseRecarga(detalle), detalle };
      if (/ENOENT|not recognized|no se reconoce|cannot find/i.test(todo)) return { noDisponible: true, error: 'La CLI de Antigravity (agy) no está.' };
      if (/sign ?in|log ?in|authenticat|unauthori[sz]ed|credentials/i.test(detalle)) return { noDisponible: true, error: 'Antigravity no tiene la sesión iniciada: abre la app de Antigravity e inicia sesión.' };
      return { error: detalle || `agy terminó con código ${r.codigo}` };
    }
  },

  // Combo «respaldo» de OmniRoute: solo claves de API (Gemini, OpenRouter gratis). No toca archivos.
  resp: {
    conMemoria: false, tocaArchivos: false,
    async enviar({ prompt, opciones }) {
      const combo = opciones.comboRespaldo || 'respaldo';
      const pedir = () => correr('omniroute', ['chat', '--combo', combo, '--stdin', '--no-history', '--no-color', '--quiet'],
        { entrada: prompt, timeoutMs: 5 * 60e3 });
      const apagado = s => /not running|ECONNREFUSED|fetch failed/i.test(s);
      let r = await pedir();
      let out = limpiarRuido(r.out), err = limpiarRuido(r.err), todo = `${out}\n${err}`;
      if (apagado(todo) && await prenderOmniRoute()) {
        r = await pedir();
        out = limpiarRuido(r.out); err = limpiarRuido(r.err); todo = `${out}\n${err}`;
      }
      if (apagado(todo)) return { noDisponible: true, error: 'OmniRoute está apagado y no se pudo prender («omniroute serve»).' };
      if (r.codigo !== 0) {
        if (esLimite(todo)) return { limite: true, recarga: parseRecarga(todo), detalle: todo.slice(0, 400) };
        return { error: (err || out).slice(0, 600) || `omniroute terminó con código ${r.codigo}` };
      }
      return { texto: out };
    }
  }
};

// OmniRoute se prende solo la primera vez que hace falta el respaldo; quien lo prendió lo apaga al salir.
export const omniRoute = { prendidoPorMi: false };
async function omniRouteArriba() {
  try { const r = await fetch('http://localhost:20128/v1/models'); return r.status === 200 || r.status === 401; } catch { return false; }
}
async function prenderOmniRoute() {
  if (await omniRouteArriba()) return true;
  await correr('omniroute', ['serve', '--daemon', '--no-open', '--no-tray'], { timeoutMs: 60e3 });
  for (let i = 0; i < 20; i++) {
    if (await omniRouteArriba()) { omniRoute.prendidoPorMi = true; return true; }
    await new Promise(r => setTimeout(r, 1500));
  }
  return false;
}
export async function apagarOmniRouteSiLoPrendi() {
  if (omniRoute.prendidoPorMi) { await correr('omniroute', ['stop'], { timeoutMs: 30e3 }); omniRoute.prendidoPorMi = false; }
}

// ---------- el traspaso ----------
const corto = (s, n = MAX_TURNO) => (s.length > n ? s.slice(0, n) + ' […]' : s);
function lineaTurno(t) {
  if (t.rol === 'usuario') return `- Usuario: ${corto(t.texto)}`;
  if (t.rol === 'ia') return `- ${NOMBRE[t.motor]}: ${corto(t.texto)}${t.archivos?.length ? `\n  (archivos que tocó: ${t.archivos.join(', ')})` : ''}`;
  return `- (aviso) ${corto(t.texto, 300)}`;
}

export function armarPrompt(s, m, texto, { motivo, ad }) {
  const previos = s.turnos.slice(0, -1);          // el último es el mensaje nuevo del usuario
  const cambio = s.motor && s.motor !== m;
  if (!previos.length) return texto;
  if (ad.conMemoria && s.ids[m] && !cambio) return texto; // ese motor ya recuerda la conversación

  let contexto;
  if (ad.conMemoria && s.ids[m]) {
    // vuelve un motor que ya estuvo: solo lo que se perdió
    let ult = -1;
    previos.forEach((t, i) => { if (t.rol === 'ia' && t.motor === m) ult = i; });
    contexto = previos.slice(ult + 1);
  } else {
    contexto = previos.slice(-MAX_TURNOS);
    const primero = previos.find(t => t.rol === 'usuario');
    if (primero && !contexto.includes(primero)) contexto = [primero, { rol: 'sistema', texto: '(se omiten turnos intermedios)' }, ...contexto];
  }

  const partes = [];
  if (cambio) {
    partes.push(`[TRASPASO DE MONA · sesión «${s.titulo}»]`,
      `Esta sesión la venía atendiendo ${NOMBRE[s.motor]}, que ${motivo}. Retómala donde quedó, sin repetir lo que ya está hecho.`);
  } else {
    partes.push(`[CONTEXTO DE MONA · sesión «${s.titulo}»]`, 'Conversación hasta ahora:');
  }
  partes.push(`Carpeta de trabajo: ${s.carpeta}`);
  if (!ad.tocaArchivos) partes.push('No tienes acceso a los archivos: responde con lo que sabes y di qué habría que revisar en ellos.');
  partes.push('', cambio ? 'Lo que pasó desde entonces (del más viejo al más nuevo):' : '', ...contexto.map(lineaTurno), '',
    'Antes de cambiar algo grande, revisa el estado real de los archivos. Las reglas de la carpeta (CLAUDE.md / AGENTS.md) siguen valiendo.',
    '', 'mensaje nuevo del usuario:', texto);
  return partes.filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
}

// ---------- el motor ----------
export function crearMotor({ adaptadores = adaptadoresReales, datos, reloj = () => new Date() } = {}) {
  const dirSes = path.join(datos, 'sesiones');
  const archCupos = path.join(datos, 'cupos.json');
  fs.mkdirSync(dirSes, { recursive: true });
  const leer = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return def; } };
  const guardar = (f, o) => { const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(o, null, 2)); fs.renameSync(tmp, f); };
  const archSes = id => {
    if (!/^[\w-]{1,64}$/.test(String(id))) throw new Error('id de sesión no válido');
    return path.join(dirSes, id + '.json');
  };

  const cupos = () => leer(archCupos, {});
  const libre = (m, ahora) => { const c = cupos()[m]; return !c?.agotadoHasta || new Date(c.agotadoHasta) <= ahora; };
  function marcarAgotado(m, recarga, ahora, detalle) {
    const c = cupos();
    c[m] = { agotadoHasta: (recarga || new Date(ahora.getTime() + UNA_HORA)).toISOString(), estimado: !recarga, detalle: String(detalle || '').slice(0, 300), marcado: ahora.toISOString() };
    guardar(archCupos, c);
  }
  function liberar(m) { const c = cupos(); delete c[m]; guardar(archCupos, c); }
  function proximaRecarga(ahora) {
    const c = cupos();
    const prox = ORDEN.map(m => ({ m, h: c[m]?.agotadoHasta })).filter(x => x.h && new Date(x.h) > ahora).sort((a, b) => a.h.localeCompare(b.h))[0];
    return prox ? `${NOMBRE[prox.m]} vuelve ${new Date(prox.h).toLocaleString('es-CL', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}.` : '';
  }

  function nuevaSesion({ titulo, carpeta } = {}) {
    const s = { id: randomUUID().slice(0, 8), titulo: titulo || 'Sesión nueva', carpeta: path.resolve(carpeta || process.cwd()),
      creada: reloj().toISOString(), motor: null, ids: {}, turnos: [], traspasos: [] };
    guardar(archSes(s.id), s);
    return s;
  }
  const cargar = id => leer(archSes(id), null);
  const fechaDe = s => s.turnos.at(-1)?.t || s.creada;
  const listar = () => fs.readdirSync(dirSes).filter(f => f.endsWith('.json'))
    .map(f => leer(path.join(dirSes, f), null)).filter(Boolean)
    .sort((a, b) => fechaDe(b).localeCompare(fechaDe(a)));

  function motivoPara(prev, m, ahora, forzado, noDisp) {
    if (!libre(prev, ahora)) return 'se quedó sin cupo';
    if (noDisp.has(prev)) return 'no está disponible ahora';
    if (forzado) return 'el usuario eligió cambiar de motor';
    if (ORDEN.indexOf(m) < ORDEN.indexOf(prev)) return `dejó la sesión porque ${NOMBRE[m]} volvió a tener cupo`;
    return 'no pudo seguir';
  }

  async function enviar(id, texto, { motor = 'auto', opciones = {} } = {}) {
    const s = cargar(id);
    if (!s) throw new Error('No existe la sesión ' + id);
    const ahora = reloj();
    const forzado = motor !== 'auto';
    if (forzado && !ORDEN.includes(motor)) throw new Error(`motor desconocido: ${motor} (usa auto, ${ORDEN.join(', ')})`);
    const candidatos = forzado ? [motor] : ORDEN.filter(m => libre(m, ahora));
    if (!candidatos.length) return { ok: false, error: `Todos los motores están sin cupo. ${proximaRecarga(ahora)}`.trim(), intentos: [] };

    s.turnos.push({ rol: 'usuario', texto, t: ahora.toISOString() });
    if (s.titulo === 'Sesión nueva' && s.turnos.filter(t => t.rol === 'usuario').length === 1) {
      const una = texto.replace(/\s+/g, ' ').trim();
      s.titulo = una.length > 60 ? una.slice(0, 58) + '…' : una;
    }
    const intentos = [];
    for (const m of candidatos) {
      const ad = adaptadores[m];
      const cambio = !!(s.motor && s.motor !== m);
      const noDisp = new Set(intentos.filter(x => x.noDisponible).map(x => x.motor));
      const motivo = cambio ? motivoPara(s.motor, m, reloj(), forzado, noDisp) : '';
      const prompt = armarPrompt(s, m, texto, { motivo, ad });
      const r = await ad.enviar({ prompt, carpeta: s.carpeta, idPrevio: ad.conMemoria ? s.ids[m] : null, opciones });
      if (r.limite) {
        marcarAgotado(m, r.recarga, reloj(), r.detalle);
        intentos.push({ motor: m, limite: true, recarga: r.recarga || null });
        s.turnos.push({ rol: 'sistema', texto: `${NOMBRE[m]} se quedó sin cupo.`, t: reloj().toISOString() });
        continue;
      }
      if (r.noDisponible && !forzado) {
        // no está instalado, apagado o sin sesión: se salta sin marcarlo sin cupo, y se avisa
        intentos.push({ motor: m, noDisponible: true, error: r.error });
        s.turnos.push({ rol: 'sistema', texto: `${NOMBRE[m]} no está disponible: ${r.error}`, t: reloj().toISOString() });
        continue;
      }
      if (r.error) {
        intentos.push({ motor: m, error: r.error });
        s.turnos.push({ rol: 'sistema', texto: `${NOMBRE[m]} falló: ${r.error}`, t: reloj().toISOString() });
        guardar(archSes(s.id), s);
        return { ok: false, motor: m, error: r.error, intentos };
      }
      let traspaso = null;
      if (cambio) {
        traspaso = { de: s.motor, a: m, t: reloj().toISOString(), motivo, texto: prompt };
        s.traspasos.push(traspaso);
      }
      if (r.id) s.ids[m] = r.id;
      s.motor = m;
      s.turnos.push({ rol: 'ia', motor: m, texto: r.texto, archivos: r.archivos || [], t: reloj().toISOString() });
      guardar(archSes(s.id), s);
      return { ok: true, motor: m, texto: r.texto, traspaso, intentos, prompt };
    }
    guardar(archSes(s.id), s);
    const fuera = intentos.filter(x => x.noDisponible).map(x => `${NOMBRE[x.motor]}: ${x.error}`);
    const error = fuera.length
      ? `Ningún motor pudo responder. ${proximaRecarga(reloj())}\n${fuera.join('\n')}`
      : `Todos los motores se quedaron sin cupo. ${proximaRecarga(reloj())}`;
    return { ok: false, error: error.trim(), intentos };
  }

  // La carpeta solo se cambia antes de que responda un motor (Claude guarda sus sesiones por carpeta).
  function cambiarCarpeta(id, carpeta) {
    const s = cargar(id);
    if (!s) throw new Error('No existe la sesión ' + id);
    if (s.turnos.some(t => t.rol === 'ia')) throw new Error('La carpeta ya no se puede cambiar: la sesión ya empezó.');
    s.carpeta = path.resolve(carpeta);
    guardar(archSes(s.id), s);
    return s;
  }
  function renombrar(id, titulo) {
    const s = cargar(id);
    if (!s) throw new Error('No existe la sesión ' + id);
    s.titulo = String(titulo || '').trim().slice(0, 80) || s.titulo;
    guardar(archSes(s.id), s);
    return s;
  }

  return { nuevaSesion, cargar, listar, enviar, cupos, liberar, libre, cambiarCarpeta, renombrar };
}

// ---------- uso desde la terminal ----------
const AYUDA = `Motor de relevo de MONA (Claude → Antigravity → Respaldo)

  node relevo.mjs nueva "<título>" [--carpeta <ruta>]
  node relevo.mjs enviar <id> "<mensaje>" [--motor auto|claude|agy|resp] [--permisos default|acceptEdits|plan] [--modelo <modelo de Claude>]
  node relevo.mjs sesiones
  node relevo.mjs ver <id>
  node relevo.mjs cupos
  node relevo.mjs liberar <claude|agy|resp>

Datos en RELEVO_DATOS (por defecto ~/.euclides/chat).`;

async function cli(argv) {
  const pos = [], op = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) op[argv[i].slice(2)] = argv[++i];
    else pos.push(argv[i]);
  }
  const motor = crearMotor({ datos: process.env.RELEVO_DATOS || path.join(os.homedir(), '.euclides', 'chat') });
  const [cmd, a, b] = pos;
  if (cmd === 'nueva') {
    const s = motor.nuevaSesion({ titulo: a, carpeta: op.carpeta });
    console.log(`Sesión ${s.id} · «${s.titulo}» · ${s.carpeta}`);
  } else if (cmd === 'enviar') {
    const r = await motor.enviar(a, b, { motor: op.motor || 'auto', opciones: { permisos: op.permisos, modeloClaude: op.modelo } });
    for (const x of r.intentos) {
      if (x.limite) console.log(`· ${NOMBRE[x.motor]} sin cupo${x.recarga ? ' hasta ' + new Date(x.recarga).toLocaleString('es-CL') : ''}`);
      if (x.noDisponible && r.ok) console.log(`· ${NOMBRE[x.motor]} no disponible: ${x.error}`);
    }
    if (r.traspaso) console.log(`⇄ Traspaso ${NOMBRE[r.traspaso.de]} → ${NOMBRE[r.traspaso.a]} (${r.traspaso.motivo})`);
    if (r.ok) console.log(`\n[${NOMBRE[r.motor]}]\n${r.texto}`);
    else { console.error(`✗ ${r.error}`); process.exitCode = 1; }
  } else if (cmd === 'sesiones') {
    for (const s of motor.listar()) console.log(`${s.id}  ${(s.motor ? NOMBRE[s.motor] : '—').padEnd(11)} ${s.titulo}  ·  ${s.carpeta}`);
  } else if (cmd === 'ver') {
    const s = motor.cargar(a);
    if (!s) { console.error('No existe'); process.exitCode = 1; return; }
    console.log(`«${s.titulo}» · ${s.carpeta}`);
    for (const t of s.turnos) console.log(lineaTurno(t));
    for (const t of s.traspasos) console.log(`⇄ ${t.t} ${NOMBRE[t.de]} → ${NOMBRE[t.a]}: ${t.motivo}`);
  } else if (cmd === 'cupos') {
    const c = motor.cupos(), ahora = new Date();
    for (const m of ORDEN) console.log(`${NOMBRE[m].padEnd(11)} ${motor.libre(m, ahora) ? 'libre' : 'sin cupo hasta ' + new Date(c[m].agotadoHasta).toLocaleString('es-CL') + (c[m].estimado ? ' (estimado)' : '')}`);
  } else if (cmd === 'liberar') {
    motor.liberar(a);
    console.log(`${NOMBRE[a] || a} marcado como libre.`);
  } else console.log(AYUDA);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
}
