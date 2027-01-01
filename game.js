'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const PONTOS = [10, 6, 3, 1], BASE = 375, RAIO = 21;
const KEY = 'rodas-no-ar';
const save = Object.assign({ nome: '', quem: 'faisca', visao: 'cima', ajuda: true, trocar: false, musica: true, efeitos: true, rec: {}, taca: {}, faixa: -1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
Sound.on.music = save.musica; Sound.on.fx = save.efeitos;

let T = null, circ = CIRCUITOS[0], taca = null, race = null, paused = false, screen = 'titulo', shake = 0;
const input = { on: false, jx: 0, jy: 0, gas: false, kl: false, kr: false, kg: false, kb: false };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = $('jogo'), box = { W: 0, H: 0 };
const atras = () => save.visao === 'tras' && !!(T && T.def.pov);
function loadTrack(def) { if (T && T.def === def) return; T = buildTrack(def); View.load(T); }

/* ---------- corrida ---------- */
function newRace(demo) {
  const me = PERSONAGENS.find(p => p.id === save.quem) || PERSONAGENS[0];
  // os adversários são os mesmos do princípio ao fim do circuito
  const others = !demo && taca ? taca.rivais : PERSONAGENS.filter(p => p !== me).sort(() => Math.random() - .5).slice(0, 3);
  const grid = demo ? [me, ...others] : [...others, me];
  race = {
    demo, t: 0, count: demo ? 0 : 3.6, beep: 4, done: 0, endT: 0, parts: [], skids: [], peas: [], oils: [], msgT: 0,
    cars: grid.map((ch, i) => {
      const prog = -70 - i * 62, p = T.at(prog, i % 2 ? 42 : -42);
      return { ch, me: !demo && ch === me, nome: !demo && ch === me ? (save.nome || ch.nome) : ch.nome, x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, steer: 0, prog, cut: null,
        spin: 0, boost: 0, shield: 0, big: 0, size: 1, item: null, itemT: 0, fall: 0, inv: 0, lost: 0, h: 0, vh: 0, pitch: 0, air: false, stuck: 0, slip: 0, wrong: 0, bump: 0, end: 0, lap: 0,
        seed: Math.random() * 99, want: -1, decided: -1, pace: 1, skill: [.925, .9, .875, .9][i] };
    }),
    boxes: T.def.caixas.flatMap(f => [-50, 0, 50].map(l => ({ ...T.at(f * T.L, l), off: 0 }))),
    movers: T.def.moveis.map(m => { if (m.orbita) return { ...m, x: 0, y: 0, vx: 0, vy: 0, roll: 0, a: 0 }; const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], len = Math.hypot(dx, dy); return { ...m, len, ux: dx / len, uy: dy / len, x: m.a[0], y: m.a[1], vx: 0, vy: 0, roll: 0 }; }),
    ants: Array.from({ length: T.def.formigas ? T.def.formigas.n : 0 }, (_, i) => ({ k: i / T.def.formigas.n, x: 0, y: 0, a: 0, hop: 0, jump: 0 })),
  };
  stepWorld(0);
}
const alive = c => c.fall <= 0;
function hit(c) {
  if (c.inv > 0 || c.big > 0 || c.spin > 0 || !alive(c)) return;
  if (c.shield > 0) { c.shield = 0; c.inv = .6; burst(c.x, c.y, '#9be3ff', 12); if (c.me) Sound.fx('bolha'); return; }
  c.spin = .95; c.inv = 1.9; burst(c.x, c.y, '#fff3c4', 8); if (c.me) { Sound.fx('piao'); shake = .5; }
}
function burst(x, y, col, n, sp = 150) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); race.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, col, t: .5 + Math.random() * .3 }); } if (race.parts.length > 220) race.parts.splice(0, race.parts.length - 220); }
function respawn(c) {
  const p = T.at(c.prog);
  Object.assign(c, { x: p.x, y: p.y, a: p.a, vx: p.tx * 120, vy: p.ty * 120, spin: 0, boost: 0, lost: 0, stuck: 0, h: 0, vh: 0, air: false, inv: 1.8, cut: null, want: -1, fall: 0 });
}
function rank() { return [...race.cars].sort((a, b) => (a.end || 1e9) - (b.end || 1e9) || b.prog - a.prog); }

function givePower(c) {
  const pos = rank().indexOf(c), w = [
    { pimenta: 2, bolha: 4, azeite: 5, fermento: 0, ervilhas: 1 }, { pimenta: 3, bolha: 2, azeite: 3, fermento: 1, ervilhas: 4 },
    { pimenta: 4, bolha: 2, azeite: 1, fermento: 3, ervilhas: 4 }, { pimenta: 5, bolha: 1, azeite: 0, fermento: 5, ervilhas: 3 }][pos];
  let n = Math.random() * Object.values(w).reduce((a, b) => a + b);
  for (const k in w) if ((n -= w[k]) < 0) { c.item = k; break; }
  c.itemT = 1 + Math.random() * 3.5;
}
function usePower(c) {
  const k = c.item; if (!k || !alive(c) || c.spin > 0 || race.count > 0) return;
  c.item = null; if (c.me) Sound.fx(k === 'pimenta' ? 'turbo' : k);
  const cs = Math.cos(c.a), sn = Math.sin(c.a);
  if (k === 'pimenta') c.boost = 1.7;
  if (k === 'bolha') c.shield = 9;
  if (k === 'fermento') c.big = 5;
  if (k === 'azeite') race.oils.push({ x: c.x - cs * 62, y: c.y - sn * 62, r: 38, t: 14, own: c, safe: .8 });
  if (k === 'ervilhas') for (const d of [-.13, 0, .13]) { const v = Math.hypot(c.vx, c.vy) + 330; race.peas.push({ x: c.x + cs * 36, y: c.y + sn * 36, vx: Math.cos(c.a + d) * v, vy: Math.sin(c.a + d) * v, t: 1.5, own: c }); }
}

