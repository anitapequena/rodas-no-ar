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
  id: 'lisboa', nome: 'Lisboa', tema: 'lisboa', muro: true, w: 5800, h: 3400, half: 100, rev: 5, fogos: true, cabos: [[0.0722, 0.1004]], voltas: 3, sobre: [],
  pontos: [[1150, 3050], [1700, 3050], [2890, 3050], [4000, 3050], [4900, 3000], [5450, 2600], [5300, 2050], [4600, 1950], [3950, 2250], [3500, 1900], [3800, 1450], [4700, 1450], [5350, 1250], [5450, 700], [5000, 420], [4200, 400], [2890, 400], [1900, 400], [1100, 350], [450, 500], [350, 1050], [900, 1300], [1700, 1050], [2250, 1300], [2200, 1850], [2200, 2300], [1700, 2500], [1100, 2250], [650, 1900], [300, 2300], [450, 2950]],
  colinas: [{f: 0.0863, flat: 420, sub: 650, alt: 230, arco: true}, {f: 0.3891, flat: 130, sub: 420, alt: 140}, {f: 0.7561, flat: 110, sub: 420, alt: 150}, {f: 0.8751, flat: 110, sub: 400, alt: 125}],
  saltos: [{f: 0.5099, len: 960, alt: 235, imp: 350}],
  rio: {x: 2700, w: 380},
  deriva: [{t: 'caravela', x: 2890, y: 2700, x2: 2890, y2: 900, r: 120, per: 46}, {t: 'caravela', x: 2810, y: 1100, x2: 2810, y2: 3200, r: 90, per: 38}],
  arcos: [{t: 'pontevermelha', f: 0.0722, n: 0}, {t: 'pontevermelha', f: 0.1004, n: 1}],
  atalhos: [{a: [5037, 2870], b: [4834, 2003], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [3948, 2136], b: [3854, 1544], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'castelolx', x: 1127, y: 1784, r: 230}, {t: 'torrebelem', x: 764, y: 2433, r: 220}, {t: 'eletricao', x: 3624, y: 1303, r: 170}, {t: 'casalx', x: 5079, y: 918, r: 170}, {t: 'casalx', x: 5358, y: 1847, r: 158}, {t: 'casalx', x: 1668, y: 846, r: 147}, {t: 'casalx', x: 4567, y: 1737, r: 137}, {t: 'casalx', x: 394, y: 1825, r: 127}, {t: 'casalx', x: 5207, y: 3074, r: 118}, {t: 'casalx', x: 3701, y: 2792, r: 110}, {t: 'galobarcelos', x: 1499, y: 2688, r: 130}, {t: 'guitarrapt', x: 4036, y: 664, r: 120}, {t: 'pastel', x: 398, y: 374, r: 95}, {t: 'pastel', x: 546, y: 3138, r: 86}, {t: 'pastel', x: 2209, y: 2835, r: 77}, {t: 'laranjeira', x: 4970, y: 214, r: 105}, {t: 'laranjeira', x: 1966, y: 2046, r: 95}, {t: 'laranjeira', x: 2309, y: 1162, r: 85}, {t: 'laranjeira', x: 3386, y: 168, r: 77}, {t: 'laranjeira', x: 248, y: 1069, r: 69}, {t: 'laranjeira', x: 340, y: 2963, r: 62}, {t: 'lampiao', x: 4542, y: 3218, r: 66}, {t: 'lampiao', x: 2451, y: 3264, r: 59}, {t: 'lampiao', x: 1394, y: 170, r: 53}, {t: 'lampiao', x: 2463, y: 588, r: 48}, {t: 'lampiao', x: 3249, y: 225, r: 43}],
  moveis: [{t: 'eletrico', f: 0.2047, de: -148, ate: 102, r: 48, per: 4}, {t: 'sardinha', f: 0.2455, de: 147, ate: -92, r: 40, per: 4.5}, {t: 'pombo', f: 0.4595, de: 142, ate: -104, r: 40, per: 5.3}, {t: 'eletrico', f: 0.6053, de: 145, ate: -62, r: 48, per: 5.4}, {t: 'eletrico', f: 0.7901, de: -144, ate: 66, r: 48, per: 4.7}, {t: 'sardinha', f: 0.9165, de: 144, ate: -90, r: 40, per: 4.7}],
  pocas: [{t: 'agua', f: 0.5619, lane: -62, r: 46, salto: true}, {t: 'agua', f: 0.5619, lane: 0, r: 46, salto: true}, {t: 'agua', f: 0.5619, lane: 62, r: 46, salto: true}, {t: 'agua', f: 0.5687, lane: -62, r: 46, salto: true}, {t: 'agua', f: 0.5687, lane: 0, r: 46, salto: true}, {t: 'agua', f: 0.5687, lane: 62, r: 46, salto: true}, {t: 'agua', f: 0.1794, lane: -44, r: 50}, {t: 'soja', f: 0.2689, lane: 44, r: 42}, {t: 'agua', f: 0.4692, lane: -44, r: 50}, {t: 'soja', f: 0.615, lane: 44, r: 42}, {t: 'agua', f: 0.7998, lane: -44, r: 50}, {t: 'soja', f: 0.9067, lane: 44, r: 42}],
  rampas: [0.1502, 0.4283, 0.6695, 0.932],
  molas: [{f: 0.6248, lane: -48}, {f: 0.8212, lane: 48}],
  caixas: [0.0258, 0.2164, 0.333, 0.4886, 0.6539, 0.8095, 0.9612],
};
const ROMA = {
  id: 'roma', nome: 'Roma', tema: 'roma', muro: true, w: 5220, h: 3060, half: 100, rev: 5, voltas: 3, sobre: [1],
  pontos: [[3510, 2781], [4140, 2781], [4770, 2610], [4932, 2070], [4815, 1350], [4860, 720], [4500, 288], [3870, 270], [3510, 630], [3735, 1125], [3960, 1620], [3645, 2070], [2970, 2133], [2430, 2070], [2007, 1755], [1917, 1305], [2160, 900], [2610, 747], [3015, 927], [3204, 1350], [3132, 1800], [2862, 2250], [2340, 2421], [1710, 2340], [1305, 1935], [1395, 1350], [1530, 765], [1170, 297], [630, 297], [315, 720], [450, 1260], [810, 1710], [405, 2160], [378, 2565], [810, 2781], [1530, 2781], [2700, 2781]],
  colinas: [{f: 0.1235, flat: 200, sub: 470, alt: 160, arco: true}],
  saltos: [{atras: 1800, len: 1150, alt: 270, imp: 350}],
  arcos: [{t: 'arcoroma', f: 0, n: 7}, {t: 'arcoroma', f: 0.175, n: 0}, {t: 'arcoroma', f: 0.4494, n: 1}, {t: 'arcoroma', f: 0.8297, n: 2}],
  atalhos: [{a: [596, 1941], b: [1130, 2777], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [4324, 305], b: [3718, 1089], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'coliseu', x: 2565, y: 1420, r: 255}, {t: 'templo', x: 1015, y: 1925, r: 220}, {t: 'fonte', x: 4146, y: 1862, r: 180}, {t: 'biga', x: 3454, y: 1285, r: 150}, {t: 'pizza', x: 1610, y: 405, r: 150}, {t: 'coluna', x: 760, y: 565, r: 80}, {t: 'coluna', x: 2117, y: 2095, r: 72}, {t: 'coluna', x: 5038, y: 2367, r: 65}, {t: 'coluna', x: 5040, y: 1031, r: 58}, {t: 'coluna', x: 4409, y: 2915, r: 52}, {t: 'coluna', x: 1587, y: 1438, r: 47}, {t: 'coluna', x: 593, y: 2871, r: 43}, {t: 'coluna', x: 4757, y: 331, r: 38}, {t: 'pinheiromanso', x: 2947, y: 2470, r: 145}, {t: 'pinheiromanso', x: 1477, y: 2511, r: 131}, {t: 'pinheiromanso', x: 1762, y: 1740, r: 117}, {t: 'pinheiromanso', x: 2708, y: 563, r: 106}, {t: 'pinheiromanso', x: 3428, y: 458, r: 95}, {t: 'pinheiromanso', x: 4958, y: 536, r: 86}, {t: 'estatua', x: 1790, y: 1064, r: 95}, {t: 'estatua', x: 196, y: 568, r: 86}, {t: 'estatua', x: 5045, y: 719, r: 77}, {t: 'estatua', x: 3758, y: 2558, r: 69}, {t: 'gelado', x: 941, y: 539, r: 80}],
  moveis: [{t: 'vespinha', f: 0.1632, de: -136, ate: 80, r: 44, per: 5.1}, {t: 'legionario', f: 0.2808, de: 147, ate: -103, r: 40, per: 4.2}, {t: 'pombo', f: 0.4279, de: -135, ate: 103, r: 40, per: 5.1}, {t: 'vespinha', f: 0.6023, de: 146, ate: -66, r: 44, per: 5.5}, {t: 'vespinha', f: 0.7709, de: -149, ate: 86, r: 44, per: 4.3}, {t: 'legionario', f: 0.0338, de: 143, ate: -74, r: 40, per: 5}],
  pocas: [{t: 'molho', f: 0.1985, lane: -44, r: 50}, {t: 'agua', f: 0.2651, lane: 44, r: 42}, {t: 'molho', f: 0.4181, lane: -44, r: 50}, {t: 'agua', f: 0.5925, lane: 44, r: 42}, {t: 'molho', f: 0.7827, lane: -44, r: 50}, {t: 'agua', f: 0.8376, lane: 44, r: 42}],
  rampas: [0.0613, 0.2985, 0.4729, 0.7396, 0.8533],
  molas: [{f: 0.3867, lane: -48}, {f: 0.7062, lane: 48}],
  caixas: [0.0456, 0.2338, 0.3769, 0.4573, 0.6553, 0.8023, 0.0221],
};

CIRCUITOS.push({ id: 'capitais', musicas: ['paris', 'londres', 'toquio', 'lisboa', 'roma'], nome: 'Capitais do mundo', pistas: comPistas([PARIS, LONDRES, TOQUIO, LISBOA, ROMA]) });
