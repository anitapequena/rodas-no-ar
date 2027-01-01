'use strict';
// A geometria de uma pista: linha central, pontes, saltos, atalhos, objetos sólidos e o que se mexe.
// O que fica em cima da pista diz-se com f, a fração da volta (0 a 1), e lane, o desvio do centro.
// Onde a linha se cruza consigo própria nasce uma ponte: "sobre" diz qual das passagens vai por cima.
const MESA = {
  id: 'mesa', nome: 'Mesa do almoço', tema: 'mesa', w: 3700, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[700,2180],[1180,2120],[1450,1700],[1850,1220],[2280,800],[2500,360],[3000,240],[3430,420],[3400,800],[3020,980],[2960,1300],[3360,1500],[3430,1950],[3000,2170],[2500,2120],[2270,1700],
    [1850,1220],[1460,860],[1330,420],[900,240],[420,350],[270,800],[560,1120],[880,1380],[620,1660],[280,1780],[300,2110]],
  atalhos: [
    { a: [2460,420], b: [3000,1060], half: 54, speed: .9, ia: .22, tapado: 'guardanapo' },
    { a: [300,900], b: [330,1800], half: 50, speed: .78, ia: .15, chao: 'acucar' },
  ],
  solidos: [{t:'bitoque',x:1725,y:589,r:170}, {t:'pao',x:2611,y:1701,r:160}, {t:'sopa',x:803,y:955,r:130}, {t:'nata',x:3059,y:690,r:105}, {t:'nata',x:724,y:1925,r:95}, {t:'agua',x:1890,y:1576,r:54}, {t:'sumo',x:3493,y:1464,r:58}, {t:'agua',x:3413,y:2144,r:52}, {t:'sumo',x:1441,y:1411,r:54}, {t:'garfo',x:2424,y:307,x2:2562,y2:136,r:15}, {t:'faca',x:554,y:74,x2:407,y2:252,r:15}, {t:'colher',x:3519,y:2297,x2:3231,y2:2213,r:15}, {t:'tomate',x:137,y:679,r:48}, {t:'tomate',x:3515,y:1996,r:42}, {t:'tomate',x:3338,y:1317,r:38}, {t:'azeitona',x:2241,y:1053,r:20}, {t:'azeitona',x:656,y:126,r:20}, {t:'azeitona',x:1691,y:1675,r:20}, {t:'azeitona',x:3109,y:2273,r:20}, {t:'azeitona',x:3540,y:1658,r:20}, {t:'azeitona',x:2378,y:348,r:20}, {t:'azeitona',x:136,y:799,r:20}, {t:'ovo',x:1330,y:1576,r:34}, {t:'laranja',x:1624,y:1802,r:40}],
  moveis: [{ t: 'laranja', f: .19, de: -150, ate: 90, r: 42, per: 5.2 }, { t: 'ovo', f: .33, de: 130, ate: -60, r: 32, per: 4.1 }, { t: 'noz', f: .47, de: -120, ate: 120, r: 26, per: 3.4 }, { t: 'laranja', f: .8, de: 140, ate: -80, r: 38, per: 4.7 }],
  formigas: { a: [1050,80], b: [1080,470], n: 7, per: 12 },
  // poças: molho escorrega, compota cola
  pocas: [{ t: 'molho', f: .29, lane: 45, r: 50 }, { t: 'compota', f: .42, lane: -45, r: 42 }, { t: 'molho', f: .765, lane: -40, r: 46 }, { t: 'compota', f: .88, lane: 45, r: 40 }],
  rampas: [.035, .5, .695], molas: [{ f: .575, lane: -50 }, { f: .965, lane: -50 }], caixas: [.21, .36, .545, .665, .9],
};