function surface(c) {
  let sp = .68, grip = 8, road = false;
  const m = T.project(c.x, c.y, c.prog);
  if (c.cut !== null) {
    const k = T.cuts[c.cut], q = cutPos(k, c.x, c.y), t = clamp(q.d / k.len, 0, 1), base = Math.floor(c.prog / T.L) * T.L;
    let goal = base + lerp(k.sIn, k.sOut, t); while (goal - c.prog > T.L / 2) goal -= T.L; while (c.prog - goal > T.L / 2) goal += T.L;
    c.prog = goal;
    if (Math.abs(q.lane) < k.half) { sp = k.speed; road = true; c.lost = 0; }
    const ex = T.project(c.x, c.y, goal + (t > .5 ? (1 - t) * (k.sOut - k.sIn) : -t * (k.sOut - k.sIn)), 120, 120);
    if (ex.dist < T.half) { c.prog = ex.prog; c.cut = null; return { sp: 1, grip, road: true, dist: ex.dist, lane: ex.lane }; }
    if (Math.abs(q.lane) > k.half + 70) c.cut = null;
    return { sp, grip, road, dist: 0, lane: 0 };
  }
  if (m.dist < T.half + 8) { sp = 1; road = true; }
  else T.cuts.forEach((k, i) => {
    const q = cutPos(k, c.x, c.y), s = ((c.prog % T.L) + T.L) % T.L;
    if (q.d > 0 && q.d < k.len * .6 && Math.abs(q.lane) < k.half + 12 && Math.abs(s - k.sIn) < 230) c.cut = i;
  });
  if (c.cut === null) c.prog = m.prog;
  return { sp, grip, road, dist: m.dist, lane: m.lane };
}

function think(c, dt) {
  const v = Math.hypot(c.vx, c.vy), look = 95 + v * .3, s = ((c.prog % T.L) + T.L) % T.L;
  let lane = Math.sin(race.t * .55 + c.seed) * 42, tgt = null;
  T.cuts.forEach((k, i) => {
    const d = k.sIn - s;
    if (d > 0 && d < 300 && c.decided !== i) { c.decided = i; c.want = Math.random() < k.ia ? i : -1; }
    if (d > 400 || d < -400) { if (c.decided === i) c.decided = -1; }
    if ((c.want === i && d < 60 && d > -240) || c.cut === i) {
      const q = cutPos(k, c.x, c.y), e = q.d + look * .8;
      tgt = e < k.len ? { x: k.a[0] + k.ux * Math.max(70, e), y: k.a[1] + k.uy * Math.max(70, e) } : T.at(k.sOut + Math.min(160, e - k.len));
    }
  });
  if (c.cut === null && c.want >= 0 && s > T.cuts[c.want].sIn + 240) c.want = -1;
  // desvia-se do que está à frente
  const cs = Math.cos(c.a), sn = Math.sin(c.a);
  for (const o of [...race.movers, ...race.oils, ...T.def.pocas]) {
    const dx = o.x - c.x, dy = o.y - c.y, f = dx * cs + dy * sn, l = -dx * sn + dy * cs;
    if (f > 0 && f < 230 && Math.abs(l) < o.r + 30) { const here = T.project(o.x, o.y, c.prog, 40, 320).lane; lane = here > 0 ? here - o.r - 42 : here + o.r + 42; }
  }
  tgt = tgt || T.at(c.prog + look, clamp(lane, -62, 62));
  const d = angDiff(Math.atan2(tgt.y - c.y, tgt.x - c.x), c.a);
  const ref = race.cars.find(o => o.me) || rank()[1];
  c.pace = c.end ? .8 : race.demo ? .95 : c.me ? 1 : c.skill - (atras() ? .05 : 0) + clamp((ref.prog - c.prog) / 3200, atras() ? -.3 : -.2, .1);
  if (c.item && (c.itemT -= dt) < 0) { if (c.item !== 'pimenta' || Math.abs(d) < .15) usePower(c); }
  return { steer: clamp(d * 3.2, -1, 1), brake: Math.abs(d) > 1 && v > 210 };
}

