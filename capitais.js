'use strict';
// Circuito Capitais do mundo. Gerado a partir dos traçados; o formato está em track.js.
const PARIS = {
  id: 'paris', nome: 'Paris', tema: 'paris', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[500, 2440], [1000, 2380], [1250, 2000], [1700, 1750], [2250, 1800], [2500, 2200], [2900, 2440], [3600, 2420], [4050, 2200], [3900, 1800], [3450, 1560], [3150, 1200], [3000, 750], [2850, 330], [2500, 230], [2250, 500], [2150, 950], [1850, 1280], [1300, 1300], [1100, 950], [1350, 500], [1100, 250], [600, 280], [300, 650], [420, 1100], [650, 1500], [350, 1850], [240, 2220]],
  arcos: [{t: 'arcometro', f: 0.2878, n: 0}, {t: 'arcometro', f: 0.7264, n: 1}],
  atalhos: [{a: [3227, 2426], b: [3565, 1605], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [3031, 844], b: [2152, 855], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'torreferro', x: 809, y: 808, r: 240}, {t: 'arcotriunfo', x: 2990, y: 1536, r: 200}, {t: 'moinhov', x: 2101, y: 1483, r: 180}, {t: 'predioparis', x: 1985, y: 398, r: 170}, {t: 'predioparis', x: 1565, y: 2166, r: 150}, {t: 'esplanada', x: 240, y: 1608, r: 110}, {t: 'esplanada', x: 667, y: 2164, r: 99}, {t: 'esplanada', x: 2691, y: 600, r: 89}, {t: 'arvorec', x: 3258, y: 714, r: 120}, {t: 'arvorec', x: 323, y: 250, r: 108}, {t: 'arvorec', x: 1322, y: 1487, r: 97}, {t: 'arvorec', x: 4011, y: 1644, r: 87}, {t: 'arvorec', x: 3891, y: 2524, r: 79}, {t: 'lampiao', x: 3846, y: 1537, r: 66}, {t: 'lampiao', x: 2404, y: 2348, r: 59}, {t: 'lampiao', x: 3113, y: 2226, r: 53}, {t: 'lampiao', x: 4109, y: 2270, r: 48}, {t: 'cavaletep', x: 3686, y: 1388, r: 100}, {t: 'croissantao', x: 2557, y: 2511, r: 100}],
  moveis: [{t: 'pombo', f: 0.0899, de: -141, ate: 71, r: 40, per: 4.8}, {t: 'ciclista', f: 0.3603, de: -138, ate: 84, r: 40, per: 5.4}, {t: 'croissant', f: 0.6736, de: 136, ate: -70, r: 40, per: 4.1}, {t: 'pombo', f: 0.8781, de: -141, ate: 76, r: 40, per: 5.5}],
  pocas: [{t: 'agua', f: 0.0734, lane: -44, r: 50}, {t: 'chocolate', f: 0.4032, lane: 44, r: 42}, {t: 'agua', f: 0.6934, lane: -44, r: 50}, {t: 'chocolate', f: 0.8616, lane: 44, r: 42}],
  rampas: [0.1163, 0.1987, 0.6209, 0.7627, 0.921],
  molas: [{f: 0.8122, lane: 48}],
  caixas: [0.1657, 0.301, 0.5252, 0.7099, 0.8946],
};
const LONDRES = {
  id: 'londres', nome: 'Londres', tema: 'londres', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0, 1],
  pontos: [[900, 2440], [1900, 2440], [2900, 2440], [3800, 2400], [4060, 2000], [3800, 1620], [3200, 1600], [2500, 1700], [1800, 1600], [1500, 1280], [1800, 950], [2500, 950], [3200, 1050], [3850, 950], [4050, 550], [3700, 260], [3000, 270], [2400, 420], [1800, 280], [1150, 260], [800, 550], [950, 950], [720, 1330], [360, 1620], [260, 2050], [430, 2380]],
  arcos: [{t: 'pontetorre', f: 0.2884, n: 0}, {t: 'pontetorre', f: 0.6968, n: 1}],
  atalhos: [{a: [3676, 2349], b: [3629, 1637], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [3633, 965], b: [3604, 296], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'torrerelogio', x: 2372, y: 2026, r: 210}, {t: 'autocarrao', x: 2199, y: 1343, r: 160}, {t: 'casalondres', x: 3593, y: 1304, r: 170}, {t: 'casalondres', x: 1713, y: 738, r: 150}, {t: 'guardareal', x: 795, y: 268, r: 90}, {t: 'guardareal', x: 3309, y: 2189, r: 81}, {t: 'guardareal', x: 1483, y: 2215, r: 73}, {t: 'guardareal', x: 3910, y: 191, r: 66}, {t: 'cabine', x: 1025, y: 1276, r: 100}, {t: 'cabine', x: 2557, y: 732, r: 90}, {t: 'coroa', x: 256, y: 1424, r: 110}, {t: 'bule', x: 641, y: 2115, r: 130}, {t: 'guardachuva', x: 644, y: 511, r: 100}, {t: 'arvorec', x: 2937, y: 1267, r: 120}, {t: 'arvorec', x: 3405, y: 545, r: 108}, {t: 'arvorec', x: 1621, y: 1702, r: 97}, {t: 'arvorec', x: 3066, y: 2188, r: 87}, {t: 'lampiao', x: 4078, y: 2337, r: 64}, {t: 'lampiao', x: 2336, y: 161, r: 58}],
  moveis: [{t: 'taxi', f: 0.2035, de: -140, ate: 78, r: 44, per: 4.1}, {t: 'autocarrito', f: 0.3789, de: 145, ate: -74, r: 48, per: 4.3}, {t: 'corvo', f: 0.6721, de: -139, ate: 74, r: 40, per: 4.4}, {t: 'taxi', f: 0.8831, de: -147, ate: 102, r: 44, per: 4.6}],
  pocas: [{t: 'agua', f: 0.1651, lane: -44, r: 50}, {t: 'cha', f: 0.3652, lane: 44, r: 42}, {t: 'agua', f: 0.6474, lane: -44, r: 50}, {t: 'cha', f: 0.8968, lane: 44, r: 42}],
  rampas: [0.124, 0.3241, 0.5104, 0.7296, 0.9187],
  molas: [{f: 0.409, lane: -48}, {f: 0.7707, lane: 48}],
  caixas: [0.1021, 0.3021, 0.4885, 0.7077, 0.9598],
};
const TOQUIO = {
  id: 'toquio', nome: 'Tóquio', tema: 'toquio', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[1700, 2440], [2600, 2440], [3000, 2250], [3050, 1850], [3300, 1550], [3800, 1500], [4060, 1150], [3900, 750], [3450, 680], [3250, 350], [2800, 240], [2400, 420], [2350, 850], [2600, 1200], [2450, 1600], [2050, 1700], [1850, 1350], [1900, 800], [1750, 330], [1300, 240], [950, 500], [1250, 900], [1300, 1350], [950, 1550], [550, 1250], [300, 1500], [320, 2050], [700, 2400]],
  arcos: [{t: 'torii', f: 0.0587, n: 0}, {t: 'torii', f: 0.3962, n: 1}, {t: 'torii', f: 0.4895, n: 2}, {t: 'torii', f: 0.7338, n: 3}, {t: 'torii', f: 0.8463, n: 4}],
  atalhos: [{a: [3403, 1569], b: [3424, 577], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelbambu'}, {a: [1078, 633], b: [491, 1351], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'pagode', x: 1995, y: 2069, r: 220}, {t: 'montefuji', x: 727, y: 1893, r: 230}, {t: 'cerejeira', x: 2776, y: 1017, r: 140}, {t: 'cerejeira', x: 1606, y: 1235, r: 126}, {t: 'cerejeira', x: 2127, y: 698, r: 113}, {t: 'cerejeira', x: 2848, y: 1811, r: 102}, {t: 'cerejeira', x: 308, y: 1182, r: 92}, {t: 'lanternajap', x: 823, y: 455, r: 90}, {t: 'lanternajap', x: 651, y: 2544, r: 81}, {t: 'lanternajap', x: 4035, y: 658, r: 73}, {t: 'lanternajap', x: 3728, y: 1678, r: 66}, {t: 'sushizao', x: 3723, y: 1102, r: 130}, {t: 'casacha', x: 3681, y: 378, r: 160}, {t: 'bambu', x: 1455, y: 567, r: 90}, {t: 'bambu', x: 3562, y: 1745, r: 81}, {t: 'bambu', x: 3083, y: 2404, r: 73}, {t: 'daruma', x: 1307, y: 2171, r: 90}, {t: 'leque', x: 413, y: 2463, r: 110}, {t: 'predioneon', x: 2191, y: 1276, r: 150}, {t: 'predioneon', x: 4069, y: 1558, r: 130}],
  moveis: [{t: 'gatosorte', f: 0.0747, de: -143, ate: 62, r: 40, per: 5.5}, {t: 'sushito', f: 0.4219, de: -142, ate: 85, r: 40, per: 4.3}, {t: 'grou', f: 0.6084, de: 145, ate: -65, r: 40, per: 4.5}, {t: 'robozinho', f: 0.8752, de: 146, ate: -79, r: 42, per: 4.8}],
  pocas: [{t: 'agua', f: 0.1937, lane: -44, r: 50}, {t: 'soja', f: 0.3834, lane: 44, r: 42}, {t: 'agua', f: 0.5923, lane: -44, r: 50}, {t: 'soja', f: 0.8592, lane: 44, r: 42}],
  rampas: [0.1165, 0.3351, 0.5377, 0.6341, 0.917],
  molas: [{f: 0.2387, lane: -48}, {f: 0.7724, lane: 48}],
  caixas: [0.0908, 0.2869, 0.512, 0.7209, 0.8913],
};
const LISBOA = {
  id: 'lisboa', nome: 'Lisboa', tema: 'lisboa', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[900, 2440], [1900, 2440], [2900, 2440], [3700, 2400], [4060, 2050], [3900, 1600], [3350, 1420], [2700, 1560], [2100, 1460], [1600, 1650], [1000, 1750], [800, 1350], [1150, 1050], [1800, 1020], [2450, 1080], [3050, 900], [3550, 1000], [4040, 800], [3980, 350], [3400, 250], [2800, 450], [2200, 300], [1600, 480], [1000, 260], [450, 300], [260, 800], [330, 1500], [260, 2100]],
  colinas: [{f: 0.167, flat: 110, sub: 400, alt: 95}, {f: 0.5009, flat: 110, sub: 400, alt: 120}, {f: 0.8325, flat: 110, sub: 400, alt: 105}],
  arcos: [{t: 'pontevermelha', f: 0.2663, n: 0}, {t: 'pontevermelha', f: 0.788, n: 1}],
  atalhos: [{a: [3692, 925], b: [3681, 309], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}],
  solidos: [{t: 'torrebelem', x: 3576, y: 1975, r: 210}, {t: 'castelolx', x: 1549, y: 2093, r: 210}, {t: 'caravela', x: 3975, y: 1332, r: 180}, {t: 'eletricao', x: 3351, y: 642, r: 160}, {t: 'casalx', x: 2399, y: 2130, r: 160}, {t: 'casalx', x: 1278, y: 656, r: 144}, {t: 'casalx', x: 1735, y: 1317, r: 130}, {t: 'casalx', x: 2852, y: 1241, r: 117}, {t: 'galobarcelos', x: 311, y: 218, r: 110}, {t: 'guitarrapt', x: 809, y: 1814, r: 110}, {t: 'pastel', x: 163, y: 2169, r: 90}, {t: 'pastel', x: 2134, y: 587, r: 81}, {t: 'laranjeira', x: 2289, y: 783, r: 100}, {t: 'laranjeira', x: 523, y: 981, r: 90}, {t: 'laranjeira', x: 536, y: 2508, r: 81}, {t: 'laranjeira', x: 3922, y: 175, r: 73}, {t: 'lampiao', x: 767, y: 2561, r: 64}, {t: 'lampiao', x: 2705, y: 182, r: 58}, {t: 'lampiao', x: 1921, y: 180, r: 52}],
  moveis: [{t: 'eletrico', f: 0.2078, de: 149, ate: -84, r: 48, per: 4.2}, {t: 'sardinha', f: 0.3882, de: -149, ate: 79, r: 40, per: 4}, {t: 'pombo', f: 0.6393, de: 147, ate: -97, r: 40, per: 5.3}, {t: 'eletrico', f: 0.9001, de: -148, ate: 102, r: 48, per: 4}],
  pocas: [{t: 'agua', f: 0.0689, lane: -44, r: 50}, {t: 'soja', f: 0.3736, lane: 44, r: 42}, {t: 'agua', f: 0.671, lane: -44, r: 50}, {t: 'soja', f: 0.8855, lane: 44, r: 42}],
  rampas: [0.1006, 0.3321, 0.5491, 0.7343, 0.9342],
  molas: [{f: 0.2761, lane: -48}, {f: 0.0274, lane: 48}],
  caixas: [0.0811, 0.3126, 0.4589, 0.7051, 0.9147],
};
const ROMA = {
  id: 'roma', nome: 'Roma', tema: 'roma', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[2000, 2440], [2800, 2420], [3500, 2250], [3950, 1850], [4060, 1350], [3900, 800], [3400, 420], [2700, 260], [1900, 250], [1100, 380], [500, 750], [250, 1300], [420, 1850], [900, 2050], [1300, 1750], [1150, 1300], [1450, 900], [2100, 760], [2800, 820], [3250, 1150], [3200, 1600], [2700, 1850], [1700, 1870], [1380, 2120], [1470, 2390]],
  arcos: [{t: 'arcoroma', f: 0.3758, n: 0}, {t: 'arcoroma', f: 0.8696, n: 1}],
  atalhos: [{a: [2710, 844], b: [2660, 1802], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [427, 1746], b: [1219, 1443], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'coliseu', x: 2155, y: 1480, r: 240}, {t: 'templo', x: 3532, y: 1559, r: 200}, {t: 'fonte', x: 669, y: 1160, r: 170}, {t: 'biga', x: 2758, y: 2116, r: 140}, {t: 'pizza', x: 730, y: 282, r: 140}, {t: 'coluna', x: 2882, y: 1172, r: 80}, {t: 'coluna', x: 3668, y: 360, r: 72}, {t: 'coluna', x: 2519, y: 467, r: 65}, {t: 'coluna', x: 1700, y: 2203, r: 58}, {t: 'coluna', x: 4172, y: 1063, r: 52}, {t: 'pinheiromanso', x: 527, y: 2192, r: 140}, {t: 'pinheiromanso', x: 1555, y: 618, r: 126}, {t: 'pinheiromanso', x: 2974, y: 594, r: 113}, {t: 'pinheiromanso', x: 1465, y: 1600, r: 102}, {t: 'estatua', x: 3962, y: 590, r: 90}, {t: 'estatua', x: 1273, y: 2404, r: 81}, {t: 'gelado', x: 3922, y: 2147, r: 70}],
  moveis: [{t: 'vespinha', f: 0.1772, de: 149, ate: -89, r: 44, per: 5.3}, {t: 'legionario', f: 0.4227, de: -139, ate: 90, r: 40, per: 3.8}, {t: 'pombo', f: 0.6544, de: 144, ate: -65, r: 40, per: 4.2}, {t: 'vespinha', f: 0.8365, de: 146, ate: -91, r: 44, per: 4.8}],
  pocas: [{t: 'molho', f: 0.191, lane: -44, r: 50}, {t: 'agua', f: 0.3924, lane: 44, r: 42}, {t: 'molho', f: 0.6379, lane: -44, r: 50}, {t: 'agua', f: 0.8227, lane: 44, r: 42}],
  rampas: [0.1331, 0.3372, 0.4862, 0.7013, 0.9055],
  molas: [{f: 0.2738, lane: -48}, {f: 0.7648, lane: 48}],
  caixas: [0.1028, 0.3151, 0.5524, 0.6793, 0.8834],
};

CIRCUITOS.push({ id: 'capitais', musicas: ['paris', 'londres', 'toquio', 'lisboa', 'roma'], nome: 'Capitais do mundo', pistas: comPistas([PARIS, LONDRES, TOQUIO, LISBOA, ROMA]) });
