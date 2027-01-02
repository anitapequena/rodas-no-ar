'use strict';
// A geometria de uma pista: linha central, pontes, saltos, atalhos, objetos sólidos e o que se mexe.
// O que fica em cima da pista diz-se com f, a fração da volta (0 a 1), e lane, o desvio do centro.
// Onde a linha se cruza consigo própria nasce uma ponte: "sobre" diz qual das passagens vai por cima.
const ESCORREGA = { molho: true, tinta: true, gelo: true, cha: true, cafe: true, agua: true, lama: true, oleo: true, gosma: true, lava: true };

// Cada circuito tem 5 pistas e os pontos somam-se. Para juntar uma pista, cria a definição
// dela em pistas.js e põe-na no campo "def"; as que ainda não têm "def" aparecem como "Em breve".
const CIRCUITOS = [
  { id: 'casa', nome: 'Casa', pistas: [] },
  { id: 'escola', nome: 'Escola', musicas: ['recreio', ''], pistas: [] },
  { id: 'jardim', nome: 'Jardim e parque infantil', pistas: [] },
  { id: 'aeroporto', nome: 'Aeroporto', pistas: [] },
];
// A mesma pista em maior: a largura da estrada e o tamanho das coisas ficam iguais, só cresce o caminho.
function maior(d, k) {
  const e = v => Math.round(v * k), P = p => [e(p[0]), e(p[1])];
  return { ...d, rev: 4, w: e(d.w), h: e(d.h), pontos: d.pontos.map(P), solidos: d.solidos.map(o => o.x2 === undefined ? { ...o, x: e(o.x), y: e(o.y), r: Math.round(o.r * (1 + (k - 1) * .5)) } : { ...o, x: e(o.x), y: e(o.y), x2: e(o.x) + o.x2 - o.x, y2: e(o.y) + o.y2 - o.y }),
    atalhos: d.atalhos.map(c => { const q = { ...c, a: P(c.a), b: P(c.b) }; if (c.salto) q.salto = { ...c.salto, d: Math.round(c.salto.d * k) }; return q; }), moveis: d.moveis.map(m => m.orbita ? { ...m, orbita: { ...m.orbita, x: e(m.orbita.x), y: e(m.orbita.y) } } : m), ...(d.formigas ? { formigas: { ...d.formigas, a: P(d.formigas.a), b: P(d.formigas.b) } } : {}) };
}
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
  // curvas: [f, comprimento, desvio] acrescenta um S a um troço direito; mapa diz para onde foi cada fração da volta
  const medir = r => { const o = [0]; for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length]; o.push(o[i] + Math.hypot(q[0] - r[i][0], q[1] - r[i][1])); } return o; };
  let mapa = f => f;
  if (def.curvas && def.curvas.length) {
    const c0 = medir(raw), L0 = c0[c0.length - 1], m = raw.length, N0 = raw.map((p, i) => { const a = raw[(i + m - 1) % m], b = raw[(i + 1) % m], h = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / h, (b[0] - a[0]) / h]; });
    for (const [f, len, amp] of def.curvas) raw.forEach((p, i) => { const u = (c0[i] - f * L0) / len; if (u <= 0 || u >= 1) return; const o = amp * 1.3 * Math.sin(u * TAU) * Math.sin(u * Math.PI) ** 1.5; p[0] += N0[i][0] * o; p[1] += N0[i][1] * o; });
    const c1 = medir(raw), L1 = c1[c1.length - 1]; mapa = f => { const s = f * L0; let j = 0; while (j < m - 1 && c0[j + 1] < s) j++; return (c1[j] + (c1[j + 1] - c1[j]) * (s - c0[j]) / (c0[j + 1] - c0[j])) / L1; };
  }
  let L = 0; const cum = [0];
  for (let i = 0; i < raw.length; i++) { const q = raw[(i + 1) % raw.length]; L += Math.hypot(q[0] - raw[i][0], q[1] - raw[i][1]); cum.push(L); }
  const N = Math.round(L / 12), step = L / N, pts = [];
  for (let i = 0, j = 0; i < N; i++) {
    const s = i * step; while (cum[j + 1] < s) j++;
    const u = (s - cum[j]) / (cum[j + 1] - cum[j]), p = raw[j], q = raw[(j + 1) % raw.length];
    pts.push({ x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u });
  }
  pts.forEach((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], h = Math.hypot(b.x - a.x, b.y - a.y); p.tx = (b.x - a.x) / h; p.ty = (b.y - a.y) / h; });
  const T = { def, L, N, step, pts, half: def.half, mapa };
  const mod = (a, b) => ((a % b) + b) % b;
  // torre: um troço que sobe às voltas, sempre por cima de si próprio, e acaba num salto. a e b são frações da volta; x, y e r dizem onde está o tronco
  const to = T.torre = def.torre ? { ...def.torre, s0: def.torre.a * L, s1: def.torre.b * L } : null;
  T.naTorre = prog => { if (!to) return false; const s = mod(prog, L); return s >= to.s0 && s <= to.s1; };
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
    if (u < 0 || u >= 1 || v < 0 || v >= 1 || T.naTorre((i + u * q4) * step) || T.naTorre((j + v * q4) * step)) continue;
    const up = (def.sobre || [])[T.bridges.length] || 0, s1 = (i + u * q4) * step, s2 = (j + v * q4) * step, cs = Math.abs(a.tx * c.tx + a.ty * c.ty), sn = Math.sqrt(1 - cs * cs);
    T.bridges.push({ s: up ? s2 : s1, under: up ? s1 : s2, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, flat: def.half * (1 + cs) / sn + 30, sub: 400, alt: 122 });
  }
  // colinas: a pista sobe a uma altura grande sem passar por cima de outra
  // andar: um andar de cima inteiro; os cruzamentos que lá calham passam a fazer parte dele. arco: ponte curva, aberta por baixo
  T.cruz = T.bridges.map(b => ({ x: b.x, y: b.y, s: b.s, under: b.under }));
  for (const c of def.colinas || []) {
    const q = c.f * L, p = pts[Math.floor(mod(q, L) / step) % N], b = { s: q, under: null, x: p.x, y: p.y, flat: c.flat, sub: c.sub || 520, alt: c.alt, colina: true, escada: !!c.escada, arco: !!c.arco, cruz: [] };
    if (c.andar) T.bridges = T.bridges.filter(o => { const d = mod(o.s - q + L / 2, L) - L / 2; if (o.colina || Math.abs(d) > c.flat) return true; b.cruz.push({ x: o.x, y: o.y, s: q + d, under: o.under }); return false; });
    b.cruz.sort((m, n) => m.s - n.s); T.bridges.push(b);
  }
  T.elev = prog => { let h = 0; if (T.naTorre(prog)) { const d = mod(prog, L) - to.s0, k = to.alt / (to.s1 - to.s0 - 150); return d < 300 ? k * d * d / 600 : k * (d - 150); } for (const b of T.bridges) { let d = Math.abs(mod(prog - b.s + L / 2, L) - L / 2) - b.flat; if (d < 0) d = 0; if (d < b.sub) { const k = 1 - d / b.sub; h = Math.max(h, b.alt * k * k * (3 - 2 * k)); } } return h; };
  pts.forEach((p, i) => { p.e = T.elev(i * step); });
  // pilares dos dois lados da ponte, fora da pista de baixo
  const pil = [];
  for (const b of T.bridges) if (!b.escada && !b.arco && !def.castelo) for (let s = b.s - b.flat - b.sub; s < b.s + b.flat + b.sub; s += 30) { const e = T.elev(s); if (e < 62) continue; for (const k of [-1, 1]) { const p = T.at(s, k * (def.half - 8)), du = b.under === null ? 1e9 : Math.min(...[-500, -400, -300, -200, -100, 0, 100, 200, 300, 400, 500].map(o => T.project(p.x, p.y, b.under + o, 60, 60).dist)); if (du > def.half + 34 && !pil.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 130)) pil.push({ t: 'pilar', x: p.x, y: p.y, r: 22, alt: e }); } }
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
  // castelo assombrado: a pista entra por uma porta e sai por outra; as paredes abrem-se nesses sítios
  if (def.castelo) {
    const c = def.castelo, x1 = c.x + c.w, y1 = c.y + c.h, in_ = p => p.x > c.x && p.x < x1 && p.y > c.y && p.y < y1, portas = [];
    pts.forEach((p, i) => { const q = pts[(i + 1) % N]; if (in_(p) !== in_(q)) { const ns = Math.abs(p.y - c.y) < 40 || Math.abs(p.y - y1) < 40; portas.push({ s: i * step, entra: in_(q), lado: ns ? (Math.abs(p.y - c.y) < 40 ? 'n' : 's') : p.x < c.x + 40 ? 'o' : 'e', m: ns ? p.x : p.y, l: (def.half + 34) / Math.abs(ns ? p.ty : p.tx) }); } });
    const e = portas.find(p => p.entra), f = portas.find(p => !p.entra); T.castelo = { ...c, portas, s0: e.s, s1: f.s };
    T.dentro = (prog, folga = 0) => { const s = mod(prog, L); return s > e.s + folga && s < f.s - folga; };
    for (const [lado, hor, k, a, b] of [['n', 1, c.y, c.x, x1], ['s', 1, y1, c.x, x1], ['o', 0, c.x, c.y, y1], ['e', 0, x1, c.y, y1]]) { const cortes = portas.filter(p => p.lado === lado).map(p => [p.m - p.l, p.m + p.l]).sort((u, v) => u[0] - v[0]); let i = a; for (const [u, v] of [...cortes, [b, b]]) { if (u - i > 30) pil.push(hor ? { t: 'muroCastelo', x: i, y: k, x2: u, y2: k, r: 20 } : { t: 'muroCastelo', x: k, y: i, x2: k, y2: u, r: 20 }); i = v; } }
  }
  for (const q of def.arcos || []) for (const k of [-1, 1]) { const p = T.at(mod(q.f, 1) * L, k * (def.half + 44)); pil.push({ t: 'nada', x: p.x, y: p.y, r: 20 }); } // pés dos arcos
  T.solids = [...def.solidos, ...pil, ...(def.gigante ? [{ t: 'nada', x: def.gigante.x, y: def.gigante.y, r: def.gigante.r * .72 }] : [])];
  T.ramps = [...def.rampas.map(f => ({ s: f * L, len: 120, alt: def.altura || 42 })), ...(def.lombas || []).map(f => ({ s: f * L, len: 86, alt: 23, lomba: true })),
    // saltos grandes: uma subida comprida que acaba de repente; imp é o empurrão no fim. atras conta a partir da meta
    ...(def.saltos || []).map(q => ({ s: q.atras ? L - q.atras : q.f * L, len: q.len, alt: q.alt, imp: q.imp || 0, grande: true })),
    ...(to ? [{ s: to.s1 - 400, len: 400, alt: 56, imp: to.imp || 330, grande: true, torre: true }] : [])];
  T.subida = prog => { const s = mod(prog, L), q = T.ramps.find(o => o.grande && s >= o.s && s <= o.s + o.len); return q ? (s - q.s) / q.len * q.alt : 0; };
  // tapetes: troços que empurram o carro para a frente (v > 0) ou para trás; lane e larg dizem que parte da pista ocupam
  T.tapetes = (def.tapetes || []).map(t => ({ ...t, s: t.f * L }));
  T.tapete = (prog, lane) => T.tapetes.find(t => mod(prog - t.s, L) < t.len && Math.abs(lane - t.lane) < t.larg / 2);
  T.springs = def.molas.map(m => ({ ...T.at(m.f * L, m.lane), r: 42 }));
  T.pocas = def.pocas.map(p => { const q = T.at(p.f * L, p.lane); return { ...p, x: q.x, y: q.y }; });
  T.movers = def.moveis.map(m => { if (m.orbita) return m; const a = T.at(m.f * L, m.de), b = T.at(m.f * L, m.ate); return { ...m, a: [a.x, a.y], b: [b.x, b.y], ...(m.alto ? { e: a.e } : {}) }; });
  // bichos à beira da pista que atiram coisas ou rugem (ver bicharada, em game.js)
  T.bichos = (def.bichos || []).map(b => ({ ...T.at(b.f * L, b.lane), t: b.t, r: b.r || 46, lado: Math.sign(b.lane) })); for (const b of T.bichos) if (b.e < 30) T.solids.push({ t: 'nada', x: b.x, y: b.y, r: b.r });
  // degraus: os troços inclinados de uma colina com escada
  T.escada = prog => T.bridges.some(b => { if (!b.escada) return false; const d = Math.abs(mod(prog - b.s + L / 2, L) - L / 2) - b.flat; return d > 12 && d < b.sub - 12; });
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
