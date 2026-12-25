// Pruebas del motor de relevo con motores simulados (no gasta cupo de nadie).
// Uso: node prueba.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { correr, crearMotor, parseRecarga, esLimite, armarPrompt, leerUsoAgy } from './relevo.mjs';

let ok = 0;
const caso = async (nombre, fn) => { await fn(); ok++; console.log('✓', nombre); };

// reloj controlable
let ahora = new Date('2026-12-08T15:00:00');
const reloj = () => new Date(ahora);

// motores simulados: cada uno guarda lo que recibió y responde según su guion
function falso(nombre, { conMemoria = false, tocaArchivos = true } = {}) {
  const f = {
    conMemoria, tocaArchivos, recibidos: [], guion: [],
    async enviar(args) {
      f.recibidos.push(args);
      const paso = f.guion.shift() || { texto: `${nombre} responde` };
      if (paso.limite) return { limite: true, recarga: paso.recarga || null, detalle: 'usage limit' };
      if (paso.noDisponible) return { noDisponible: true, error: paso.error };
      if (paso.error) return { error: paso.error };
      return { texto: paso.texto, id: conMemoria ? (args.idPrevio || `${nombre}-id-1`) : undefined, archivos: paso.archivos || [] };
    }
  };
  return f;
}

const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'relevo-'));
const claude = falso('claude', { conMemoria: true });
const agy = falso('agy');
const resp = falso('resp', { tocaArchivos: false });
const motor = crearMotor({ adaptadores: { claude, agy, resp }, datos, reloj });
const s = motor.nuevaSesion({ titulo: 'Correos de Axioma', carpeta: datos });

await caso('parseRecarga entiende los formatos de aviso', () => {
  const base = new Date('2026-12-08T15:00:00');
  assert.equal(parseRecarga('Claude AI usage limit reached|1765220400', base).getTime(), 1765220400000);
  assert.equal(parseRecarga("You've hit your limit · resets 6pm (America/Santiago)", base).getHours(), 18);
  const manana = parseRecarga('limit reached, resets at 4:30am', base);
  assert.equal(manana.getDate(), 9); assert.equal(manana.getHours(), 4); assert.equal(manana.getMinutes(), 30);
  assert.equal(parseRecarga('quota exceeded, try again in 2 hours', base).getHours(), 17);
  assert.equal(parseRecarga('algo raro', base), null);
  assert.ok(esLimite('Claude AI usage limit reached|123'));
  assert.ok(esLimite('RESOURCE_EXHAUSTED: quota'));
  assert.ok(!esLimite('Failed to authenticate: OAuth session expired'));
});

await caso('leerUsoAgy saca la hora de recarga de «agy usage»', () => {
  const lleno = 'Gemini Models\tWeekly Limit Remaining\t99%\t2026-12-13T02:29:04Z\nGemini Models\tFive Hour Limit Remaining\t100%\t2026-12-09T07:38:14Z\nClaude and GPT models\tWeekly Limit Remaining\t100%\t1970-01-01T00:00:00Z';
  assert.equal(leerUsoAgy(lleno).filas.length, 3);
  assert.equal(leerUsoAgy(lleno).recarga, null);
  const vacio = lleno.replace('100%\t2026-12-09', '0%\t2026-12-09');
  assert.equal(leerUsoAgy(vacio).recarga.toISOString(), '2026-12-09T07:38:14.000Z');
});

await caso('mensaje normal: responde Claude y guarda su sesión', async () => {
  claude.guion.push({ texto: 'Listo, agrupados por día.', archivos: ['web/correos.js'] });
  const r = await motor.enviar(s.id, 'Agrupa los correos por día');
  assert.equal(r.ok, true); assert.equal(r.motor, 'claude'); assert.equal(r.traspaso, null);
  assert.equal(claude.recibidos[0].prompt, 'Agrupa los correos por día');   // primer mensaje va tal cual
  assert.equal(motor.cargar(s.id).ids.claude, 'claude-id-1');
});

