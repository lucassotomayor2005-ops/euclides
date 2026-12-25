'use strict';
/* ============================================================
   CATÁLOGO DE EJERCICIOS (datos). Para sumar uno, agrega una línea con el mismo formato:
   [id, nombre, patrón de movimiento (palitos.js), carga, entornos, músculos, dificultad 0–3, claves de postura, series, reps]
   carga: '' peso corporal · 'barra' · 'manc' · 'banda' · 'kb'
   entornos: G gimnasio · C casa/calistenia · M mancuernas · B bandas · D deportes · V movilidad
   ============================================================ */
const ENTORNOS = { G: 'Gimnasio', C: 'Casa / Calistenia', M: 'Mancuernas', B: 'Bandas', D: 'Deportes', V: 'Movilidad' };
const MUSCULOS = { pe: 'Pecho', es: 'Espalda', ho: 'Hombros', bi: 'Bíceps', tr: 'Tríceps', co: 'Core', cu: 'Cuádriceps', is: 'Isquiotibiales', gl: 'Glúteos', pa: 'Pantorrillas', fb: 'Full Body' };
const NIVELES = ['Principiante', 'Intermedio', 'Avanzado', 'Experto'];
const EJERCICIOS = [
  ['flex', 'Flexiones', 'flexion', '', 'C', 'pe tr ho', 0, 'Cuerpo en una línea|Codos a 45° del torso|Baja hasta casi tocar el suelo', 4, 12],
  ['flex-r', 'Flexiones de rodillas', 'flexRodillas', '', 'C', 'pe tr', 0, 'Cadera extendida, sin quebrarla|Manos bajo los hombros', 3, 12],
  ['flex-d', 'Flexiones diamante', 'flexion', '', 'C', 'tr pe', 2, 'Manos juntas bajo el pecho|Codos pegados al cuerpo', 4, 10],
  ['pike', 'Flexiones pica', 'pica', '', 'C', 'ho tr', 1, 'Cadera alta, en V invertida|La cabeza baja por delante de las manos', 4, 8],
  ['pino', 'Flexiones de pino a la pared', 'pino', '', 'C', 'ho tr co', 3, 'Abdomen firme, sin arquear la espalda|Baja lento y controlado', 4, 5],
  ['domi', 'Dominadas', 'dominada', '', 'C G', 'es bi', 1, 'Parte con los hombros activos|Lleva el pecho a la barra|Baja hasta estirar los brazos', 4, 8],
  ['chin', 'Dominadas supinas', 'dominada', '', 'C G', 'bi es', 1, 'Palmas hacia ti|Codos adelante y abajo', 4, 8],
  ['domi-b', 'Dominadas con banda', 'dominada', 'banda', 'B C', 'es bi', 0, 'La banda ayuda abajo, no te sueltes|Sin balanceo', 3, 8],
  ['mus', 'Muscle-up', 'muscle', '', 'C', 'es tr fb', 3, 'Tirón explosivo hasta el pecho|Pasa los codos rápido por encima|Termina con los brazos estirados', 4, 3],
  ['fondo', 'Fondos en paralelas', 'fondo', '', 'C G', 'tr pe', 1, 'Hombros lejos de las orejas|Baja hasta 90° en el codo', 4, 10],
  ['fondo-b', 'Fondos en banco', 'fondoBanco', '', 'C', 'tr', 0, 'Espalda cerca del banco|Codos hacia atrás, no hacia afuera', 3, 12],
  ['remo-i', 'Remo invertido', 'remoInv', '', 'C G', 'es bi', 0, 'Cuerpo recto como tabla|Junta las escápulas arriba', 4, 10],
  ['bench', 'Press banca', 'pressBanca', 'barra', 'G', 'pe tr ho', 1, 'Escápulas juntas contra el banco|Baja la barra a la mitad del pecho|Pies firmes en el suelo', 4, 8],
  ['bench-m', 'Press con mancuernas', 'pressBanca', 'manc', 'G M', 'pe tr', 0, 'Muñecas rectas|Baja hasta sentir el pecho abierto', 4, 10],
  ['incl', 'Press inclinado mancuernas', 'pressInclinado', 'manc', 'G M', 'pe ho', 1, 'Banco a 30°|Sube sin chocar las mancuernas', 4, 10],
  ['aper', 'Aperturas con mancuernas', 'apertura', 'manc', 'G M', 'pe', 1, 'Codos apenas doblados|Movimiento amplio, de abrazo', 3, 12],
  ['mili', 'Press militar', 'pressMilitar', 'barra', 'G', 'ho tr', 1, 'Glúteos y abdomen apretados|La barra sube pegada a la cara', 4, 8],
  ['mili-m', 'Press de hombros mancuernas', 'pressMilitar', 'manc', 'G M', 'ho tr', 0, 'No arquees la espalda baja|Baja hasta las orejas', 4, 10],
  ['later', 'Elevaciones laterales', 'elevLateral', 'manc', 'G M', 'ho', 0, 'Sube hasta la altura del hombro|Codos levemente doblados|Sin impulso', 3, 14],
  ['later-b', 'Elevaciones laterales con banda', 'elevLateral', 'banda', 'B C', 'ho', 0, 'Pisa la banda al medio|Baja lento', 3, 15],
  ['remo-b', 'Remo con barra', 'remo', 'barra', 'G', 'es bi', 1, 'Espalda plana a 45°|La barra llega al ombligo', 4, 8],
  ['remo-m', 'Remo con mancuerna', 'remo', 'manc', 'G M', 'es bi', 0, 'Codo pegado al costado|Gira nada, solo tira', 4, 10],
  ['remo-ba', 'Remo con banda', 'remoSentado', 'banda', 'B C', 'es bi', 0, 'Pecho alto|Termina con los codos atrás', 3, 15],
  ['jalon', 'Jalón al pecho', 'jalon', 'barra', 'G', 'es bi', 0, 'Pecho hacia la barra|No te eches muy atrás', 4, 10],
  ['curl', 'Curl con barra', 'curl', 'barra', 'G', 'bi', 0, 'Codos quietos a los costados|Baja en 2 segundos', 3, 10],
  ['curl-m', 'Curl con mancuernas', 'curl', 'manc', 'G M', 'bi', 0, 'Gira la palma al subir|Sin mover los hombros', 3, 12],
  ['curl-b', 'Curl con banda', 'curl', 'banda', 'B C', 'bi', 0, 'Tensión desde abajo|Controla la bajada', 3, 15],
  ['tri-p', 'Extensión de tríceps en polea', 'extTriceps', 'barra', 'G', 'tr', 0, 'Solo se mueve el antebrazo|Estira por completo abajo', 3, 12],
  ['tri-b', 'Extensión de tríceps con banda', 'extTriceps', 'banda', 'B C', 'tr', 0, 'Codos pegados|Pausa de 1 segundo abajo', 3, 15],
  ['tri-c', 'Extensión sobre la cabeza', 'extCabeza', 'manc', 'G M', 'tr', 1, 'Codos apuntando arriba|Abdomen firme', 3, 12],
  ['sent', 'Sentadilla con barra', 'sentadilla', 'barra', 'G', 'cu gl', 1, 'Rodillas siguen la punta del pie|Baja al menos hasta la horizontal|Pecho alto', 4, 8],
  ['sent-l', 'Sentadilla libre', 'sentadilla', '', 'C', 'cu gl', 0, 'Peso en todo el pie|Como si te sentaras atrás', 4, 15],
  ['goblet', 'Sentadilla goblet', 'sentadilla', 'kb', 'G M', 'cu gl co', 0, 'Peso pegado al pecho|Codos por dentro de las rodillas', 4, 12],
  ['pistol', 'Sentadilla a una pierna', 'pistol', '', 'C', 'cu gl', 3, 'Pierna libre estirada al frente|Baja lento, sin caer', 3, 5],
  ['zanc', 'Zancadas', 'zancada', '', 'C', 'cu gl', 0, 'Rodilla de atrás casi toca el suelo|Torso recto', 3, 12],
  ['zanc-m', 'Zancadas con mancuernas', 'zancada', 'manc', 'G M', 'cu gl', 1, 'Paso largo|Empuja con el talón de adelante', 3, 10],
  ['pm', 'Peso muerto', 'bisagra', 'barra', 'G', 'is gl es', 2, 'Espalda neutra todo el recorrido|La barra roza las piernas|Empuja el suelo', 4, 5],
  ['pmr', 'Peso muerto rumano', 'bisagra', 'manc', 'G M', 'is gl', 1, 'Cadera atrás, rodillas casi fijas|Baja hasta sentir el estiramiento', 4, 10],
  ['swing', 'Swing con kettlebell', 'swing', 'kb', 'G M', 'gl is fb', 1, 'La fuerza sale de la cadera|Los brazos solo acompañan', 4, 15],
  ['puente', 'Puente de glúteos', 'puente', '', 'C', 'gl is', 0, 'Aprieta arriba 1 segundo|No arquees la espalda', 3, 15],
  ['thrust', 'Hip thrust con barra', 'puente', 'barra', 'G', 'gl is', 1, 'Mentón al pecho|Canillas verticales arriba', 4, 10],
  ['pant', 'Elevación de talones', 'pantorrilla', '', 'C G', 'pa', 0, 'Sube a la punta y pausa|Baja el talón del todo', 4, 18],
  ['planc', 'Plancha', 'plancha', '', 'C', 'co', 0, 'Codos bajo los hombros|Aprieta glúteos y abdomen|Las reps son segundos', 3, 45],
  ['holl', 'Hollow hold', 'hollow', '', 'C', 'co', 2, 'Zona lumbar pegada al suelo|Brazos y piernas largos|Las reps son segundos', 3, 30],
  ['crun', 'Abdominales cortos', 'crunch', '', 'C', 'co', 0, 'Despega solo los omóplatos|Mirada al techo', 3, 20],
  ['elev', 'Elevación de piernas colgado', 'elevPiernas', '', 'C G', 'co', 2, 'Sin balanceo|Baja lento', 4, 10],
  ['escal', 'Escaladores', 'escalador', '', 'C D', 'co fb', 0, 'Cadera baja y quieta|Ritmo parejo', 3, 30],
  ['jack', 'Saltos de tijera', 'jack', '', 'C D', 'fb pa', 0, 'Cae suave, en la punta del pie|Ritmo constante', 3, 40],
  ['burp', 'Burpees', 'burpee', '', 'C D', 'fb pe', 2, 'Pasa por la plancha sin quebrarte|Salta al terminar', 4, 10],
  ['trote', 'Trote continuo', 'correr', '', 'D', 'fb pa cu', 0, 'Pasos cortos y livianos|Hombros sueltos|Las reps son minutos', 1, 20],
  ['pique', 'Piques cortos', 'correr', '', 'D', 'cu is fb', 2, 'Rodillas altas|Descansa hasta recuperar el aire', 6, 1],
  ['gato', 'Gato y camello', 'gato', '', 'V C', 'es co', 0, 'Mueve la columna vértebra por vértebra|Respira con el movimiento', 2, 10],
  ['cuello', 'Movilidad de cuello', 'cuello', '', 'V C', 'ho', 0, 'Lento, sin forzar|Hombros abajo', 2, 8],
  ['pinza', 'Estiramiento de isquios', 'pinza', '', 'V C', 'is', 0, 'Dobla desde la cadera|Rodillas suaves', 2, 8],
].map(([id, n, pat, carga, eq, m, dif, cues, s, r]) => ({ id, n, pat, carga, eq: eq.split(' '), m: m.split(' '), dif, cues: cues.split('|'), s, r }));
const EJ = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]));
const usaKg = (e) => e.carga === 'barra' || e.carga === 'manc' || e.carga === 'kb';
/* recomendar: mismo músculo principal y equipo disponible, sin repetir lo que ya está y cerca del nivel */
function recomendar({ m, eq, dif = 1, sin = [] }) {
  const c = EJERCICIOS.filter((e) => !sin.includes(e.id) && (!m || e.m.includes(m)) && (!eq || e.eq.includes(eq)));
  return c.sort((a, b) => (b.m[0] === m) - (a.m[0] === m) || Math.abs(a.dif - dif) - Math.abs(b.dif - dif));
}
