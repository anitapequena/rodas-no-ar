'use strict';
// A geometria de uma pista: linha central, atalhos, objetos sólidos e o que se mexe.
const MESA = {
  id: 'mesa', nome: 'Mesa do almoço', tema: 'mesa', pov: true, w: 3000, h: 2000, half: 100, voltas: 3,
  pontos: [[1050,1725],[1700,1700],[2300,1740],[2660,1620],[2760,1300],[2640,1010],[2300,930],[1900,1090],[1520,1200],[1230,1060],
    [1240,800],[1500,670],[2000,640],[2480,610],[2720,420],[2560,235],[2150,225],[1700,285],[1150,225],[600,240],[300,450],
    [330,800],[640,930],[780,1130],[640,1330],[350,1400],[260,1600],[460,1740]],
  atalhos: [
    { a: [1800,1125], b: [1800,655], half: 54, speed: .9, ia: .22, tapado: 'guardanapo' },   // por baixo do guardanapo
    { a: [735,1235], b: [800,1735], half: 50, speed: .78, ia: .15, chao: 'acucar' },   // pelo açúcar, entre os copos
  ],
  // cápsulas: x1,y1,x2,y2,raio
  solidos: [
    { t: 'bitoque', x: 2170, y: 1390, r: 175 }, { t: 'sopa', x: 1160, y: 1430, r: 135 }, { t: 'nata', x: 1600, y: 1465, r: 105 },
    { t: 'garfo', x: 1925, y: 1290, x2: 1925, y2: 1510, r: 15 }, { t: 'faca', x: 2425, y: 1270, x2: 2425, y2: 1500, r: 15 },
    { t: 'pao', x: 790, y: 600, r: 165 }, { t: 'agua', x: 1080, y: 500, r: 56 }, { t: 'sumo', x: 1590, y: 905, r: 62 },
    { t: 'agua', x: 2010, y: 840, r: 50 }, { t: 'azeitona', x: 2330, y: 440, r: 20 }, { t: 'azeitona', x: 2270, y: 405, r: 20 },
    { t: 'azeitona', x: 2285, y: 465, r: 20 }, { t: 'colher', x: 1480, y: 478, x2: 1790, y2: 462, r: 15 },
    { t: 'agua', x: 655, y: 1525, r: 52 }, { t: 'sumo', x: 905, y: 1515, r: 52 }, { t: 'azeitona', x: 520, y: 1535, r: 20 }, { t: 'azeitona', x: 478, y: 1560, r: 20 },
    { t: 'azeitona', x: 2560, y: 790, r: 20 }, { t: 'azeitona', x: 2605, y: 815, r: 20 }, { t: 'tomate', x: 2860, y: 760, r: 48 }, { t: 'tomate', x: 120, y: 1140, r: 44 },
    { t: 'tomate', x: 210, y: 1165, r: 38 },
  ],
  moveis: [
    { t: 'laranja', a: [1960,1590], b: [1985,1850], r: 42, per: 5.2 },
    { t: 'ovo', a: [2520,890], b: [2400,1060], r: 32, per: 4.1 },
    { t: 'noz', a: [700,1400], b: [860,1390], r: 24, per: 2.9 },
    { t: 'laranja', a: [205,690], b: [470,640], r: 38, per: 4.7 },
  ],
  formigas: { a: [1400,70], b: [1440,440], n: 7, per: 12 },
  // poças: molho escorrega, compota cola
  pocas: [
    { t: 'molho', x: 2735, y: 1330, r: 50 }, { t: 'compota', x: 1275, y: 1010, r: 42 }, { t: 'molho', x: 2080, y: 600, r: 44 },
    { t: 'compota', x: 690, y: 960, r: 38 },
  ],
  rampas: [{ em: [2150,235], len: 120, alt: 42 }], // cunha de queijo: as rodas vão ao ar
  caixas: [.16, .36, .58, .80],
};