// Aqui não se cai: a pista está no chão do quarto, cercada por blocos de madeira.
const QUARTO = {
  id: 'quarto', nome: 'Quarto de brinquedos', tema: 'quarto', muro: true, w: 3900, h: 2400, half: 100, voltas: 3,
  pontos: [[1000,310],[1500,300],[2100,345],[2680,300],[3250,300],[3640,540],[3600,980],[3230,1090],[2940,760],[2600,720],[2290,900],[1960,1150],[2250,1420],[2740,1430],[3250,1400],[3620,1650],[3520,2050],[3050,2130],[2560,1930],[2030,1940],[1590,1740],[1510,1320],[1360,930],[960,780],[620,980],[790,1290],[1050,1500],[960,1860],[570,2050],[275,1780],[262,1120],[285,590],[600,330]],
  atalhos: [
    { a: [2200,950], b: [2420,1430], half: 54, speed: .9, ia: .22, tapado: 'caixa' },
    { a: [1520,1395], b: [1030,1470], half: 54, speed: .64, ia: .15, chao: 'berlindes' },
  ],
  solidos: [{t:'urso',x:1840,y:1438,r:150}, {t:'castelo',x:2822,y:1151,r:126}, {t:'foguetao',x:1425,y:723,r:112}, {t:'tambor',x:1066,y:2038,r:108}, {t:'bolona',x:2306,y:574,r:105}, {t:'argolas',x:3676,y:1114,r:78}, {t:'robo',x:314,y:2096,r:80}, {t:'argolas',x:2382,y:2159,r:66}, {t:'cubos',x:2996,y:1859,r:62}, {t:'cubos',x:3674,y:362,r:60}, {t:'cubos',x:2198,y:2130,r:58}, {t:'pato',x:3511,y:1342,r:58}, {t:'pato',x:3355,y:178,r:46}, {t:'xilofone',x:2527,y:1782,x2:2355,y2:1629,r:38}, {t:'lapis',x:254,y:439,x2:127,y2:167,r:17}, {t:'lapis',x:2878,y:108,x2:3134,y2:153,r:17}, {t:'lapis',x:2616,y:2146,x2:2841,y2:2229,r:17}, {t:'tambor',x:3668,y:1474,r:62}, {t:'bolona',x:602,y:790,r:56}],
  moveis: [
    { t: 'bola', f: .085, de: -130, ate: 90, r: 42, per: 4.8 }, { t: 'piao', f: .68, de: -60, ate: 60, r: 26, per: 2.7 }, { t: 'bola', f: .36, de: 130, ate: -60, r: 36, per: 4.2 },
    // comboio: anda em roda e atravessa a reta da esquerda
    ...[0, 1, 2, 3].map(i => ({ t: i ? 'vagao' : 'comboio', n: i, orbita: { x: 340, y: 1285, rx: 225, ry: 58, fase: -i * .36 }, r: 29, per: 10.5 })),
  ],
  pocas: [{ t: 'tinta', f: .2, lane: 40, r: 50 }, { t: 'plasticina', f: .6, lane: -45, r: 42 }, { t: 'tinta', f: .75, lane: 40, r: 46 }, { t: 'plasticina', f: .33, lane: 45, r: 40 }],
  rampas: [.115, .385, .53, .8715], molas: [{ f: .03, lane: -50 }, { f: .635, lane: 50 }], caixas: [.06, .24, .44, .59, .79],
};