// O joystick aponta para onde se quer ir no ecrã; o carro vira sozinho até lá.
function drive(c) {
  const gas = input.gas || input.kg, key = (input.kr ? 1 : 0) - (input.kl ? 1 : 0), v = Math.hypot(c.vx, c.vy);
  if (key) return { steer: key, gas, brake: input.kb };
  const road = T.at(c.prog + 70 + v * .22, 0), along = Math.atan2(road.y - c.y, road.x - c.x);
  if (!input.on) return { steer: save.ajuda && gas && c.cut === null && Math.abs(angDiff(along, c.a)) < .8 ? clamp(angDiff(along, c.a) * 1.6, -.6, .6) : 0, gas, brake: input.kb };
  const road2 = angDiff(along, c.a);
  if (atras()) { // vista de trás: o joystick é um volante, só conta para os lados
    const x = clamp(input.jx / 46, -1, 1), s = Math.abs(x) < .15 ? 0 : Math.sign(x) * (Math.abs(x) - .15) / .85, on = save.ajuda && c.cut === null, help = on ? clamp(road2 * 1.5, -.6, .6) * (1 - Math.abs(s) * .7) : 0;
    const hold = on && s * road2 < 0 ? clamp(1.9 - Math.abs(road2) * 1.7, 0, 1) : 1; // com ajuda, não deixa virar as costas à pista
    return { steer: clamp(s * .8 * hold + help, -1, 1), gas, brake: input.kb, sharp: Math.abs(s) * .6 };
  }
  let want = Math.atan2(input.jy, input.jx);
  const off = angDiff(along, want); // ajuda: puxa um pouco para dentro da pista quando a direção é quase a dela
  if (save.ajuda && c.cut === null && Math.abs(off) < .85) want += off * .45;
  const d = angDiff(want, c.a);
  return { steer: clamp(d * 3.4, -1, 1), gas, brake: input.kb, sharp: Math.abs(d) };
}
function stepCar(c, dt) {
  for (const k of ['spin', 'boost', 'shield', 'big', 'inv', 'slip', 'bump']) if (c[k] > 0) c[k] = Math.max(0, c[k] - dt);
  c.size += ((c.big > 0 ? 1.65 : 1) - c.size) * Math.min(1, dt * 9);
  if (c.fall > 0) { c.fall -= dt; c.x += c.vx * dt * .5; c.y += c.vy * dt * .5; if (c.fall <= 0) respawn(c); return; }
  if (race.count > 0) return;
  const cmd = c.me && !c.end ? drive(c) : think(c, dt);
  const s = surface(c);
  c.steer += (cmd.steer - c.steer) * Math.min(1, dt * 11);
  let sp = s.sp, grip = s.grip;
  if (c.boost > 0 || c.big > 0) sp = Math.max(sp, .88);
  for (const p of T.def.pocas) if (!c.big && !c.air && Math.hypot(p.x - c.x, p.y - c.y) < p.r + 6) ESCORREGA[p.t] ? c.slip = .35 : sp = Math.min(sp, .5);
  // rampa e voo
  const sm = ((c.prog % T.L) + T.L) % T.L, rp = T.ramps.find(q => sm > q.s && sm < q.s + q.len), u = rp ? sm - rp.s : 0, onR = rp && c.cut === null && Math.abs(s.lane) < T.half;
  const floor = onR ? u / rp.len * rp.alt : 0, was = c.air;
  if (onR && !c.air) { c.h = floor; c.pitch = Math.atan2(rp.alt, rp.len); const p = T.at(c.prog); c.vh = Math.max(0, c.vx * p.tx + c.vy * p.ty) * rp.alt / rp.len; }
  else if (c.h > floor || c.vh > 0) { if (!c.air) { c.air = true; if (c.h > 20) { c.vh += 85; if (c.me) Sound.fx('salto'); } } c.vh -= 640 * dt; c.h += c.vh * dt; c.pitch = clamp(c.vh / 420, -.3, .45); if (c.h <= floor) { c.h = floor; c.air = false; c.vh = 0; c.pitch = 0; if (c.me && was) { Sound.fx('aterra'); shake = .25; } burst(c.x, c.y, '#e8d3a8', 8, 110); } }
  else { c.h = 0; c.air = false; c.vh = 0; c.pitch = 0; }
  if (c.air) { sp = Math.max(sp, 1); c.slip = 0; }
  if (c.slip > 0) grip = 1.8;
  let f = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a);
  if (c.spin > 0) { const k = Math.exp(-2.4 * dt); c.vx *= k; c.vy *= k; }
  else {
    c.a += c.steer * (c.me ? 3.9 : 3.3) * c.ch.curva * (c.me ? clamp(Math.abs(f) / 150, cmd.gas ? .7 : .35, 1) : clamp(f / 150, -1, 1)) * (c.air ? .35 : 1) * dt;
    const cs = Math.cos(c.a), sn = Math.sin(c.a); f = c.vx * cs + c.vy * sn;
    let l = -c.vx * sn + c.vy * cs;
    const max = BASE * (c.me || race.demo ? c.ch.vel : 1) * c.pace * sp * (c.boost > 0 ? 1.45 : 1) * (c.big > 0 ? 1.06 : 1) * (cmd.sharp ? 1 - .3 * clamp(cmd.sharp - .25, 0, 1) : 1), gas = cmd.gas !== false;
    if (cmd.brake) f = Math.max(-130, f - 760 * dt); else if (!gas) f *= Math.exp(-1.5 * dt); else f += (max - f) * Math.min(1, dt * (f < 0 ? 4 : f > max ? 3.2 : c.boost > 0 ? 4 : 1.9));
    l *= Math.exp(-grip * dt); c.slide = c.air ? 0 : Math.abs(l); c.gas = gas;
    c.vx = cs * f - sn * l; c.vy = sn * f + cs * l;
    if (c.slide > 75 && !(race.tick % 2)) { for (const k of [-1, 1]) race.skids.push([c.x - cs * 17 - sn * 13 * k, c.y - sn * 17 + cs * 13 * k, Math.atan2(c.vy, c.vx), 5]); }
    if (!s.road && f > 120 && Math.random() < .3) race.parts.push({ x: c.x - cs * 20, y: c.y - sn * 20, vx: -cs * 60 + Math.random() * 60 - 30, vy: -sn * 60 + Math.random() * 60 - 30, r: 3.5, col: '#e8d3a8', t: .4 });
    if (c.boost > 0) race.parts.push({ up: c.h, x: c.x - cs * 32, y: c.y - sn * 32, vx: -cs * 90, vy: -sn * 90, r: 5 + Math.random() * 7, col: Math.random() > .5 ? '#ff7a1a' : '#ffd23f', t: .3 });
  }
  c.x += c.vx * dt; c.y += c.vy * dt;

  const R = RAIO * c.size;
  const wall = (px, py, r, ox = 0, oy = 0, loud = 'choque') => {
    if (c.h > r * 1.3) return;
    const dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy) || 1; if (d >= r + R) return;
    const nx = dx / d, ny = dy / d, vn = (c.vx - ox) * nx + (c.vy - oy) * ny; c.x = px + nx * (r + R); c.y = py + ny * (r + R);
    if (vn < 0) { c.vx -= vn * 1.25 * nx; c.vy -= vn * 1.25 * ny; if (vn < -110 && c.bump <= 0) { c.bump = .3; burst(px + nx * r, py + ny * r, '#fff', 5); if (c.me) { Sound.fx(loud, clamp(-vn / 300, .4, 1)); shake = Math.min(.5, -vn / 600); } } }
  };
  for (const o of T.def.solidos) {
    let px = o.x, py = o.y;
    if (o.x2 !== undefined) { const ex = o.x2 - o.x, ey = o.y2 - o.y, t = clamp(((c.x - o.x) * ex + (c.y - o.y) * ey) / (ex * ex + ey * ey), 0, 1); px += ex * t; py += ey * t; }
    if (Math.abs(px - c.x) < 240 && Math.abs(py - c.y) < 240) wall(px, py, o.r, 0, 0, T.def.tema !== 'mesa' || /azeitona|tomate|pao/.test(o.t) ? 'choque' : 'loica');
  }
  for (const m of race.movers) wall(m.x, m.y, m.r, m.vx, m.vy);

  // fora da mesa?
  const d = T.def, q = 120;
  if (d.muro) {
    const m = 42 + R; for (const [k, v, max] of [['x', 'vx', d.w], ['y', 'vy', d.h]]) { const lo = c[k] < m, hi = c[k] > max - m; if (lo || hi) { c[k] = lo ? m : max - m; if (lo ? c[v] < 0 : c[v] > 0) { if (c.me && Math.abs(c[v]) > 110) Sound.fx('choque', .7); c[v] *= -.3; } } }
  }
  const ix = clamp(c.x, q, d.w - q), iy = clamp(c.y, q, d.h - q);
  if (!d.muro && Math.hypot(c.x - ix, c.y - iy) > q + 4) { c.fall = .95; c.boost = c.big = c.shield = 0; if (c.me) Sound.fx('queda'); return; }
  // perdido, preso ou ao contrário
  c.lost = s.dist > 235 ? c.lost + dt : 0;
  const v = Math.hypot(c.vx, c.vy); c.stuck = v < 32 && c.spin <= 0 && c.gas !== false ? c.stuck + dt : 0;
  if (c.lost > 1.3 || c.stuck > (c.me ? 1.6 : 1.1)) { burst(c.x, c.y, '#fff', 8); respawn(c); }
  if (c.me) { const p = T.at(c.prog); c.wrong = c.cut === null && c.vx * p.tx + c.vy * p.ty < -60 ? c.wrong + dt : 0; if (c.wrong > 1) say('Dá meia-volta!', .3); }

  const lap = Math.floor(c.prog / T.L);
  if (lap > c.lap) {
    c.lap = lap;
    if (lap >= T.def.voltas && !c.end) { c.end = race.t; if (c.me) finish(); }
    else if (c.me) { Sound.fx('volta'); const last = lap === T.def.voltas - 1; say(last ? 'Última volta!' : 'Volta ' + (lap + 1), 1.5); if (last) Sound.rate(1.07); }
  }
}

