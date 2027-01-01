'use strict';
// As pistas dos circuitos de Halloween e do espaço. Mesmo formato de track.js; "zonas" são os loops, paredes e parafusos.
const CEMITERIO = {
  id: 'cemiterio', nome: 'Cemitério', tema: 'cemiterio', muro: true, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[2200, 2160], [3200, 2160], [3480, 2030], [3510, 1650], [3370, 1150], [3530, 650], [3300, 270], [2600, 250], [1600, 300], [600, 260], [220, 620], [400, 1000], [1000, 970], [1800, 1080], [2500, 1030], [2920, 1220], [2900, 1560], [2450, 1700], [1800, 1640], [1200, 1600], [600, 1450], [220, 1700], [400, 2100], [1100, 2160]],
  atalhos: [{a: [2618, 1100], b: [2609, 1641], half: 54, speed: 0.9, ia: 0.2, tapado: 'caixao'}],
  solidos: [{t: 'cripta', x: 1286, y: 678, r: 190}, {t: 'arvoreseca', x: 2673, y: 806, r: 150}, {t: 'arvoreseca', x: 2898, y: 1880, r: 130}, {t: 'anjo', x: 1597, y: 1284, r: 100}, {t: 'lapide', x: 154, y: 2050, r: 80}, {t: 'lapide', x: 256, y: 307, r: 76}, {t: 'lapide', x: 245, y: 1045, r: 72}, {t: 'lapide', x: 3638, y: 1102, r: 70}, {t: 'lapide', x: 3618, y: 2129, r: 66}, {t: 'lapide', x: 1971, y: 1958, r: 62}, {t: 'lapide', x: 3395, y: 179, r: 60}, {t: 'poste', x: 506, y: 660, r: 60}, {t: 'poste', x: 3228, y: 1252, r: 56}, {t: 'poste', x: 557, y: 1858, r: 54}, {t: 'abobrinhas', x: 534, y: 1292, r: 90}, {t: 'abobrinhas', x: 2139, y: 1891, r: 74}, {t: 'caixaozinho', x: 1101, y: 1826, r: 100}, {t: 'caveirona', x: 433, y: 173, r: 80}, {t: 'abobrinhas', x: 3652, y: 1453, r: 56}, {t: 'lapide', x: 1932, y: 477, r: 54}],
  moveis: [{t: 'fantasminha', f: 0.1713, de: 145, ate: -94, r: 40, per: 4.4}, {t: 'morcego', f: 0.3816, de: 136, ate: -86, r: 38, per: 5}, {t: 'fantasminha', f: 0.6602, de: -135, ate: 101, r: 40, per: 5.3}, {t: 'caveira', f: 0.879, de: 143, ate: -73, r: 38, per: 4.4}],
  pocas: [{t: 'gosma', f: 0.1883, lane: -44, r: 50}, {t: 'teia', f: 0.4072, lane: 44, r: 42}, {t: 'gosma', f: 0.6374, lane: -44, r: 50}, {t: 'teia', f: 0.8648, lane: 44, r: 42}],
  rampas: [0.1258, 0.3276, 0.5124, 0.7113, 0.916],
  molas: [{f: 0.4214, lane: -48}, {f: 0.7682, lane: 48}],
  caixas: [0.103, 0.3049, 0.4896, 0.754, 0.8933],
};
const CASTELO = {
  id: 'castelo', nome: 'Dentro do castelo', tema: 'castelo', muro: true, guardas: true, w: 3800, h: 2400, half: 100, rev: 4, voltas: 3, paredes: true, sobre: [0, 0],
  pontos: [[1000, 2160], [2000, 2160], [3000, 2165], [3470, 2050], [3560, 1600], [3560, 1000], [3500, 420], [3120, 240], [2500, 240], [1700, 240], [800, 240], [370, 400], [320, 760], [400, 1010], [650, 1130], [900, 1030], [1010, 800], [1080, 610], [1270, 530], [1450, 620], [1500, 900], [1500, 1450], [1640, 1740], [2000, 1805], [2350, 1805], [2660, 1730], [2765, 1450], [2765, 1050], [2775, 760], [2850, 610], [3000, 550], [3150, 610], [3230, 760], [3235, 1050], [3170, 1330], [2950, 1450], [2300, 1450], [1500, 1450], [900, 1450], [450, 1530], [300, 1820], [480, 2110]],
  colinas: [{f: 0.2416, flat: 347, sub: 420, alt: 160, escada: true}, {f: 0.6505, flat: 1625, sub: 470, alt: 160, andar: true, escada: true}, {f: 0.3122, flat: 130, sub: 210, alt: 62, arco: true}, {f: 0.426, flat: 120, sub: 200, alt: 62, arco: true}],
  fossos: [{x: 2000, y: 42, w: 200, h: 640, cy: 520}, {x: 42, y: 560, w: 830, h: 190, cx: 690}],
  atalhos: [{a: [2775, 2156], b: [3560, 1201], half: 54, speed: 0.9, ia: 0.2, tapado: 'pedra', folga: 215}],
  solidos: [{t: 'trono', x: 2494, y: 607, r: 180}, {t: 'mesona', x: 1806, y: 1041, r: 170}, {t: 'caldeirao', x: 744, y: 1858, r: 120}, {t: 'armadura', x: 221, y: 1115, r: 85}, {t: 'armadura', x: 1066, y: 1222, r: 85}, {t: 'armadura', x: 3505, y: 2211, r: 80}, {t: 'armadura', x: 280, y: 249, r: 80}, {t: 'candelabro', x: 3638, y: 2053, r: 80}, {t: 'candelabro', x: 3456, y: 170, r: 76}, {t: 'candelabro', x: 711, y: 858, r: 70}, {t: 'arca', x: 278, y: 1395, r: 110}, {t: 'arca', x: 2861, y: 1791, r: 90}, {t: 'gargula', x: 1547, y: 1903, r: 100}, {t: 'livros', x: 2481, y: 1211, r: 90}, {t: 'velas', x: 2970, y: 1136, r: 60}, {t: 'velas', x: 3600, y: 334, r: 56}, {t: 'velas', x: 3330, y: 1723, r: 54}, {t: 'caveirona', x: 2709, y: 1945, r: 70}, {t: 'relogio', x: 3006, y: 1625, r: 80}],
  moveis: [{t: 'fantasminha', f: 0.1146, de: -140, ate: 50, r: 40, per: 4.7}, {t: 'aranha', f: 0.394, de: 62, ate: -50, r: 42, per: 4.1}, {t: 'fantasminha', f: 0.5011, de: 140, ate: -50, r: 40, per: 5.1}, {t: 'armadurita', f: 0.8456, de: 62, ate: -50, r: 40, per: 5.5}],
  pocas: [{t: 'gosma', f: 0.0821, lane: -44, r: 50}, {t: 'teia', f: 0.4522, lane: 44, r: 42}, {t: 'gosma', f: 0.4894, lane: -44, r: 50}, {t: 'teia', f: 0.834, lane: 44, r: 42}],
  rampas: [0.1449, 0.3474, 0.8968, 0.9667],
  molas: [{f: 0.0471, lane: -48}],
  caixas: [0.1263, 0.3824, 0.5127, 0.8177, 0.9364],
};
const BACKROOMS = {
  id: 'backrooms', nome: 'Backrooms', tema: 'backrooms', muro: true, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[1500, 2170], [2500, 2170], [3350, 2100], [3560, 1600], [3300, 1250], [2700, 1250], [2420, 960], [2750, 700], [3300, 720], [3560, 480], [3350, 240], [2700, 220], [1900, 240], [1650, 600], [1700, 1200], [1450, 1550], [950, 1500], [800, 1100], [900, 600], [650, 300], [330, 500], [300, 1200], [280, 1850], [500, 2170]],
  atalhos: [{a: [3087, 2092], b: [3052, 1259], half: 54, speed: 0.9, ia: 0.2, tapado: 'corredor'}],
  solidos: [{t: 'monstrao', x: 733, y: 1630, r: 170}, {t: 'paredes', x: 1950, y: 1228, r: 170}, {t: 'paredes', x: 1121, y: 570, r: 150}, {t: 'paredes', x: 2182, y: 530, r: 140}, {t: 'paredes', x: 2293, y: 1897, r: 130}, {t: 'olhudo', x: 1415, y: 1915, r: 130}, {t: 'parede', x: 2888, y: 1523, x2: 2544, y2: 1281, r: 26}, {t: 'parede', x: 3252, y: 2226, x2: 3557, y2: 2034, r: 26}, {t: 'parede', x: 132, y: 494, x2: 158, y2: 793, r: 26}, {t: 'porta', x: 564, y: 964, r: 110}, {t: 'porta', x: 3528, y: 832, r: 100}, {t: 'cadeirao', x: 239, y: 336, r: 80}, {t: 'caixote', x: 3271, y: 1633, r: 80}, {t: 'lampada', x: 192, y: 2082, r: 70}, {t: 'lampada', x: 630, y: 151, r: 66}, {t: 'lampada', x: 2861, y: 1011, r: 60}, {t: 'saida', x: 369, y: 2254, r: 60}, {t: 'planta', x: 3007, y: 442, r: 70}, {t: 'olhudo', x: 2806, y: 436, r: 80}, {t: 'cadeirao', x: 3664, y: 1816, r: 62}],
  moveis: [{t: 'monstro', f: 0.1659, de: 140, ate: -96, r: 46, per: 5}, {t: 'monstrinho', f: 0.3989, de: 149, ate: -60, r: 36, per: 4.7}, {t: 'monstro', f: 0.6675, de: 147, ate: -67, r: 46, per: 4.5}, {t: 'monstrinho', f: 0.8779, de: 139, ate: -65, r: 36, per: 4.5}],
  pocas: [{t: 'cafe', f: 0.1821, lane: -44, r: 50}, {t: 'gosma', f: 0.4248, lane: 44, r: 42}, {t: 'cafe', f: 0.6352, lane: -44, r: 50}, {t: 'gosma', f: 0.8617, lane: 44, r: 42}],
  rampas: [0.0752, 0.3245, 0.5381, 0.7064, 0.92],
  molas: [{f: 0.441, lane: -48}, {f: 0.8132, lane: 48}],
  caixas: [0.1497, 0.373, 0.5122, 0.7549, 0.8941],
};
const ABOBORAL = {
  id: 'aboboral', nome: 'Floresta das abóboras', tema: 'aboboral', muro: true, w: 3900, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[2400, 2160], [3100, 2180], [3600, 2060], [3550, 1600], [3100, 1440], [2550, 1550], [2170, 1230], [2400, 900], [2900, 1000], [3450, 1000], [3620, 600], [3300, 240], [2700, 280], [2050, 240], [1670, 390], [1670, 780], [1300, 1250], [800, 1830], [400, 1830], [260, 1200], [450, 620], [850, 720], [1300, 1250], [1900, 1850]],
  atalhos: [{a: [312, 1153], b: [983, 894], half: 54, speed: 0.9, ia: 0.2, tapado: 'tronco'}, {a: [3230, 2142], b: [3288, 1518], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'casabruxa', x: 2981, y: 619, r: 210}, {t: 'abobora', x: 2900, y: 1805, r: 170}, {t: 'lanternona', x: 864, y: 437, r: 150}, {t: 'caldeirao', x: 837, y: 1386, r: 110}, {t: 'arvoreseca', x: 1946, y: 678, r: 140}, {t: 'arvoreseca', x: 3707, y: 1495, r: 120}, {t: 'arvoreseca', x: 1459, y: 1769, r: 110}, {t: 'chapeu', x: 2159, y: 1529, r: 110}, {t: 'lanternona', x: 235, y: 653, r: 90}, {t: 'lanternona', x: 276, y: 1888, r: 76}, {t: 'abobora', x: 2011, y: 2172, r: 80}, {t: 'abobora', x: 501, y: 2004, r: 64}, {t: 'espantalho', x: 3661, y: 2206, r: 90}, {t: 'cogumelo', x: 3742, y: 788, r: 70}, {t: 'cogumelo', x: 153, y: 1643, r: 60}, {t: 'abobrinhas', x: 3741, y: 462, r: 80}, {t: 'poste', x: 153, y: 880, r: 56}, {t: 'poste', x: 3584, y: 212, r: 54}],
  moveis: [{t: 'morcego', f: 0.099, de: -142, ate: 86, r: 38, per: 4.5}, {t: 'abobrinha', f: 0.387, de: 135, ate: -92, r: 42, per: 5.5}, {t: 'morcego', f: 0.6782, de: 148, ate: -98, r: 38, per: 4.5}, {t: 'abobrinha', f: 0.8222, de: 139, ate: -81, r: 42, per: 5.1}],
  pocas: [{t: 'lama', f: 0.2234, lane: -44, r: 50}, {t: 'gosma', f: 0.4066, lane: 44, r: 42}, {t: 'lama', f: 0.7175, lane: -44, r: 50}, {t: 'gosma', f: 0.8059, lane: 44, r: 42}],
  rampas: [0.1743, 0.3052, 0.4917, 0.9204],
  molas: [{f: 0.423, lane: -48}],
  caixas: [0.1154, 0.279, 0.5408, 0.7011, 0.0368],
};
const LABORATORIO = {
  id: 'laboratorio', nome: 'Laboratório maluco', tema: 'laboratorio', muro: true, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[1600, 2060], [900, 2180], [400, 2080], [280, 1680], [600, 1400], [840, 1150], [870, 720], [800, 330], [470, 230], [240, 450], [450, 690], [900, 720], [1600, 740], [2100, 600], [2500, 300], [3100, 250], [3520, 450], [3400, 800], [2850, 870], [2200, 960], [2000, 1320], [2500, 1470], [3100, 1270], [3500, 1500], [3420, 2000], [2900, 2150], [2200, 2170]],
  atalhos: [{a: [881, 2144], b: [547, 1439], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}],
  solidos: [{t: 'tubos', x: 2750, y: 1829, r: 170}, {t: 'tesla', x: 1699, y: 980, r: 140}, {t: 'tesla', x: 332, y: 1291, r: 110}, {t: 'maquineta', x: 1619, y: 1779, r: 170}, {t: 'frascao', x: 1019, y: 315, r: 110}, {t: 'frascao', x: 3137, y: 1107, r: 90}, {t: 'frascao', x: 2566, y: 561, r: 76}, {t: 'caldeirao', x: 3351, y: 1036, r: 110}, {t: 'monstroverde', x: 1060, y: 1312, r: 150}, {t: 'livros', x: 2105, y: 293, r: 90}, {t: 'barril', x: 2642, y: 1106, r: 60}, {t: 'barril', x: 3582, y: 330, r: 56}, {t: 'microscopio', x: 278, y: 2221, r: 100}, {t: 'robo', x: 2909, y: 538, r: 110}, {t: 'frascao', x: 231, y: 182, r: 60}, {t: 'cerebro', x: 3623, y: 1968, r: 90}, {t: 'caveirona', x: 2495, y: 1192, r: 60}],
  moveis: [{t: 'cerebrito', f: 0.1098, de: 141, ate: -66, r: 38, per: 4.7}, {t: 'robozinho', f: 0.4303, de: 145, ate: -67, r: 42, per: 4}, {t: 'cerebrito', f: 0.6418, de: 142, ate: -66, r: 38, per: 3.9}, {t: 'ratola', f: 0.8566, de: -148, ate: 102, r: 38, per: 3.9}],
  pocas: [{t: 'gosma', f: 0.0905, lane: -44, r: 50}, {t: 'oleo', f: 0.4463, lane: 44, r: 42}, {t: 'gosma', f: 0.6643, lane: -44, r: 50}, {t: 'oleo', f: 0.8374, lane: 44, r: 42}],
  rampas: [0.9592, 0.379, 0.504, 0.738, 0.9015],
  molas: [{f: 0.5745, lane: -48}, {f: 0.7893, lane: 48}],
  caixas: [0.129, 0.3021, 0.5521, 0.7091, 0.8758],
};
const LUA = {
  id: 'lua', nome: 'Lua', tema: 'lua', muro: true, grav: 0.55, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[700, 2150], [1700, 2150], [2700, 2150], [3350, 2080], [3560, 1700], [3200, 1430], [2500, 1450], [1700, 1450], [1300, 1200], [1500, 900], [2200, 860], [3000, 880], [3500, 620], [3250, 280], [2400, 250], [1400, 250], [600, 280], [280, 700], [300, 1400], [300, 1900]],
  zonas: [{t: 'loop', f: 0.0767, len: 1000, e: 1}, {t: 'lado', f: 0.6743, len: 1100, e: 1}],
  atalhos: [{a: [3138, 2084], b: [3126, 1471], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}, {a: [3098, 800], b: [3120, 319], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'modulo', x: 630, y: 879, r: 180}, {t: 'cupula', x: 933, y: 1817, r: 170}, {t: 'cratera', x: 1876, y: 581, r: 150}, {t: 'cratera', x: 2360, y: 1133, r: 120}, {t: 'cratera', x: 3412, y: 921, r: 100}, {t: 'foguetao', x: 2003, y: 1717, r: 130}, {t: 'astronauta', x: 444, y: 177, r: 100}, {t: 'bandeira', x: 2913, y: 1645, r: 60}, {t: 'radar', x: 1755, y: 1161, r: 100}, {t: 'rocha', x: 359, y: 2219, r: 90}, {t: 'rocha', x: 2740, y: 485, r: 70}, {t: 'rocha', x: 3332, y: 186, r: 60}, {t: 'solar', x: 1181, y: 526, r: 100}, {t: 'cratera', x: 179, y: 2032, r: 80}, {t: 'cristal', x: 3632, y: 2017, r: 70}, {t: 'rocha', x: 3671, y: 1702, r: 52}, {t: 'estrela', x: 3662, y: 1549, r: 56}],
  moveis: [{t: 'rover', f: 0.2085, de: 136, ate: -75, r: 46, per: 4.4}, {t: 'alienzinho', f: 0.4035, de: 142, ate: -88, r: 38, per: 4.9}, {t: 'meteoro', f: 0.5121, de: -148, ate: 68, r: 42, per: 5}, {t: 'ovni', f: 0.95, de: -147, ate: 82, r: 46, per: 5.1}],
  pocas: [{t: 'poeira', f: 0.2245, lane: -44, r: 50}, {t: 'gosma', f: 0.3747, lane: 44, r: 42}, {t: 'poeira', f: 0.608, lane: -44, r: 50}, {t: 'gosma', f: 0.8477, lane: 44, r: 42}],
  rampas: [0.2948, 0.4354, 0.7902, 0.8892],
  molas: [],
  caixas: [0.0583, 0.3523, 0.5281, 0.656, 0.8637],
};
const MARTE = {
  id: 'marte', nome: 'Marte', tema: 'marte', muro: true, grav: 0.75, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[240, 1000], [240, 1700], [600, 2150], [1300, 2170], [1900, 2170], [2380, 2080], [2500, 1690], [2590, 1050], [2350, 720], [1700, 700], [1000, 800], [740, 1250], [1050, 1660], [1800, 1680], [2700, 1690], [3300, 1550], [3520, 1000], [3380, 400], [2700, 240], [1900, 260], [1100, 240], [450, 350]],
  zonas: [{t: 'parafuso', f: 0.1076, len: 1100, e: 1}, {t: 'loop', f: 0.7891, len: 1000, e: -1}],
  atalhos: [{a: [1220, 790], b: [1275, 1642], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}],
  solidos: [{t: 'cupula', x: 3311, y: 1843, r: 190}, {t: 'cupula', x: 2752, y: 837, r: 140}, {t: 'vulcao', x: 2029, y: 1374, r: 180}, {t: 'rocha', x: 569, y: 1238, r: 110}, {t: 'rocha', x: 2611, y: 2041, r: 95}, {t: 'rocha', x: 175, y: 515, r: 80}, {t: 'rocha', x: 1062, y: 1793, r: 66}, {t: 'cristal', x: 1230, y: 487, r: 90}, {t: 'cristal', x: 866, y: 1905, r: 70}, {t: 'solar', x: 183, y: 1984, r: 100}, {t: 'alienigena', x: 3619, y: 507, r: 100}, {t: 'radar', x: 1567, y: 1901, r: 90}, {t: 'foguetao', x: 997, y: 580, r: 120}, {t: 'astronauta', x: 279, y: 326, r: 90}, {t: 'cratera', x: 449, y: 179, r: 100}, {t: 'rocha', x: 3626, y: 1214, r: 54}],
  moveis: [{t: 'rover', f: 0.3235, de: -137, ate: 69, r: 46, per: 4.3}, {t: 'meteoro', f: 0.4282, de: -147, ate: 60, r: 42, per: 4.9}, {t: 'alienzinho', f: 0.6254, de: 142, ate: -98, r: 38, per: 4.7}, {t: 'rover', f: 0.7719, de: -147, ate: 69, r: 46, per: 4.7}],
  pocas: [{t: 'lava', f: 0.4431, lane: 44, r: 42}, {t: 'poeira', f: 0.6404, lane: -44, r: 50}, {t: 'lava', f: 0.7569, lane: 44, r: 42}],
  rampas: [0.0516, 0.3475, 0.6673, 0.9064],
  molas: [{f: 0.5238, lane: -48}],
  caixas: [0.9602, 0.3086, 0.485, 0.736, 0.8825],
};
const ASTEROIDES = maior({
  id: 'asteroides', nome: 'Cintura de asteroides', tema: 'asteroides', muro: true, guardas: true, grav: 0.7, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[500, 2160], [1500, 2170], [2500, 2170], [3350, 2100], [3560, 1600], [3480, 900], [3300, 350], [2800, 260], [2450, 600], [2450, 1150], [2150, 1500], [1700, 1450], [1500, 1050], [1550, 600], [1250, 280], [700, 260], [330, 600], [330, 1200], [280, 1800]],
  zonas: [{t: 'loop', f: 0.1025, len: 1000, e: 1}, {t: 'parafuso', f: 0.444, len: 1100, e: -1}, {t: 'lado', f: 0.7818, len: 1000, e: 1}],
  atalhos: [],
  solidos: [{t: 'asteroide', x: 1069, y: 1841, r: 180}, {t: 'asteroide', x: 1834, y: 1013, r: 150}, {t: 'asteroide', x: 586, y: 1326, r: 130}, {t: 'asteroide', x: 2619, y: 1278, r: 110}, {t: 'asteroide', x: 3391, y: 216, r: 100}, {t: 'planetinha', x: 1675, y: 315, r: 160}, {t: 'satelite', x: 3119, y: 1774, r: 130}, {t: 'satelite', x: 3243, y: 1013, r: 100}, {t: 'asteroide', x: 1918, y: 1700, r: 80}, {t: 'asteroide', x: 2397, y: 341, r: 70}, {t: 'asteroide', x: 183, y: 1999, r: 60}, {t: 'estrela', x: 1037, y: 502, r: 66}, {t: 'estrela', x: 375, y: 2234, r: 58}, {t: 'cristal', x: 414, y: 207, r: 80}, {t: 'ovnizao', x: 1220, y: 955, r: 140}, {t: 'asteroide', x: 778, y: 526, r: 54}],
  moveis: [{t: 'meteoro', f: 0.3046, de: -143, ate: 97, r: 42, per: 5}, {t: 'ovni', f: 0.593, de: -146, ate: 73, r: 46, per: 5.3}, {t: 'meteoro', f: 0.6272, de: -147, ate: 75, r: 42, per: 3.9}, {t: 'alienzinho', f: 0.7562, de: 149, ate: -92, r: 38, per: 5.3}],
  pocas: [{t: 'gosma', f: 0.0617, lane: -44, r: 50}],
  rampas: [0.2325, 0.3729, 0.6575, 0.9118],
  molas: [],
  caixas: [0.0806, 0.3387, 0.574, 0.7334, 0.0427],
}, 1.16);
const ESTACAO = maior({
  id: 'estacao', nome: 'Estação espacial', tema: 'estacao', muro: true, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[1500, 2160], [750, 2170], [350, 1980], [240, 1500], [500, 1150], [900, 1000], [970, 500], [1350, 240], [1720, 500], [1780, 1050], [1840, 1560], [2200, 1760], [2550, 1580], [2640, 1150], [2650, 520], [3020, 240], [3400, 480], [3470, 1200], [3400, 1900], [3050, 2170], [2300, 2170]],
  zonas: [{t: 'loop', f: 0.8733, len: 1000, e: 1}, {t: 'lado', f: 0.4499, len: 1000, e: -1}, {t: 'parafuso', f: 0.1588, len: 1100, e: 1}],
  atalhos: [{a: [2670, 704], b: [3401, 699], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}],
  solidos: [{t: 'nucleo', x: 641, y: 1725, r: 180}, {t: 'tubos', x: 1338, y: 1878, r: 140}, {t: 'maquineta', x: 1498, y: 1141, r: 150}, {t: 'astronauta', x: 2388, y: 842, r: 110}, {t: 'satelite', x: 3455, y: 256, r: 110}, {t: 'solar', x: 1679, y: 198, r: 100}, {t: 'robo', x: 3200, y: 1146, r: 110}, {t: 'caixaluz', x: 3358, y: 2225, r: 100}, {t: 'caixaluz', x: 885, y: 315, r: 84}, {t: 'caixaluz', x: 254, y: 1101, r: 70}, {t: 'barril', x: 2756, y: 183, r: 60}, {t: 'barril', x: 2550, y: 1806, r: 54}, {t: 'planetinha', x: 653, y: 620, r: 110}, {t: 'alienigena', x: 2092, y: 1352, r: 90}, {t: 'caixaluz', x: 3603, y: 1682, r: 60}],
  moveis: [{t: 'robozinho', f: 0.2883, de: -144, ate: 97, r: 42, per: 4.3}, {t: 'ovni', f: 0.3601, de: -148, ate: 84, r: 46, per: 4.7}, {t: 'robozinho', f: 0.6436, de: 137, ate: -63, r: 42, per: 4.1}],
  pocas: [{t: 'oleo', f: 0.6247, lane: -44, r: 50}],
  rampas: [0.0992, 0.3903, 0.7381, 0.8137],
  molas: [],
  caixas: [0.069, 0.3261, 0.568, 0.6814, 0.0425],
}, 1.15);
const ANEIS = {
  id: 'aneis', nome: 'Anéis de Saturno', tema: 'aneis', muro: true, guardas: true, grav: 0.7, w: 3800, h: 2400, half: 100, voltas: 3, sobre: [],
  pontos: [[1900, 240], [1100, 250], [370, 270], [260, 580], [600, 750], [950, 1050], [600, 1350], [220, 1650], [400, 2100], [1000, 2150], [1600, 1980], [2300, 2100], [3050, 2160], [3510, 1980], [3400, 1580], [2800, 1520], [2100, 1540], [1600, 1320], [1650, 900], [2150, 750], [2650, 1000], [3200, 1140], [3520, 800], [3350, 320], [2700, 250]],
  zonas: [{t: 'loop', f: 0.3315, len: 1000, e: 1}, {t: 'parafuso', f: 0.5647, len: 1100, e: -1}, {t: 'lado', f: 0.7949, len: 1000, e: -1}],
  atalhos: [{a: [538, 1395], b: [710, 2116], half: 54, speed: 0.9, ia: 0.2, tapado: 'tunel'}, {a: [900, 253], b: [754, 890], half: 54, speed: 0.8, ia: 0.15, chao: 'seixos'}],
  solidos: [{t: 'planetinha', x: 1584, y: 588, r: 200}, {t: 'cristal', x: 2002, y: 1197, r: 120}, {t: 'cristal', x: 178, y: 765, r: 100}, {t: 'cristal', x: 3563, y: 347, r: 86}, {t: 'asteroide', x: 1065, y: 1211, r: 130}, {t: 'asteroide', x: 3545, y: 2181, r: 110}, {t: 'ovnizao', x: 2664, y: 540, r: 140}, {t: 'satelite', x: 2908, y: 1877, r: 120}, {t: 'cristal', x: 3572, y: 1059, r: 70}, {t: 'estrela', x: 379, y: 2252, r: 70}, {t: 'estrela', x: 3524, y: 1529, r: 62}, {t: 'asteroide', x: 3369, y: 187, r: 80}, {t: 'foguetao', x: 3364, y: 1313, r: 120}, {t: 'cristal', x: 149, y: 1518, r: 60}, {t: 'lua', x: 1551, y: 1622, r: 120}],
  moveis: [{t: 'ovni', f: 0.1419, de: -147, ate: 69, r: 46, per: 4.7}, {t: 'meteoro', f: 0.4949, de: -135, ate: 95, r: 42, per: 5.1}, {t: 'ovni', f: 0.6698, de: -138, ate: 86, r: 46, per: 3.9}, {t: 'meteoro', f: 0.9062, de: -137, ate: 96, r: 42, per: 4.2}],
  pocas: [{t: 'gosma', f: 0.1972, lane: -44, r: 50}, {t: 'poeira', f: 0.5348, lane: 44, r: 42}, {t: 'gosma', f: 0.6883, lane: -44, r: 50}, {t: 'poeira', f: 0.9369, lane: 44, r: 42}],
  rampas: [0.9614, 0.4366, 0.7159],
  molas: [],
  caixas: [0.102, 0.2893, 0.5195, 0.7711, 0.9215],
};
// O nível secreto: entra-se no castelo pela porta da frente, sobe-se ao andar do monstro de fogo e sai-se por trás.
// "castelo" é a planta das paredes e o sítio do monstro.
const ASSOMBRADO = {
  id: 'assombrado', nome: 'Castelo assombrado', tema: 'assombrado', muro: true, w: 4400, h: 2840, half: 100, rev: 4, voltas: 3, sobre: [1, 1, 1],
  castelo: { x: 1310, y: 830, w: 1690, h: 1390, alt: 200, monstro: [1815, 1405, 150] },
  pontos: [[1250, 250], [1900, 245], [2600, 245], [3300, 255], [3880, 400], [4100, 800], [3920, 1250], [3900, 1700], [4060, 2100], [3800, 2530], [3300, 2620], [2700, 2620], [2250, 2540], [2060, 2250], [1950, 2030], [1690, 1900], [1500, 1680], [1580, 1400], [1900, 1290], [2300, 1330], [2650, 1470], [2800, 1740], [2600, 1960], [2250, 1950], [1800, 1810], [1480, 1670], [1430, 1330], [1560, 1060], [1900, 990], [2300, 1010], [2680, 980], [2770, 740], [2580, 560], [2000, 545], [1330, 530], [960, 730], [950, 1250], [1010, 1700], [920, 2060], [650, 2180], [380, 2010], [320, 1600], [420, 1200], [310, 650], [650, 300]],
  colinas: [{ f: .5565, flat: 1130, sub: 560, alt: 200, andar: true }],
  zonas: [{ t: 'loop', f: .1, len: 1000 }],
  atalhos: [{a: [965, 1480], b: [330, 1480], half: 54, speed: 0.9, ia: 0.2, tapado: 'caixao'}],
  solidos: [{t: 'esqueletao', x: 3430, y: 830, r: 190}, {t: 'lanternona', x: 3420, y: 1500, r: 130}, {t: 'abobrinhas', x: 3560, y: 2050, r: 110}, {t: 'abobrinhas', x: 3240, y: 2330, r: 80}, {t: 'lanternona', x: 1740, y: 2390, r: 90}, {t: 'lanternona', x: 2430, y: 2320, r: 70}, {t: 'arvoreseca', x: 1300, y: 2420, r: 150}, {t: 'arvoreseca', x: 1500, y: 2660, r: 120}, {t: 'arvoreseca', x: 655, y: 800, r: 130}, {t: 'arvoreseca', x: 660, y: 1860, r: 110}, {t: 'arvoreseca', x: 4240, y: 210, r: 120}, {t: 'arvoreseca', x: 4260, y: 1500, r: 110}, {t: 'arvoreseca', x: 150, y: 2420, r: 120}, {t: 'abobrinhas', x: 170, y: 190, r: 100}, {t: 'abobrinhas', x: 700, y: 1130, r: 90}, {t: 'lanternona', x: 620, y: 2520, r: 120}, {t: 'lapide', x: 560, y: 1700, r: 64}, {t: 'lapide', x: 740, y: 1690, r: 62}, {t: 'lapide', x: 1050, y: 2450, r: 66}, {t: 'caveirona', x: 3250, y: 1820, r: 90}, {t: 'poste', x: 1900, y: 2640, r: 50}, {t: 'poste', x: 2150, y: 2700, r: 50}, {t: 'poste', x: 3640, y: 1180, r: 54}, {t: 'poste', x: 4250, y: 2600, r: 56}],
  moveis: [{t: 'fantasminha', f: 0.215, de: 140, ate: -80, r: 40, per: 4.6}, {t: 'aranha', f: 0.437, de: 78, ate: -56, r: 40, per: 4.3}, {t: 'bolafogo', f: 0.553, de: 190, ate: -62, r: 34, per: 3.4, alto: true}, {t: 'bolafogo', f: 0.61, de: 190, ate: -62, r: 34, per: 4.1, alto: true}, {t: 'morcego', f: 0.79, de: -140, ate: 80, r: 38, per: 5}],
  pocas: [{t: 'gosma', f: 0.25, lane: -44, r: 50}, {t: 'teia', f: 0.41, lane: 50, r: 42}, {t: 'gosma', f: 0.845, lane: 44, r: 50}, {t: 'teia', f: 0.955, lane: -44, r: 42}],
  rampas: [0.046, 0.3, 0.735, 0.915],
  molas: [{f: 0.225, lane: 50}, {f: 0.865, lane: -48}],
  caixas: [0.03, 0.19, 0.345, 0.52, 0.69, 0.895],
};
CIRCUITOS.push(
  { id: 'halloween', musicas: ['assombro', 'valsa', 'susto'], nome: 'Halloween', pistas: comPistas([CEMITERIO, CASTELO, BACKROOMS, ABOBORAL, LABORATORIO]), secreta: comPistas([ASSOMBRADO])[0] },
  { id: 'espaco', musicas: ['orbita', ''], nome: 'Espaço', pistas: comPistas([LUA, MARTE, ASTEROIDES, ESTACAO, ANEIS]) },
);
