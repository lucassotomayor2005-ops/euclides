/* Metis: datos de EJEMPLO, todos inventados. Lo usa metis.js; aquí no se dibuja nada.

   Lo único que no está aquí son los próximos eventos y los viajes de hoy: salen de la Agenda con window.AGENDA.
   Para conectar algo de verdad, cada línea de CONTRATOS dice con qué forma tiene que llegar: basta con entregar lo mismo
   que hay aquí y reemplazar el bloque. Ninguna clave va en este archivo. */
(function () {
  'use strict';
  const CONTRATOS = {
    correo:     { forma: '{id, de, asunto, txt, h, dia}', escribe: 'un borrador; sale solo con tu Sí' },
    whatsapp:   { forma: '{id, chat, de, txt, h, dia, tenombra}', escribe: 'una respuesta; sale solo con tu Sí' },
    instagram:  { forma: '{id, de, txt, h}', escribe: 'nada: el texto se copia' },
    aula:       { forma: '{id, ramo, asunto, txt, h}', escribe: 'nada: no recibe respuestas' },
    github:     { forma: '{id, repo, asunto, txt, h}', escribe: 'un encargo a MONA' },
    clima:      { forma: '{ahora, cielo, lluvia, horas: [[hora, grados], …]}' },
    trafico:    { forma: '{ruta, normal, tramos: [[lugar, minutos, normal], …], alertas}' },
    noticias:   { forma: '{tema, t, hace}' },
    cuentas:    { forma: '{cuenta, seguidores, semana, alcance: [7 días]}' },
    conexiones: { forma: '{id, est, hace, detalle}', escribe: 'encender, apagar o arreglar' },
    ia:         { forma: '{mensaje, postura, estilo} → {txt}' }
  };

  /* ================== fuentes de mensajes ==================
     via: cómo se responde. envia = sale por esa app con tu Sí; copia = no deja responder desde aquí, el texto se copia;
     mona = no recibe respuestas, lo que escribes le llega a MONA como encargo. */
  const FUENTES = [
    { id: 'wsp', n: 'WhatsApp', c: 'var(--verde)', via: 'envia', ic: '<path d="M4.2 19.8l1.2-4A8.2 8.2 0 1 1 8.4 18.7z"/><path d="M9.2 8.7c-.6 2.9 3 6.4 5.9 5.9l.6-1.7-2-1-.9.9c-.9-.4-1.6-1.1-2-2l.9-.9-1-2z"/>' },
    { id: 'mail', n: 'Correo', c: 'var(--cielo)', via: 'envia', ic: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>' },
    { id: 'ig', n: 'Instagram', c: 'var(--c-rosa)', via: 'copia', ic: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.7"/><path d="M16.6 7.4h.01"/>' },
    { id: 'aula', n: 'Aula Virtual', c: 'var(--c-naranjo)', via: 'mona', ic: '<path d="M2.8 9.6L12 5.2l9.2 4.4L12 14z"/><path d="M6.6 11.6v4.2c0 1.5 2.4 2.7 5.4 2.7s5.4-1.2 5.4-2.7v-4.2M21.2 9.6v5"/>' },
    { id: 'git', n: 'GitHub', c: 'var(--txt2)', via: 'mona', ic: '<circle cx="7" cy="5.5" r="2.1"/><circle cx="7" cy="18.5" r="2.1"/><circle cx="17" cy="8.5" r="2.1"/><path d="M7 7.6v8.8M17 10.6c0 3.4-4 3.1-7.2 3.9-1.6.4-2.5 1-2.8 1.9"/>' },
    { id: 'red', n: 'Redes', c: 'var(--agua)', via: 'copia', ic: '<circle cx="12" cy="12" r="3.4"/><path d="M15.4 8.6V13a2.6 2.6 0 0 0 5.1 0v-1a8.5 8.5 0 1 0-3.4 6.8"/>' },
    { id: 'avi', n: 'Avisos', c: 'var(--c-lila)', via: 'mona', ic: '<path d="M6 10.2a6 6 0 0 1 12 0c0 5 1.8 6.3 1.8 6.3H4.2S6 15.2 6 10.2zM10 19.4a2.2 2.2 0 0 0 4 0"/>' }
  ];
  const CATEGORIAS = ['Universidad', 'Huerto', 'Diseño', 'Familia', 'Redes', 'Sistema'];

  /* ================== mensajes ==================
     dia: 0 hoy, 1 ayer. val: cuánto pesa según MONA (0 a 100). por: la razón, en pocas palabras. esp: espera tu respuesta.
     bor: MONA ya dejó un borrador. pide / dato: lo que ve el asistente (el dato lo encontró Mika en tus apuntes o en la Agenda).
     r: respuestas propuestas [positiva, neutral, negativa], sin saludo ni cierre: eso lo pone el estilo. est: estilo sugerido. */
  const MENSAJES = [
    { id: 'y1', app: 'aula', dia: 1, h: '16:20', de: 'Estadística', as: 'Pauta del informe final', txt: 'Ya está disponible la pauta del informe final. Se entrega el lunes 21.', cat: 'Universidad', val: 30, leido: 1, pide: 'Avisa que ya está la pauta del informe final.', dato: 'El informe ya está en tu Agenda para el 21.', r: ['Descárgala y déjala en la carpeta del informe.', 'Déjala anotada en la Agenda.', 'No hace falta, ya la tengo.'] },
    { id: 'y2', app: 'mail', dia: 1, h: '17:45', de: 'Grupo de estudio', as: 'Turnos de la semana', txt: 'Va la lista de quién resume cada unidad. Faltan 2 personas por confirmar.', cat: 'Universidad', val: 34, leido: 1, resp: { h: '18:10', txt: 'Hola, gracias por la lista. Hoy les escribo a quienes faltan.' }, est: 'amable', pide: 'Manda la lista de turnos del grupo.', dato: 'Ya respondiste ayer a las 18:10.', r: ['Gracias por la lista, hoy les escribo a quienes faltan.', 'Recibida, gracias.', 'Esa lista no calza con la mía, ¿la puedes revisar?'] },
    { id: 'y3', app: 'wsp', dia: 1, h: '20:05', de: 'Grupo Huerto', quien: 'Leo', txt: 'Mañana llevo las semillas de tomate y dos macetas', cat: 'Huerto', val: 24, leido: 1, pide: 'Leo cuenta que lleva semillas a la reunión.', r: ['Perfecto, así las plantamos ahí mismo.', 'Dale, nos vemos mañana.', 'Mejor la otra semana, mañana va a hacer mucho calor.'] },
    { id: 'y4', app: 'red', dia: 1, h: '21:30', de: 'Resumen del día', txt: 'Ayer: 2 publicaciones, 190 vistas y 3 respuestas. Lo más visto fue el dibujo del gato.', cat: 'Redes', val: 10, leido: 1, pide: 'Es el resumen de tus redes de ayer.', r: ['Prepara otra publicación parecida a la del gato.', 'Guárdalo para el resumen del viernes.', 'No me mandes el resumen diario, con el semanal basta.'] },

    { id: 'g1', leido: 1, app: 'git', dia: 0, h: '00:12', de: 'apuntes', as: 'Respaldo de la noche', txt: 'El respaldo de la noche terminó sin errores. Cambiaron 6 archivos.', cat: 'Sistema', val: 6, pide: 'Avisa que el respaldo salió bien.', r: ['Perfecto, sigue respaldando cada noche.', 'Archívalo.', 'Avísame solo cuando falle.'] },
    { id: 'r1', app: 'red', dia: 0, h: '07:00', de: 'Resumen de la noche', txt: 'Hubo 2 respuestas y 14 me gusta. Tu perfil tuvo 9 visitas.', cat: 'Redes', val: 12, pide: 'Es el resumen de tus redes de anoche.', r: ['Prepara una respuesta para las 2 y muéstramelas antes.', 'Guárdalo para el resumen del viernes.', 'No me avises de los me gusta.'] },
    { id: 'v1', leido: 1, app: 'avi', dia: 0, h: '07:30', de: 'MONA', txt: 'Buenos días. Hoy tienes el Control 3 de Programación a las 12:00 y la Tarea 3 de Cálculo vence a las 18:00.', cat: 'Sistema', val: 40, por: 'Dos fechas para hoy', pide: 'Es el aviso de la mañana, con lo que vence hoy.', dato: 'Las dos fechas salen de tu Agenda.', r: ['Gracias, avísame 30 minutos antes de cada una.', 'Anotado.', 'Los fines de semana no me mandes este aviso.'] },
    { id: 'w1', lim: 660, app: 'wsp', dia: 0, h: '07:42', de: 'Familia', quien: 'Tía Rosa', txt: 'Hola, ¿confirmamos las fechas del viaje? Hay que reservar la cabaña', cat: 'Familia', val: 84, por: 'Espera desde las 7:42', esp: 1, bor: 1, est: 'cercano', pide: 'Preguntan si confirmas las fechas del viaje para reservar.', dato: 'En tu Agenda, febrero todavía está libre.', r: ['Confirmo la segunda semana de febrero. Si les sirve, reservo hoy en la noche.', 'Reviso las fechas después de clases y escribo.', 'Esa semana no puedo, ¿la podemos correr unos días?'] },
    { id: 'w2', leido: 1, app: 'wsp', dia: 0, h: '07:55', de: 'Grupo Cálculo', quien: 'Ana', txt: '¿La Tarea 3 se entrega en PDF o a mano?', cat: 'Universidad', val: 62, por: 'Pregunta al grupo', esp: 1, est: 'directo', pide: 'Preguntan si la Tarea 3 va en PDF o a mano.', dato: 'En tus apuntes de la clase 11 dice PDF.', r: ['Es en PDF, lo dijeron en la clase 11.', 'Reviso mis apuntes de la clase 11 y confirmo.', 'No lo tengo claro, mejor preguntemos.'] },
    { id: 'w3', leido: 1, app: 'wsp', dia: 0, h: '07:58', de: 'Grupo Cálculo', quien: 'Bruno', txt: 'Creo que a mano, pero no me acuerdo bien', cat: 'Universidad', val: 20, est: 'directo', pide: 'Bruno cree que la tarea va a mano.', dato: 'En tus apuntes de la clase 11 dice PDF.', r: ['Es en PDF, lo dijeron en la clase 11.', 'Lo reviso en mis apuntes y confirmo.', 'Yo no lo daría por hecho, es mejor preguntar.'] },
    { id: 'c1', lim: 1500, app: 'mail', dia: 0, h: '08:05', de: 'Biblioteca', as: 'Préstamo por vencer', txt: 'El libro «Historia de los jardines» vence mañana. Se puede renovar una vez en línea.', cat: 'Universidad', val: 38, por: 'Vence mañana', via: 'mona', pide: 'Un préstamo vence mañana y se puede renovar una vez.', r: ['Renuévalo y avísame la fecha nueva.', 'Recuérdamelo mañana en la mañana.', 'No lo renueves, lo devuelvo mañana.'] },
    { id: 'w4', lim: 1080, app: 'wsp', dia: 0, h: '08:12', de: 'Grupo Cálculo', quien: 'Ana', txt: '¿Y tú alcanzaste a anotar lo que dijeron en clase?', cat: 'Universidad', val: 85, por: 'Te preguntan a ti', esp: 1, est: 'directo', pide: 'Ana te pregunta si anotaste en qué formato va la Tarea 3.', dato: 'Sí está en tus apuntes: PDF, en la clase 11.', r: ['Sí, en la clase 11 dijeron que se entrega en PDF.', 'Tengo los apuntes de esa clase, los reviso y confirmo en un rato.', 'No alcancé a anotarlo, es mejor preguntar antes de las 18:00.'] },
    { id: 'c2', lim: 1500, app: 'mail', dia: 0, h: '08:30', de: 'Profesor de Física', as: 'Corrección de la prueba 2', txt: 'Hola a todos: ya pueden ver la corrección de la prueba 2. Recibo preguntas hasta mañana.', cat: 'Universidad', val: 92, por: 'Preguntas hasta mañana', esp: 1, bor: 1, est: 'formal', pide: 'Avisa que ya está la corrección y que recibe preguntas hasta mañana.', dato: 'En la pregunta 4 tu resultado y el de la pauta no calzan.', r: ['Gracias por la corrección. ¿Podría revisar conmigo la pregunta 4? Creo que hay una diferencia en las unidades.', 'Gracias por el aviso. Voy a mirar la pauta y, si me queda una duda, la envío antes de mañana.', 'Gracias por el aviso. No entiendo el descuento de la pregunta 4 y me gustaría que la revisara de nuevo.'] },
    { id: 'a1', app: 'aula', dia: 0, h: '08:34', de: 'Cálculo', as: 'Nueva calificación', txt: 'Se publicó la calificación del Control 2.', cat: 'Universidad', val: 44, por: 'Nota nueva', pide: 'Hay una nota nueva en Cálculo.', r: ['Anótala en Notas y dime cuánto necesito en el examen.', 'Anótala en Notas.', 'No me avises de cada nota, júntalas en un resumen los viernes.'] },
    { id: 'i1', fotos: ['historia'], leido: 1, app: 'ig', dia: 0, h: '08:40', de: '@tienda.ejemplo', txt: 'Te etiquetó en una historia', cat: 'Redes', val: 16, est: 'cercano', pide: 'Te etiquetaron en una historia.', r: ['¡Gracias por la etiqueta! Quedó muy linda la foto.', 'Gracias por la etiqueta.', 'Gracias por la etiqueta, ¿pueden cambiar la foto por la otra versión?'] },
    { id: 'w5', fotos: ['planta1', 'planta2', 'planta3'], leido: 1, app: 'wsp', dia: 0, h: '08:47', de: 'Grupo Huerto', quien: 'Leo', txt: 'Ya subí las fotos de las plantas a la carpeta', cat: 'Huerto', val: 26, est: 'directo', pide: 'Leo avisa que ya están las fotos de las plantas.', r: ['Las vi, quedaron muy buenas.', 'Gracias, las reviso en la tarde.', 'No me abre la carpeta, ¿la puedes compartir de nuevo?'] },
    { id: 'c3', lim: 1230, app: 'mail', dia: 0, h: '08:52', de: 'Compañera del grupo', as: 'Duda con el resumen 3', txt: 'Buenos días, ¿el resumen 3 se sube como documento o como imagen?', cat: 'Universidad', val: 78, por: 'Espera para subirlo', esp: 1, est: 'amable', pide: 'Pregunta en qué formato se sube el resumen 3.', dato: 'En la carpeta del grupo están los dos formatos.', r: ['Sirve como documento, solo revisa que se lea bien antes de subirlo.', 'Lo confirmo con el grupo y te respondo hoy.', 'Esta vez no sirve como imagen, ya que después no se puede buscar.'] },
    { id: 'c4', app: 'mail', dia: 0, h: '08:55', de: 'Boletín de jardinería', as: 'Lo de esta semana', txt: 'Cinco artículos sobre riego, suelos y plantas de sombra.', cat: 'Sistema', val: 5, via: 'mona', pide: 'Es un boletín, no espera respuesta.', r: ['Guárdame el de riego para el domingo.', 'Archívalo.', 'No me muestres más este boletín.'] },
    { id: 'w6', app: 'wsp', dia: 0, h: '09:02', de: 'Grupo Huerto', quien: 'Inés', txt: '¿Mañana a qué hora nos juntamos?', cat: 'Huerto', val: 74, por: 'Pregunta al equipo', esp: 1, bor: 1, est: 'directo', pide: 'Inés pregunta a qué hora se juntan mañana.', dato: 'Mañana estás libre desde las 18:30.', r: ['Mañana a las 19:00 en el huerto. Llevo el precio del riego.', 'Puedo mañana en la tarde, propongan una hora y me acomodo.', 'Mañana no puedo, ¿les sirve el lunes a la misma hora?'] },
    { id: 'c5', lim: 1030, app: 'mail', dia: 0, h: '09:05', de: 'Equipo Huerto', as: 'Reunión de hoy', txt: '¿Confirmas si llegas a la reunión de las 17:10? Falta el precio del riego.', cat: 'Huerto', val: 88, por: 'Te esperan hoy a las 17:10', esp: 1, bor: 1, est: 'cercano', pide: 'Quieren saber si llegas a las 17:10 y falta el precio del riego.', dato: 'La reunión está en tu Agenda y a esa hora no tienes nada más.', r: ['Confirmo que llego a las 17:10 y llevo el precio del riego.', 'Llego a la reunión, pero el precio del riego lo mando más tarde, falta que me respondan.', 'Hoy no alcanzo a llegar a la reunión, ¿la podemos mover a mañana a las 19:00?'] },
    { id: 'i2', app: 'ig', dia: 0, h: '09:10', de: '@huerto.ejemplo', txt: 'Comentaron tu publicación: «¿Se puede hacer en un balcón?»', cat: 'Huerto', val: 48, por: 'Pregunta en tu publicación', esp: 1, est: 'cercano', pide: 'Preguntan si el huerto se puede hacer en un balcón.', dato: 'En tus notas dice que basta con 4 horas de sol.', r: ['Sí se puede, con macetas hondas y unas 4 horas de sol.', 'Buena pregunta, la revisamos con el equipo y respondemos por aquí.', 'Con poca luz no lo recomendamos, las plantas quedan débiles.'] },
    { id: 'g2', app: 'git', dia: 0, h: '09:14', de: 'euclides', as: 'Una revisión te espera', txt: 'Hay un cambio propuesto en los textos de la portada.', cat: 'Sistema', val: 50, por: 'Espera tu revisión', esp: 1, pide: 'Hay un cambio de textos que espera tu visto bueno.', r: ['Revísalo y dime si lo puedo aceptar.', 'Déjalo para la tarde.', 'No lo aceptes todavía y explica por qué en una línea.'] },
    { id: 'a2', fotos: ['sala'], lim: 720, app: 'aula', dia: 0, h: '09:18', de: 'Programación', as: 'Cambio de sala', txt: 'El Control 3 de hoy se rinde en la sala B‑206.', cat: 'Universidad', val: 96, por: 'Es hoy a las 12:00', pide: 'El Control 3 cambió de sala.', dato: 'Tu Agenda ya tiene la sala B‑206.', r: ['Avísame 30 minutos antes con la sala.', 'Déjalo anotado en la Agenda.', 'Ya lo sabía, no me lo repitas.'] },
    { id: 'r2', app: 'red', dia: 0, h: '09:22', de: '@cuenta.ejemplo', txt: 'Respondió a tu publicación: «¿Con qué lápiz lo dibujaste?»', cat: 'Redes', val: 36, por: 'Te preguntan', esp: 1, est: 'cercano', pide: 'Te preguntan con qué lápiz hiciste el dibujo.', r: ['Con un lápiz 2B y después tinta. Mañana subo el paso a paso.', 'Gracias por comentar, lo busco y respondo.', 'Prefiero no recomendar una marca, cualquiera blando funciona.'] },
    { id: 'w7', app: 'wsp', dia: 0, h: '09:25', de: 'Grupo Huerto', quien: 'Leo', txt: 'Yo puedo después de las 18:30', cat: 'Huerto', val: 40, est: 'directo', pide: 'Leo puede desde las 18:30.', dato: 'También estás libre desde esa hora.', r: ['Me sirve, quedamos mañana a las 19:00 entonces.', 'Lo reviso con mi horario y confirmo.', 'A esa hora no puedo, ¿puede ser un poco antes?'] },
    { id: 'i3', app: 'ig', dia: 0, h: '09:29', de: 'Cliente del afiche', txt: 'Hola, ¿ya está listo el afiche?', cat: 'Diseño', val: 80, por: 'Cliente esperando', esp: 1, est: 'cercano', pide: 'Preguntan si el afiche ya está listo.', dato: 'En tu Agenda aparece para el sábado.', r: ['Queda listo el sábado en la mañana, y lo mando apenas esté.', 'Está casi listo, falta una última revisión de los textos.', 'Todavía no, falta que lleguen las fotos para poder terminarlo.'] },
    { id: 'w8', fotos: ['pizarra', 'enunciado'], lim: 1080, app: 'wsp', dia: 0, h: '09:36', de: 'Grupo Cálculo', quien: 'Ana', txt: 'Ojo que la tarea se entrega a las 18:00, no a las 23:59', cat: 'Universidad', val: 58, por: 'Vence hoy a las 18:00', est: 'directo', pide: 'Ana recuerda que la Tarea 3 vence a las 18:00.', dato: 'Te falta el gráfico y la conclusión.', r: ['Gracias por avisar, la subo antes de las 18:00.', 'Anotado, gracias.', 'No alcanzo a subirla, ¿puede hacerlo alguien más del grupo?'] }
  ];
  /* los que llegan con «Que llegue un mensaje» (panel de ajustes de Metis) */
  const NUEVOS = [
    { app: 'wsp', de: 'Grupo Cálculo', quien: 'Bruno', txt: '¿Alguien tiene listo el gráfico?', cat: 'Universidad', val: 66, por: 'Pregunta al grupo', esp: 1, est: 'directo', pide: 'Bruno pregunta si alguien tiene el gráfico.', dato: 'El tuyo todavía aparece pendiente en la Agenda.', r: ['Lo termino después del control y lo subo al grupo.', 'Lo estoy haciendo, aviso cuando esté.', 'Todavía no lo tengo, ¿lo puede partir alguien?'] },
    { app: 'mail', de: 'Grupo de estudio', as: 'Sala de hoy', txt: 'Hoy a las 20:30 nos juntamos por videollamada. El enlace está en el aula.', cat: 'Universidad', val: 70, por: 'Es hoy a las 20:30', est: 'amable', pide: 'El grupo de estudio de hoy será por videollamada.', dato: 'Está en tu Agenda a las 20:30.', r: ['Perfecto, gracias, entro unos minutos antes.', 'Recibido, gracias.', 'Hoy no puedo a esa hora, ¿me cuentan después qué vieron?'] },
    { app: 'ig', de: '@tienda.ejemplo', txt: '¿Me mandas el dibujo en vertical?', cat: 'Diseño', val: 52, por: 'Te piden algo', esp: 1, est: 'cercano', pide: 'Te piden el dibujo en formato vertical.', r: ['Te lo mando hoy en la noche.', 'Lo reviso y te aviso cuando esté.', 'Esta semana no alcanzo, ¿sirve para el lunes?'] }
  ];

  const SEMANA = { dias: [['V', 3], ['S', 2], ['D', 1], ['L', 4], ['M', 7], ['M', 5], ['J', 9]], leidos: 84, accion: 12, ahorro: '1 h 40', ocultos: 9 };
  const REGLAS = [['Nada sale sin tu Sí', 'en todas las apps'], ['Grupos', 'solo te avisa si te nombran o preguntan'], ['Profesores', 'borrador formal, con saludo y firma']];

  /* ================== tu forma de escribir ==================
     Aquí van solo reglas fijas: saludos, cierres y abreviaturas. metis.js llama a escribir() y mejorar(): ese es el punto donde
     se conecta una IA que conozca tu estilo. */
  const ESTILOS = [
    { id: 'formal', n: 'Formal', trato: 'usted', saludo: 'Buenos días {quien}.', cierre: 'Gracias por su tiempo.', firma: 'Saludos,\nTu nombre' },
    { id: 'amable', n: 'Amable', trato: 'tu', saludo: 'Hola, espero que estés bien.', cierre: 'Muchas gracias por escribir.', firma: '' },
    { id: 'directo', n: 'Directo', trato: 'tu', saludo: '', cierre: '', firma: '' },
    { id: 'cercano', n: 'Cercano', trato: 'tu', saludo: 'Hola,', cierre: '¡Gracias!', firma: '' }
  ];
  const CAMBIOS = [['xq', 'porque'], ['pq', 'porque'], ['q', 'que'], ['k', 'que'], ['tb', 'también'], ['tmb', 'también'], ['bn', 'bien'], ['msj', 'mensaje'], ['pa', 'para'], ['grax', 'gracias'], ['xfa', 'por favor'], ['porfa', 'por favor'], ['porfis', 'por favor'], ['altiro', 'enseguida'], ['al tiro', 'enseguida'], ['harto', 'mucho'], ['harta', 'mucha'], ['hartos', 'muchos'], ['hartas', 'muchas'], ['cachai', 'entiendes'], ['cacho', 'entiendo'], ['ok', 'de acuerdo'], ['oki', 'de acuerdo'],
    ['tambien', 'también'], ['manana', 'mañana'], ['ademas', 'además'], ['aqui', 'aquí'], ['ahi', 'ahí'], ['asi', 'así'], ['dificil', 'difícil'], ['facil', 'fácil'], ['ultimo', 'último'], ['ultima', 'última'], ['dia', 'día'], ['dias', 'días'], ['numero', 'número'], ['grafico', 'gráfico'], ['pagina', 'página'], ['despues', 'después'], ['todavia', 'todavía'], ['podria', 'podría'], ['podrias', 'podrías'], ['seria', 'sería'], ['tenia', 'tenía'], ['queria', 'quería'], ['mas', 'más'], ['esta bien', 'está bien'], ['miercoles', 'miércoles'], ['sabado', 'sábado'], ['fisica', 'física'], ['calculo', 'cálculo']];
  const FUERA = ['po', 'poh', 'wn', 'weon', 'hermano', 'bro', 'jaja', 'jajaja', 'jajaj', 'xd'];
  const USTED = [['puedes', 'puede'], ['podrías', 'podría'], ['tienes', 'tiene'], ['quieres', 'quiere'], ['sabes', 'sabe'], ['estás', 'está'], ['eres', 'es'], ['entiendes', 'entiende'], ['confirmas', 'confirma'], ['mandas', 'manda'], ['revisas', 'revisa'], ['necesitas', 'necesita'], ['crees', 'cree'], ['vas', 'va'], ['tú', 'usted'], ['te', 'le'], ['tu', 'su'], ['tus', 'sus'], ['contigo', 'con usted'], ['ti', 'usted'], ['avísame', 'avíseme'], ['dime', 'dígame'], ['mándame', 'mándeme']];
  const palabra = (p) => new RegExp('(^|[^\\p{L}\\p{N}@#])(' + p + ')(?![\\p{L}\\p{N}])', 'giu');
  const igualMayus = (de, a) => de[0] !== de[0].toLowerCase() ? a[0].toUpperCase() + a.slice(1) : a;
  const cambia = (t, lista) => lista.reduce((s, [de, a]) => s.replace(palabra(de), (_, x, p) => x + igualMayus(p, a)), t);
  function limpiar(t) {
    t = t.replace(/[^\S\n]+/g, ' ').trim(); if (!t) return '';
    t = cambia(t, CAMBIOS); FUERA.forEach((p) => { t = t.replace(palabra(p), '$1'); });
    t = t.replace(/([\p{L}]{3,})cion(?![\p{L}])/giu, '$1ción').replace(/ +([,.;:!?])/g, '$1').replace(/([,;])(?=\S)/g, '$1 ').replace(/ {2,}/g, ' ').replace(/,\s*([.!?])/g, '$1').trim();
    t = t.split(/(?<=[.!?])\s+/).map((f) => { f = f.trim(); if (!f) return f; if (/\?$/.test(f) && !f.includes('¿')) { const s = f.match(/^(.{4,}?)[,;]?\s+((?:(?:me|nos) (?:confirmas?|avisas?|mandas?|dices|puedes?|podrías?)|puedes?|podrías?)(?!\p{L}).*)$/iu); if (s) return s[1].replace(/^([¿¡«]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase()) + ', ¿' + s[2]; const m = f.match(/^(.*[,;]\s*)((?:qué|que|cómo|como|cuándo|cuando|dónde|donde|me|te|nos|puedes?|podrías?|hay|tienes?)\b.*)$/i); f = m ? m[1] + '¿' + m[2] : '¿' + f; } return f.replace(/^([¿¡«]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase()); }).join(' ');
    t = t.replace(/^(Hola|Buenas)(?= \p{Ll})(?! a )/u, '$1,'); return /[.!?…]$/.test(t) ? t : t + '.';
  }
  const SALUDO = /^(?:hola|buenos días|buenas tardes|buenas noches|buenas|estimad[oa]s?)(?![\p{L}])(?:\s+(?:profesora?|profe|a todos|equipo|chicos|chicas))?\s*[,.:!]*\s*(?:¿(?:cómo|como|qué tal)[^?]{0,30}\?\s*)?/iu;
  function vestir(cuerpo, est, m) {                                   // pone el saludo, el trato y el cierre del estilo
    let t = est.trato === 'usted' ? cambia(cuerpo, USTED) : cuerpo; const q = m ? m.de : '';
    const quien = /^Profesor/.test(q) ? 'profesor' : /^Profesora/.test(q) ? 'profesora' : ''; const sal = est.saludo.replace(' {quien}', quien ? ' ' + quien : '').replace('{quien}', quien);
    if (sal) t = t.replace(SALUDO, '').replace(/^\p{L}/u, (c) => c.toUpperCase()) || cuerpo;
    const largo = m && m.app === 'mail' && est.id !== 'directo', sep = largo ? '\n\n' : ' ', une = /,$/.test(sal);
    if (/,$/.test(sal)) t = t.replace(/^([¿¡]?)(\p{L})(?!\p{Lu})/u, (_, a, b) => a + b.toLowerCase());
    const cie = est.cierre && !t.includes(est.cierre) && !(est.id === 'cercano' && /gracias/i.test(t)) ? est.cierre : ''; return [une ? sal + ' ' + t : sal, une ? '' : t, cie].filter(Boolean).join(sep) + (est.firma ? '\n\n' + est.firma : '');
  }
  const escribir = (m, postura, est) => { const c = m.r[postura]; return (m.via || fuente(m.app).via) === 'mona' ? c : vestir(c, est, m); };
  const mejorar = (texto, est, m) => { const t = limpiar(texto); return !t ? '' : m && (m.via || fuente(m.app).via) === 'mona' ? t : vestir(t, est, m); };

  /* ================== antes de salir ==================
     Clima: horas de 6 a 23. En el panel de ajustes se puede ver también un día de lluvia y uno de calor. */
  const CLIMAS = {
    hoy: { n: 'Hoy', cielo: 'Nublado hasta las 11', lluvia: 5, nubes: [6, 11], g: [12, 12, 13, 14, 15.5, 17, 18.5, 20, 21, 21, 21, 20, 19, 17, 15, 14.5, 14, 13] },
    lluvia: { n: 'Un día de lluvia', cielo: 'Lluvia desde las 14', lluvia: 85, nubes: [6, 23], agua: 14, g: [8, 8, 8, 9, 10, 11, 11.5, 12, 11, 10.5, 10, 10, 9.5, 9, 9, 8.5, 8, 8] },
    calor: { n: 'Un día de calor', cielo: 'Despejado todo el día', lluvia: 0, g: [16, 17, 18, 20, 22, 24, 26, 28, 29, 29, 28.5, 27, 26, 24, 23, 22, 21, 20] }
  };
  const HORA0 = 6;
  /* tramos: [lugar donde termina, minutos de hoy, minutos normales] */
  const RUTAS = [
    { id: 'ida', de: 'Casa', a: 'Campus', tramos: [['El parque', 9, 9], ['El centro', 12, 11], ['Av. del Puente', 13, 9], ['Campus', 6, 6]], alerta: { en: 2, tipo: 'choque', t: 'Choque en Av. del Puente, una pista cerrada' } },
    { id: 'vuelta', de: 'Campus', a: 'Casa', tramos: [['Av. del Puente', 9, 6], ['El centro', 10, 9], ['El parque', 11, 11], ['Casa', 9, 9]], alerta: { en: 0, tipo: 'choque', t: 'Choque en Av. del Puente, una pista cerrada' } },
    { id: 'huerto', de: 'Casa', a: 'Huerto, por el río', tramos: [['El parque', 7, 7], ['El molino', 6, 6], ['La feria', 6, 5], ['Huerto', 5, 5]], alerta: { en: 1, tipo: 'aviso', t: 'Obras en el molino, sin desvío' } }
  ];
  const NOTICIAS = [
    { tema: 'Huertos', t: 'Publican una guía para regar menos en verano', hace: 'hace 1 h', d: 'Resume a qué hora regar, cuánto y cómo cubrir la tierra.' },
    { tema: 'IA', t: 'Un modelo que corre en el teléfono ya lee apuntes a mano', hace: 'hace 2 h', d: 'Reconoce la letra sin subir la foto a internet.' },
    { tema: 'Ciencia', t: 'Abren al público los datos de un telescopio universitario', hace: 'hace 3 h', d: 'Se pueden bajar las imágenes y proponer qué mirar.' },
    { tema: 'Ciudad', t: 'Suman 12 kilómetros de ciclovía entre el parque y el río', hace: 'hace 4 h', d: 'Las obras parten en marzo.' },
    { tema: 'Huertos', t: 'Una escuela cambia su patio de cemento por un huerto', hace: 'hace 5 h', d: 'Cada curso cuida un cajón de tierra.' },
    { tema: 'IA', t: 'Universidades acuerdan cómo declarar el uso de IA en trabajos', hace: 'hace 6 h', d: 'Piden decir en qué parte se usó y para qué.' }
  ];
  const TEMAS = ['Huertos', 'IA', 'Ciencia', 'Ciudad'];
  const CUENTAS = [
    { u: '@huerto.ejemplo', seg: 1530, sem: 27, alcance: [180, 220, 260, 310, 450, 420, 560], mejor: 'Lo más visto: «Así nace un tomate»', foto: 'ig1', titulo: 'Así nace un tomate', vio: 980 },
    { u: '@dibujos.ejemplo', seg: 412, sem: 9, alcance: [50, 65, 70, 90, 110, 85, 130], mejor: 'Lo más visto: el dibujo del gato', foto: 'ig2', titulo: 'El dibujo del gato', vio: 240 }
  ];

  /* ================== la puerta al mundo ==================
     De ejemplo: UF, dólar, entorno, UV y lo que MONA archivó sola. La hora del atardecer se calcula (metis-resumen.js).
     tono: 'alerta' solo si cambia tu día; lo demás va en gris. */
  const PULSO = [{ id: 'uf', n: 'UF', v: '$40.000', d: '+6 hoy' }, { id: 'usd', n: 'Dólar', v: '$900', d: '−3 hoy', largo: 'Dólar observado' }];
  const UVMAX = { hoy: 11, lluvia: 2, calor: 12 };
  const ENTORNO = [
    { id: 'paquete', min: 840, h: '14 a 18', n: 'Paquete', t: 'Llegan las semillas que compraste', d: 'Lo encontró MONA en tu correo. Llega entre las 14:00 y las 18:00.' },
    { id: 'sismo', min: 468, h: '7:48', n: 'Sismo', t: 'Sismo 4,1 cerca de la costa', d: 'A 80 km, sin daños ni alertas.' },
    { id: 'corte', min: 1500, h: 'mañana', n: 'Corte de agua', t: 'Corte de agua mañana en tu barrio', d: 'De 10:00 a 14:00 en tu sector.' }
  ];
  const ARCHIVO = [
    { t: 'Control 3 de Programación en la sala B‑206', de: 'Aula Virtual', h: '9:18' }, { t: 'La Tarea 3 va en PDF', de: 'Apuntes de la clase 11', h: '8:12' },
    { t: 'El libro de la biblioteca vence mañana', de: 'Correo', h: '8:05' }, { t: 'El respaldo de la noche salió bien', de: 'GitHub', h: '0:12' }
  ];

  /* ================== conexiones ==================
     est: ok (verde), aviso (amarillo, lenta o a medias), falla (rojo), nueva (sin crear). v: hasta dónde llegó el camión (0 a 1).
     arreglo.fin: solo = se arregla reintentando; si = pide tu Sí antes de tocar el servidor; tu = falta un paso que solo haces tú. */
  const GRUPOS = [['msj', 'Mensajes y plataformas'], ['dat', 'Fuentes de datos'], ['dev', 'Equipos y puentes']];
  const CONEXIONES = [
    { id: 'wsp', g: 'msj', n: 'WhatsApp', trae: 'Tus chats; responde con tu Sí', est: 'ok', hace: 'hace 2 min', v: 1, sem: '96 mensajes esta semana', nota: 'Estuvo dos horas sin responder el martes. Ya está arreglado.' },
    { id: 'mail', g: 'msj', n: 'Correo', trae: 'Recibidos y borradores', est: 'ok', hace: 'hace 12 min', v: .94, sem: '84 correos leídos esta semana' },
    { id: 'ig', g: 'msj', n: 'Instagram', trae: 'Solo los avisos del teléfono', est: 'aviso', hace: 'hace 12 min', v: .62, sem: '18 avisos esta semana', nota: 'Se ven los mensajes, pero desde aquí no se pueden responder.', arreglo: { causa: 'Instagram solo entrega avisos a través del teléfono.', hace: 'Pide de nuevo los avisos al teléfono', fin: 'tu', pide: 'Para responder desde aquí, la cuenta tiene que ser profesional y conectarse a Meta. Ese permiso lo das tú.' } },
    { id: 'red', g: 'msj', n: 'X y otras redes', trae: 'Respuestas y resumen diario', est: 'aviso', hace: 'hace 38 min', v: .55, sem: '13 avisos esta semana', arreglo: { causa: 'X corta la lectura cada cierto rato.', hace: 'Espera el corte y vuelve a leer', fin: 'solo', queda: 'X volvió a entregar los avisos.' } },
    { id: 'aula', g: 'msj', n: 'Aula Virtual', trae: 'Notas, avisos y entregas', est: 'aviso', hace: 'hace 23 min', v: .7, sem: '4 cursos conectados', nota: 'Responde lento desde las 9:00.', arreglo: { causa: 'El aula demora más de 20 segundos en responder.', hace: 'Baja un curso a la vez en lugar de los 4 juntos', fin: 'solo', queda: 'Los 4 cursos quedaron al día.' } },
    { id: 'git', g: 'msj', n: 'GitHub', trae: 'Avisos de tus repositorios', est: 'ok', hace: 'hace 12 min', v: .94, sem: '7 avisos esta semana' },
    { id: 'ntfy', g: 'msj', n: 'Avisos al teléfono', trae: 'Lo urgente que manda MONA', est: 'ok', hace: 'hace 40 min', v: .9, sem: '22 avisos esta semana' },
    { id: 'voz', g: 'msj', n: 'Voz', trae: 'Conversar con Sócrates', est: 'ok', hace: 'hace 1 h', v: .88, sem: '31 mensajes esta semana' },

    { id: 'cal', g: 'dat', n: 'Calendario', trae: 'Eventos y fechas', est: 'ok', hace: 'hace 12 min', v: .94 },
    { id: 'notion', g: 'dat', n: 'Notion', trae: 'Hábitos, tareas y páginas', est: 'ok', hace: 'hace 12 min', v: .94 },
    { id: 'drive', g: 'dat', n: 'Google Drive', trae: 'Archivos', est: 'ok', hace: 'hace 14 min', v: .92 },
    { id: 'obs', g: 'dat', n: 'Obsidian', trae: 'Tu bóveda de notas', est: 'ok', hace: 'hace 1 h', v: .88 },
    { id: 'canva', g: 'dat', n: 'Canva', trae: 'Diseños', est: 'ok', hace: 'hace 1 h', v: .88 },
    { id: 'cuad', g: 'dat', n: 'Cuadernos de IA', trae: 'Apuntes de los ramos', est: 'falla', hace: 'hace 3 días', v: .3, arreglo: { causa: 'La sesión venció.', hace: 'Intenta renovar la sesión', fin: 'tu', pide: 'Hay que iniciar sesión otra vez. La clave la escribes tú, en su propia ventana.' } },
    { id: 'clima', g: 'dat', n: 'Clima', trae: 'Temperatura y lluvia por hora', est: 'ok', hace: 'hace 12 min', v: .94 },
    { id: 'noti', g: 'dat', n: 'Noticias', trae: 'Titulares de tus temas', est: 'ok', hace: 'hace 12 min', v: .94 },
    { id: 'banco', g: 'dat', n: 'Banco', trae: 'Movimientos, solo lectura', est: 'ok', hace: 'hace 3 h', v: .82, nota: 'Alimenta Nessera › Finanzas. No puede mover dinero.' },
    { id: 'bpm', g: 'dat', n: 'Pulso y sueño', trae: 'Reloj, hacia Nessera', est: 'falla', hace: 'hace 5 días', v: .18, nota: 'Alimenta Nessera › Salud.', arreglo: { causa: 'El teléfono dejó de mandar los datos del reloj.', hace: 'Pide los datos otra vez al teléfono', fin: 'tu', pide: 'Abre la app del reloj en el teléfono y dale permiso para correr en segundo plano.' } },
    { id: 'spo', g: 'dat', n: 'Spotify', trae: 'Lo que escuchas', est: 'falla', hace: 'hace 2 días', v: .35, arreglo: { causa: 'El programa que lee Spotify quedó detenido en el servidor.', hace: 'Vuelve a pedir los datos', fin: 'si', pide: 'Reiniciar el lector de Spotify en el servidor. Demora unos 10 segundos y no toca nada más.', queda: 'El lector de Spotify volvió a funcionar.' } },
    { id: 'traf', g: 'dat', n: 'Tráfico', trae: 'Tiempos y choques en tus rutas', est: 'nueva', hace: 'sin crear', v: 0, nota: 'Todavía no hay de dónde sacarlo. Lo que ves en el Resumen es ejemplo.' },

    { id: 'srv', fija: 1, g: 'dev', n: 'Servidor', trae: 'Corre las 24 horas', est: 'ok', hace: 'ahora', v: 1 },
    { id: 'pc', g: 'dev', n: 'Computador', trae: 'Donde estás ahora', est: 'ok', hace: 'ahora', v: 1 },
    { id: 'pc2', g: 'dev', n: 'Segundo computador', trae: 'Dibujos y archivos pesados', est: 'ok', hace: 'hace 2 h', v: .84 },
    { id: 'tel', g: 'dev', n: 'Teléfono', trae: 'Notificaciones', est: 'aviso', hace: 'hace 26 min', v: .66, nota: 'Llegan las notificaciones, no el uso de las apps.', arreglo: { causa: 'El teléfono duerme la app para ahorrar batería.', hace: 'Manda un aviso para despertarla', fin: 'solo', queda: 'El teléfono volvió a sincronizar.' } },
    { id: 'red2', g: 'dev', n: 'Red privada', trae: 'Une tus equipos', est: 'ok', hace: 'ahora', v: 1 },
    { id: 'nube', g: 'dev', n: 'Carpetas en la nube', trae: 'Lo mismo en todos los equipos', est: 'ok', hace: 'hace 5 min', v: .97 },
    { id: 'resp', g: 'dev', n: 'Respaldos', trae: 'Copia de cada noche', est: 'aviso', hace: 'anoche', v: .6, nota: 'La copia de anoche quedó a medias.', arreglo: { causa: 'La copia se cortó porque faltaba espacio.', hace: 'Revisa cuánto espacio queda', fin: 'si', pide: 'Borrar 2 copias viejas en el servidor y repetir la de anoche.', queda: 'La copia de anoche se completó.' } },
    { id: 'euc', fija: 1, g: 'dev', n: 'Euclides', trae: 'Esta app, en el computador y el teléfono', est: 'ok', hace: 'ahora', v: 1, sem: '65 mensajes esta semana' }
  ];
  /* una vuelta por hora desde las 0:00: 1 completa, .55 con fallas */
  const VUELTAS = [1, 1, 1, 1, 1, .55, 1, 1, 1, .55];
  const INVENTARIO = 40, PUERTAS = 26;                                // conexiones en total · mensajes que pasaron hoy por las puertas de MONA
  const fuente = (id) => FUENTES.find((f) => f.id === id);

  window.METIS_DATOS = { CONTRATOS, FUENTES, CATEGORIAS, MENSAJES, NUEVOS, SEMANA, REGLAS, ESTILOS, CLIMAS, HORA0, RUTAS, NOTICIAS, TEMAS, CUENTAS, PULSO, UVMAX, ENTORNO, ARCHIVO, GRUPOS, CONEXIONES, VUELTAS, INVENTARIO, PUERTAS, fuente, escribir, mejorar };
})();