function stepWorld(dt) {
  const r = race; r.t += r.count > 0 ? 0 : dt; r.tick = (r.tick || 0) + 1; r.clock = (r.clock || 0) + dt;
  if (r.count > 0) { r.count -= dt; const n = Math.ceil(r.count); if (n < r.beep) { r.beep = n; if (n > 0 && n < 4) { Sound.fx('conta'); say(String(n), .8); } if (n <= 0) { Sound.fx('ja'); say('Já!', .9); $('dicas').hidden = true; } } }
  for (const m of r.movers) {
    if (m.orbita) { const o = m.orbita, w = TAU / m.per, q = r.clock * w + o.fase, c = Math.cos(q), n = Math.sin(q); m.x = o.x + o.rx * c; m.y = o.y + o.ry * n; m.vx = -o.rx * n * w; m.vy = o.ry * c * w; m.a = Math.atan2(m.vy, m.vx); m.roll = q * 9; continue; }
    const w = TAU / m.per, k = .5 - .5 * Math.cos(r.clock * w), v = .5 * Math.sin(r.clock * w) * w * m.len;
    m.x = lerp(m.a[0], m.b[0], k); m.y = lerp(m.a[1], m.b[1], k); m.vx = m.ux * v; m.vy = m.uy * v; m.roll = k * m.len / m.r;
  }
  const F = T.def.formigas;
  for (const a of r.ants) {
    a.k = (a.k + dt / F.per) % 1; a.x = lerp(F.a[0], F.b[0], a.k) + Math.sin(a.k * 20) * 9; a.y = lerp(F.a[1], F.b[1], a.k); a.a = Math.atan2(F.b[1] - F.a[1], F.b[0] - F.a[0]) + Math.cos(a.k * 20) * .3;
    if (a.jump > 0) a.jump -= dt; a.hop = a.jump > 0 ? Math.sin(a.jump / .6 * Math.PI) : 0; a.fade = clamp(Math.min(a.k, 1 - a.k) * 12, 0, 1);
    for (const c of r.cars) if (a.jump <= 0 && alive(c) && c.h < 15 && Math.hypot(c.x - a.x, c.y - a.y) < 30) { a.jump = .6; if (!c.big && c.boost <= 0) { c.vx *= .75; c.vy *= .75; } }
  }
  if (!dt) return;
  for (const c of r.cars) stepCar(c, dt);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = r.cars[i], b = r.cars[j]; if (!alive(a) || !alive(b) || Math.abs(a.h - b.h) > 25) continue;
    const R = RAIO * (a.size + b.size), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d >= R) continue;
    const nx = dx / d, ny = dy / d, ma = a.ch.peso * (a.big > 0 ? 6 : 1), mb = b.ch.peso * (b.big > 0 ? 6 : 1), k = mb / (ma + mb), o = R - d;
    a.x -= nx * o * k; a.y -= ny * o * k; b.x += nx * o * (1 - k); b.y += ny * o * (1 - k);
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn < 0) { const J = -1.4 * vn; a.vx -= nx * J * k; a.vy -= ny * J * k; b.vx += nx * J * (1 - k); b.vy += ny * J * (1 - k); if (vn < -70 && (a.me || b.me) && a.bump <= 0) { a.bump = .25; Sound.fx('choque'); } }
    if (a.big > 0 && !b.big) hit(b); if (b.big > 0 && !a.big) hit(a);
  }
  for (const b of r.boxes) {
    if (b.off > 0) { b.off -= dt; continue; }
    for (const c of r.cars) if (!c.item && !c.end && alive(c) && Math.hypot(b.x - c.x, b.y - c.y) < 40 * Math.max(1, c.size * .8)) { b.off = 4.5; givePower(c); burst(b.x, b.y, '#ffc531', 9); if (c.me) { Sound.fx('apanha'); say(PODERES[c.item].nome, 1); } break; }
  }
  for (const o of r.oils) { o.t -= dt; o.safe -= dt; for (const c of r.cars) if (alive(c) && !c.end && c.h < 15 && (c !== o.own || o.safe < 0) && Math.hypot(o.x - c.x, o.y - c.y) < o.r + 8 && !c.big && c.inv <= 0) { hit(c); o.t = Math.min(o.t, .15); } }
  for (const p of r.peas) {
    p.t -= dt; let best = null, bd = 320;
    const v = Math.hypot(p.vx, p.vy);
    for (const c of r.cars) { if (c === p.own || !alive(c)) continue; const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy); if (d < RAIO * c.size + 9) { hit(c); p.t = 0; burst(p.x, p.y, '#8edb4d', 6); } else if (d < bd && (dx * p.vx + dy * p.vy) / (d * v) > .6) { best = c; bd = d; } }
    if (best) { const a = Math.atan2(p.vy, p.vx), n = a + clamp(angDiff(Math.atan2(best.y - p.y, best.x - p.x), a), -4 * dt, 4 * dt); p.vx = Math.cos(n) * v; p.vy = Math.sin(n) * v; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    for (const o of T.def.solidos) if (o.x2 === undefined && Math.hypot(o.x - p.x, o.y - p.y) < o.r + 7) p.t = 0;
  }
  for (const p of r.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; }
  for (const s of r.skids) s[3] -= dt;
  const keep = o => o.t > 0; r.oils = r.oils.filter(keep); r.peas = r.peas.filter(keep); r.parts = r.parts.filter(keep); r.skids = r.skids.filter(s => s[3] > 0).slice(-300);
  if (r.demo) { for (const c of r.cars) c.end = 0; if (r.cars.every(c => c.lap > 40)) newRace(true); }
  if (r.done && (r.endT -= dt) < 0) { r.done = 0; results(); }
}
function finish() {
  const pos = rank().findIndex(c => c.me), me = race.cars.find(c => c.me);
  race.done = 1; race.endT = 2; race.pos = pos; race.time = me.end; const old = save.rec[T.def.id]; race.record = !old || me.end < old;
  if (race.record) save.rec[T.def.id] = me.end;
  store();
  say(pos === 0 ? 'Ganhaste!' : (pos + 1) + 'º lugar', 2); Sound.fx(pos < 2 ? 'vitoria' : 'fim'); $('comandos').hidden = true;
}
let sayT = 0;
function say(txt, t) { if (race.demo) return; const e = $('aviso'); if (e.textContent !== txt) { e.textContent = txt; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } sayT = t; }

