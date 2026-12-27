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

/* ============================================================
   RUTINAS PREDETERMINADAS (datos). Para sumar una, agrega una línea:
   [id, nombre, días/split, músculos foco, entornos (el primero manda), nivel 0–3, descripción, ejercicios, calentamiento]
   ejercicios: 'id series reps descanso' separados por | · un + pegado al id lo une al siguiente (superserie)
   calentamiento: igual, sin descanso; con > adelante va al final
   ============================================================ */
const SPLITS = { pierna: 'Día de Pierna', brazos: 'Día de Brazos', espalda: 'Día de Espalda', pecho: 'Día de Pecho', hombros: 'Día de Hombros', ul: 'Upper / Lower', ppl: 'Push / Pull / Legs', full: 'Full Body', cardio: 'Cardio y Core', mov: 'Movilidad y Postura' };
const FOCOS = { pe: 'Pecho', es: 'Espalda', ho: 'Hombros', bi: 'Bíceps', tr: 'Tríceps', cu: 'Cuádriceps', is: 'Isquiotibiales', gl: 'Glúteos', pa: 'Pantorrillas', co: 'Core', an: 'Antebrazos' };
/* kilos de partida para nivel intermedio, por ejercicio; si ya lo hiciste, manda tu última sesión */
const KG0 = { bench: 40, 'bench-m': 16, incl: 16, aper: 10, mili: 25, 'mili-m': 12, later: 6, 'remo-b': 40, 'remo-m': 18, jalon: 40, curl: 20, 'curl-m': 10, 'tri-p': 20, 'tri-c': 12, sent: 50, goblet: 16, 'zanc-m': 10, pm: 70, pmr: 20, swing: 16, thrust: 50 };
const PLANTILLAS = [
  ['pierna-gym', 'Día de Pierna en Gym', 'pierna', 'cu gl is', 'G', 1, 'Sentadilla, bisagra y empuje de cadera.', 'sent 4 8 150|pmr 4 10 120|zanc-m 3 10 90|thrust 4 10 120|pant 4 18 60', 'puente 2 12|sent-l 1 15'],
  ['pierna-casa', 'Pierna en Casa sin equipo', 'pierna', 'cu gl pa', 'C', 0, 'Solo peso corporal y poco espacio.', 'sent-l 4 15 60|zanc 3 12 60|puente 3 15 45|pant 4 18 45|planc 3 45 45', '>pinza 2 8'],
  ['pierna-fuerza', 'Pierna Fuerza', 'pierna', 'is cu gl', 'G', 2, 'Pocas repeticiones, descansos largos.', 'pm 5 5 180|sent 5 5 180|thrust 4 8 120|pant 4 15 60', 'puente 2 12'],
  ['gluteo-manc', 'Glúteos y Posterior', 'pierna', 'gl is cu', 'M', 1, 'Con un par de mancuernas o una pesa rusa.', 'goblet 4 12 90|pmr 4 10 90|zanc-m 3 10 75|swing 4 15 75|puente 3 15 45'],
  ['pierna-exp', 'Pierna a una pierna', 'pierna', 'cu gl', 'C', 3, 'Equilibrio y fuerza sin pesas.', 'pistol 4 5 120|zanc 4 12 75|puente 4 15 60|pant 4 20 45', 'sent-l 2 12'],
  ['brazos-full', 'Día de Brazos Completo', 'brazos', 'bi tr', 'G', 1, 'Bíceps y tríceps en superseries.', 'curl+ 4 10 0|tri-p 4 12 75|curl-m+ 3 12 0|tri-c 3 12 75|chin 3 8 90|fondo 3 10 90'],
  ['brazos-banda', 'Brazos con Bandas', 'brazos', 'bi tr', 'B C', 0, 'Corta y sin pesas.', 'curl-b+ 4 15 0|tri-b 4 15 60|domi-b 3 8 90|fondo-b 3 12 60'],
  ['brazos-manc', 'Brazos con Mancuernas', 'brazos', 'bi tr', 'M G', 1, 'Dos mancuernas bastan.', 'curl-m+ 4 12 0|tri-c 4 12 75|remo-m 3 10 75|bench-m 3 10 75'],
  ['agarre', 'Antebrazos y Agarre', 'brazos', 'an bi es', 'G', 1, 'Todo lo que se sostiene con la mano.', 'domi 4 6 120|remo-m 3 12 75|swing 4 15 75|curl 3 12 60'],
  ['espalda-biceps', 'Espalda y Bíceps', 'espalda', 'es bi', 'G', 1, 'Remos, jalón y curl.', 'remo-b 4 8 120|jalon 4 10 90|remo-m 3 10 75|curl 3 10 60|curl-m 3 12 60', 'gato 1 10'],
  ['espalda-casa', 'Espalda con Barra en Casa', 'espalda', 'es bi co', 'C', 1, 'Una barra de dominadas y nada más.', 'domi 4 8 120|remo-i 4 10 90|chin 3 8 120|holl 3 30 60', 'gato 1 10'],
  ['espalda-banda', 'Espalda con Bandas', 'espalda', 'es bi', 'B C', 0, 'Suave con las articulaciones.', 'remo-ba 4 15 60|domi-b 3 8 90|curl-b 3 15 45|gato 2 10 30'],
  ['pecho-triceps', 'Pecho y Tríceps', 'pecho', 'pe tr', 'G', 1, 'Press pesado y aislamiento al final.', 'bench 4 8 150|incl 4 10 120|aper 3 12 75|fondo 3 10 90|tri-p 3 12 60', 'flex-r 1 12'],
  ['pecho-casa', 'Pecho en Casa', 'pecho', 'pe tr', 'C', 0, 'Flexiones de menos a más.', 'flex 4 10 75|flex-r 3 12 60|fondo-b 3 12 60|planc 3 40 45'],
  ['pecho-cali', 'Pecho Calistenia', 'pecho', 'pe tr ho', 'C', 2, 'Fondos, diamante y pica.', 'fondo 4 10 120|flex-d 4 10 90|flex 3 15 75|pike 3 8 90', 'cuello 1 8'],
  ['hombros-3d', 'Hombros 3D', 'hombros', 'ho tr', 'G M', 1, 'Frente, costado y estabilidad.', 'mili 4 8 120|mili-m 3 10 90|later 4 14 60|incl 3 10 90|tri-c 3 12 60', 'cuello 1 8'],
  ['hombros-pino', 'Hombros hacia el Pino', 'hombros', 'ho tr co', 'C', 2, 'Camino a la flexión de pino.', 'pino 4 4 150|pike 4 8 90|later-b 3 15 60|holl 3 30 60', 'cuello 1 8'],
  ['hombros-manc', 'Hombros con Mancuernas', 'hombros', 'ho', 'M G', 0, 'Para empezar, con cargas livianas.', 'mili-m 4 10 90|later 3 14 60|incl 3 10 90|tri-c 3 12 60'],
  ['upper-a', 'Upper A · Fuerza', 'ul', 'pe es ho', 'G', 1, 'Tren superior pesado.', 'bench 4 6 150|remo-b 4 6 150|mili 3 8 120|domi 3 8 120|tri-p 3 12 60'],
  ['upper-b', 'Upper B · Volumen', 'ul', 'pe es ho', 'G M', 1, 'Tren superior con más repeticiones.', 'incl+ 4 10 0|remo-m 4 10 90|jalon 3 12 75|later 3 14 60|curl-m+ 3 12 0|tri-c 3 12 60'],
  ['lower-a', 'Lower A · Fuerza', 'ul pierna', 'cu is gl', 'G', 1, 'Tren inferior pesado y abdomen.', 'sent 4 6 180|pmr 4 8 120|zanc-m 3 10 90|pant 4 15 60|elev 3 10 75'],
  ['lower-b', 'Lower B en Casa', 'ul pierna', 'gl cu is', 'C', 0, 'El otro día de piernas, sin gimnasio.', 'zanc 4 12 60|puente 4 15 45|sent-l 3 20 60|pant 4 20 45|crun 3 20 45'],
  ['push', 'Push · Empuje', 'ppl pecho', 'pe ho tr', 'G', 1, 'Pecho, hombros y tríceps.', 'bench 4 8 150|mili 3 8 120|incl 3 10 90|later+ 3 14 0|tri-p 3 12 60'],
  ['pull', 'Pull · Tirón', 'ppl espalda', 'es bi', 'G', 1, 'Espalda completa y bíceps.', 'pm 3 5 180|domi 4 8 120|remo-b 3 8 120|jalon 3 12 75|curl 3 10 60'],
  ['legs', 'Legs · Pierna', 'ppl pierna', 'cu gl pa', 'G', 1, 'Cierra el ciclo empuje, tirón y pierna.', 'sent 4 8 150|thrust 4 10 120|zanc-m 3 10 90|pmr 3 10 90|pant 4 18 60'],
  ['push-casa', 'Push en Casa', 'ppl pecho', 'pe tr ho', 'C', 1, 'Empuje completo sin pesas.', 'flex 4 12 75|pike 4 8 90|fondo-b 3 12 60|flex-d 3 8 90'],
  ['pull-casa', 'Pull en Casa', 'ppl espalda', 'es bi', 'C B', 1, 'Con barra y una banda.', 'domi 4 6 120|remo-i 4 10 90|remo-ba 3 15 60|curl-b 3 15 45'],
  ['full-1', 'Full Body 3 días · Día 1', 'full', 'cu pe es', 'M G', 0, 'Primer día de tres por semana.', 'goblet 3 12 90|bench-m 3 10 90|remo-m 3 10 90|planc 3 40 45'],
  ['full-2', 'Full Body 3 días · Día 2', 'full', 'is ho es', 'M G', 0, 'Deja al menos un día entre medio.', 'pmr 3 10 90|mili-m 3 10 90|remo-m 3 12 75|curl-m 3 12 60'],
  ['full-3', 'Full Body 3 días · Día 3', 'full', 'gl pe co', 'M G', 0, 'Cierra la semana.', 'zanc-m 3 10 90|incl 3 10 90|swing 4 15 75|tri-c 3 12 60'],
  ['full-casa', 'Full Body en Casa', 'full', 'cu pe co', 'C', 0, 'Media hora, sin equipo.', 'sent-l 3 15 60|flex 3 10 60|zanc 3 12 60|fondo-b 3 12 60|escal 3 30 45', 'jack 1 30'],
  ['full-exp', 'Calistenia Experto', 'full', 'es ho co', 'C', 3, 'Muscle-up, pino y pistol.', 'mus 5 3 180|pino 4 5 150|pistol 4 5 120|elev 4 10 90|holl 3 40 60', 'cuello 1 8'],
  ['core', 'Core y Estabilidad', 'cardio', 'co', 'C', 1, 'Abdomen firme en todos los planos.', 'planc 3 45 45|holl 3 30 45|crun 3 20 45|escal 3 30 45', '>gato 1 10'],
  ['hiit', 'Intervalos sin Equipo', 'cardio', 'co pa', 'D C', 1, 'Sube el pulso en poco rato.', 'jack 4 40 30|escal 4 30 30|burp 4 10 60|pique 6 1 60', '>pinza 1 8'],
  ['trote-core', 'Trote y Core', 'cardio', 'pa cu co', 'D', 0, 'Trote suave y cierre de abdomen.', 'trote 1 20 60|planc 3 40 45|crun 3 20 45', '>pinza 2 8'],
  ['mov-espalda', 'Movilidad de Espalda y Postura', 'mov espalda', 'es co', 'V C', 0, 'Para después de estar sentado muchas horas.', 'gato 3 12 30|cuello 2 8 30|pinza 3 10 30|puente 3 12 30'],
  ['mov-cuello', 'Pausa de Cuello y Hombros', 'mov hombros', 'ho es', 'V C', 0, 'Una pausa corta de escritorio.', 'cuello 3 8 20|gato 2 10 20'],
  ['mov-cadera', 'Cadera e Isquios', 'mov pierna', 'is gl', 'V C', 0, 'Suelta la parte de atrás de la pierna.', 'pinza 3 10 30|puente 2 15 30|zanc 2 8 30|gato 2 10 30'],
].map(([id, n, dias, foco, eq, nivel, desc, ej, cal]) => ({
  id, n, dias: dias.split(' '), foco: foco.split(' '), eqs: eq.split(' '), eq: eq.split(' ')[0], nivel, desc,
  ej: ej.split('|').map((t) => { const [i, s, r, d] = t.split(' '), ss = i.endsWith('+'); return { id: ss ? i.slice(0, -1) : i, s: +s, r: +r, kg: null, d: +d, ...(ss ? { ss: true } : {}) }; }),
  cal: (cal || '').split('|').filter(Boolean).map((t) => { const [i, s, r] = t.replace('>', '').split(' '); return { id: i, s: +s, r: +r, en: t[0] === '>' ? 'fin' : 'ini' }; }),
}));
/* de gimnasio a casa y al revés: el primero que no esté repetido */
const GYM_CASA = { bench: ['flex', 'flex-d'], 'bench-m': ['flex', 'flex-r'], incl: ['pike', 'flex'], aper: ['flex-d', 'flex'], mili: ['pike', 'pino'], 'mili-m': ['pike', 'later-b'], later: ['later-b'], 'remo-b': ['remo-i', 'remo-ba'], 'remo-m': ['remo-ba', 'remo-i'], jalon: ['domi', 'domi-b'], curl: ['curl-b', 'chin'], 'curl-m': ['curl-b', 'chin'], 'tri-p': ['tri-b', 'fondo-b'], 'tri-c': ['fondo-b', 'tri-b'], sent: ['sent-l', 'pistol'], goblet: ['sent-l', 'zanc'], 'zanc-m': ['zanc', 'pistol'], pm: ['puente', 'zanc'], pmr: ['puente', 'zanc'], swing: ['burp', 'puente'], thrust: ['puente', 'zanc'] };
const CASA_GYM = { flex: ['bench', 'bench-m'], 'flex-r': ['bench-m', 'bench'], 'flex-d': ['tri-p', 'tri-c'], pike: ['mili-m', 'mili'], pino: ['mili', 'mili-m'], 'domi-b': ['jalon', 'domi'], 'fondo-b': ['tri-p', 'tri-c'], 'remo-i': ['remo-b', 'remo-m'], 'later-b': ['later'], 'remo-ba': ['remo-m', 'jalon'], 'curl-b': ['curl-m', 'curl'], 'tri-b': ['tri-p', 'tri-c'], 'sent-l': ['sent', 'goblet'], pistol: ['goblet', 'sent'], zanc: ['zanc-m'], puente: ['thrust', 'pmr'], mus: ['domi', 'jalon'] };