const ESCRITORIO = {
  id: 'escritorio', nome: 'Escritório', tema: 'escritorio', w: 3800, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[2250,540],[1830,560],[1480,260],[900,230],[380,350],[280,720],[700,800],[1200,760],[1900,1200],[2600,1640],[3150,1560],[3500,1800],[3300,2160],[2650,2160],[2130,1830],[1620,2110],[1000,2180],[420,2110],[280,1720],[680,1620],[1200,1640],[1900,1200],[2600,760],[3120,900],[3520,720],[3460,330],[3020,230],[2580,260]],
  atalhos: [
    { a: [3050,870], b: [3000,300], half: 54, speed: .9, ia: .2, tapado: 'arquivo' },
    { a: [2560,2130], b: [1560,2110], half: 62, speed: 1, ia: .16, chao: 'teclas' },
  ],
  solidos: [{t:'monitor',x:1174,y:1215,r:190}, {t:'candeeiro',x:2467,y:1179,r:125}, {t:'livros',x:1959,y:247,r:135}, {t:'livros',x:1277,y:522,r:110}, {t:'globo',x:3359,y:1426,r:110}, {t:'planta',x:3197,y:579,r:100}, {t:'calculadora',x:289,y:926,r:100}, {t:'caneca',x:266,y:2145,r:72}, {t:'pote',x:1550,y:1862,r:66}, {t:'caneca',x:1743,y:1802,r:62}, {t:'fitacola',x:1054,y:1952,r:66}, {t:'agrafador',x:3689,y:2177,x2:3517,y2:2097,r:34}, {t:'postit',x:2834,y:1929,r:56}, {t:'postit',x:1606,y:2276,r:50}, {t:'borracha',x:492,y:2259,r:38}, {t:'borracha',x:607,y:110,r:34}, {t:'lapis',x:99,y:1638,x2:383,y2:1543,r:17}, {t:'lapis',x:947,y:2317,x2:1207,y2:2307,r:17}, {t:'lapis',x:3477,y:2217,x2:3242,y2:2267,r:17}, {t:'pionese',x:2784,y:2293,r:18}, {t:'pionese',x:878,y:2323,r:18}, {t:'pionese',x:203,y:1746,r:18}, {t:'pionese',x:704,y:112,r:18}, {t:'pionese',x:2029,y:1772,r:18}, {t:'pionese',x:3418,y:2161,r:18}],
  moveis: [{ t: 'rato', f: .12, de: -140, ate: 60, r: 36, per: 5 }, { t: 'papel', f: .47, de: -130, ate: 130, r: 38, per: 4.4 }, { t: 'papel', f: .965, de: 130, ate: -70, r: 34, per: 3.9 }, { t: 'rato', f: .6, de: 150, ate: -50, r: 36, per: 5.6 }],
  pocas: [{ t: 'cafe', f: .17, lane: 40, r: 52 }, { t: 'cola', f: .405, lane: -45, r: 42 }, { t: 'cafe', f: .64, lane: -40, r: 48 }, { t: 'cola', f: .87, lane: 45, r: 42 }],
  rampas: [.07, .495, .68, .925], molas: [{ f: .34, lane: -45 }, { f: .625, lane: 45 }], caixas: [.04, .2, .425, .56, .84],
};

