'use strict';
// Circuito Máquina do tempo. Gerado a partir dos traçados; o formato está em track.js.
const ANOS = {
  id: 'anos', nome: '2013, 2019 e 2027', tema: 'anos', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0, 1],
  pontos: [[700, 2440], [1150, 2300], [1450, 1850], [1480, 1350], [1500, 850], [1800, 400], [2200, 300], [2600, 450], [2850, 850], [2870, 1350], [2900, 1850], [3200, 2300], [3600, 2420], [3950, 2150], [4060, 1500], [4020, 800], [3750, 350], [3350, 300], [3050, 600], [2870, 1350], [2650, 1950], [2300, 2380], [1950, 2350], [1650, 1950], [1480, 1350], [1250, 750], [950, 320], [550, 280], [290, 650], [260, 1400], [300, 2100]],
  arcos: [{t: 'portaltempo', f: 0.1578, n: 0}, {t: 'portaltempo', f: 0.401, n: 1}, {t: 'portaltempo', f: 0.7203, n: 2}],
  atalhos: [{a: [1259, 811], b: [282, 965], half: 54, speed: 0.9, ia: 0.2, tapado: 'tuneltempo'}, {a: [3016, 2009], b: [3991, 1864], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'maquinatempo', x: 3666, y: 941, r: 190}, {t: 'epocaA', x: 1809, y: 1491, r: 140}, {t: 'epocaA', x: 1685, y: 2400, r: 112}, {t: 'epocaB', x: 3151, y: 1416, r: 130}, {t: 'epocaB', x: 522, y: 1359, r: 105}, {t: 'epocaC', x: 2555, y: 938, r: 125}, {t: 'epocaD', x: 401, y: 2499, r: 110}, {t: 'epocaD', x: 1844, y: 174, r: 88}, {t: 'epocaE', x: 3080, y: 207, r: 110}, {t: 'epocaF', x: 870, y: 642, r: 100}, {t: 'epocaF', x: 2880, y: 2242, r: 90}, {t: 'epocaF', x: 3880, y: 2473, r: 80}, {t: 'epocaG', x: 1006, y: 2008, r: 120}, {t: 'epocaH', x: 4035, y: 330, r: 125}, {t: 'epocaH', x: 2326, y: 1942, r: 105}, {t: 'epocaH', x: 3594, y: 2112, r: 95}, {t: 'relogiotempo', x: 1380, y: 461, r: 130}, {t: 'ampulheta', x: 277, y: 275, r: 90}],
  moveis: [{t: 'trotinete', f: 0.2186, de: 146, ate: -91, r: 42, per: 4.8}, {t: 'telemovelito', f: 0.3833, de: 136, ate: -65, r: 40, per: 5.1}, {t: 'drone', f: 0.6671, de: -141, ate: 81, r: 40, per: 5.1}, {t: 'trotinete', f: 0.8724, de: 147, ate: -92, r: 42, per: 4.8}],
  pocas: [{t: 'cola', f: 0.2312, lane: -44, r: 50}, {t: 'pastilha', f: 0.3706, lane: 44, r: 42}, {t: 'cola', f: 0.7786, lane: -44, r: 50}, {t: 'pastilha', f: 0.9611, lane: 44, r: 42}],
  rampas: [0.1679, 0.3326, 0.4847, 0.7051, 0.9231],
  molas: [{f: 0.4137, lane: -48}, {f: 0.8344, lane: 48}],
  caixas: [0.2059, 0.2921, 0.4644, 0.6849, 0.8851],
};
const CAVALEIROS = {
  id: 'cavaleiros', nome: 'Tempo dos cavaleiros', tema: 'cavaleiros', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[1300, 2440], [2200, 2440], [3100, 2440], [3750, 2380], [4020, 2000], [3850, 1500], [4000, 900], [3950, 350], [3600, 280], [3300, 750], [3050, 1250], [2750, 1180], [2500, 700], [2150, 300], [1800, 700], [1550, 1180], [1250, 1250], [1000, 750], [700, 280], [350, 350], [300, 900], [450, 1500], [280, 2000], [500, 2390]],
  arcos: [{t: 'arcoestandarte', f: 0.2078, n: 0}, {t: 'arcoestandarte', f: 0.4537, n: 1}, {t: 'arcoestandarte', f: 0.8483, n: 2}],
  atalhos: [{a: [1823, 699], b: [868, 552], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [3363, 658], b: [2402, 597], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'fortaleza', x: 2396, y: 1249, r: 220}, {t: 'catapulta', x: 880, y: 2091, r: 170}, {t: 'tendamed', x: 3651, y: 1834, r: 150}, {t: 'tendamed', x: 658, y: 727, r: 130}, {t: 'espadapedra', x: 2078, y: 2191, r: 110}, {t: 'carroca', x: 1322, y: 1491, r: 140}, {t: 'poco', x: 3094, y: 1419, r: 110}, {t: 'armadura', x: 3258, y: 397, r: 90}, {t: 'armadura', x: 1935, y: 248, r: 81}, {t: 'alvo', x: 2902, y: 2193, r: 90}, {t: 'alvo', x: 4136, y: 1310, r: 81}, {t: 'alvo', x: 2446, y: 342, r: 73}, {t: 'feno', x: 3623, y: 681, r: 90}, {t: 'feno', x: 157, y: 2165, r: 81}, {t: 'feno', x: 2113, y: 220, r: 73}, {t: 'estandarte', x: 1731, y: 450, r: 70}, {t: 'estandarte', x: 3937, y: 173, r: 63}, {t: 'estandarte', x: 147, y: 1803, r: 57}, {t: 'arvorec', x: 243, y: 2446, r: 120}, {t: 'arvorec', x: 3686, y: 966, r: 108}, {t: 'arvorec', x: 3882, y: 2506, r: 97}],
  moveis: [{t: 'cavaleirinho', f: 0.1755, de: 139, ate: -71, r: 46, per: 4.3}, {t: 'galinha', f: 0.3922, de: 135, ate: -82, r: 40, per: 4.4}, {t: 'cavaleirinho', f: 0.6477, de: 144, ate: -98, r: 46, per: 5.5}, {t: 'barrilito', f: 0.8904, de: -144, ate: 77, r: 40, per: 3.9}],
  pocas: [{t: 'lama', f: 0.1949, lane: -44, r: 50}, {t: 'agua', f: 0.4375, lane: 44, r: 42}, {t: 'lama', f: 0.6283, lane: -44, r: 50}, {t: 'agua', f: 0.8742, lane: 44, r: 42}],
  rampas: [0.1237, 0.3178, 0.4892, 0.6736, 0.9324],
  molas: [{f: 0.2434, lane: -48}, {f: 0.7674, lane: 48}],
  caixas: [0.0978, 0.2919, 0.5636, 0.748, 0.9065],
};
const FUTURO = {
  id: 'futuro', nome: 'Cidade do futuro', tema: 'futuro', muro: true, guardas: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[1500, 2440], [2600, 2440], [3600, 2440], [4030, 2250], [4030, 1900], [3650, 1700], [2800, 1700], [2450, 1500], [2450, 1150], [2800, 980], [3650, 960], [4040, 750], [4030, 400], [3650, 250], [2700, 250], [1700, 250], [700, 250], [290, 420], [290, 760], [650, 960], [1400, 970], [1750, 1150], [1750, 1500], [1400, 1700], [650, 1710], [280, 1920], [290, 2270], [650, 2440]],
  zonas: [{t: 'loop', f: 0.0542, len: 1000, e: 1}, {t: 'parafuso', f: 0.4696, len: 1100, e: -1}, {t: 'lado', f: 0.7844, len: 1000, e: 1}],
  tapetes: [{f: 0.2561, len: 200, v: 220, lane: 0, larg: 120, pele: 'turbo'}, {f: 0.7567, len: 200, v: 220, lane: 0, larg: 120, pele: 'turbo'}],
  arcos: [{t: 'arcoluz', f: 0.0419, n: 0}, {t: 'arcoluz', f: 0.5683, n: 1}, {t: 'arcoluz', f: 0.5864, n: 2}, {t: 'arcoluz', f: 0.8728, n: 3}],
  atalhos: [{a: [650, 298], b: [629, 909], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}, {a: [3726, 891], b: [3695, 292], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'torrefutura', x: 3335, y: 1322, r: 220}, {t: 'torrefutura', x: 1561, y: 2119, r: 180}, {t: 'cupula', x: 2157, y: 1221, r: 160}, {t: 'holograma', x: 1989, y: 519, r: 120}, {t: 'holograma', x: 851, y: 2173, r: 108}, {t: 'holograma', x: 1420, y: 1270, r: 97}, {t: 'arvorefut', x: 1192, y: 507, r: 110}, {t: 'arvorefut', x: 2802, y: 1901, r: 99}, {t: 'arvorefut', x: 4013, y: 1021, r: 89}, {t: 'arvorefut', x: 349, y: 1621, r: 80}, {t: 'robo', x: 438, y: 1123, r: 120}, {t: 'carrovoadorg', x: 3565, y: 2020, r: 150}, {t: 'caixaluz', x: 323, y: 152, r: 80}, {t: 'caixaluz', x: 2944, y: 764, r: 72}, {t: 'caixaluz', x: 4015, y: 175, r: 65}, {t: 'radar', x: 3517, y: 513, r: 100}],
  moveis: [{t: 'drone', f: 0.1684, de: 136, ate: -73, r: 40, per: 3.9}, {t: 'carrovoador', f: 0.4161, de: -147, ate: 96, r: 46, per: 5.6}, {t: 'robozinho', f: 0.6715, de: -136, ate: 67, r: 42, per: 4.1}, {t: 'drone', f: 0.896, de: -140, ate: 78, r: 40, per: 4.2}],
  pocas: [{t: 'oleo', f: 0.1503, lane: -44, r: 50}, {t: 'gosma', f: 0.429, lane: 44, r: 42}, {t: 'oleo', f: 0.7257, lane: -44, r: 50}, {t: 'gosma', f: 0.8831, lane: 44, r: 42}],
  rampas: [0.189, 0.3438, 0.6019, 0.9296],
  molas: [{f: 0.2793, lane: -48}],
  caixas: [0.1374, 0.3206, 0.558, 0.6948, 0.9089],
};
const DINOS = {
  id: 'dinos', nome: 'Terra dos dinossauros', tema: 'dinos', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [0],
  pontos: [[1700, 2440], [2500, 2380], [3050, 2050], [3600, 2300], [4030, 2050], [3900, 1500], [3400, 1250], [3600, 800], [4000, 500], [3600, 250], [2950, 300], [2700, 750], [2750, 1300], [2450, 1650], [1900, 1500], [1900, 1000], [2150, 600], [1900, 280], [1300, 300], [1150, 750], [1380, 1250], [1230, 1720], [850, 1750], [700, 1250], [750, 650], [500, 300], [270, 650], [250, 1400], [300, 2100], [800, 2420]],
  arcos: [{t: 'arcoossos', f: 0.3034, n: 0}, {t: 'arcoossos', f: 0.8425, n: 1}],
  atalhos: [{a: [3294, 2172], b: [3710, 1426], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [3542, 961], b: [3132, 312], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'trex', x: 2004, y: 2063, r: 210}, {t: 'pescocudo', x: 2765, y: 1805, r: 230}, {t: 'tricera', x: 3059, y: 867, r: 180}, {t: 'vulcao', x: 2352, y: 857, r: 190}, {t: 'ossada', x: 1014, y: 317, r: 150}, {t: 'ovosdino', x: 1676, y: 1093, r: 100}, {t: 'ovosdino', x: 490, y: 1527, r: 90}, {t: 'ovosdino', x: 181, y: 392, r: 81}, {t: 'feto', x: 1029, y: 1959, r: 90}, {t: 'feto', x: 3865, y: 891, r: 81}, {t: 'feto', x: 483, y: 1013, r: 73}, {t: 'feto', x: 394, y: 2391, r: 66}, {t: 'feto', x: 4131, y: 2113, r: 59}, {t: 'palmeira', x: 3646, y: 2486, r: 130}, {t: 'palmeira', x: 588, y: 1906, r: 117}, {t: 'palmeira', x: 2813, y: 199, r: 105}, {t: 'rocha', x: 4072, y: 648, r: 90}, {t: 'rocha', x: 3695, y: 1763, r: 81}, {t: 'rocha', x: 948, y: 1068, r: 73}],
  moveis: [{t: 'dinito', f: 0.152, de: -148, ate: 72, r: 44, per: 4.3}, {t: 'triceratito', f: 0.4176, de: -140, ate: 64, r: 46, per: 4.9}, {t: 'pterinho', f: 0.6619, de: 145, ate: -83, r: 40, per: 5.3}, {t: 'ovito', f: 0.8903, de: -136, ate: 79, r: 40, per: 5.3}],
  pocas: [{t: 'lama', f: 0.1733, lane: -44, r: 50}, {t: 'lava', f: 0.4309, lane: 44, r: 42}, {t: 'lama', f: 0.646, lane: -44, r: 50}, {t: 'lava', f: 0.8744, lane: 44, r: 42}],
  rampas: [0.0644, 0.3565, 0.5451, 0.731, 0.9275],
  molas: [{f: 0.4442, lane: -48}, {f: 0.808, lane: 48}],
  caixas: [0.1388, 0.314, 0.5026, 0.7097, 0.9062],
};
const EGITO = {
  id: 'egito', nome: 'Antigo Egito', tema: 'egito', muro: true, w: 4300, h: 2700, half: 100, voltas: 3, sobre: [],
  pontos: [[1200, 2440], [2200, 2440], [3200, 2440], [3950, 2380], [4010, 2030], [3600, 1650], [3200, 1200], [2800, 720], [2420, 300], [2080, 300], [1950, 680], [2250, 1100], [2650, 1500], [2750, 1850], [2350, 2020], [1800, 1980], [1550, 1650], [1550, 1150], [1500, 600], [1250, 280], [700, 260], [300, 500], [380, 950], [800, 1200], [950, 1600], [600, 1850], [270, 2100], [400, 2400]],
  arcos: [{t: 'arcoegito', f: 0.2716, n: 0}, {t: 'arcoegito', f: 0.5367, n: 1}, {t: 'arcoegito', f: 0.8475, n: 2}],
  atalhos: [{a: [3274, 2429], b: [3544, 1574], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunelpedra'}, {a: [2343, 1184], b: [1984, 1980], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'piramide', x: 977, y: 898, r: 240}, {t: 'piramide', x: 3006, y: 1776, r: 170}, {t: 'esfinge', x: 1247, y: 1704, r: 210}, {t: 'farao', x: 272, y: 1747, r: 140}, {t: 'obelisco', x: 3506, y: 1165, r: 100}, {t: 'obelisco', x: 3987, y: 1705, r: 90}, {t: 'camelo', x: 1647, y: 354, r: 130}, {t: 'oasis', x: 3045, y: 559, r: 150}, {t: 'sarcofago', x: 2286, y: 696, r: 110}, {t: 'palmeira', x: 1830, y: 1216, r: 130}, {t: 'palmeira', x: 224, y: 286, r: 117}, {t: 'palmeira', x: 1764, y: 2198, r: 105}, {t: 'palmeira', x: 3683, y: 2073, r: 95}, {t: 'colunaegito', x: 186, y: 2410, r: 80}, {t: 'colunaegito', x: 218, y: 1037, r: 72}, {t: 'colunaegito', x: 2282, y: 1795, r: 65}, {t: 'vasos', x: 761, y: 2198, r: 80}, {t: 'vasos', x: 2882, y: 1157, r: 72}],
  moveis: [{t: 'escaravelho', f: 0.1775, de: 142, ate: -84, r: 40, per: 5.5}, {t: 'camelito', f: 0.3742, de: -138, ate: 82, r: 46, per: 5.4}, {t: 'mumia', f: 0.6651, de: 138, ate: -84, r: 40, per: 4.1}, {t: 'escaravelho', f: 0.9445, de: 143, ate: -100, r: 40, per: 3.8}],
  pocas: [{t: 'areiamole', f: 0.1917, lane: -44, r: 50}, {t: 'agua', f: 0.3885, lane: 44, r: 42}, {t: 'areiamole', f: 0.6422, lane: -44, r: 50}, {t: 'agua', f: 0.8646, lane: 44, r: 42}],
  rampas: [0.0977, 0.3258, 0.5995, 0.7278, 0.8875],
  molas: [{f: 0.2117, lane: -48}, {f: 0.8019, lane: 48}],
  caixas: [0.1632, 0.3029, 0.5082, 0.705, 0.9302],
};

CIRCUITOS.push({ id: 'tempo', musicas: ['anos', 'torneio', 'futuro', 'selva', 'deserto'], nome: 'Máquina do tempo', pistas: comPistas([ANOS, CAVALEIROS, FUTURO, DINOS, EGITO]) });
