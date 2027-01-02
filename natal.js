'use strict';
// Circuito Natal. Gerado a partir dos traçados; o formato está em track.js.
const ALDEIA = {
  id: 'aldeia', nome: 'Aldeia de Natal', tema: 'aldeia', muro: true, gigante: {t: 'gigantenatal', x: 2280, y: 760, r: 215, per: 9, pe: true, fala: 'Ho! Ho! Ho!'}, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[2500, 2440], [3200, 2420], [3800, 2440], [4060, 2200], [3750, 1900], [3330, 1760], [3130, 1550], [3400, 1370], [3640, 1140], [3330, 930], [2880, 830], [2750, 600], [2500, 300], [2150, 230], [1800, 300], [1550, 600], [1450, 830], [1050, 960], [740, 1150], [920, 1380], [1170, 1560], [1000, 1770], [550, 1900], [240, 2200], [500, 2440], [1100, 2420], [1800, 2440]],
  arcos: [{t: 'arconatal', f: 0.2156, n: 0}, {t: 'arconatal', f: 0.5837, n: 1}, {t: 'arconatal', f: 0.0431, n: 2}],
  atalhos: [{a: [3242, 1489], b: [3073, 867], half: 54, speed: 0.9, ia: 0.2, tapado: 'tuneldoce'}, {a: [3551, 2425], b: [3643, 1878], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'casagengibre', x: 414, y: 1637, r: 190}, {t: 'casagengibre', x: 3787, y: 946, r: 150}, {t: 'igrejinha', x: 2000, y: 1500, r: 190}, {t: 'bonecodeneve', x: 1077, y: 2001, r: 130}, {t: 'bonecodeneve', x: 791, y: 843, r: 100}, {t: 'trenozao', x: 2902, y: 1576, r: 150}, {t: 'pinheiro', x: 3819, y: 1657, r: 140}, {t: 'pinheiro', x: 2487, y: 2173, r: 126}, {t: 'pinheiro', x: 2802, y: 250, r: 113}, {t: 'pinheiro', x: 177, y: 2455, r: 102}, {t: 'pinheiro', x: 1560, y: 1420, r: 110}, {t: 'lampiao', x: 1718, y: 2218, r: 70}, {t: 'lampiao', x: 3336, y: 2207, r: 63}, {t: 'lampiao', x: 1276, y: 1432, r: 57}, {t: 'lampiao', x: 4160, y: 2243, r: 51}, {t: 'prenda', x: 1180, y: 1302, r: 80}, {t: 'prenda', x: 4081, y: 2471, r: 72}, {t: 'prenda', x: 1352, y: 532, r: 65}],
  moveis: [{t: 'duende', f: 0.162, de: -135, ate: 101, r: 40, per: 4.8}, {t: 'bolaneve', f: 0.4533, de: -137, ate: 81, r: 40, per: 4}, {t: 'renazita', f: 0.6488, de: -145, ate: 82, r: 46, per: 4.1}, {t: 'duende', f: 0.8328, de: 140, ate: -102, r: 40, per: 4.2}],
  pocas: [{t: 'gelo', f: 0.1428, lane: -44, r: 50}, {t: 'neve', f: 0.4725, lane: 44, r: 42}, {t: 'gelo', f: 0.6297, lane: -44, r: 50}, {t: 'neve', f: 0.8137, lane: 44, r: 42}],
  rampas: [0.9517, 0.392, 0.53, 0.714, 0.8827],
  molas: [],
  caixas: [0.1236, 0.3191, 0.4993, 0.7715, 0.852],
};
const FABRICA = {
  id: 'fabrica', nome: 'Fábrica do Pai Natal', tema: 'fabrica', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[1500, 2440], [2400, 2440], [3400, 2440], [3980, 2380], [4060, 1950], [3900, 1650], [3300, 1620], [2750, 1600], [2650, 1250], [2750, 900], [3300, 880], [3900, 850], [4050, 550], [3900, 280], [3300, 250], [2300, 250], [2020, 330], [1870, 720], [1790, 1250], [1710, 1700], [1480, 1860], [1250, 1740], [1130, 1350], [1000, 850], [960, 430], [780, 250], [420, 290], [270, 600], [270, 1400], [280, 2100], [420, 2400], [850, 2440]],
  tapetes: [{f: 0.361, len: 520, v: 110, lane: 48, larg: 88, pele: 'passadeira'}, {f: 0.8701, len: 520, v: 110, lane: -48, larg: 88, pele: 'passadeira'}, {f: 0.2513, len: 200, v: 220, lane: 0, larg: 120, pele: 'turbo'}, {f: 0.7161, len: 200, v: 220, lane: 0, larg: 120, pele: 'turbo'}],
  arcos: [{t: 'arcoprenda', f: 0.4341, n: 0}, {t: 'arcoprenda', f: 0.7056, n: 1}],
  atalhos: [{a: [967, 574], b: [320, 535], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelprenda'}, {a: [1777, 1321], b: [1132, 1356], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'painatal', x: 3630, y: 1315, r: 180}, {t: 'maquinaprendas', x: 1791, y: 2056, r: 200}, {t: 'mesaelfo', x: 3431, y: 559, r: 160}, {t: 'sacao', x: 556, y: 1613, r: 140}, {t: 'pilhaprendas', x: 723, y: 796, r: 140}, {t: 'pilhaprendas', x: 1626, y: 652, r: 126}, {t: 'pilhaprendas', x: 231, y: 2506, r: 113}, {t: 'pilhaprendas', x: 1052, y: 2188, r: 102}, {t: 'quebranozes', x: 2855, y: 1825, r: 110}, {t: 'quebranozes', x: 214, y: 217, r: 99}, {t: 'quebranozes', x: 1094, y: 255, r: 89}, {t: 'engrenagem', x: 2708, y: 729, r: 110}, {t: 'engrenagem', x: 2029, y: 1267, r: 99}, {t: 'listona', x: 3572, y: 2115, r: 110}, {t: 'urso', x: 2919, y: 1257, r: 110}, {t: 'prenda', x: 4135, y: 821, r: 80}, {t: 'prenda', x: 4141, y: 2419, r: 72}],
  moveis: [{t: 'duende', f: 0.1704, de: -143, ate: 82, r: 40, per: 4.4}, {t: 'comboiozito', f: 0.408, de: 136, ate: -68, r: 46, per: 5.1}, {t: 'ursito', f: 0.6404, de: 149, ate: -101, r: 40, per: 4.3}, {t: 'duende', f: 0.7892, de: 137, ate: -82, r: 40, per: 5.3}],
  pocas: [{t: 'oleo', f: 0.186, lane: -44, r: 50}, {t: 'cola', f: 0.4236, lane: 44, r: 42}, {t: 'oleo', f: 0.6273, lane: -44, r: 50}, {t: 'cola', f: 0.7761, lane: 44, r: 42}],
  rampas: [0.1155, 0.3218, 0.5516, 0.831, 0.9354],
  molas: [{f: 0.2121, lane: -48}, {f: 0.0294, lane: 48}],
  caixas: [0.1547, 0.3009, 0.5307, 0.6769, 0.9145],
};
const LAGO = {
  id: 'lago', nome: 'Lago gelado', tema: 'lago', muro: true, grip: 0.62, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [1],
  pontos: [[1000, 2420], [1800, 2440], [2450, 2250], [2700, 1750], [2450, 1250], [2300, 750], [2600, 330], [3250, 250], [3850, 420], [4050, 1000], [3800, 1480], [3250, 1420], [2450, 1250], [1650, 1180], [1150, 1350], [1250, 1750], [900, 1950], [480, 1700], [700, 1250], [1000, 850], [1600, 700], [1800, 380], [1400, 240], [750, 270], [300, 650], [250, 1300], [240, 1950], [480, 2330]],
  arcos: [{t: 'arcogelo', f: 0.2039, n: 0}, {t: 'arcogelo', f: 0.5275, n: 1}, {t: 'arcogelo', f: 0.8537, n: 2}],
  atalhos: [{a: [3914, 654], b: [3296, 1421], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelgelo'}, {a: [1421, 724], b: [1367, 262], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'iglu', x: 2810, y: 2258, r: 190}, {t: 'ursopolar', x: 946, y: 600, r: 160}, {t: 'pescagelo', x: 2298, y: 1539, r: 120}, {t: 'pinguins', x: 1574, y: 2172, r: 110}, {t: 'bonecodeneve', x: 3230, y: 550, r: 120}, {t: 'pinheiro', x: 3977, y: 1591, r: 140}, {t: 'pinheiro', x: 1975, y: 354, r: 126}, {t: 'pinheiro', x: 3129, y: 1644, r: 113}, {t: 'pinheiro', x: 3934, y: 278, r: 102}, {t: 'blocogelo', x: 220, y: 2344, r: 100}, {t: 'blocogelo', x: 858, y: 1445, r: 90}, {t: 'blocogelo', x: 1693, y: 996, r: 81}, {t: 'blocogelo', x: 220, y: 515, r: 73}, {t: 'blocogelo', x: 929, y: 2200, r: 66}],
  moveis: [{t: 'pinguim', f: 0.1879, de: 149, ate: -68, r: 40, per: 4.7}, {t: 'patinador', f: 0.3938, de: -142, ate: 80, r: 40, per: 5.1}, {t: 'foca', f: 0.6772, de: -145, ate: 65, r: 40, per: 4.6}, {t: 'bolaneve', f: 0.8778, de: -135, ate: 98, r: 40, per: 5.5}],
  pocas: [{t: 'gelo', f: 0.0729, lane: -44, r: 50}, {t: 'neve', f: 0.3804, lane: 44, r: 42}, {t: 'gelo', f: 0.6933, lane: -44, r: 50}, {t: 'neve', f: 0.8644, lane: 44, r: 42}],
  rampas: [0.1076, 0.2788, 0.6344, 0.7976, 0.9126],
  molas: [{f: 0.2333, lane: -48}, {f: 0.9527, lane: 48}],
  caixas: [0.0862, 0.343, 0.5168, 0.7334, 0.8912],
};
const NOITENATAL = {
  id: 'noitenatal', nome: 'À volta da árvore', tema: 'noitenatal', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[2150, 306], [2333, 344], [2485, 441], [2598, 559], [2685, 664], [2769, 742], [2863, 796], [2978, 832], [3128, 855], [3323, 873], [3547, 900], [3749, 956], [3867, 1048], [3862, 1163], [3754, 1279], [3600, 1380], [3459, 1461], [3361, 1533], [3304, 1602], [3281, 1679], [3290, 1771], [3323, 1886], [3348, 2021], [3321, 2153], [3211, 2248], [3025, 2281], [2806, 2256], [2598, 2200], [2423, 2146], [2279, 2112], [2150, 2101], [2020, 2112], [1876, 2146], [1701, 2200], [1493, 2256], [1274, 2281], [1088, 2248], [978, 2153], [951, 2021], [976, 1886], [1009, 1771], [1018, 1679], [995, 1602], [938, 1533], [840, 1461], [699, 1380], [545, 1279], [437, 1163], [432, 1048], [550, 956], [752, 900], [976, 873], [1171, 855], [1321, 832], [1436, 796], [1530, 742], [1614, 664], [1701, 559], [1814, 441], [1966, 344]],
  atalhos: [{a: [3271, 868], b: [3405, 1500], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelprenda'}, {a: [886, 1495], b: [1036, 867], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'arvorenatal', x: 3814, y: 2005, r: 330}, {t: 'lareira', x: 2702, y: 1860, r: 210}, {t: 'poltrona', x: 2050, y: 2429, r: 170}, {t: 'bolachas', x: 1245, y: 574, r: 120}, {t: 'canecona', x: 745, y: 1847, r: 100}, {t: 'globoneve', x: 1924, y: 716, r: 120}, {t: 'prenda', x: 2643, y: 943, r: 110}, {t: 'prenda', x: 187, y: 1160, r: 102}, {t: 'prenda', x: 4097, y: 1150, r: 95}, {t: 'prenda', x: 2558, y: 192, r: 88}, {t: 'prenda', x: 3037, y: 2496, r: 82}, {t: 'prenda', x: 1143, y: 2477, r: 77}, {t: 'prenda', x: 3254, y: 628, r: 71}, {t: 'enfeite', x: 3269, y: 2482, r: 90}, {t: 'enfeite', x: 3558, y: 675, r: 81}, {t: 'enfeite', x: 3219, y: 1359, r: 73}, {t: 'enfeite', x: 2369, y: 151, r: 66}, {t: 'quebranozes', x: 1489, y: 2025, r: 90}, {t: 'quebranozes', x: 2106, y: 1848, r: 81}],
  moveis: [{t: 'comboiozito', f: 0.1958, de: -136, ate: 84, r: 46, per: 4.1}, {t: 'quebranozito', f: 0.355, de: 147, ate: -69, r: 40, per: 4.9}, {t: 'bolanatal', f: 0.6735, de: 145, ate: -81, r: 40, per: 5.3}, {t: 'ratola', f: 0.8063, de: 145, ate: -91, r: 38, per: 4.5}],
  pocas: [{t: 'chocolate', f: 0.2179, lane: -44, r: 50}, {t: 'cola', f: 0.4568, lane: 44, r: 42}, {t: 'chocolate', f: 0.6514, lane: -44, r: 50}, {t: 'cola', f: 0.7841, lane: 44, r: 42}],
  rampas: [0.0675, 0.3904, 0.5231, 0.8947],
  molas: [],
  caixas: [0.1736, 0.3285, 0.4877, 0.7399, 0.8284],
};
const TRENO = {
  id: 'treno', nome: 'De trenó pelo céu', tema: 'treno', guardas: true, grav: 0.7, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[1500, 2420], [2500, 2420], [3400, 2380], [3980, 2050], [3900, 1550], [3300, 1350], [2600, 1500], [1930, 1350], [1650, 1080], [1850, 820], [2350, 800], [3000, 880], [3700, 780], [4030, 450], [3500, 250], [2600, 270], [1700, 260], [800, 260], [300, 520], [420, 950], [950, 1200], [1050, 1650], [550, 1850], [270, 2150], [650, 2410]],
  zonas: [{t: 'loop', f: 0.0489, len: 1000, e: 1}, {t: 'lado', f: 0.4513, len: 1000, e: -1}, {t: 'parafuso', f: 0.6551, len: 1100, e: 1}],
  atalhos: [{a: [3554, 2270], b: [3448, 1423], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelgelo'}, {a: [807, 1739], b: [1005, 2407], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'trenozao', x: 3176, y: 1743, r: 190}, {t: 'ilhaneve', x: 2215, y: 1759, r: 200}, {t: 'ilhaneve', x: 1445, y: 1215, r: 160}, {t: 'lua', x: 272, y: 1747, r: 150}, {t: 'floco', x: 2204, y: 550, r: 110}, {t: 'floco', x: 191, y: 917, r: 99}, {t: 'floco', x: 4074, y: 1548, r: 89}, {t: 'floco', x: 4044, y: 307, r: 80}, {t: 'nuvem', x: 3941, y: 2362, r: 120}, {t: 'nuvem', x: 429, y: 2533, r: 106}, {t: 'nuvem', x: 2876, y: 1087, r: 93}, {t: 'nuvem', x: 3844, y: 1322, r: 82}, {t: 'estrela', x: 1500, y: 493, r: 70}, {t: 'estrela', x: 3388, y: 480, r: 63}, {t: 'estrela', x: 668, y: 141, r: 57}, {t: 'estrela', x: 1025, y: 1805, r: 51}, {t: 'chamine', x: 1465, y: 2169, r: 110}, {t: 'chamine', x: 3618, y: 1031, r: 99}],
  moveis: [{t: 'renazita', f: 0.1692, de: 143, ate: -62, r: 46, per: 5.4}, {t: 'bolaneve', f: 0.3459, de: 147, ate: -69, r: 40, per: 5.1}, {t: 'estrelita', f: 0.5824, de: 147, ate: -77, r: 40, per: 5.6}, {t: 'passaro', f: 0.8923, de: 138, ate: -92, r: 40, per: 4.1}],
  pocas: [{t: 'neve', f: 0.1828, lane: -44, r: 50}, {t: 'gelo', f: 0.4329, lane: 44, r: 42}, {t: 'neve', f: 0.5661, lane: -44, r: 50}, {t: 'gelo', f: 0.9195, lane: 44, r: 42}],
  rampas: [0.2508, 0.384, 0.6042, 0.8026],
  molas: [],
  caixas: [0.1556, 0.2997, 0.5362, 0.7482, 0.9331],
};

CIRCUITOS.push({ id: 'natal', musicas: ['natal'], nome: 'Natal', pistas: comPistas([ALDEIA, FABRICA, LAGO, NOITENATAL, TRENO]) });