// No chão da casa de banho: também não se cai.
const BANHO = {
  id: 'banho', nome: 'Casa de banho e lavandaria', tema: 'banho', muro: true, w: 3700, h: 2400, half: 100, voltas: 3,
  pontos: [[700,2160],[1400,2160],[2050,1980],[2600,2150],[3180,2130],[3440,1780],[3150,1430],[2650,1520],[2200,1590],[1760,1400],[1780,980],[2250,850],[2800,1000],[3300,930],[3430,540],[3080,260],[2500,270],[2000,430],[1480,260],[900,250],[400,360],[280,760],[620,990],[1060,930],[1290,1290],[1060,1650],[600,1560],[270,1760],[340,2080]],
  atalhos: [
    { a: [2700,2130], b: [2660,1530], half: 54, speed: .9, ia: .2, tapado: 'toalha' },
    { a: [330,930], b: [310,1700], half: 54, speed: .78, ia: .15, chao: 'espuma' },
  ],
  solidos: [{t:'maquina',x:1596,y:1603,r:190}, {t:'cesto',x:2502,y:1244,r:150}, {t:'bacia',x:1003,y:556,r:150}, {t:'detergente',x:713,y:1838,r:90}, {t:'rolo',x:2442,y:536,r:78}, {t:'frasco',x:3284,y:2231,r:62}, {t:'frasco',x:900,y:1956,r:56}, {t:'frasco',x:3289,y:195,r:52}, {t:'rolo',x:2998,y:1897,r:70}, {t:'pato',x:3517,y:380,r:80}, {t:'pato',x:796,y:1409,r:50}, {t:'esponja',x:2088,y:162,r:66}, {t:'sabonete',x:2320,y:141,r:46}, {t:'sabonete',x:132,y:1959,r:42}, {t:'escova',x:519,y:1077,x2:645,y2:1350,r:18}, {t:'escova',x:914,y:1761,x2:1183,y2:1786,r:18}, {t:'pinca',x:2394,y:2254,x2:2524,y2:2263,r:15}, {t:'pinca',x:3496,y:1911,x2:3562,y2:1798,r:15}, {t:'pinca',x:2078,y:527,x2:1963,y2:564,r:15}, {t:'meias',x:1841,y:2256,r:52}, {t:'meias',x:1645,y:131,r:48}],
  moveis: [{ t: 'sabao', f: .03, de: -140, ate: 80, r: 34, per: 4.2 }, { t: 'bolhona', f: .3, de: 130, ate: -90, r: 40, per: 5.4 }, { t: 'sabao', f: .635, de: -140, ate: 60, r: 34, per: 4.8 }, { t: 'aspirador', orbita: { x: 1290, y: 1290, rx: 190, ry: 150, fase: 0 }, r: 52, per: 11 }],
  pocas: [{ t: 'agua', f: .13, lane: -40, r: 54 }, { t: 'pasta', f: .36, lane: 45, r: 42 }, { t: 'agua', f: .5, lane: 40, r: 52 }, { t: 'pasta', f: .78, lane: -40, r: 42 }],
  rampas: [.07, .405, .565, .675], molas: [{ f: .14, lane: 50 }, { f: .715, lane: 45 }], caixas: [.105, .23, .445, .605, .86],
};

const COZINHA = {
  id: 'cozinha', nome: 'Cozinha', tema: 'cozinha', w: 3900, h: 2400, half: 100, voltas: 3, sobre: [0],
  pontos: [[2400,2170],[1700,2180],[1330,1900],[1620,1540],[2280,1420],[2950,1330],[3270,1540],[3060,1840],[2620,1830],[2330,1560],[2130,1140],[1700,800],[1180,900],[860,1320],[480,1420],[270,1080],[330,500],[760,250],[1500,270],[2150,300],[2500,640],[2880,880],[3120,560],[3380,250],[3660,520],[3640,1050],[3660,1600],[3580,2060],[3100,2190]],
  atalhos: [
    { a: [3000,800], b: [3620,1180], half: 54, speed: .9, ia: .2, tapado: 'pano' },
    { a: [900,1280], b: [330,700], half: 54, speed: .78, ia: .15, chao: 'farinha' },
  ],
  solidos: [{t:'panela',x:1298,y:576,r:165}, {t:'tabua',x:1561,y:1284,r:170}, {t:'frigideira',x:1268,y:2200,r:150}, {t:'torradeira',x:2641,y:1111,r:115}, {t:'galo',x:2503,y:303,r:95}, {t:'garrafa',x:2319,y:1971,r:62}, {t:'moinho',x:679,y:113,r:56}, {t:'lata',x:3394,y:1821,r:64}, {t:'lata',x:2543,y:1979,r:58}, {t:'lata',x:321,y:1473,r:52}, {t:'garrafa',x:154,y:562,r:56}, {t:'alho',x:3206,y:223,r:34}, {t:'alho',x:3135,y:1983,r:30}, {t:'tomate',x:2436,y:1900,r:46}, {t:'tomate',x:3324,y:2310,r:40}, {t:'ovo',x:213,y:1304,r:32}, {t:'ovo',x:3007,y:1981,r:32}, {t:'cpau',x:2330,y:1773,x2:2000,y2:1773,r:18}, {t:'cpau',x:3338,y:786,x2:3402,y2:503,r:18}, {t:'batata',x:3462,y:1497,r:40}, {t:'batata',x:554,y:1171,r:36}],
  moveis: [{ t: 'batata', f: .03, de: 140, ate: -80, r: 40, per: 4.6 }, { t: 'ovo', f: .4, de: -120, ate: 90, r: 32, per: 3.9 }, { t: 'tomatao', f: .5, de: 150, ate: -70, r: 44, per: 5.1 }, { t: 'batata', f: .89, de: -130, ate: 110, r: 38, per: 4.3 }],
  pocas: [{ t: 'molho', f: .24, lane: -40, r: 50 }, { t: 'mel', f: .43, lane: 45, r: 42 }, { t: 'molho', f: .6, lane: 40, r: 50 }, { t: 'mel', f: .05, lane: -45, r: 42 }],
  rampas: [.35, .545, .64, .83, .945], molas: [{ f: .275, lane: 45 }, { f: .7, lane: -45 }], caixas: [.09, .25, .46, .68, .91],
};
const ESCORREGA = { molho: true, tinta: true, cafe: true, agua: true, lama: true, oleo: true, gosma: true, lava: true };

