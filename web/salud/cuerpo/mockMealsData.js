'use strict';
/* ============================================================
   mockMealsData: TODOS los datos de ejemplo de «Comidas». La vista (planes.js) solo lee de aquí.
   Para conectar datos reales basta con reemplazar  dia(k)  y  catalogo,  con la misma forma:
     dia('2026-12-14') → null (sin registro) | { bl: [{ n, h, tope, it: [comida] }], nota, ctx: [etiqueta], animo: 1..5 }
     comida = { n, corto, por (porción escrita), k, p, c, f, x (cuántas porciones) }     k = kcal · p, c, f = gramos
   Los valores nutricionales son aproximados, para poblar la maqueta: no sirven para calcular una dieta.
   ============================================================ */
const mockMealsData = (() => {
  const meta = { obj: 'deficit', k: 1800, p: 165, c: 190, f: 60 };
  const topes = [['Desayuno', '08:30', 420], ['Almuerzo', '13:30', 680], ['Once', '18:00', 450], ['Colación', '22:00', 250]];

  /* id: [nombre, nombre corto, porción, kcal, P, C, G, bloques sugeridos, etiquetas]   prot = alta en proteína · rap = rápida · eco = económica · ext = fuera del plan */
  const D = 'Desayuno', A = 'Almuerzo', O = 'Once', K = 'Colación';
  const crudo = {
    'marraqueta-palta': ['Marraqueta con palta', 'Marraqueta c/ palta', '½ unid. · 115 g', 263, 6, 35, 11, [D, O], ['rap', 'eco']],
    'hallulla-queso': ['Hallulla con queso', 'Hallulla c/ queso', '1 unid. · 110 g', 353, 15, 44, 13, [D, O], ['rap', 'eco']],
    'pan-queso': ['Pan con queso', 'Pan con queso', '½ unid. · 60 g', 213, 11, 22, 9, [D, O], ['rap', 'eco']],
    'leche-milo': ['Leche descremada con Milo', 'Leche c/ Milo', '200 ml', 153, 8, 28, 1, [D, O], ['rap', 'eco']],
    'yogur': ['Yogur proteico natural', 'Yogur proteico', '170 g', 114, 15, 9, 2, [D, O, K], ['prot', 'rap']],
    'pita-pavo': ['Pan pita con jamón de pavo', 'Pita c/ pavo', '1 unid. · 110 g', 236, 17, 33, 4, [D, O], ['prot', 'rap']],
    'huevos': ['Huevos revueltos', 'Huevos revueltos', '2 unid. · 110 g', 155, 13, 1, 11, [D, O], ['prot', 'rap', 'eco']],
    'avena': ['Avena con plátano', 'Avena c/ plátano', '250 g', 326, 10, 58, 6, [D, K], ['eco']],
    'te': ['Té o café sin azúcar', 'Té sin azúcar', '200 ml', 2, 0, 0, 0, [D, O], ['rap', 'eco']],
    'pollo-arroz': ['Pollo a la plancha con arroz', 'Pollo c/ arroz', '320 g', 485, 46, 55, 9, [A], ['prot']],
    'atun': ['Atún con tomate y cebolla', 'Atún c/ tomate', '200 g', 180, 28, 8, 4, [A, O], ['prot', 'rap', 'eco']],
    'chilena': ['Ensalada a la chilena', 'Ensalada chilena', '180 g', 93, 2, 10, 5, [A], ['rap', 'eco']],
    'cazuela': ['Cazuela de vacuno liviana', 'Cazuela', '450 g', 388, 32, 38, 12, [A], ['prot']],
    'charquican': ['Charquicán', 'Charquicán', '400 g', 387, 24, 48, 11, [A], ['eco']],
    'lentejas': ['Lentejas con arroz', 'Lentejas', '380 g', 415, 22, 66, 7, [A], ['eco']],
    'merluza': ['Merluza al horno con papas cocidas', 'Merluza c/ papas', '350 g', 368, 36, 38, 8, [A], ['prot']],
    'tallarines': ['Tallarines con carne molida', 'Tallarines', '350 g', 542, 34, 70, 14, [A], ['eco']],
    'platano': ['Plátano', 'Plátano', '1 unid. · 120 g', 104, 1, 25, 0, [D, K], ['rap', 'eco']],
    'manzana': ['Manzana', 'Manzana', '1 unid. · 150 g', 80, 0, 20, 0, [D, K], ['rap', 'eco']],
    'frutos': ['Frutos secos', 'Frutos secos', '1 puñado · 30 g', 183, 6, 6, 15, [K], ['rap']],
    'quesillo': ['Quesillo con miel', 'Quesillo c/ miel', '110 g', 146, 12, 11, 6, [O, K], ['prot', 'rap']],
    'batido': ['Batido de proteína con leche', 'Batido proteína', '300 ml', 219, 32, 16, 3, [D, K], ['prot', 'rap']],
    'empanada': ['Empanada de pino al horno', 'Empanada de pino', '1 unid. · 230 g', 477, 17, 55, 21, [A], ['ext']],
    'completo': ['Completo italiano', 'Completo italiano', '1 unid. · 250 g', 492, 14, 46, 28, [O], ['ext']],
    'papas': ['Papas fritas', 'Papas fritas', '150 g', 458, 5, 60, 22, [A], ['ext']],
    'sopaipillas': ['Sopaipillas', 'Sopaipillas', '2 unid. · 120 g', 385, 6, 52, 17, [O], ['ext', 'eco']],
    'bebida': ['Bebida', 'Bebida', '350 ml', 148, 0, 37, 0, [A], ['ext']],
    'torta': ['Trozo de torta', 'Trozo de torta', '130 g', 414, 5, 58, 18, [O], ['ext']],
  };
  /* detalle de macros por porción (gramos): [proteína animal, fibra, azúcares, azúcares añadidos, g. saturada, g. monoinsaturada, g. poliinsaturada, omega-3, g. trans, agua, alcohol]
     Lo demás se calcula: proteína vegetal, almidón y omega-6. Una comida sin fila aquí muestra «Sin dato». */
  const detId = {
    'marraqueta-palta': [0, 5.5, 2.5, 0, 1.6, 6.9, 1.6, .1, 0, 60], 'hallulla-queso': [8, 1.9, 3, 1, 6.6, 4, 1.2, .1, .3, 37], 'pan-queso': [7, 1.1, 1.6, .4, 4.9, 2.6, .6, .1, .2, 17], 'leche-milo': [7.2, .8, 24, 12, .6, .3, .1, 0, 0, 172],
    yogur: [15, 0, 8, 0, 1.3, .5, .1, 0, .1, 142], 'pita-pavo': [11, 1.8, 1.8, .6, 1.1, 1.5, 1, .1, 0, 54], huevos: [13, 0, .9, 0, 3.3, 4.4, 2, .1, 0, 83], avena: [3.2, 7, 17, 0, 1.4, 2, 1.8, .1, 0, 173], te: [0, 0, 0, 0, 0, 0, 0, 0, 0, 199],
    'pollo-arroz': [42, .9, .5, 0, 2, 3.6, 2.4, .1, 0, 207], atun: [27, 1.8, 5, 0, .8, 1.4, 1.4, .4, 0, 157], chilena: [0, 2.4, 6.5, 0, .7, 3.4, .6, 0, 0, 161], cazuela: [29, 4.2, 5, 0, 4.6, 5.2, .9, .1, .3, 362], charquican: [18, 6.5, 7, 0, 3.8, 4.6, 1.2, .1, .2, 311],
    lentejas: [0, 13, 4, 0, 1, 3.2, 2.2, .4, 0, 279], merluza: [32, 3.6, 2.4, 0, 1.4, 4, 1.7, .7, 0, 263], tallarines: [22, 4.6, 7, 1, 5.1, 5.9, 1.4, .1, .4, 227], platano: [0, 3.1, 14.7, 0, 0, 0, 0, 0, 0, 90], manzana: [0, 3.6, 15.6, 0, 0, 0, 0, 0, 0, 128],
    frutos: [0, 2.6, 1.3, 0, 1.7, 7.6, 4.9, .6, 0, 1], quesillo: [12, 0, 10.5, 8.5, 3.7, 1.7, .2, 0, .2, 79], batido: [32, .6, 14.5, 1, 1.8, .8, .2, 0, .1, 246], empanada: [12, 3.2, 4.5, 1, 8.2, 8.8, 2.2, .1, .6, 132], completo: [8, 4.6, 6, 2.5, 7.4, 14, 5.4, .4, .3, 157],
    papas: [0, 5.6, .6, 0, 2.4, 9, 9.5, .4, .1, 57], sopaipillas: [0, 2.6, 2, 0, 3.2, 6.4, 6.4, .5, .2, 43], bebida: [0, 0, 37, 37, 0, 0, 0, 0, 0, 313], torta: [3, .9, 37, 32, 8.4, 6.2, 2.3, .1, .5, 47],
  };
  const detalle = { 'Avena con yogur y fruta': [20, 7.5, 19, 0, 2.2, 3, 2.6, .2, 0, 222], 'Arroz con pollo y ensalada': [56, 3, 3.4, 0, 4.4, 9, 5, .3, 0, 274], 'Pan integral con huevos y palta': [34, 6.2, 2.6, 0, 5, 10.4, 3.6, .2, 0, 110], 'Yogur proteico': [25, 0, 8.6, 0, 1.3, .5, .1, 0, 0, 161] };
  Object.entries(detId).forEach(([id, v]) => { detalle[crudo[id][0]] = v; });
  const hacer = (n, corto, por, k, p, c, f, bl = [], tags = []) => ({ n, corto, por, k, p, c, f, bl, tags });
  const catalogo = Object.entries(crudo).map(([id, v]) => ({ id, ...hacer(...v) })), porId = Object.fromEntries(catalogo.map((x) => [x.id, x]));
  /* «yogur» o «yogur*1.5» (porción y media) */
  const comida = (t) => { if (typeof t !== 'string') return { x: 1, ...t }; const [id, x] = t.split('*'); return { ...porId[id], x: +x || 1 }; };
  const armar = (L, extra = {}) => ({ nota: '', ctx: [], animo: null, ...extra, bl: L.map((it, i) => ({ n: topes[i][0], h: (extra.hs || [])[i] || topes[i][1], tope: topes[i][2], it: it.map(comida) })) });

  /* la semana de muestra, día por día. Hoy calza con lo que se ve en la pestaña Hoy */
  const semana = {
    '2026-12-14': armar([['leche-milo', 'huevos', 'pan-queso*0.5'], ['pollo-arroz', 'chilena', 'manzana'], ['marraqueta-palta', 'yogur', 'quesillo*0.5', 'te'], ['batido']], { ctx: ['Entreno intenso'], animo: 4, hs: ['08:20', '13:40', '18:10', '21:50'] }),
    '2026-12-15': armar([['pan-queso', 'te'], ['atun'], ['hallulla-queso'], ['platano']], { nota: 'Tuve clases seguidas y almorcé poco. Llegué con hambre a la once.', ctx: ['Poco tiempo', 'Poca energía'], animo: 2, hs: ['07:30', '15:10', '19:20', '22:30'] }),
    '2026-12-16': armar([['avena', 'yogur'], ['merluza', 'chilena', 'quesillo'], ['pita-pavo', 'huevos', 'te'], ['batido']], { ctx: ['Día normal'], animo: 4 }),
    '2026-12-17': armar([['te'], ['empanada', 'papas', 'bebida'], ['completo*1.5', 'torta'], ['sopaipillas']], { nota: 'Me salí de mis comidas porque era el cumpleaños de un amigo.', ctx: ['Comida fuera'], animo: 5, hs: ['09:40', '14:30', '19:00', '23:10'] }),
    '2026-12-18': armar([[hacer('Avena con yogur y fruta', 'Avena c/ yogur', '320 g', 420, 30, 55, 9)], [hacer('Arroz con pollo y ensalada', 'Arroz c/ pollo', '430 g', 720, 62, 70, 20)], [hacer('Pan integral con huevos y palta', 'Pan c/ huevos y palta', '210 g', 480, 50, 25, 21)], [hacer('Yogur proteico', 'Yogur proteico', '200 g', 160, 25, 10, 2)]], { ctx: ['Día normal'], animo: 4 }),
  };
  /* el resto del año sale de estos menús, siempre igual para la misma fecha */
  const menus = {
    si: [[['leche-milo', 'huevos', 'pan-queso*0.5'], ['pollo-arroz', 'chilena', 'manzana'], ['marraqueta-palta', 'yogur', 'quesillo*0.5'], ['batido']], [['avena', 'yogur'], ['merluza', 'chilena', 'quesillo'], ['pita-pavo', 'huevos'], ['batido']], [['huevos', 'pita-pavo'], ['cazuela', 'atun', 'chilena'], ['hallulla-queso', 'yogur'], ['batido']], [['batido', 'platano', 'manzana'], ['pollo-arroz', 'atun'], ['pan-queso', 'huevos'], ['quesillo', 'yogur']]],
    medio: [[['pan-queso', 'te'], ['atun'], ['hallulla-queso'], ['platano']], [['leche-milo'], ['lentejas', 'chilena'], ['marraqueta-palta'], ['manzana']], [['te', 'platano'], ['charquican'], ['pan-queso', 'yogur'], ['quesillo']], [['avena'], ['empanada'], ['hallulla-queso', 'huevos', 'sopaipillas'], ['frutos', 'yogur']]],
    no: [[['te'], ['empanada', 'papas', 'bebida'], ['completo*1.5', 'torta'], ['sopaipillas']], [['hallulla-queso'], ['tallarines', 'papas', 'bebida'], ['torta', 'sopaipillas'], ['frutos']], [['te'], ['manzana'], ['pan-queso'], []]],
  };
  const azar = (k, s) => { let h = 2166136261 ^ s; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /* por mes: [con registro, cumplidos, a medias]; lo que sobra queda fuera de meta. Enero sin foco → diciembre firme */
  const ritmo = [[.16, .1, .5], [.1, .1, .5], [.45, .16, .54], [.7, .24, .5], [.82, .3, .48], [.86, .36, .44], [.78, .4, .36], [.92, .5, .36], [.9, .46, .32], [.95, .6, .3], [.97, .68, .26], [1, .76, .18]];
  const memo = {};
  function dia(k) {
    if (semana[k]) return semana[k]; if (k in memo) return memo[k];
    const m = +k.slice(5, 7) - 1, md = k.slice(5), [con, si, me] = ritmo[m]; let e = null;
    if (md >= '09-17' && md <= '09-20') e = 'no';   // Fiestas Patrias
    else if (azar(k, 1) < con) { const u = azar(k, 2); e = u < si ? 'si' : u < si + me ? 'medio' : 'no'; }
    if (!e) return (memo[k] = null);
    const L = menus[e]; return (memo[k] = armar(L[Math.floor(azar(k, 3) * L.length)], { ctx: [e === 'si' ? (azar(k, 4) < .4 ? 'Entreno intenso' : 'Día normal') : e === 'medio' ? 'Poco tiempo' : 'Comida fuera'], animo: 2 + Math.floor(azar(k, 5) * 4) }));
  }

  const b = (id, n, h, max, it) => ({ id, n, h, max, it: it.map((t) => { const q = comida(t); return { n: q.n, k: q.k, p: q.p, c: q.c, f: q.f, x: q.x, por: q.por }; }) });
  const planes = [
    { id: 'pl-d', n: 'Déficit de verano', desc: 'Proteína alta y cuatro comidas.', obj: 'deficit', k: 1800, p: 165, c: 190, f: 60, trazo: 'plato', tono: ['#143036', '#0f171c'], arte: 'taza', pal: 'salvia', notas: 'Priorizar proteína en el almuerzo. Evitar frituras entre semana. No ceno.', bl: [
      b('pd1', 'Desayuno', '08:30', 420, ['leche-milo', 'huevos', 'pan-queso*0.5']), b('pd2', 'Almuerzo', '13:30', 680, ['pollo-arroz', 'chilena', 'manzana']), b('pd3', 'Once', '18:00', 450, ['marraqueta-palta', 'yogur', 'te']), b('pd4', 'Colación', '22:00', 250, ['batido'])] },
    { id: 'pl-e', n: 'Día de entreno intenso', desc: 'Más carbohidratos antes y después de entrenar.', obj: 'volumen', k: 2700, p: 165, c: 330, f: 80, trazo: 'barra', tono: ['#33271a', '#17130f'], arte: 'mancuerna', pal: 'laton', notas: '', bl: [
      b('pe1', 'Desayuno', '08:00', 600, ['avena*1.5', 'yogur']), b('pe2', 'Almuerzo', '13:00', 800, ['tallarines', 'atun']), b('pe3', 'Pre-entreno', '17:00', 400, ['hallulla-queso']), b('pe4', 'Post-entreno', '19:30', 350, ['batido', 'platano']), b('pe5', 'Cena', '21:30', 550, ['pollo-arroz'])] },
    { id: 'pl-l', n: 'Día liviano', desc: 'Para descansar: menos carbohidratos, igual proteína.', obj: 'deficit', k: 1650, p: 160, c: 140, f: 58, trazo: 'hoja', tono: ['#1c2b24', '#111815'], arte: 'hoja', pal: 'cian', notas: '', bl: [
      b('pv1', 'Desayuno', '09:30', 450, ['huevos', 'pita-pavo']), b('pv2', 'Almuerzo', '14:00', 650, ['merluza', 'atun']), b('pv3', 'Cena', '20:30', 550, ['cazuela', 'quesillo'])] },
  ];
  const etiquetas = ['Día normal', 'Entreno intenso', 'Poco tiempo', 'Comida fuera', 'Poca energía'];
  return { detalle, meta, topes, catalogo, dia, planes, etiquetas };
})();
