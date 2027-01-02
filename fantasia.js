'use strict';
// Circuito Mundo da fantasia. Gerado a partir dos traçados; o formato está em track.js.
const DOCES = {
  id: 'doces', nome: 'Reino dos doces', tema: 'doces', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[2600, 2250], [3150, 1950], [3700, 1480], [4040, 980], [3950, 500], [3500, 250], [2950, 290], [2520, 560], [2150, 900], [1780, 560], [1350, 290], [800, 250], [350, 500], [260, 980], [600, 1480], [1050, 1690], [1500, 1470], [1870, 1560], [1880, 1880], [1500, 2060], [1420, 2300], [1800, 2440], [2250, 2400]],
  arcos: [{t: 'arcobengala', f: 0.2075, n: 0}, {t: 'arcobengala', f: 0.4667, n: 1}, {t: 'arcobengala', f: 0.9325, n: 2}],
  atalhos: [{a: [1814, 1854], b: [2167, 2399], half: 54, speed: 0.9, ia: 0.2, tapado: 'tuneldoce'}],
  solidos: [{t: 'castelodoce', x: 2276, y: 341, r: 200}, {t: 'unicornio', x: 2343, y: 2022, r: 170}, {t: 'unicornio', x: 1848, y: 972, r: 130}, {t: 'chupa', x: 546, y: 1713, r: 110}, {t: 'chupa', x: 1227, y: 2264, r: 99}, {t: 'chupa', x: 1189, y: 1356, r: 89}, {t: 'chupa', x: 3478, y: 519, r: 80}, {t: 'bengala', x: 4035, y: 1383, r: 80}, {t: 'bengala', x: 3194, y: 1623, r: 72}, {t: 'bengala', x: 4077, y: 421, r: 65}, {t: 'queque', x: 3564, y: 1965, r: 140}, {t: 'queque', x: 1075, y: 539, r: 110}, {t: 'donut', x: 355, y: 216, r: 120}, {t: 'donut', x: 3061, y: 553, r: 90}, {t: 'algodao', x: 605, y: 1003, r: 110}, {t: 'algodao', x: 3670, y: 1023, r: 99}, {t: 'goma', x: 3864, y: 211, r: 76}, {t: 'goma', x: 2943, y: 1810, r: 68}, {t: 'goma', x: 1530, y: 176, r: 62}, {t: 'goma', x: 1614, y: 1747, r: 55}, {t: 'macaron', x: 3273, y: 499, r: 76}, {t: 'macaron', x: 2876, y: 2381, r: 68}, {t: 'macaron', x: 2446, y: 890, r: 62}],
  moveis: [{t: 'fadinha', f: 0.1812, de: -142, ate: 65, r: 38, per: 5.1}, {t: 'gominha', f: 0.4179, de: 142, ate: -83, r: 40, per: 5.4}, {t: 'fadinha', f: 0.6245, de: -145, ate: 97, r: 38, per: 4.9}, {t: 'unicornito', f: 0.8949, de: -135, ate: 98, r: 46, per: 5.6}],
  pocas: [{t: 'caramelo', f: 0.0761, lane: -44, r: 50}, {t: 'chantili', f: 0.3953, lane: 44, r: 42}, {t: 'caramelo', f: 0.6433, lane: -44, r: 50}, {t: 'chantili', f: 0.8724, lane: 44, r: 42}],
  rampas: [0.1061, 0.3089, 0.5118, 0.7221],
  molas: [{f: 0.2226, lane: -48}, {f: 0.5681, lane: 48}],
  caixas: [0.1625, 0.2789, 0.4817, 0.6921, 0.9175],
};
const CRIATURAS = {
  id: 'criaturas', nome: 'Noite das criaturas', tema: 'criaturas', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[1200, 2440], [2100, 2440], [3000, 2440], [3700, 2380], [4050, 2020], [3850, 1600], [3250, 1560], [2850, 1850], [2350, 1960], [1900, 1700], [2000, 1280], [2500, 1120], [3100, 1150], [3700, 1080], [4040, 700], [3800, 300], [3200, 260], [2700, 520], [2200, 640], [1700, 380], [1100, 250], [500, 330], [260, 800], [520, 1200], [1050, 1180], [1350, 1500], [1080, 1900], [500, 1850], [250, 2150], [550, 2420]],
  arcos: [{t: 'arcopedra', f: 0.2348, n: 0}, {t: 'arcopedra', f: 0.7521, n: 1}],
  atalhos: [{a: [659, 338], b: [781, 1188], half: 54, speed: 0.9, ia: 0.2, tapado: 'caixao'}, {a: [3645, 1038], b: [3509, 289], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'mansao', x: 3225, y: 775, r: 210}, {t: 'lobisomem', x: 1867, y: 795, r: 150}, {t: 'vampirao', x: 319, y: 1708, r: 130}, {t: 'grifo', x: 3167, y: 2115, r: 160}, {t: 'ciclope', x: 2539, y: 240, r: 150}, {t: 'hidra', x: 3957, y: 1224, r: 170}, {t: 'minotauro', x: 1181, y: 565, r: 140}, {t: 'runas', x: 904, y: 2172, r: 110}, {t: 'runas', x: 2268, y: 2140, r: 99}, {t: 'runas', x: 2281, y: 1439, r: 89}, {t: 'ovodragao', x: 1737, y: 1613, r: 80}, {t: 'ovodragao', x: 4125, y: 467, r: 72}, {t: 'tocha', x: 4021, y: 324, r: 62}, {t: 'tocha', x: 378, y: 269, r: 56}, {t: 'tocha', x: 1066, y: 1515, r: 50}, {t: 'tocha', x: 4164, y: 1964, r: 45}, {t: 'arvoreseca', x: 4056, y: 2389, r: 130}, {t: 'arvoreseca', x: 2989, y: 1429, r: 117}, {t: 'arvoreseca', x: 1488, y: 1786, r: 105}],
  moveis: [{t: 'vampirito', f: 0.1756, de: -137, ate: 71, r: 40, per: 5.6}, {t: 'lobito', f: 0.4047, de: 143, ate: -64, r: 40, per: 5.5}, {t: 'morcego', f: 0.6517, de: 139, ate: -94, r: 38, per: 4.3}, {t: 'fenixita', f: 0.8679, de: -144, ate: 89, r: 40, per: 4.4}],
  pocas: [{t: 'gosma', f: 0.101, lane: -44, r: 50}, {t: 'lama', f: 0.3892, lane: 44, r: 42}, {t: 'gosma', f: 0.6363, lane: -44, r: 50}, {t: 'lama', f: 0.94, lane: 44, r: 42}],
  rampas: [0.1345, 0.3043, 0.5668, 0.6878, 0.8885],
  molas: [{f: 0.2451, lane: -48}, {f: 0.7624, lane: 48}],
  caixas: [0.1139, 0.2837, 0.5128, 0.6672, 0.9271],
};
const BOSQUE = {
  id: 'bosque', nome: 'Bosque das fadas', tema: 'bosque', muro: true, w: 5340, h: 3180, half: 100, rev: 5, brilhos: true, voltas: 3, sobre: [],
  pontos: [[1564, 310], [2392, 310], [3404, 310], [4416, 374], [5014, 742], [4968, 1294], [4508, 1570], [3864, 1478], [3312, 1110], [2668, 926], [2162, 1248], [2392, 1708], [3036, 1892], [3864, 1984], [4692, 2122], [5014, 2536], [4646, 2904], [3864, 2922], [3036, 2830], [2392, 2444], [1748, 2582], [1380, 2904], [736, 2904], [322, 2490], [460, 1984], [1012, 1846], [1472, 1524], [1196, 1064], [644, 1110], [294, 788], [644, 346]],
  zonas: [{t: 'lado', f: 0.0871, len: 1300, e: -1}, {t: 'lado', f: 0.3423, len: 1300, e: -1}, {t: 'lado', f: 0.5871, len: 1200, e: 1}, {t: 'parafuso', f: 0.7281, len: 1100, e: -1}],
  arcos: [{t: 'arcoflores', f: 0.2246, n: 0}, {t: 'arcoflores', f: 0.6706, n: 1}, {t: 'arcoflores', f: 0.683, n: 2}],
  atalhos: [{a: [798, 1894], b: [754, 1063], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [4487, 2116], b: [4455, 2882], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'casacogumelo', x: 1674, y: 643, r: 200}, {t: 'casacogumelo', x: 4976, y: 2034, r: 160}, {t: 'casacogumelo', x: 362, y: 294, r: 130}, {t: 'cogumelao', x: 882, y: 2172, r: 150}, {t: 'cogumelao', x: 237, y: 1098, r: 135}, {t: 'cogumelao', x: 894, y: 817, r: 122}, {t: 'cogumelao', x: 3073, y: 1622, r: 109}, {t: 'cogumelao', x: 5157, y: 690, r: 98}, {t: 'cogumelao', x: 3615, y: 2189, r: 89}, {t: 'florona', x: 5074, y: 2819, r: 115}, {t: 'florona', x: 4030, y: 2651, r: 104}, {t: 'florona', x: 1962, y: 2807, r: 93}, {t: 'florona', x: 3146, y: 839, r: 84}, {t: 'florona', x: 3769, y: 1143, r: 75}, {t: 'florona', x: 4437, y: 1307, r: 68}, {t: 'troncofada', x: 2915, y: 725, r: 150}, {t: 'lagofadas', x: 2561, y: 2269, r: 160}, {t: 'lagofadas', x: 4109, y: 1224, r: 130}, {t: 'fontefada', x: 1624, y: 1544, r: 130}, {t: 'campanula', x: 2929, y: 2997, r: 95}, {t: 'campanula', x: 202, y: 2093, r: 86}, {t: 'campanula', x: 4269, y: 152, r: 77}, {t: 'campanula', x: 388, y: 2867, r: 69}, {t: 'campanula', x: 3780, y: 1765, r: 62}, {t: 'campanula', x: 5037, y: 1394, r: 56}],
  moveis: [{t: 'fadinha', f: 0.0648, de: 143, ate: -99, r: 38, per: 4.4}, {t: 'gnomito', f: 0.2619, de: -138, ate: 74, r: 40, per: 4.1}, {t: 'borboleta', f: 0.4403, de: 144, ate: -62, r: 40, per: 5.4}, {t: 'cogumelito', f: 0.5751, de: -135, ate: 88, r: 40, per: 4.2}, {t: 'fadinha', f: 0.8096, de: 147, ate: -98, r: 38, per: 5.4}, {t: 'gnomito', f: 0.8905, de: -146, ate: 79, r: 40, per: 5.5}],
  pocas: [{t: 'mel', f: 0.0545, lane: -44, r: 50}, {t: 'agua', f: 0.2723, lane: 44, r: 42}, {t: 'mel', f: 0.5171, lane: -44, r: 50}, {t: 'agua', f: 0.544, lane: 44, r: 42}, {t: 'mel', f: 0.8386, lane: -44, r: 50}, {t: 'agua', f: 0.9714, lane: 44, r: 42}],
  rampas: [0.1727, 0.3055, 0.4569, 0.6955, 0.9403],
  molas: [{f: 0.0233, lane: -48}, {f: 0.849, lane: 48}],
  caixas: [0.0752, 0.2329, 0.4237, 0.5067, 0.6623, 0.7992, 0.9237],
};
const DRAGOES = {
  id: 'dragoes', nome: 'Vale dos dragões', tema: 'dragoes', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0, 0],
  pontos: [[700, 2440], [1500, 2400], [2100, 2150], [2150, 1650], [1750, 1300], [1200, 1250], [900, 900], [1150, 450], [1700, 260], [2300, 420], [2450, 900], [2700, 1350], [3250, 1400], [3550, 1050], [3450, 620], [3650, 280], [4000, 500], [4050, 1100], [3980, 1700], [3700, 2150], [3250, 2440], [2800, 2250], [2750, 1900], [2150, 1650], [1400, 1850], [800, 1750], [350, 1900], [300, 2280]],
  arcos: [{t: 'arcoossos', f: 0.2719, n: 0}, {t: 'arcoossos', f: 0.8402, n: 1}],
  atalhos: [{a: [2587, 1127], b: [3497, 772], half: 54, speed: 0.9, ia: 0.2, tapado: 'pedra'}, {a: [1473, 1274], b: [1423, 363], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'dragao', x: 3142, y: 569, r: 220}, {t: 'dragao', x: 1037, y: 1486, r: 160}, {t: 'vulcao', x: 2375, y: 2113, r: 170}, {t: 'tesouro', x: 199, y: 1765, r: 120}, {t: 'tesouro', x: 1644, y: 2050, r: 108}, {t: 'ovodragao', x: 3347, y: 1537, r: 90}, {t: 'ovodragao', x: 1669, y: 549, r: 81}, {t: 'ovodragao', x: 3640, y: 2434, r: 73}, {t: 'cristalzao', x: 3723, y: 1103, r: 100}, {t: 'cristalzao', x: 2132, y: 717, r: 90}, {t: 'cristalzao', x: 3441, y: 2032, r: 81}, {t: 'ossada', x: 890, y: 384, r: 150}, {t: 'torrepedra', x: 3187, y: 2089, r: 140}, {t: 'rocha', x: 4049, y: 2023, r: 90}, {t: 'rocha', x: 1918, y: 1183, r: 81}, {t: 'rocha', x: 925, y: 2203, r: 73}],
  moveis: [{t: 'dragaozinho', f: 0.2171, de: 144, ate: -88, r: 40, per: 4}, {t: 'golenzito', f: 0.3786, de: 141, ate: -73, r: 40, per: 4.1}, {t: 'dragaozinho', f: 0.6354, de: 147, ate: -99, r: 40, per: 5}, {t: 'salamandra', f: 0.8691, de: 137, ate: -89, r: 40, per: 4.7}],
  pocas: [{t: 'lava', f: 0.2315, lane: -44, r: 50}, {t: 'gosma', f: 0.419, lane: 44, r: 42}, {t: 'lava', f: 0.6498, lane: -44, r: 50}, {t: 'gosma', f: 0.8546, lane: 44, r: 42}],
  rampas: [0.0411, 0.3123, 0.5546, 0.7133, 0.9066],
  molas: [{f: 0.4334, lane: -48}, {f: 0.7565, lane: 48}],
  caixas: [0.2027, 0.3556, 0.5315, 0.6902, 0.8835],
};
const ARCOIRIS = {
  id: 'arcoiris', nome: 'Estrada do arco-íris', tema: 'arcoiris', guardas: true, grav: 0.75, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[251, 2402], [290, 2024], [382, 1660], [527, 1320], [718, 1013], [951, 749], [1219, 535], [1514, 378], [1827, 282], [2149, 250], [2472, 282], [2785, 378], [3080, 535], [3348, 749], [3581, 1013], [3772, 1320], [3917, 1660], [4009, 2024], [4048, 2402], [3880, 2470], [3600, 2450], [3467, 2262], [3386, 1904], [3235, 1577], [3022, 1302], [2760, 1094], [2464, 964], [2150, 920], [1835, 964], [1539, 1094], [1277, 1302], [1064, 1577], [913, 1904], [832, 2262], [760, 2450], [480, 2470]],
  zonas: [{t: 'loop', f: 0.1237, len: 1000, e: 1}, {t: 'parafuso', f: 0.4123, len: 1100, e: -1}, {t: 'loop', f: 0.7833, len: 1000, e: 1}],
  atalhos: [],
  solidos: [{t: 'casteloceu', x: 3375, y: 334, r: 200}, {t: 'ilha', x: 3119, y: 2281, r: 200}, {t: 'ilha', x: 3110, y: 958, r: 160}, {t: 'poteouro', x: 690, y: 1791, r: 110}, {t: 'poteouro', x: 2125, y: 490, r: 100}, {t: 'unicornio', x: 2465, y: 1293, r: 140}, {t: 'lua', x: 311, y: 1146, r: 120}, {t: 'nuvem', x: 3670, y: 1963, r: 130}, {t: 'nuvem', x: 4055, y: 1200, r: 114}, {t: 'nuvem', x: 998, y: 2472, r: 101}, {t: 'nuvem', x: 2616, y: 786, r: 89}, {t: 'nuvem', x: 2981, y: 1638, r: 78}, {t: 'estrela', x: 166, y: 2535, r: 70}, {t: 'estrela', x: 2687, y: 562, r: 63}, {t: 'estrela', x: 4111, y: 2560, r: 57}, {t: 'balao', x: 3444, y: 1449, r: 120}, {t: 'balao', x: 1241, y: 1870, r: 108}],
  moveis: [{t: 'unicornito', f: 0.2516, de: 141, ate: -61, r: 46, per: 5.2}, {t: 'nuvenzita', f: 0.3032, de: -142, ate: 86, r: 40, per: 4.5}, {t: 'fadinha', f: 0.633, de: 135, ate: -92, r: 38, per: 5.5}, {t: 'passaro', f: 0.8941, de: 148, ate: -98, r: 40, per: 4.5}],
  pocas: [{t: 'cola', f: 0.2723, lane: -44, r: 50}, {t: 'caramelo', f: 0.5471, lane: 44, r: 42}, {t: 'cola', f: 0.6158, lane: -44, r: 50}, {t: 'caramelo', f: 0.9319, lane: 44, r: 42}],
  rampas: [0.0593, 0.3478, 0.6605],
  molas: [{f: 0.5643, lane: -48}],
  caixas: [0.231, 0.3204, 0.5299, 0.7292, 0.9147],
};

CIRCUITOS.push({ id: 'fantasia', musicas: ['fadas'], nome: 'Mundo da fantasia', pistas: comPistas([DOCES, CRIATURAS, BOSQUE, DRAGOES, ARCOIRIS]) });
