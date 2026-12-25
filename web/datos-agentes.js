/* Los agentes de MONA y su rol. El estado es una referencia, no un dato en vivo. */
window.GRUPOS_AGENTES = [{"id": "g1", "n": "Cara y voz"}, {"id": "g2", "n": "Departamentos"}, {"id": "g3", "n": "Frontera con el mundo"}, {"id": "g4", "n": "Memoria y verdad"}, {"id": "g5", "n": "Filtro y taller"}, {"id": "g6", "n": "Guardia y mantenimiento"}];
window.AGENTES = [
{
"id": "mona",
"n": "MONA",
"g": "g1",
"e": "vivo",
"corto": "Orquestadora y única cara que habla contigo.",
"rol": "Decide qué agente hace cada tarea, explica el plan antes de actuar y nunca ejecuta una acción de salida sin tu Sí. Te habla por WhatsApp (OpenClaw), por voz web y por Euclides.",
"ejemplo": "La gerenta de una oficina: tú le hablas solo a ella, ella reparte el trabajo y te trae la respuesta."
},
{
"id": "socrates",
"n": "Sócrates",
"g": "g1",
"e": "parcial",
"corto": "Conversa por voz y hace de profe en clase.",
"rol": "Conversación por voz, texto y WhatsApp, con memoria. Dentro de Axioma también hace de profe: graba la clase, dibuja en una pizarra y responde con tus cuadernos.",
"ejemplo": "Un compañero de pieza con quien conversas en voz alta: te responde sin esperar a escribir todo y puedes interrumpirlo."
},
{
"id": "canales",
"n": "Canales",
"g": "g1",
"e": "vivo",
"corto": "WhatsApp, voz web, Euclides y avisos por ntfy.",
"rol": "Las puertas por donde hablas con MONA y por donde ella te avisa.",
"ejemplo": "Los citófonos de la oficina: todos llegan a la misma recepcionista."
},
{
"id": "oficina",
"n": "Oficina de Mona",
"g": "g1",
"e": "parcial",
"corto": "La oficina animada donde ves trabajar a los agentes.",
"rol": "Mona en su escritorio, los camiones de Metis, la biblioteca de Sagaheim, Veritas, Madonna en la entrada y la sala de juntas.",
"ejemplo": "El plano de una oficina con los empleados moviéndose: miras y entiendes quién hace qué sin leer nada."
},
{
"id": "axioma",
"n": "Axioma",
"g": "g2",
"e": "vivo",
"corto": "Tu vida académica y el tiempo real que te queda.",
"rol": "Calendario, notas, correos de la universidad, aula virtual, un cuaderno de IA por ramo, informes y trabajos. Subagentes: Universidad, Skills universitarias, Notificaciones académicas y el Fiscalizador, que revisa contra la rúbrica antes de entregar.",
"ejemplo": "Tu jefe de estudios: sabe qué entregas esta semana, cuántas horas tienes de verdad y te avisa si no cabe todo."
},
{
"id": "nessera",
"n": "Nessera",
"g": "g2",
"e": "parcial",
"corto": "Hábitos, entrenamiento, finanzas y bienestar.",
"rol": "Hábitos, Train (comidas, entrenamiento, pasos y fotos de progreso), finanzas de solo lectura, psicólogo y laboratorio, música y casa. Los datos de salud nunca pasan a otro modelo.",
"ejemplo": "El asistente de la casa: te recuerda entrenar, anota lo que gastas y te avisa si te pasaste de la raya. Nunca mueve tu plata."
},
{
"id": "othos",
"n": "Othos",
"g": "g2",
"e": "parcial",
"corto": "Tus proyectos, fechas, hitos y riesgos.",
"rol": "Fichas con fecha límite, versión, avance por hitos, enlaces y riesgos. Propone; no cambia fechas, no marca hitos ni escribe en la base sin tu Sí.",
"ejemplo": "Un gerente de proyectos con una pizarra: sabe qué falta y cuándo vence cada cosa, pero no mueve ninguna fecha sin permiso."
},
{
"id": "secretario",
"n": "Secretario",
"g": "g2",
"e": "parcial",
"corto": "Resumen semanal de un equipo.",
"rol": "Lee los chats del equipo, arma el resumen semanal (lunes 09:00) y mantiene cada mañana una ficha del equipo.",
"ejemplo": "El secretario de un grupo de trabajo: toma nota de todo y el lunes te entrega el resumen."
},
{
"id": "metis",
"n": "Metis",
"g": "g3",
"e": "falla",
"corto": "Va a buscar cada hora los datos del mundo exterior.",
"rol": "Llama a Spotify, Calendar, Notion, Gmail, Drive, el aula, Obsidian, noticias, finanzas y clima sin usar IA. Escribe en ellas solo cuando tú o MONA lo piden.",
"ejemplo": "El cartero que sale cada hora a buscar la correspondencia de todos tus servicios. Si le pides enviar algo, lo lleva él."
},
{
"id": "argos",
"n": "Argos",
"g": "g3",
"e": "vivo",
"corto": "Aduana: etiqueta, enruta y tapa lo privado.",
"rol": "Normaliza, etiqueta, decide a qué departamento va cada dato, tapa lo privado (identificación, tarjetas, cuentas, claves) y deja lo dudoso en cuarentena.",
"ejemplo": "El aduanero del aeropuerto: revisa cada caja que llega, le pone etiqueta, tapa lo privado y decide a qué oficina va."
},
{
"id": "gestion",
"n": "Gestión",
"g": "g3",
"e": "vivo",
"corto": "Revisa que cada conexión funcione.",
"rol": "Si una conexión falla, abre un ticket a AIOS. No arregla nada.",
"ejemplo": "El inspector que llama a cada proveedor para ver si siguen atendiendo."
},
{
"id": "archivista",
"n": "Archivista",
"g": "g3",
"e": "parcial",
"corto": "Manda lo viejo a la bodega de largo plazo.",
"rol": "Pasa a Obsidian o Drive lo que tiene más de un año y lo borra de la base de trabajo.",
"ejemplo": "El bodeguero que manda las cajas viejas a la bodega del fondo."
},
{
"id": "mika",
"n": "Mika",
"g": "g3",
"e": "vivo",
"corto": "Lee tus chats y prepara consultas para ti.",
"rol": "Lee tus chats personales de WhatsApp y prepara «Consultas» para que decidas qué responder. Escucha los botones de sus avisos.",
"ejemplo": "Una amiga que lee tus chats grupales y te dice: «en este te preguntaron algo, ¿respondes?»."
},
{
"id": "sagaheim",
"n": "Sagaheim",
"g": "g4",
"e": "falla",
"corto": "Bodega y memoria larga de todo el sistema.",
"rol": "Guarda los datos crudos con su procedencia, la bóveda privada en Google Sheets, Obsidian y Drive como estantes de largo plazo, y la búsqueda por significado.",
"ejemplo": "La biblioteca con bóveda de tu casa: guarda todo con su recibo y lo privado nunca sale."
},
{
"id": "veritas",
"n": "Veritas",
"g": "g4",
"e": "vivo",
"corto": "Busca contradicciones y manda lo dudoso a cuarentena.",
"rol": "Revisa los parches de AIOS y escribe una nota semanal (domingo 23:50).",
"ejemplo": "La revisora de la biblioteca: lee todo lo archivado y levanta la mano cuando dos datos se contradicen."
},
{
"id": "ayla",
"n": "Ayla",
"g": "g5",
"e": "vivo",
"corto": "Secretaria que filtra avisos y laboratorio de estadística.",
"rol": "Recibe los avisos de Axioma, Nessera, Othos y Metis y decide si te molesta con 5 rejas: pausa, horario de silencio, 90 minutos por tema, castigo de 14 días y tope de 6 avisos al día. Además corre 30 análisis y 7 modelos estadísticos para aprender tus hábitos.",
"ejemplo": "La secretaria que filtra las llamadas: si no es urgente no te interrumpe, y si ignoras un tema deja de insistir 14 días."
},
{
"id": "gradiant",
"n": "GRADIANT",
"g": "g5",
"e": "diseno",
"corto": "Taller donde se entrenan las redes neuronales.",
"rol": "Prepara datos, entrena, compara y guarda versiones. No guarda las redes: vigila cuáles existen, cuáles se usan y qué datos les faltan.",
"ejemplo": "Una escuela de aprendices: cada alumno aprende una sola habilidad, por ejemplo saber cuándo terminaste de hablar, y solo trabaja cuando aprueba su examen."
},
{
"id": "madonna",
"n": "Madonna",
"g": "g6",
"e": "vivo",
"corto": "Guardia: freno de gasto, permisos y botón de emergencia.",
"rol": "Vigila el freno de gasto de IA (20 % y 40 %), la política de IA y los permisos. Tiene el botón de emergencia de dos niveles: Congelar, que se revierte, y Borrar servidor, que pide PIN, la frase exacta y 30 segundos de espera.",
"ejemplo": "El guardia de la entrada con el botón rojo del edificio: decide quién pasa, cuánto se gasta y puede cerrar todo."
},
{
"id": "tess",
"n": "Tess",
"g": "g6",
"e": "parcial",
"corto": "Vigila que el servidor viva y si estás presente.",
"rol": "Manda un latido cada 5 minutos a un Worker de Cloudflare y avisa por ntfy si el servidor calla. Sabe si estás presente y puede reiniciar el servidor, pero no puede prenderlo.",
"ejemplo": "El vigilante nocturno que toca la puerta cada 5 minutos; si nadie contesta, te llama."
},
{
"id": "aios",
"n": "AIOS",
"g": "g6",
"e": "vivo",
"corto": "El único que reescribe código, con tu Sí.",
"rol": "Recibe tickets, arma el parche en una rama de prueba, corre las pruebas, Veritas lo revisa y tú das el Sí en Euclides. Los ajustes de parámetros dentro de rangos ya aprobados sí son automáticos.",
"ejemplo": "El único mecánico autorizado a abrir el motor: arma el arreglo en un taller aparte, lo prueba, un inspector lo revisa y solo lo instala si tú firmas."
},
{
"id": "hp",
"n": "El servidor",
"g": "g6",
"e": "vivo",
"corto": "El computador donde corre todo, las 24 horas.",
"rol": "Un computador con Ubuntu. La app del PC y la del teléfono hablan con él por un túnel seguro; con el servidor apagado, cada app muestra la última copia solo para leer.",
"ejemplo": "La sala de máquinas del edificio: si se apaga, todo se detiene."
}
];