await caso('segundo mensaje a Claude: usa --resume y no repite contexto', async () => {
  const r = await motor.enviar(s.id, 'Los ocultos no cuentan');
  assert.equal(r.motor, 'claude');
  assert.equal(claude.recibidos[1].idPrevio, 'claude-id-1');
  assert.equal(claude.recibidos[1].prompt, 'Los ocultos no cuentan');
});

await caso('Claude sin cupo → sigue Antigravity con traspaso', async () => {
  claude.guion.push({ limite: true, recarga: new Date('2026-12-08T18:40:00') });
  agy.guion.push({ texto: 'Revisé el modo noche.' });
  const r = await motor.enviar(s.id, 'Revisa el modo noche');
  assert.equal(r.ok, true); assert.equal(r.motor, 'agy');
  assert.deepEqual([r.traspaso.de, r.traspaso.a], ['claude', 'agy']);
  assert.match(r.traspaso.motivo, /sin cupo/);
  const p = agy.recibidos[0].prompt;
  assert.match(p, /TRASPASO DE MONA/);
  assert.match(p, /Agrupa los correos por día/);
  assert.match(p, /archivos que tocó: web\/correos\.js/);
  assert.match(p, /mensaje nuevo del usuario:\nRevisa el modo noche$/);
  assert.equal(motor.libre('claude', reloj()), false);
});

await caso('mientras Claude no vuelve, va directo a Antigravity con el contexto (no tiene memoria)', async () => {
  const antes = claude.recibidos.length;
  const r = await motor.enviar(s.id, '¿Y el contador?');
  assert.equal(r.motor, 'agy'); assert.equal(r.traspaso, null);
  assert.equal(claude.recibidos.length, antes);                 // no se gastó un intento en Claude
  assert.match(agy.recibidos[1].prompt, /CONTEXTO DE MONA/);
  assert.match(agy.recibidos[1].prompt, /Revisé el modo noche/);
});

await caso('Antigravity sin cupo → Respaldo, avisado de que no ve archivos', async () => {
  agy.guion.push({ limite: true });                              // sin hora: se estima 1 h
  const r = await motor.enviar(s.id, 'Resume lo hecho');
  assert.equal(r.motor, 'resp');
  assert.match(resp.recibidos[0].prompt, /No tienes acceso a los archivos/);
  assert.equal(motor.cupos().agy.estimado, true);
});

await caso('Claude se recarga → retoma con --resume y solo lo que se perdió', async () => {
  ahora = new Date('2026-12-08T18:45:00');
  claude.guion.push({ texto: 'Vuelvo: sigo desde el resumen.' });
  const r = await motor.enviar(s.id, 'Sigue tú');
  assert.equal(r.motor, 'claude');
  assert.deepEqual([r.traspaso.de, r.traspaso.a], ['resp', 'claude']);
  assert.match(r.traspaso.motivo, /Claude volvió a tener cupo/);
  const ult = claude.recibidos.at(-1);
  assert.equal(ult.idPrevio, 'claude-id-1');
  assert.match(ult.prompt, /Revisé el modo noche/);             // lo que hizo Antigravity
  assert.doesNotMatch(ult.prompt, /Los ocultos no cuentan/);     // eso Claude ya lo sabe
});

await caso('todos sin cupo → error claro con la próxima recarga, sin llamar a nadie', async () => {
  const m2 = crearMotor({ adaptadores: { claude, agy, resp }, datos: fs.mkdtempSync(path.join(os.tmpdir(), 'relevo-')), reloj });
  const s2 = m2.nuevaSesion({ titulo: 'x', carpeta: datos });
  claude.guion.push({ limite: true, recarga: new Date('2026-12-08T22:00:00') });
  agy.guion.push({ limite: true }); resp.guion.push({ limite: true });
  const r = await m2.enviar(s2.id, 'hola');
  assert.equal(r.ok, false); assert.equal(r.intentos.length, 3);
  assert.match(r.error, /sin cupo/);
  const n = claude.recibidos.length;
  const r2 = await m2.enviar(s2.id, 'hola otra vez');
  assert.equal(r2.ok, false); assert.equal(claude.recibidos.length, n);
});

