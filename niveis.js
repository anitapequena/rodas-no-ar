'use strict';
// A dificuldade está na pista e nos adversários: os comandos são iguais em todos os níveis.
// Cada pista está escrita no nível normal; aqui tira-se ou junta-se o que muda no fácil e no avançado.
const NIVEIS = {
  facil: { nome: 'Fácil', nota: 'Menos obstáculos na pista e adversários mais lentos.', rival: -.1, alcance: -.34, erra: 52, ia: .5, azar: 0, paciencia: 1e9 },
  normal: { nome: 'Normal', nota: 'Todos os obstáculos, adversários à altura e alguns azares nas caixas.', rival: -.035, alcance: -.24, erra: 42, ia: 1, azar: .18, paciencia: 5 },
  avancado: { nome: 'Avançado', nota: 'Mais curvas, obstáculos e saltos difíceis, adversários melhores, mais azares nas caixas e uma corrida contra o relógio.', rival: .05, alcance: -.12, erra: 20, ia: 2.2, azar: .3, paciencia: 3 },
};
const variantes = new Map();
function variante(def, nivel) {
  if (nivel === 'normal') return def;
  const k = nivel + ' ' + def.id; if (!variantes.has(k)) variantes.set(k, nivel === 'facil' ? alivia(def) : aperta(def)); return variantes.get(k);
}
function alivia(def) { // metade dos obstáculos, e mais devagar
  const par = (_, i) => i % 2 === 0;
  return { ...def, moveis: def.moveis.filter((m, i) => m.orbita ? m.t === 'comboio' || m.t === 'vagao' || par(m, i) : par(m, i)).map(m => ({ ...m, per: m.per * 1.3 })), pocas: def.pocas.filter(par), ...(def.bichos ? { bichos: def.bichos.filter(par) } : {}), lombas: (def.lombas || []).filter(par), tapetes: (def.tapetes || []).filter(t => t.v > 0) };
}
function aperta(def) { // experimenta com 3, 2, 1 e 0 curvas novas e fica com a pista que tem mais curvas e saltos
  let melhor = null, bv = -1;
  for (let n = 3, antes = 9; n >= 0; n--) { if (n >= antes) continue; const d = monta(def, n), v = d.curvas.length + d.rampas.length + (d.rampas.length >= Math.min(3, def.rampas.length) ? 3 : 0); antes = d.curvas.length; if (v > bv) { bv = v; melhor = d; } }
  return melhor;
}
function monta(def, max) {
  const B = buildTrack(def), L = B.L, cru = def.grav && def.grav < 1, pulo = cru ? 620 : 520;
  const dobra = (T, a, l) => { let m = 0; for (let i = 0; i < l; i += 30) { const p = T.at(a + i), q = T.at(a + i + 60); m = Math.max(m, Math.acos(Math.min(1, p.tx * q.tx + p.ty * q.ty)) / 60); } return m; };
  const chao = (T, a, b) => { for (let q = a; q <= b; q += 40) if (T.elev(q) > 0) return false; return true; };
  // o que já ocupa cada troço: [posição, folga antes, folga depois]
  const ocupa = (T, rijo) => { const o = []; for (const z of T.zones) o.push([z.s, 160, z.len + 160]); for (const r of T.ramps) if (r.grande) o.push([r.s, 330, r.len + 800]); if (!rijo) for (const r of T.ramps) if (!r.grande) o.push([r.s, 200, r.lomba ? 220 : pulo]); if (T.torre) o.push([T.torre.s0, 260, T.torre.s1 - T.torre.s0 + 900]); if (T.castelo) o.push([T.castelo.s0, 260, T.castelo.s1 - T.castelo.s0 + 200]); for (const c of T.cuts) o.push([c.sIn, 300, 260], [c.sOut, 260, 220]); if (!rijo) for (const t of T.tapetes) o.push([t.s, 90, t.len + 60]); T.def.molas.forEach(m => o.push([m.f * T.L, 90, 500])); return o; };
  const livre = (T, o, q, antes, depois) => q > 480 && q + depois < T.L - 250 && !o.some(([p, b, a]) => { const e = ((q - p + T.L / 2) % T.L + T.L) % T.L - T.L / 2; return e > -(depois + b) && e < a + antes; });
  // curvas em S nos troços mais direitos; as rampas, lombas e tapetes que lá estavam mudam de sítio
  const curvas = []; if (!def.paredes && !def.castelo) {
    const o = ocupa(B, true), marg = def.half + 75;
    for (const len of [1100, 950, 800]) for (let q = 500; q < L - len - 300 && curvas.length < max; q += 60) {
      if (!livre(B, o, q, 20, len) || !chao(B, q - 60, q + len + 60) || dobra(B, q, len) > .0024) continue;
      const serve = amp => { for (let u = 0; u <= 1; u += .05) { const p = B.at(q + u * len, amp * 1.3 * Math.sin(u * TAU) * Math.sin(u * Math.PI) ** 1.5); if (p.x < marg || p.y < marg || p.x > def.w - marg || p.y > def.h - marg) return false; for (let w = 300; w < L - 300; w += 50) { const e = w; if (e < len + 300 - u * len || e > L - 300 - u * len) continue; const t = B.at(q + u * len + w); if (Math.hypot(t.x - p.x, t.y - p.y) < def.half * 2 + 90) return false; } } return true; };
      const raio = (q, len, amp) => { const T = buildTrack({ ...def, curvas: [[q / L, len, amp]] }), a = T.mapa(q / L) * T.L; return dobra(T, a - 100, len + 250) < 1 / (def.half + 32); };
      const sinal = curvas.length % 2 ? -1 : 1, A = len / 1100 * 125, amp = [A, -A, A * .75, -A * .75, A * .55, -A * .55].map(v => v * sinal).find(a => serve(a) && raio(q, len, a)); if (!amp) continue;
      curvas.push([q / L, len, Math.round(amp)]); o.push([q, 120, len + 120]);
    }
  }
  const fica = f => !curvas.some(([c, len]) => { const s = (f - c) * L; return s > -230 && s < len + 120; }), rampas = def.rampas.filter(fica), lombas = (def.lombas || []).filter(fica), tapetes = (def.tapetes || []).filter(t => fica(t.f));
  const M = buildTrack({ ...def, curvas }).mapa, mf = l => (l || []).map(m => ({ ...m, f: M(m.f) })), d = { ...def, curvas, altura: cru ? 42 : 48, rampas: rampas.map(M), lombas: lombas.map(M), ...(def.arcos ? { arcos: mf(def.arcos.filter(a => fica(a.f))) } : {}), caixas: def.caixas.map(M), moveis: def.moveis.map(m => m.orbita ? { ...m, per: m.per * .85 } : { ...m, f: M(m.f), per: m.per * .82 }), pocas: mf(def.pocas), molas: mf(def.molas), tapetes: mf(tapetes), zonas: mf(def.zonas), colinas: mf(def.colinas), ...(def.cabos ? { cabos: def.cabos.map(c => c.map(M)) } : {}), ...(def.torre ? { torre: { ...def.torre, a: M(def.torre.a), b: M(def.torre.b) } } : {}), ...(def.bichos ? { bichos: mf(def.bichos) } : {}), saltos: (def.saltos || []).map(q => q.atras ? q : { ...q, f: M(q.f) }) };
  // o que ficou no caminho das curvas novas sai
  if (curvas.length) { const T = buildTrack(d); d.solidos = def.solidos.filter(o => { const n = o.x2 === undefined ? 0 : 8; for (let i = 0; i <= n; i++) { const x = n ? o.x + (o.x2 - o.x) * i / n : o.x, y = n ? o.y + (o.y2 - o.y) * i / n : o.y; if (T.pts.some(p => Math.hypot(p.x - x, p.y - y) < def.half + o.r + 18)) return false; } return true; }); }
  const T = buildTrack(d), o = ocupa(T), N = T.L, R = (s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)(def.id.length * 977 + def.w);
  const poe = (n, antes, depois, serve, junta) => { for (let t = 0; t < n; t++) { const alvo = (t + .3 + R() * .4) / n * N; let melhor = null, bd = 1e9; for (let q = 480; q < N - 500; q += 40) { const e = Math.abs(q - alvo); if (e < bd && livre(T, o, q, antes, depois) && serve(q)) { bd = e; melhor = q; } } if (melhor !== null) { o.push([melhor, antes, depois]); junta(melhor, t); } } };
  for (const f of d.caixas) o.push([f * N, -140, 30]); // um salto não pode passar por cima das caixas
  poe(def.rampas.length + 2 - rampas.length, 200, pulo, q => dobra(T, q - 40, pulo - 30) < .0036 && chao(T, q - 60, q + pulo), q => d.rampas.push(q / N));
  // depois de cada rampa há uma armadilha: quem salta devagar cai lá dentro
  const mancha = (def.pocas[0] || { t: 'agua' }).t; d.armadilhas = d.rampas.flatMap(f => [-58, 0, 58].map(lane => ({ t: mancha, f: f + 205 / N, lane, r: 40, salto: true })));
  const ando = def.moveis.filter(m => !m.orbita && !m.alto); for (const m of ando) o.push([M(m.f) * N, 130, 130]);
  if (ando.length) poe(4, 130, 130, q => chao(T, q - 60, q + 60) && dobra(T, q - 100, 200) < .006, (q, t) => { const m = ando[t % ando.length], k = R() > .5 ? 1 : -1; d.moveis.push({ t: m.t, f: q / N, de: -k * (125 + R() * 20 | 0), ate: k * (70 + R() * 50 | 0), r: m.r, per: +(3.2 + R() * 1.2).toFixed(1) }); });
  for (const p of d.pocas) o.push([p.f * N, 90, 90]);
  if (def.pocas.length) poe(3, 100, 100, q => chao(T, q - 60, q + 60), (q, t) => d.pocas.push({ ...def.pocas[t % def.pocas.length], f: q / N, lane: t % 2 ? 44 : -44 }));
  d.pocas = [...d.pocas, ...d.armadilhas]; return d;
}
