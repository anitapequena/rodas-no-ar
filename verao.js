'use strict';
// Circuito Férias de verão. Gerado a partir dos traçados; o formato está em track.js.
const PRAIA = {
  id: 'praia', nome: 'Praia', tema: 'praia', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[2300, 2440], [3100, 2440], [3800, 2400], [4060, 2050], [3800, 1700], [3150, 1620], [2500, 1700], [1800, 1620], [1350, 1300], [1700, 1000], [2300, 1080], [2900, 1000], [3500, 1060], [4000, 900], [4040, 450], [3600, 260], [3050, 400], [2500, 260], [1950, 400], [1400, 260], [850, 380], [350, 300], [260, 800], [600, 1200], [640, 1700], [300, 2050], [500, 2400], [1300, 2440]],
  atalhos: [{a: [952, 332], b: [546, 1212], half: 54, speed: 0.9, ia: 0.2, tapado: 'toalha'}, {a: [544, 1742], b: [1037, 2426], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'torrevigia', x: 2768, y: 1335, r: 160}, {t: 'barcoreme', x: 1664, y: 646, r: 170}, {t: 'geladaria', x: 3580, y: 1364, r: 170}, {t: 'castelareia', x: 3195, y: 734, r: 150}, {t: 'palmeira', x: 271, y: 1671, r: 130}, {t: 'palmeira', x: 2038, y: 1895, r: 117}, {t: 'palmeira', x: 2914, y: 2186, r: 105}, {t: 'palmeira', x: 2489, y: 550, r: 95}, {t: 'palmeira', x: 272, y: 2427, r: 85}, {t: 'guardasol', x: 1194, y: 1321, r: 130}, {t: 'guardasol', x: 4084, y: 227, r: 117}, {t: 'guardasol', x: 1361, y: 2151, r: 105}, {t: 'prancha', x: 557, y: 705, r: 100}, {t: 'prancha', x: 4134, y: 2330, r: 90}, {t: 'prancha', x: 1918, y: 1267, r: 81}, {t: 'bolona', x: 4079, y: 1711, r: 90}, {t: 'coco', x: 3890, y: 2529, r: 60}, {t: 'coco', x: 3176, y: 139, r: 54}, {t: 'coco', x: 675, y: 2572, r: 49}, {t: 'estrelamar', x: 3604, y: 2163, r: 58}, {t: 'estrelamar', x: 203, y: 2252, r: 52}, {t: 'concha', x: 4132, y: 920, r: 56}, {t: 'balde', x: 3679, y: 1966, r: 70}],
  moveis: [{t: 'caranguejo', f: 0.1057, de: 143, ate: -91, r: 40, per: 5.3}, {t: 'gaivota', f: 0.3763, de: -135, ate: 78, r: 40, per: 4.7}, {t: 'bola', f: 0.6442, de: -136, ate: 93, r: 40, per: 5.3}, {t: 'caranguejo', f: 0.8858, de: 142, ate: -100, r: 40, per: 3.8}],
  pocas: [{t: 'agua', f: 0.1793, lane: -44, r: 50}, {t: 'areiamole', f: 0.4104, lane: 44, r: 42}, {t: 'agua', f: 0.631, lane: -44, r: 50}, {t: 'areiamole', f: 0.8727, lane: 44, r: 42}],
  rampas: [0.1399, 0.3264, 0.5181, 0.6652, 0.9436],
  molas: [{f: 0.2659, lane: -48}, {f: 0.7624, lane: 48}],
  caixas: [0.1189, 0.3053, 0.4971, 0.7309, 0.9042],
};
const FUNDO = {
  id: 'fundo', nome: 'No fundo da piscina', tema: 'fundo', muro: true, grav: 0.6, mar: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[700, 2440], [1800, 2440], [2900, 2440], [3800, 2420], [4060, 2130], [3800, 1850], [2800, 1830], [1800, 1830], [1500, 1540], [1800, 1250], [2800, 1240], [3800, 1230], [4060, 940], [3800, 640], [3000, 620], [2500, 260], [1800, 250], [1000, 250], [420, 330], [250, 800], [620, 1100], [850, 1500], [600, 1850], [280, 2150]],
  arcos: [{t: 'arcoboia', f: 0.119, n: 0}, {t: 'arcoboia', f: 0.431, n: 1}, {t: 'arcoboia', f: 0.6784, n: 2}, {t: 'arcoboia', f: 0.8774, n: 3}],
  atalhos: [{a: [1010, 259], b: [646, 1179], half: 54, speed: 0.9, ia: 0.2, tapado: 'colchaotunel'}, {a: [3671, 1186], b: [3694, 685], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'submarino', x: 3592, y: 328, r: 190}, {t: 'mergulhador', x: 2162, y: 555, r: 140}, {t: 'ralo', x: 3854, y: 1407, r: 120}, {t: 'tesouro', x: 1618, y: 1959, r: 120}, {t: 'argolafundo', x: 2398, y: 2047, r: 80}, {t: 'argolafundo', x: 397, y: 1720, r: 72}, {t: 'argolafundo', x: 139, y: 839, r: 65}, {t: 'argolafundo', x: 3118, y: 2050, r: 58}, {t: 'bolona', x: 2833, y: 1476, r: 90}, {t: 'bolona', x: 557, y: 721, r: 81}, {t: 'patosub', x: 714, y: 2104, r: 110}, {t: 'oculos', x: 3096, y: 822, r: 100}, {t: 'colunaagua', x: 2209, y: 1586, r: 90}, {t: 'colunaagua', x: 3523, y: 2100, r: 81}, {t: 'colunaagua', x: 251, y: 1068, r: 73}, {t: 'estrelamar', x: 2673, y: 2222, r: 70}, {t: 'boia', x: 233, y: 284, r: 100}, {t: 'boia', x: 1103, y: 489, r: 90}],
  moveis: [{t: 'peixinho', f: 0.0948, de: -135, ate: 78, r: 40, per: 4.7}, {t: 'polvito', f: 0.4175, de: -136, ate: 93, r: 46, per: 5.3}, {t: 'tartaruga', f: 0.6354, de: 142, ate: -100, r: 46, per: 3.8}, {t: 'polvito', f: 0.9151, de: -147, ate: 87, r: 46, per: 4.2}],
  pocas: [{t: 'tintapolvo', f: 0.1836, lane: -44, r: 50}, {t: 'tintapolvo', f: 0.3772, lane: 44, r: 42}, {t: 'tintapolvo', f: 0.6677, lane: -44, r: 50}, {t: 'tintapolvo', f: 0.9474, lane: 44, r: 42}],
  rampas: [0.1351, 0.3153, 0.4928, 0.7295, 0.0303],
  molas: [{f: 0.2535, lane: -48}, {f: 0.8317, lane: 48}],
  caixas: [0.1083, 0.2938, 0.5655, 0.708, 0.9339],
};
const ZOO = {
  id: 'zoo', nome: 'Jardim zoológico', tema: 'zoo', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [1],
  pontos: [[1400, 2440], [2300, 2440], [3200, 2440], [3850, 2350], [4060, 1900], [3700, 1500], [3100, 1550], [2650, 1300], [2700, 750], [3150, 500], [3650, 700], [4030, 600], [3980, 290], [3400, 250], [2500, 250], [1900, 330], [1650, 750], [1900, 1200], [1700, 1750], [1200, 1900], [800, 1600], [900, 1150], [1250, 800], [1150, 350], [700, 250], [320, 500], [260, 1100], [330, 1700], [300, 2150], [650, 2420]],
  arcos: [{t: 'arcozoo', f: 0.5679, n: 0}],
  atalhos: [{a: [1427, 1820], b: [1004, 1070], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [3566, 2378], b: [3679, 1583], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'elefante', x: 627, y: 953, r: 200}, {t: 'girafa', x: 3932, y: 1337, r: 190}, {t: 'leao', x: 2078, y: 1541, r: 150}, {t: 'hipopotamo', x: 2845, y: 1727, r: 150}, {t: 'zebra_', x: 601, y: 1668, r: 140}, {t: 'viveiro', x: 1491, y: 435, r: 170}, {t: 'bilheteira', x: 4051, y: 2440, r: 140}, {t: 'acacia', x: 2484, y: 678, r: 140}, {t: 'acacia', x: 1294, y: 1124, r: 126}, {t: 'acacia', x: 1482, y: 2078, r: 113}, {t: 'flamingos', x: 4127, y: 224, r: 90}, {t: 'flamingos', x: 278, y: 292, r: 81}, {t: 'crocodilo', x: 3329, y: 882, r: 130}, {t: 'rocha', x: 3391, y: 2186, r: 80}, {t: 'rocha', x: 233, y: 2326, r: 72}],
  moveis: [{t: 'macaquito', f: 0.1718, de: -149, ate: 63, r: 40, per: 4.8}, {t: 'flamingo', f: 0.3839, de: -149, ate: 73, r: 40, per: 5}, {t: 'macaquito', f: 0.6267, de: 138, ate: -88, r: 40, per: 5.5}, {t: 'pinguim', f: 0.8797, de: -145, ate: 98, r: 40, per: 4.8}],
  pocas: [{t: 'lama', f: 0.1846, lane: -44, r: 50}, {t: 'agua', f: 0.3712, lane: 44, r: 42}, {t: 'lama', f: 0.6625, lane: -44, r: 50}, {t: 'agua', f: 0.8669, lane: 44, r: 42}],
  rampas: [0.0926, 0.3328, 0.5321, 0.7775, 0.9001],
  molas: [{f: 0.2741, lane: -48}, {f: 0.8158, lane: 48}],
  caixas: [0.154, 0.3124, 0.5066, 0.7033, 0.9384],
};
const RECIFE = {
  id: 'recife', nome: 'Recife de coral', tema: 'recife', muro: true, grav: 0.6, mar: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[1200, 2440], [2200, 2440], [3200, 2440], [3900, 2250], [4060, 1700], [3700, 1350], [3900, 800], [3700, 300], [3100, 300], [2900, 750], [3050, 1200], [2900, 1700], [2400, 1850], [2050, 1500], [2250, 1000], [2150, 450], [1700, 250], [1350, 600], [1500, 1100], [1350, 1600], [900, 1750], [700, 1300], [900, 800], [700, 320], [350, 350], [250, 1000], [280, 1700], [450, 2250]],
  arcos: [{t: 'arcocoral', f: 0.2157, n: 0}, {t: 'arcocoral', f: 0.522, n: 1}, {t: 'arcocoral', f: 0.7908, n: 2}],
  atalhos: [{a: [3819, 662], b: [2979, 606], half: 54, speed: 0.9, ia: 0.2, tapado: 'pedra'}, {a: [2867, 1621], b: [2144, 1305], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'naufragio', x: 1819, y: 750, r: 210}, {t: 'polvao', x: 3138, y: 2087, r: 180}, {t: 'tartarugona', x: 2686, y: 1034, r: 150}, {t: 'coral', x: 228, y: 2264, r: 130}, {t: 'coral', x: 1651, y: 1468, r: 117}, {t: 'coral', x: 537, y: 1086, r: 105}, {t: 'coral', x: 3628, y: 1537, r: 95}, {t: 'coralramo', x: 223, y: 259, r: 100}, {t: 'coralramo', x: 1586, y: 2200, r: 90}, {t: 'coralramo', x: 2389, y: 1997, r: 81}, {t: 'coralramo', x: 4150, y: 2106, r: 73}, {t: 'anemona', x: 2973, y: 212, r: 90}, {t: 'anemona', x: 3812, y: 234, r: 81}, {t: 'anemona', x: 2365, y: 2224, r: 73}, {t: 'ostra', x: 4059, y: 726, r: 90}, {t: 'ostra', x: 1873, y: 2216, r: 81}, {t: 'ancora', x: 944, y: 2102, r: 110}, {t: 'alga', x: 1475, y: 200, r: 76}, {t: 'alga', x: 3977, y: 2327, r: 68}, {t: 'alga', x: 3927, y: 385, r: 62}, {t: 'alga', x: 3241, y: 138, r: 55}],
  moveis: [{t: 'polvito', f: 0.1646, de: 147, ate: -97, r: 46, per: 5.3}, {t: 'peixinho', f: 0.4145, de: -148, ate: 102, r: 40, per: 4}, {t: 'polvito', f: 0.6322, de: 147, ate: -92, r: 46, per: 4.5}, {t: 'alforreca', f: 0.8741, de: 142, ate: -104, r: 40, per: 5.3}],
  pocas: [{t: 'tintapolvo', f: 0.1807, lane: -44, r: 50}, {t: 'tintapolvo', f: 0.393, lane: 44, r: 42}, {t: 'tintapolvo', f: 0.6591, lane: -44, r: 50}, {t: 'tintapolvo', f: 0.8607, lane: 44, r: 42}],
  rampas: [0.1135, 0.3097, 0.5382, 0.729, 0.909],
  molas: [{f: 0.2399, lane: -48}, {f: 0.8204, lane: 48}],
  caixas: [0.092, 0.3796, 0.4898, 0.7075, 0.8875],
};
const FEIRA = {
  id: 'feirav', nome: 'Feira de verão', tema: 'feirav', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0, 1],
  pontos: [[2300, 2440], [3100, 2440], [3800, 2370], [4050, 1950], [3780, 1560], [3200, 1600], [2900, 1250], [3150, 850], [3750, 800], [4040, 500], [3700, 250], [3000, 260], [2500, 480], [2350, 1000], [2450, 1550], [2200, 1950], [1650, 2050], [1150, 1850], [950, 1400], [1150, 950], [1600, 780], [1750, 500], [1500, 260], [900, 280], [420, 600], [250, 1200], [330, 1800], [700, 2280], [1400, 2440]],
  arcos: [{t: 'arcofeira', f: 0.1888, n: 0}, {t: 'arcofeira', f: 0.5015, n: 1}, {t: 'arcofeira', f: 0.8221, n: 2}],
  atalhos: [{a: [3632, 1605], b: [3604, 785], half: 54, speed: 0.9, ia: 0.2, tapado: 'tendatunel'}, {a: [1377, 865], b: [1246, 274], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'rodagigante', x: 3952, y: 1323, r: 230}, {t: 'carrossel', x: 2605, y: 1941, r: 200}, {t: 'tendona', x: 1445, y: 1215, r: 190}, {t: 'barraca', x: 2727, y: 1008, r: 150}, {t: 'barraca', x: 727, y: 1438, r: 130}, {t: 'pipoqueira', x: 1116, y: 2071, r: 110}, {t: 'martelo', x: 907, y: 594, r: 110}, {t: 'balao', x: 3225, y: 519, r: 110}, {t: 'balao', x: 256, y: 2086, r: 99}, {t: 'balao', x: 3355, y: 1808, r: 89}, {t: 'gelado', x: 3977, y: 2420, r: 80}, {t: 'gelado', x: 2522, y: 266, r: 72}, {t: 'gelado', x: 1889, y: 621, r: 65}, {t: 'bandeirolas', x: 156, y: 751, r: 80}, {t: 'bandeirolas', x: 1685, y: 162, r: 72}, {t: 'bandeirolas', x: 3342, y: 2175, r: 65}],
  moveis: [{t: 'carrochoque', f: 0.1385, de: -147, ate: 69, r: 46, per: 4.7}, {t: 'patinho', f: 0.4008, de: -135, ate: 95, r: 40, per: 5.1}, {t: 'bola', f: 0.6684, de: -138, ate: 86, r: 40, per: 3.9}, {t: 'carrochoque', f: 0.8883, de: -137, ate: 96, r: 46, per: 4.2}],
  pocas: [{t: 'caramelo', f: 0.1782, lane: -44, r: 50}, {t: 'agua', f: 0.4193, lane: 44, r: 42}, {t: 'caramelo', f: 0.6287, lane: -44, r: 50}, {t: 'agua', f: 0.8724, lane: 44, r: 42}],
  rampas: [0.0855, 0.3266, 0.5333, 0.7426, 0.9254],
  molas: [{f: 0.2285, lane: -48}, {f: 0.8327, lane: 48}],
  caixas: [0.1252, 0.3054, 0.5121, 0.7029, 0.9042],
};

CIRCUITOS.push({ id: 'verao', musicas: ['verao'], nome: 'Férias de verão', pistas: comPistas([PRAIA, FUNDO, ZOO, RECIFE, FEIRA]) });