await caso('un error a mitad de trabajo no salta de motor (no se rehace a ciegas)', async () => {
  const m3 = crearMotor({ adaptadores: { claude, agy, resp }, datos: fs.mkdtempSync(path.join(os.tmpdir(), 'relevo-')), reloj });
  const s3 = m3.nuevaSesion({ titulo: 'y', carpeta: datos });
  claude.guion.push({ error: 'se cortó la conexión' });
  const n = agy.recibidos.length;
  const r = await m3.enviar(s3.id, 'hola');
  assert.equal(r.ok, false); assert.equal(r.motor, 'claude'); assert.match(r.error, /cortó/);
  assert.equal(agy.recibidos.length, n);
});

await caso('motor no disponible (sin sesión, sin instalar, apagado): salta, avisa y no lo marca sin cupo', async () => {
  const m5 = crearMotor({ adaptadores: { claude, agy, resp }, datos: fs.mkdtempSync(path.join(os.tmpdir(), 'relevo-')), reloj });
  const s5 = m5.nuevaSesion({ titulo: 'w', carpeta: datos });
  claude.guion.push({ texto: 'primera respuesta' });
  await m5.enviar(s5.id, 'empieza');
  claude.guion.push({ noDisponible: true, error: 'Claude no tiene la sesión iniciada' });
  agy.guion.push({ noDisponible: true, error: 'agy no está instalada' });
  resp.guion.push({ texto: 'respondo yo' });
  const r = await m5.enviar(s5.id, 'sigue');
  assert.equal(r.ok, true); assert.equal(r.motor, 'resp');
  assert.deepEqual(r.intentos.map(x => [x.motor, !!x.noDisponible]), [['claude', true], ['agy', true]]);
  assert.match(r.traspaso.motivo, /no está disponible/);
  assert.equal(m5.libre('claude', reloj()), true);
  assert.equal(m5.libre('agy', reloj()), true);
});

await caso('motor elegido a mano: no salta aunque se acabe', async () => {
  const m4 = crearMotor({ adaptadores: { claude, agy, resp }, datos: fs.mkdtempSync(path.join(os.tmpdir(), 'relevo-')), reloj });
  const s4 = m4.nuevaSesion({ titulo: 'z', carpeta: datos });
  agy.guion.push({ limite: true });
  const n = resp.recibidos.length;
  const r = await m4.enviar(s4.id, 'hola', { motor: 'agy' });
  assert.equal(r.ok, false); assert.equal(resp.recibidos.length, n);
});

await caso('traspaso largo: recorta turnos y conserva el pedido inicial', () => {
  const ses = { titulo: 't', carpeta: 'C:/x', motor: 'claude', ids: {}, turnos: [] };
  ses.turnos.push({ rol: 'usuario', texto: 'PEDIDO INICIAL' });
  for (let i = 0; i < 30; i++) ses.turnos.push({ rol: i % 2 ? 'usuario' : 'ia', motor: 'claude', texto: 'x'.repeat(3000) });
  ses.turnos.push({ rol: 'usuario', texto: 'nuevo' });
  const p = armarPrompt(ses, 'agy', 'nuevo', { motivo: 'se quedó sin cupo', ad: { conMemoria: false, tocaArchivos: true } });
  assert.match(p, /PEDIDO INICIAL/); assert.match(p, /se omiten turnos/);
  assert.ok(p.length < 16000, 'el traspaso no debe crecer sin límite: ' + p.length);
});


await caso('un id con ruta no sale de la carpeta de sesiones', () => {
  assert.throws(() => motor.cargar('../cupos'), /id de sesión/);
});

if (process.platform === 'win32') await caso('los argumentos raros no llegan a la consola', async () => {
  await assert.rejects(async () => correr('claude', ['--model', 'x & calc']), /argumento no permitido/);
});

await caso('un motor inventado se rechaza con un mensaje claro', async () => {
  await assert.rejects(() => motor.enviar(s.id, 'hola', { motor: 'otro' }), /motor desconocido/);
});

console.log(`\n${ok} pruebas bien.`);
fs.rmSync(datos, { recursive: true, force: true });