/* ---------- desenho ---------- */
// No iPhone, o jogo instalado recebe uma altura mais curta do que o ecrã (falta-lhe a barra do relógio).
function fit() {
  const inst = navigator.standalone === true, a = Math.min(window.screen.width, window.screen.height), b = Math.max(window.screen.width, window.screen.height), full = innerWidth > innerHeight ? a : b, gap = full - innerHeight;
  document.body.style.height = inst && gap > 0 && gap < 80 ? full + 'px' : '';
}
function resize() { fit(); const b = document.body.getBoundingClientRect(); box.W = b.width; box.H = b.height; View.size(b.width, b.height, quality); }
// Se o telemóvel não aguentar, baixa a resolução em vez de ficar aos soluços.
let quality = 2, slow = 0, seen = 0;
function watch(ms) { if (ms > 90) return; seen++; slow += ms > 24 ? 1 : 0; if (seen >= 120) { if (slow > 50 && quality > 1.25) { quality -= .35; resize(); } seen = slow = 0; } }

/* mapa */
const mapCv = $('mapa'), mg = mapCv.getContext('2d'), MS = 2;
const dot = (x, y, r, f) => { mg.fillStyle = f; mg.beginPath(); mg.arc(x, y, r, 0, TAU); mg.fill(); };
function drawMap() {
  const s = 110 / T.def.w; mg.setTransform(MS, 0, 0, MS, 0, 0); mg.clearRect(0, 0, 120, 84); mg.translate(5, 5);
  mg.lineJoin = 'round'; for (const [w, c] of [[9, 'rgba(31,42,86,.75)'], [5, '#fff6e3']]) { mg.lineWidth = w; mg.strokeStyle = c; mg.beginPath(); for (let i = 0; i < T.N; i += 8) mg.lineTo(T.pts[i].x * s, T.pts[i].y * s); mg.closePath(); mg.stroke(); }
  for (const c of race.cars) if (!c.me) dot(c.x * s, c.y * s, 3.4, c.ch.carro);
  const m = race.cars.find(c => c.me); if (m) { dot(m.x * s, m.y * s, 5.8, '#fff'); dot(m.x * s, m.y * s, 4, m.ch.carro); }
}
const fmt = t => { const m = Math.floor(t / 60), s = (t % 60).toFixed(1).padStart(4, '0'); return m + ':' + s.replace('.', ','); };
let shown = null;
function hud() {
  const me = race.cars.find(c => c.me); if (!me) return;
  $('pos').textContent = (me.end ? race.pos + 1 : rank().indexOf(me) + 1) + 'º'; $('volta').textContent = clamp(me.lap + 1, 1, T.def.voltas) + '/' + T.def.voltas;
  if (shown !== me.item) { shown = me.item; const b = $('poder'), g = $('poderCv').getContext('2d'); b.classList.toggle('cheio', !!shown); b.setAttribute('aria-label', shown ? 'Usar ' + PODERES[shown].nome : 'Sem poder'); g.clearRect(0, 0, 192, 192); if (shown) g.drawImage(View.icon(shown), 0, 0); }
  drawMap();
}

/* ---------- ciclo ---------- */
let last = 0, acc = 0, prev = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (!box.W) return;
  if (screen === 'escolha') return View.showroom(dt);
  if (!race || (screen === 'definicoes')) return;
  if (!paused) { acc += dt; const h = 1 / 60; while (acc >= h) { stepWorld(h); acc -= h; } }
  const me = race.cars.find(c => c.me); shake = Math.max(0, shake - dt * 1.6);
  View.draw(race, paused ? 0 : dt, race.demo ? 'titulo' : atras() ? 'tras' : 'corrida', me || rank()[0], calm.matches ? 0 : shake);
  if (screen === 'corrida' && !paused && !document.hidden) watch(now - prev); prev = now;
  if (sayT > 0 && !paused && (sayT -= dt) <= 0) $('aviso').textContent = '';
  if (me) hud();
  Sound.engine(me ? Math.hypot(me.vx, me.vy) : 0, me && me.slide || 0, me && me.gas && race.count <= 0, !!me && !paused && screen === 'corrida' && me.fall <= 0);
}