// Cada circuito tem 5 pistas e os pontos somam-se. Para juntar uma pista, cria a definição
// dela (como MESA) e põe-na no campo "def"; as que ainda não têm "def" aparecem como "Em breve".
const CIRCUITOS = [
  { id: 'casa', nome: 'Casa', pistas: [[MESA, 'mesa'], [QUARTO, 'quarto'], [ESCRITORIO, 'escritorio'], [BANHO, 'banho'], [COZINHA, 'cozinha']].map(([def, img]) => ({ nome: def.nome, img, def })) },
  { id: 'jardim', nome: 'Jardim e parque infantil', pistas: [] },
  { id: 'aeroporto', nome: 'Aeroporto', pistas: [] },
];
const prontas = c => c.pistas.filter(p => p.def).map(p => p.def);

function buildTrack(def) {
  const P = def.pontos, raw = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]];
    for (let k = 0; k < 40; k++) {
      const t = k / 40, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      raw.push([f(0), f(1)]);
    }
  }
  // alisa as curvas, para a berma de dentro nunca dobrar sobre si própria
  for (let k = 0; k < 900; k++) { const c = raw.map(p => [p[0], p[1]]), m = raw.length; for (let i = 0; i < m; i++) { const a = c[(i + m - 1) % m], b = c[(i + 1) % m]; raw[i][0] = c[i][0] * .5 + (a[0] + b[0]) * .25; raw[i][1] = c[i][1] * .5 + (a[1] + b[1]) * .25; } }
  let L = 0; const cum = [0];
  for (let i = 0; i < raw.length; i++) { const q = raw[(i + 1) % raw.length]; L += Math.hypot(q[0] - raw[i][0], q[1] - raw[i][1]); cum.push(L); }
  const N = Math.round(L / 12), step = L / N, pts = [];
  for (let i = 0, j = 0; i < N; i++) {
    const s = i * step; while (cum[j + 1] < s) j++;
    const u = (s - cum[j]) / (cum[j + 1] - cum[j]), p = raw[j], q = raw[(j + 1) % raw.length];
    pts.push({ x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u });
  }
  pts.forEach((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], h = Math.hypot(b.x - a.x, b.y - a.y); p.tx = (b.x - a.x) / h; p.ty = (b.y - a.y) / h; });
  const T = { def, L, N, step, pts, half: def.half };
  const mod = (a, b) => ((a % b) + b) % b;
  T.at = (prog, lane = 0) => {
    const f = mod(prog, L) / step, i = Math.floor(f) % N, u = f - Math.floor(f), p = pts[i], q = pts[(i + 1) % N];
    return { x: p.x + (q.x - p.x) * u - p.ty * lane, y: p.y + (q.y - p.y) * u + p.tx * lane, a: Math.atan2(p.ty, p.tx), tx: p.tx, ty: p.ty, e: p.e || 0 };
  };
  // Procura só perto do progresso atual, para não saltar para outro troço da pista.
  T.project = (x, y, prog, back = 160, fwd = 260) => {
    let bd = 1e18, bi = 0;
    for (let i = Math.floor((prog - back) / step), e = Math.ceil((prog + fwd) / step); i <= e; i++) {
      const p = pts[mod(i, N)], d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; bi = i; }
    }
    const p = pts[mod(bi, N)];
    return { prog: bi * step + (x - p.x) * p.tx + (y - p.y) * p.ty, lane: (x - p.x) * -p.ty + (y - p.y) * p.tx, dist: Math.sqrt(bd) };
  };
  const near = q => { let b = 0, bd = 1e18; pts.forEach((p, i) => { const d = (p.x - q[0]) ** 2 + (p.y - q[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b * step; };
  // cruzamentos: uma passagem sobe, a outra segue por baixo
  T.bridges = []; const q4 = 4, far = Math.round(600 / step);
  for (let i = 0; i < N; i += q4) for (let j = i + far; j < N && N - j + i > far; j += q4) {
    const a = pts[i], b = pts[(i + q4) % N], c = pts[j], e = pts[(j + q4) % N], X = (b.x - a.x) * (e.y - c.y) - (b.y - a.y) * (e.x - c.x); if (!X) continue;
    const u = ((c.x - a.x) * (e.y - c.y) - (c.y - a.y) * (e.x - c.x)) / X, v = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / X;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    const up = (def.sobre || [])[T.bridges.length] || 0, s1 = (i + u * q4) * step, s2 = (j + v * q4) * step, cs = Math.abs(a.tx * c.tx + a.ty * c.ty), sn = Math.sqrt(1 - cs * cs);
    T.bridges.push({ s: up ? s2 : s1, under: up ? s1 : s2, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, flat: def.half * (1 + cs) / sn + 30, sub: 400, alt: 122 });
  }
  T.elev = prog => { let h = 0; for (const b of T.bridges) { let d = Math.abs(mod(prog - b.s + L / 2, L) - L / 2) - b.flat; if (d < 0) d = 0; if (d < b.sub) { const k = 1 - d / b.sub; h = Math.max(h, b.alt * k * k * (3 - 2 * k)); } } return h; };
  pts.forEach((p, i) => { p.e = T.elev(i * step); });
  // pilares dos dois lados da ponte, fora da pista de baixo
  const pil = [];
  for (const b of T.bridges) for (let s = b.s - b.flat - b.sub; s < b.s + b.flat + b.sub; s += 30) { const e = T.elev(s); if (e < 62) continue; for (const k of [-1, 1]) { const p = T.at(s, k * (def.half - 8)), du = Math.min(...[-500, -400, -300, -200, -100, 0, 100, 200, 300, 400, 500].map(o => T.project(p.x, p.y, b.under + o, 60, 60).dist)); if (du > def.half + 34 && !pil.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 130)) pil.push({ t: 'pilar', x: p.x, y: p.y, r: 22, alt: e }); } }
  // troços que saem do chão: loop, parede (anda-se de lado) e parafuso (dá uma volta no ar).
  // A física continua plana; aqui diz-se para onde vai cada ponto: c é o centro, t a frente, b o lado e n o "cima" do carro.
  T.zones = (def.zonas || []).map(z => {
    const i0 = Math.round(z.f * L / step), n = Math.round(z.len / step), m = T.at((i0 + n / 2) * step), K = (u, a) => { const k = Math.min(1, u / a, (1 - u) / a); return k * k * (3 - 2 * k); };
    const S = u => { const a = .2; return (u < a ? u * u / (2 * a) : u < 1 - a ? u - a / 2 : 1 - a - (1 - u) ** 2 / (2 * a)) / (1 - a); }, e = z.e || 1;
    const cen = u => {
      const p = T.at(i0 * step + u * n * step), q = { c: [p.x, p.y, 0], r: 0 };
      if (z.t === 'loop') { const o = S(u) * TAU, R = z.R || 300, k = R * Math.sin(o), w = 120 * e * Math.sin(o); q.c = [p.x + m.tx * k - m.ty * w, p.y + m.ty * k + m.tx * w, R * (1 - Math.cos(o))]; }
      if (z.t === 'lado') { q.r = e * 1.45 * K(u, .32); q.c[2] = def.half * Math.abs(Math.sin(q.r)); }
      if (z.t === 'parafuso') { q.r = e * TAU * S(u); q.c[2] = 165 * K(u, .22); }
      return q;
    };
    for (let i = 0; i <= n; i++) {
      const u = i / n, d = .002, q = cen(u), a = cen(Math.max(0, u - d)).c, b = cen(Math.min(1, u + d)).c, p = pts[(i0 + i) % N], t = [0, 1, 2].map(j => b[j] - a[j]), l = Math.hypot(...t); t.forEach((v, j) => t[j] = v / l);
      let s = [-p.ty * Math.cos(q.r), p.tx * Math.cos(q.r), Math.sin(q.r)]; const k = s[0] * t[0] + s[1] * t[1] + s[2] * t[2]; s = s.map((v, j) => v - t[j] * k); const h = Math.hypot(...s); s = s.map(v => v / h);
      // cima = lado x frente, no referencial da mesa (x, y, altura)
      p.w = { c: q.c, t, b: s, n: [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]] };
    }
    const Q = pts.filter((_, i) => mod(i - i0, N) <= n), xs = Q.map(p => p.x), ys = Q.map(p => p.y), g = def.half + 40;
    return { ...z, s: i0 * step, len: n * step, i0, n, e, box: [Math.min(...xs) - g, Math.max(...xs) + g, Math.min(...ys) - g, Math.max(...ys) + g], alt: Math.max(...Q.map(p => p.w.c[2])) };
  });
  T.zone = prog => T.zones.find(z => mod(prog - z.s, L) < z.len);
  T.warp = (prog, lane, h) => { // ponto e eixos, ou null se ali a pista está no chão
    const f = mod(prog, L) / step, i = Math.floor(f) % N, u = f - Math.floor(f), A = pts[i].w, B = pts[(i + 1) % N].w; if (!A || !B) return null;
    const mix = k => A[k].map((v, j) => v + (B[k][j] - v) * u), c = mix('c'), t = mix('t'), b = mix('b'), n = mix('n'); return { p: c.map((v, j) => v + b[j] * lane + n[j] * h), t, b, n, a: Math.atan2(pts[i].ty, pts[i].tx) };
  };
  T.find = (x, y) => { // de um ponto da mesa para o sítio na pista, só dentro destes troços
    for (const z of T.zones) { if (x < z.box[0] || x > z.box[1] || y < z.box[2] || y > z.box[3]) continue; const m = T.project(x, y, z.s, 0, z.len); if (m.dist < def.half + 40 && m.prog >= z.s && m.prog <= z.s + z.len) return m; } return null;
  };
  T.solids = [...def.solidos, ...pil];
  T.ramps = def.rampas.map(f => ({ s: f * L, len: 120, alt: 42 }));
  T.springs = def.molas.map(m => ({ ...T.at(m.f * L, m.lane), r: 42 }));
  T.pocas = def.pocas.map(p => { const q = T.at(p.f * L, p.lane); return { ...p, x: q.x, y: q.y }; });
  T.movers = def.moveis.map(m => { if (m.orbita) return m; const a = T.at(m.f * L, m.de), b = T.at(m.f * L, m.ate); return { ...m, a: [a.x, a.y], b: [b.x, b.y] }; });
  T.cuts = def.atalhos.map(c => {
    const len = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]), ux = (c.b[0] - c.a[0]) / len, uy = (c.b[1] - c.a[1]) / len;
    const sIn = near(c.a); let sOut = near(c.b); if (sOut < sIn) sOut += L;
    return { ...c, len, ux, uy, sIn, sOut };
  });
  return T;
}
function cutPos(c, x, y) {
  const dx = x - c.a[0], dy = y - c.a[1];
  return { d: dx * c.ux + dy * c.uy, lane: -dx * c.uy + dy * c.ux };
}
