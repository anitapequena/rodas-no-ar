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
  id: 'bosque', nome: 'Bosque das fadas', tema: 'bosque', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0, 1, 0],
  pontos: [[2150, 202], [2313, 220], [2466, 273], [2596, 356], [2699, 460], [2770, 578], [2812, 698], [2831, 814], [2836, 916], [2837, 1003], [2847, 1072], [2876, 1126], [2929, 1171], [3010, 1211], [3116, 1256], [3241, 1310], [3374, 1379], [3502, 1465], [3612, 1567], [3691, 1681], [3728, 1801], [3717, 1920], [3658, 2028], [3553, 2118], [3412, 2184], [3244, 2222], [3063, 2232], [2882, 2216], [2711, 2181], [2559, 2135], [2430, 2087], [2322, 2044], [2231, 2016], [2150, 2006], [2068, 2016], [1977, 2044], [1869, 2087], [1740, 2135], [1588, 2181], [1417, 2216], [1236, 2232], [1055, 2222], [887, 2184], [746, 2118], [641, 2028], [582, 1920], [571, 1801], [608, 1681], [687, 1567], [797, 1465], [925, 1379], [1058, 1310], [1183, 1256], [1289, 1211], [1370, 1171], [1423, 1126], [1452, 1072], [1462, 1003], [1463, 916], [1468, 814], [1487, 698], [1529, 578], [1600, 460], [1703, 356], [1833, 273], [1986, 220]],
  arcos: [{t: 'arcoflores', f: 0.2584, n: 0}, {t: 'arcoflores', f: 0.5858, n: 1}],
  atalhos: [{a: [3300, 1340], b: [3094, 2228], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [1207, 2228], b: [996, 1341], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'casacogumelo', x: 3238, y: 944, r: 190}, {t: 'casacogumelo', x: 995, y: 1027, r: 140}, {t: 'cogumelao', x: 2323, y: 527, r: 140}, {t: 'cogumelao', x: 1824, y: 2377, r: 119}, {t: 'cogumelao', x: 3678, y: 2321, r: 101}, {t: 'cogumelao', x: 1695, y: 922, r: 86}, {t: 'florona', x: 849, y: 1770, r: 110}, {t: 'florona', x: 2150, y: 1763, r: 99}, {t: 'florona', x: 3881, y: 1536, r: 89}, {t: 'florona', x: 1380, y: 382, r: 80}, {t: 'troncofada', x: 2880, y: 1920, r: 150}, {t: 'lagofadas', x: 727, y: 2446, r: 150}, {t: 'fontefada', x: 4001, y: 1756, r: 120}, {t: 'campanula', x: 2624, y: 1148, r: 90}, {t: 'campanula', x: 1512, y: 213, r: 81}, {t: 'campanula', x: 1641, y: 1220, r: 73}, {t: 'campanula', x: 2479, y: 2328, r: 66}],
  moveis: [{t: 'fadinha', f: 0.1649, de: 137, ate: -73, r: 38, per: 4.5}, {t: 'gnomito', f: 0.3566, de: -138, ate: 85, r: 40, per: 5.4}, {t: 'borboleta', f: 0.6746, de: 145, ate: -69, r: 40, per: 4.4}, {t: 'cogumelito', f: 0.8243, de: -137, ate: 87, r: 40, per: 3.9}],
  pocas: [{t: 'mel', f: 0.2397, lane: -44, r: 50}, {t: 'agua', f: 0.2958, lane: 44, r: 42}, {t: 'mel', f: 0.7307, lane: -44, r: 50}, {t: 'agua', f: 0.7588, lane: 44, r: 42}],
  rampas: [0.09, 0.4268, 0.5203, 0.8617],
  molas: [],
  caixas: [0.0526, 0.3192, 0.6466, 0.7074, 0.9318],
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