/* ---------- ecrãs ---------- */
function show(id) {
  screen = id; document.body.classList.toggle('tres', id === 'escolha' || !!race); for (const s of document.querySelectorAll('.ecra')) s.hidden = s.id !== id;
  $('hud').hidden = id !== 'corrida' && id !== 'pausa'; $('comandos').hidden = id !== 'corrida';
  document.body.classList.toggle('a-correr', id === 'corrida');
}
function toMenu() { paused = false; Sound.music('menu'); Sound.rate(1); $('aviso').textContent = ''; sayT = 0; race = null; Sound.engine(0, 0, false, false); show('titulo'); }
// As músicas rodam: cada pista que começa leva a seguinte. Recomeçar a mesma pista não muda.
const MUSICAS = ['corrida', 'quarto', 'ondas'];
function startTrack() { save.faixa = (save.faixa + 1) % MUSICAS.length; store(); Sound.music(MUSICAS[save.faixa]); start(); }
function startCup() {
  const me = PERSONAGENS.find(p => p.id === save.quem) || PERSONAGENS[0];
  taca = { i: 0, pontos: {}, lugares: [], rivais: PERSONAGENS.filter(p => p !== me).sort(() => Math.random() - .5).slice(0, 3) };
  startTrack();
}
function next() { const l = prontas(circ); if (taca.i + 1 < l.length) { taca.i++; cups(true); } else if (l.length > 1) podium(); else startCup(); }
const breathe = () => new Promise(ok => { const t = setTimeout(ok, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 0)); });
let loading = false;
async function start() {
  const def = prontas(circ)[taca.i], p = circ.pistas.find(q => q.def === def); if (loading) return;
  if (!T || T.def !== def) { // a pista só se monta quando é escolhida
    loading = true; releaseAll(); const e = $('montar'); $('montarImg').src = 'img/' + p.img + '.jpg'; $('montarNome').textContent = p.nome; e.hidden = false; const bar = v => { $('montarBarra').firstChild.style.transform = 'scaleX(' + v + ')'; };
    try { bar(.15); await breathe(); View.icons(); bar(.35); await breathe(); loadTrack(def); bar(.8); await breathe(); newRace(false); resize(); View.draw(race, 0, atras() ? 'tras' : 'corrida', race.cars.find(c => c.me), 0); bar(1); await breathe(); }
    catch (x) { console.error(x); T = null; race = null; e.hidden = true; loading = false; $('falha').hidden = false; return; }
    e.hidden = true; loading = false;
  }
  paused = false; releaseAll(); $('aviso').textContent = ''; Sound.rate(1); Sound.music(MUSICAS[save.faixa]); shown = undefined; $('dicas').hidden = false; newRace(false); $('dica1').textContent = atras() ? 'Vira para os lados' : 'Aponta para onde queres ir'; show('corrida'); acc = 0; last = performance.now(); }