// Aqui não se cai: a pista está no chão do quarto, cercada por blocos de madeira.
const QUARTO = {
  id: 'quarto', nome: 'Quarto de brinquedos', tema: 'quarto', muro: true, w: 3200, h: 2200, half: 100, voltas: 3,
  pontos: [[1000,310],[1500,300],[2100,345],[2680,310],[2930,600],[2720,920],[2270,900],[1950,1150],[2250,1420],[2740,1410],[2930,1690],[2650,1920],
    [2030,1900],[1590,1720],[1510,1320],[1360,930],[960,780],[620,980],[790,1290],[1050,1500],[960,1830],[570,1930],[275,1680],[262,1120],[285,590],[600,330]],
  atalhos: [
    { a: [2560,915], b: [2585,1405], half: 54, speed: .9, ia: .22, tapado: 'caixa' },
    { a: [1520,1395], b: [1030,1470], half: 54, speed: .72, ia: .15, chao: 'berlindes' },
  ],
  solidos: [
    { t: 'urso', x: 1850, y: 625, r: 145 }, { t: 'tambor', x: 2420, y: 615, r: 108 }, { t: 'argolas', x: 1700, y: 1130, r: 78 }, { t: 'robo', x: 2230, y: 1660, r: 80 },
    { t: 'xilofone', x: 2470, y: 1665, x2: 2700, y2: 1668, r: 38 }, { t: 'pato', x: 2250, y: 1160, r: 58 }, { t: 'cubos', x: 2850, y: 1165, r: 62 }, { t: 'castelo', x: 1115, y: 1115, r: 126 },
    { t: 'bolona', x: 1290, y: 1735, r: 105 }, { t: 'foguetao', x: 560, y: 1590, r: 110 }, { t: 'cubos', x: 560, y: 660, r: 62 }, { t: 'lapis', x: 1150, y: 560, x2: 1450, y2: 600, r: 17 },
    { t: 'lapis', x: 1480, y: 2050, x2: 1190, y2: 2075, r: 17 }, { t: 'lapis', x: 760, y: 560, x2: 985, y2: 520, r: 17 }, { t: 'pato', x: 3070, y: 1180, r: 46 }, { t: 'tambor', x: 1690, y: 2040, r: 62 },
  ],
  moveis: [
    { t: 'bola', a: [1640,205], b: [1670,410], r: 42, per: 4.8 }, { t: 'piao', a: [1265,1390], b: [1300,1490], r: 26, per: 2.7 }, { t: 'bola', a: [2130,1010], b: [1985,920], r: 36, per: 4.2 },
    // comboio: anda em roda e atravessa a reta da esquerda
    ...[0, 1, 2, 3].map(i => ({ t: i ? 'vagao' : 'comboio', n: i, orbita: { x: 330, y: 1235, rx: 225, ry: 88, fase: -i * .36 }, r: 29, per: 10.5 })),
  ],
  pocas: [{ t: 'tinta', x: 2895, y: 1620, r: 50 }, { t: 'plasticina', x: 1455, y: 1080, r: 42 }, { t: 'tinta', x: 985, y: 1665, r: 46 }, { t: 'plasticina', x: 2020, y: 1245, r: 40 }],
  rampas: [{ em: [2170,345], len: 120, alt: 42 }, { em: [262,930], len: 110, alt: 40 }],
  caixas: [.06, .33, .55, .8],
};
const ESCORREGA = { molho: true, tinta: true };

// Cada circuito tem 5 pistas e os pontos somam-se. Para juntar uma pista, cria a definição
// dela (como MESA) e põe-na no campo "def"; as que ainda não têm "def" aparecem como "Em breve".
const CIRCUITOS = [
  { id: 'casa', nome: 'Casa', pistas: [
    
    { nome: 'Mesa do almoço', img: 'mesa', def: MESA }, { nome: 'Quarto de brinquedos', img: 'quarto', def: QUARTO },
    { nome: 'Escritório', img: 'escritorio' }, { nome: 'Casa de banho e lavandaria', img: 'banho' }, { nome: 'Cozinha', img: 'cozinha' }] },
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
    return { x: p.x + (q.x - p.x) * u - p.ty * lane, y: p.y + (q.y - p.y) * u + p.tx * lane, a: Math.atan2(p.ty, p.tx), tx: p.tx, ty: p.ty };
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
  T.ramps = (def.rampas || []).map(r => ({ ...r, s: near(r.em) }));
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