function pause() { if (screen !== 'corrida') return; if (race.done) return; paused = true; releaseAll(); $('btVista').hidden = !T.def.pov; $('btVista').textContent = atras() ? 'Ver de cima' : 'Ver de trás do carro'; show('pausa'); }
function resume() { paused = false; show('corrida'); last = performance.now(); acc = 0; }
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
const faceCanvas = (ch, px) => View.face(ch, px);
function results() {
  const order = rank(), pos = race.pos;
  // quem ainda não chegou fica pela ordem em que ia
  order.splice(order.findIndex(c => c.me), 1); order.splice(pos, 0, race.cars.find(c => c.me));
  $('resTitulo').textContent = ['Primeiro lugar!', 'Segundo lugar!', 'Terceiro lugar!', 'Quarto lugar'][pos];
  $('resTempo').textContent = 'Tempo ' + fmt(race.time) + (race.record ? ', o teu novo recorde' : '. Recorde ' + fmt(save.rec[T.def.id]));
  const l = prontas(circ), many = l.length > 1;
  order.forEach((c, i) => { taca.pontos[c.ch.id] = (taca.pontos[c.ch.id] || 0) + PONTOS[i]; });
  taca.lugares[taca.i] = pos + 1; const mine = taca.pontos[save.quem]; if (taca.i === l.length - 1) { save.taca[circ.id] = Math.max(save.taca[circ.id] || 0, mine); store(); }
  $('btOutra').textContent = taca.i < l.length - 1 ? 'Próxima pista' : many ? 'Ver quem ganhou' : 'Correr outra vez';
  const soon = circ.pistas.find(p => !p.def); $('resNota').textContent = soon && taca.i === l.length - 1 ? 'A pista seguinte, ' + soon.nome.toLowerCase() + ', ainda não está feita.' : '';
  const ol = $('resLista'); ol.textContent = '';
  order.forEach((c, i) => { const li = el('li', c.me ? 'eu' : ''); li.append(el('b', '', (i + 1) + 'º'), faceCanvas(c.ch, 40), el('span', '', c.nome), el('strong', '', '+' + PONTOS[i] + (many ? ' = ' + taca.pontos[c.ch.id] : ''))); ol.append(li); });
  Sound.rate(1); Sound.music('menu'); show('resultado');
}
function podium() {
  const order = rank().map(c => ({ c, p: taca.pontos[c.ch.id] })).sort((a, b) => b.p - a.p), i = order.findIndex(o => o.c.me);
  $('resTitulo').textContent = i === 0 ? 'Ganhaste o circuito ' + circ.nome + '!' : 'Ficaste em ' + (i + 1) + 'º no circuito ' + circ.nome;
  $('resTempo').textContent = 'Pontos somados das ' + prontas(circ).length + ' pistas.';
  const ol = $('resLista'); ol.textContent = '';
  order.forEach((o, n) => { const li = el('li', o.c.me ? 'eu' : ''); li.append(el('b', '', (n + 1) + 'º'), faceCanvas(o.c.ch, 40), el('span', '', o.c.nome), el('strong', '', String(o.p))); ol.append(li); });
  $('btOutra').textContent = 'Correr outra vez'; taca.fim = true; Sound.fx(i < 2 ? 'vitoria' : 'fim');
}
function buildPick() {
  const w = $('lista');
  PERSONAGENS.forEach(p => { const b = el('button', 'pessoa'); b.type = 'button'; b.dataset.id = p.id; b.append(faceCanvas(p, 58), el('span', '', p.nome)); b.onclick = () => { save.quem = p.id; store(); Sound.fx('clique'); pick(); }; w.append(b); });
  pick();
}
function pick() {
  const p = PERSONAGENS.find(q => q.id === save.quem) || PERSONAGENS[0];
  for (const b of $('lista').children) b.setAttribute('aria-pressed', b.dataset.id === p.id);
  $('lema').textContent = p.lema; $('nome').placeholder = p.nome;
  const bar = (id, v, a, b) => $(id).style.setProperty('--v', lerp(.25, 1, clamp((v - a) / (b - a), 0, 1)));
  bar('bVel', p.vel, .98, 1.03); bar('bCurva', p.curva, .96, 1.1); bar('bPeso', p.peso, .85, 1.6);
}
// Mostra o circuito inteiro: a pista que vem a seguir em grande e as 5 por ordem.
// "meio" é a passagem entre pistas, com os lugares já conseguidos.
function cups(meio) {
  const i = meio ? taca.i : 0, p = circ.pistas[i], d = p.def, nav = $('circuitos'), ol = $('percurso');
  nav.hidden = !!meio; nav.textContent = '';
  for (const c of CIRCUITOS) { const s = el('li', c === circ ? 'este' : '', c.nome); if (!prontas(c).length) s.append(el('small', '', 'Em breve')); nav.append(s); }
  $('tacaTitulo').textContent = meio ? 'A seguir' : 'Circuito ' + circ.nome;
  $('tacaPontos').textContent = meio ? 'Tens ' + taca.pontos[save.quem] + ' pontos' : save.taca[circ.id] ? 'O teu melhor: ' + save.taca[circ.id] + ' pontos' : 'Os pontos das 5 pistas contam';
  $('heroi').src = 'img/' + p.img + '.jpg'; $('heroiNome').textContent = p.nome; $('heroiInfo').textContent = 'Pista ' + (i + 1) + ' de ' + circ.pistas.length + ', ' + d.voltas + ' voltas' + (save.rec[d.id] ? '. Recorde ' + fmt(save.rec[d.id]) : '');
  ol.textContent = '';
  circ.pistas.forEach((q, n) => {
    const st = n < i ? 'feita' : n === i ? 'agora' : q.def ? 'depois' : 'breve', li = el('li', st), im = el('img'); im.src = 'img/' + q.img + '.jpg'; im.alt = ''; const f = el('div'); f.append(im, el('b', '', String(n + 1)));
    li.append(f, el('span', '', q.nome), el('small', '', { feita: taca && taca.lugares[n] ? taca.lugares[n] + 'º lugar' : '', agora: 'Agora', depois: 'A seguir', breve: 'Em breve' }[st])); if (st === 'agora') li.setAttribute('aria-current', 'step'); ol.append(li);
  });
  $('btTacasVoltar').textContent = meio ? 'Sair' : 'Voltar'; $('btCorrer').onclick = () => { Sound.init(); Sound.fx('clique'); meio ? startTrack() : startCup(); };
  Sound.need(MUSICAS[(save.faixa + 1) % MUSICAS.length]);
  $('tacas').dataset.meio = meio ? 1 : ''; show('tacas'); $('tacas').scrollTop = 0; const a = ol.querySelector('.agora'); ol.scrollLeft = a.offsetLeft - ol.offsetLeft - 30;
}

/* ---------- controlos ---------- */
const pad = $('comandos'), stick = $('stick'), knob = $('knob'), REACH = 56;
let joy = null; const pedals = new Set();
function sync() { $('pedal').classList.toggle('on', input.gas || input.kg); stick.classList.toggle('on', input.on); }
function restStick() { joy = null; input.on = false; stick.style.transform = knob.style.transform = ''; }
function releaseAll() { pedals.clear(); input.gas = input.kl = input.kr = input.kg = input.kb = false; restStick(); sync(); }
function moveStick(e) {
  let dx = e.clientX - joy.x, dy = e.clientY - joy.y; const d = Math.hypot(dx, dy);
  if (d > REACH) { const k = (d - REACH) / d; joy.x += dx * k; joy.y += dy * k; dx *= REACH / d; dy *= REACH / d; } // a base segue o polegar
  const b = joy.home; stick.style.transform = `translate(${joy.x - b.x}px,${joy.y - b.y}px)`; knob.style.transform = `translate(${dx}px,${dy}px)`;
  input.on = d > 12; if (input.on) { input.jx = dx; input.jy = dy; }
}
const stickSide = x => (x < innerWidth / 2) !== save.trocar;
pad.addEventListener('pointerdown', e => {
  e.preventDefault(); Sound.init(); if (e.button > 0) return;
  if (e.target.closest('#poder')) { const me = race.cars.find(c => c.me); if (me && !me.end) usePower(me); return; }
  if (e.target.closest('#btPausa')) { pause(); return; }
  try { pad.setPointerCapture(e.pointerId); } catch {}
  if (stickSide(e.clientX)) { if (joy) return; restStick(); const b = stick.getBoundingClientRect(); joy = { id: e.pointerId, x: e.clientX, y: e.clientY, home: { x: b.x + b.width / 2, y: b.y + b.height / 2 } }; moveStick(e); }
  else { pedals.add(e.pointerId); input.gas = true; }
  sync();
});
pad.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) { moveStick(e); sync(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (joy && joy.id === e.pointerId) restStick(); if (pedals.delete(e.pointerId)) input.gas = pedals.size > 0; sync(); });
// Um toque com teclado ou VoiceOver chega como click sem ponteiro.
$('poder').addEventListener('click', e => { if (e.detail === 0) { const me = race.cars.find(c => c.me); if (me && !me.end) usePower(me); } });
$('btPausa').addEventListener('click', e => { if (e.detail === 0) pause(); });
// A correr, nenhum toque pode chegar à página: nem arrastar, nem ampliar com dois dedos, nem toque duplo.
// Fora da corrida deixa-se deslizar os menus com um dedo, mas nunca ampliar.
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(n, e => { if (e.cancelable && (screen === 'corrida' || (e.touches.length > 1 && n !== 'touchend'))) e.preventDefault(); }, { passive: false, capture: true });
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!e.target.closest || !e.target.closest('input')) e.preventDefault(); }, { passive: false });
addEventListener('scroll', () => { if (screen === 'corrida' && (scrollX || scrollY)) scrollTo(0, 0); });
const keys = { ArrowLeft: 'kl', KeyA: 'kl', ArrowRight: 'kr', KeyD: 'kr', ArrowUp: 'kg', KeyW: 'kg', ArrowDown: 'kb', KeyS: 'kb' };
addEventListener('keydown', e => {
  if (screen === 'pausa' && e.code === 'Escape') return resume();
  if (screen !== 'corrida') return;
  if (keys[e.code]) { input[keys[e.code]] = true; sync(); e.preventDefault(); }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { const me = race.cars.find(c => c.me); if (me && !me.end) usePower(me); } }
  if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => { if (keys[e.code]) { input[keys[e.code]] = false; sync(); } if (e.code === 'Space' && screen === 'corrida') e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.suspend(); } else if (Sound.state !== 'none') Sound.init(); });
// O iOS só deixa haver som depois de um toque.
for (const n of ['pointerup', 'touchend', 'keydown']) addEventListener(n, () => Sound.init(), { passive: true });

const go = (id, f) => $(id).addEventListener('click', () => { Sound.init(); Sound.fx('clique'); f(); });
go('btJogar', () => show('escolha')); go('btDef', () => { show('definicoes'); updateUi(); }); go('btEscVoltar', () => show('titulo'));
$('formNome').addEventListener('submit', e => { e.preventDefault(); save.nome = $('nome').value.trim().slice(0, 12); store(); $('nome').blur(); Sound.fx('clique'); cups(); });
go('btTacasVoltar', () => $('tacas').dataset.meio ? toMenu() : show('escolha')); go('btContinuar', resume); go('btReiniciar', start); go('btSair', toMenu); go('btVista', () => { save.visao = atras() ? 'cima' : 'tras'; $('visao').checked = atras(); store(); $('dica1').textContent = atras() ? 'Vira para os lados' : 'Aponta para onde queres ir'; $('btVista').textContent = atras() ? 'Ver de cima' : 'Ver de trás do carro'; }); go('btOutra', () => taca.fim ? startCup() : next()); go('btMenu', toMenu); go('btDefVoltar', () => show('titulo'));
$('musica').checked = save.musica; $('efeitos').checked = save.efeitos; $('nome').value = save.nome;
$('musica').onchange = e => { save.musica = Sound.on.music = e.target.checked; Sound.apply(); store(); };
const side = () => document.body.classList.toggle('trocado', save.trocar); side();
$('visao').checked = save.visao === 'tras'; $('visao').onchange = e => { save.visao = e.target.checked ? 'tras' : 'cima'; store(); };
for (const k of ['ajuda', 'trocar']) { $(k).checked = save[k]; $(k).onchange = e => { save[k] = e.target.checked; store(); side(); }; }
$('efeitos').onchange = e => { save.efeitos = Sound.on.fx = e.target.checked; Sound.apply(); store(); };

/* ---------- atualizações ---------- */
let reg = null, wantReload = false;
let canSW = false; try { canSW = !!navigator.serviceWorker; } catch {}
const upd = $('btAtualizar'), updMsg = $('updMsg');
function updateUi() {
  $('versao').textContent = 'Versão ' + VERSION; $('instalar').hidden = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!canSW) { upd.disabled = true; updMsg.textContent = 'Isto é uma prévia. As atualizações funcionam na versão instalada.'; return; }
  const w = reg && reg.waiting; upd.textContent = w ? 'Atualizar agora' : 'Procurar atualizações'; if (w) updMsg.textContent = 'Há uma versão nova pronta.'; $('novo').hidden = !w;
}
upd.onclick = async () => {
  if (reg && reg.waiting) { wantReload = true; reg.waiting.postMessage('atualizar'); updMsg.textContent = 'A atualizar…'; return; }
  upd.disabled = true; updMsg.textContent = 'A procurar…';
  try {
    if (!reg) reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    await reg.update(); const w = reg.installing;
    if (w) await new Promise((ok, no) => { const f = () => w.state === 'installed' || w.state === 'activated' ? ok() : w.state === 'redundant' ? no() : 0; w.addEventListener('statechange', f); f(); });
    updMsg.textContent = reg.waiting ? '' : 'Já tens a versão mais recente.';
  } catch { updMsg.textContent = 'Não consegui procurar. Vê se tens internet e tenta outra vez.'; }
  upd.disabled = false; updateUi();
};
// Só depois de o menu estar pronto, para não disputar a rede com o arranque.
function offline() { if (!canSW) return;   navigator.serviceWorker.addEventListener('controllerchange', () => { if (wantReload) location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    reg = r; updateUi(); r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && !upd.disabled) updateUi(); }); });
  }).catch(() => { canSW = false; updateUi(); });
}

/* ---------- arranque ---------- */
document.title = GAME_NAME; { const [a, ...b] = GAME_NAME.split(' '); $('logo').append(el('span', '', a), ' ', el('span', '', b.join(' '))); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
// Cada passo cede a vez ao ecrã, para a barra andar enquanto se prepara o menu.
(async () => {
  await Promise.race([document.fonts.load('900 40px Rubik').catch(() => {}), new Promise(ok => setTimeout(ok, 3000))]);
  const steps = [...View.boot(canvas), ['A chamar os pilotos…', () => { buildPick(); resize(); updateUi(); show('titulo'); }]];
  for (let i = 0; i < steps.length; i++) { progress(.45 + .55 * i / steps.length, steps[i][0]); await breathe(); steps[i][1](); }
  progress(1, 'Partida!'); await breathe(); document.body.classList.add('pronto'); requestAnimationFrame(frame);
  setTimeout(() => { $('splash').remove(); Sound.more(); offline(); }, 600);
})().catch(e => { console.error(e); $('falha').hidden = false; $('splash').hidden = true; });
