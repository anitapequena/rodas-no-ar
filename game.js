'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const PONTOS = [10, 6, 3, 1], BASE = 375, RAIO = 21;
const KEY = 'rodas-no-ar';
const save = Object.assign({ nome: '', quem: 'faisca', visao: 'tras', nivel: 'normal', trocar: false, circ: 'casa', musica: true, efeitos: true, modo: 'livre', rec: {}, taca: {}, faixa: -1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
if (!['facil', 'normal', 'avancado'].includes(save.nivel)) save.nivel = 'normal';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
Sound.on.music = save.musica; Sound.on.fx = save.efeitos;

let T = null, circ = CIRCUITOS.find(c => c.id === save.circ) || CIRCUITOS[0], taca = null, race = null, paused = false, screen = 'titulo', shake = 0;
const input = { on: false, jx: 0, jy: 0, gas: false, kl: false, kr: false, kg: false, kb: false };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = $('jogo'), box = { W: 0, H: 0 };
// há pistas feitas para se ver por dentro: começam sempre de trás, e a escolha feita na pausa vale só para elas
let vistaDentro = 'tras';
// a vista de trás passou a ser a de origem: muda-se uma vez a quem já jogava, e depois manda a escolha de cada um
if (!save.vista2) { save.vista2 = true; save.visao = 'tras'; }
const secreto = () => !!(T && T.def.castelo); // o nível secreto só se joga com a vista de trás
const pistasLivres = c => c.secreta && save.visao === 'tras' ? [...c.pistas, c.secreta] : c.pistas;
const atras = () => secreto() || (T && T.def.paredes ? vistaDentro : save.visao) === 'tras';
// Os comandos são iguais em todos os níveis; o que muda com a dificuldade está em niveis.js.
const AJUDA = .5, VIRA = 2.7, FORA = .7, TOMBO = .85;
const nv = () => Multi.on ? Multi.nivel : save.nivel, nivel = () => NIVEIS[nv()], revisao = d => d.rev || (nv() === 'normal' ? 2 : 3), recId = d => d.id + '-' + revisao(d) + '-' + nv(), tacaId = c => c.id + '-' + revisao(c) + '-' + save.nivel;
let treino = null; // { i, solto }: a repetir a pista i; solto é o modo livre, sem circuito a meio
const pistaAtual = () => treino ? treino.i : taca ? taca.i : 0;
function loadTrack(def) { if (T && T.def === def) return; T = buildTrack(def); View.load(T); }

/* ---------- corrida ---------- */
function newRace(demo) {
  const me = PERSONAGENS.find(p => p.id === save.quem) || PERSONAGENS[0];
  // os adversários são os mesmos do princípio ao fim do circuito
  const others = !demo && taca && !(treino && treino.solto) ? taca.rivais : PERSONAGENS.filter(p => p !== me).sort(() => Math.random() - .5).slice(0, 3);
  const relogio = !demo && !Multi.on && save.nivel === 'avancado', volta = T.L / RITMO;
  const multi = !demo && Multi.on ? Multi.grelha : null, grid = multi ? multi.map(g => g.ch) : demo ? [me, ...others] : [...others, me];
  race = {
    demo, t: 0, count: demo ? 0 : 3.6, beep: 4, done: 0, endT: 0, parts: [], skids: [], peas: [], oils: [],
    cars: grid.map((ch, i) => {
      const prog = -70 - i * 62, p = T.at(prog, i % 2 ? 42 : -42);
      const eu = multi ? multi[i].eu : !demo && ch === me;
      return { ch, me: eu, gente: eu, rem: false, nome: multi ? nomeDe(ch, multi[i].nome) : eu ? (save.nome || ch.nome) : ch.nome, x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, steer: 0, prog, cut: null,
        spin: 0, boost: 0, shield: 0, big: 0, size: 1, rocket: 0, slow: 0, small: 0, magnet: 0, fizz: 0, rain: 0, ice: 0, goo: 0, flat: 0, ink: 0, carpet: 0, ghost: 0, orbs: 0, glide: 0, pw: null, got: 0, base: 0, onR: false, sx: 0, fall: 0, inv: 0, lost: 0, h: 0, vh: 0, pitch: 0, air: false, stuck: 0, slip: 0, wrong: 0, bump: 0, end: 0, lap: 0,
        seed: Math.random() * 99, want: -1, decided: -1, pace: 1, skill: [.925, .9, .875, .9][i] };
    }),
    boxes: T.def.caixas.flatMap((f, n) => [-50, 0, 50].map((l, i) => ({ ...T.at(f * T.L, l), off: 0, pop: 0, rel: relogio && n % 2 === 0 && i === (n / 2 + 1) % 3 }))),
    tempo: relogio ? volta * 1.06 + 4 : null, volta, mais: 0,
    bichos: T.bichos.map((_, i) => ({ esp: 1 + i * .7, arma: 0, gesto: 0, alvo: 0 })),
    movers: T.movers.map(m => { if (m.orbita) return { ...m, x: 0, y: 0, vx: 0, vy: 0, roll: 0, a: 0 }; const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], len = Math.hypot(dx, dy); return { ...m, len, ux: dx / len, uy: dy / len, x: m.a[0], y: m.a[1], vx: 0, vy: 0, roll: 0 }; }),
    ants: Array.from({ length: T.def.formigas ? T.def.formigas.n : 0 }, (_, i) => ({ k: i / T.def.formigas.n, x: 0, y: 0, a: 0, hop: 0, jump: 0 })),
  };
  if (multi) Multi.nova(race);
  stepWorld(0);
}
const FESTA = ['#ffc531', '#e8301c', '#2fa03c', '#0f86d6', '#ff6fb5'], PRESSA = 1.15, RITMO = 300 * PRESSA; // PRESSA: o relógio dos carros anda mais depressa do que o do mundo; assim aceleram todos por igual e as curvas e os saltos ficam iguais
const alive = c => c.fall <= 0;
// Conta quem apanhou quem: [o que se diz do outro, o que te apanhou a ti, se foi a tua própria armadilha]
const PARTIDA = {
  pato: ['pisou o teu pato!', 'um pato', 'Pisaste o teu próprio pato!'], azeite: ['escorregou no teu azeite!', 'azeite', 'Escorregaste no teu próprio azeite!'], ervilhas: ['levou com as tuas ervilhas!', 'ervilhas'],
  berlindes: ['bateu nos teus berlindes!', 'berlindes'], buzina: ['levou com a tua buzina!', 'a buzina'], gigante: ['levou um encontrão teu!', 'um encontrão'],
};
let feitoT = 0;
function recado(txt, clarao) { // frase no ecrã, com um clarão se for preciso
  const e = $('feito'); e.textContent = txt; e.className = ''; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; feitoT = 2.6; Sound.fx('volta', .6);
  if (clarao) { const c = document.createElement('div'); c.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;z-index:5'; document.body.append(c); c.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' }).onfinish = () => c.remove(); }
}
function conta(vitima, autor, k) {
  if (!autor || (!vitima.me && !autor.me)) return; const p = PARTIDA[k], e = $('feito'), mau = vitima.me;
  e.textContent = vitima === autor ? fala(p[2]) : mau ? fala('{0} apanhou-te com {1}!', autor.nome, fala(p[1])) : vitima.nome + ' ' + fala(p[0]); e.className = mau ? 'mau' : ''; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; feitoT = 2.6; if (!mau) Sound.fx('volta', .6);
}
function hit(c, autor, como) {
  if (Multi.segue() || c.inv > 0 || c.big > 0 || c.rocket > 0 || c.ghost > 0 || c.spin > 0 || !alive(c)) return;
  Multi.diz(['hit', qual(c), qual(autor), como, c.shield > 0]); derruba(c, autor, como);
}
const qual = c => race.cars.indexOf(c);
function derruba(c, autor, como) {
  if (c.shield > 0) { c.shield = 0; c.inv = .6; burst(c.x, c.y, '#9be3ff', 12); if (c.me) Sound.fx('bolha'); return; }
  if (!race.demo) conta(c, autor, como); c.spin = .95 * (c.gente ? TOMBO : 1); c.inv = c.spin + 1; burst(c.x, c.y, '#fff3c4', 8); if (c.me) { Sound.fx('piao'); shake = .5; }
}
function burst(x, y, col, n, sp = 150, up = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); race.parts.push({ up, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, col, t: .5 + Math.random() * .3 }); } if (race.parts.length > 220) race.parts.splice(0, race.parts.length - 220); }
function respawn(c, calado) {
  if (!calado && race && !c.rem) Multi.diz(['volta', qual(c)]);
  const p = T.at(c.prog);
  Object.assign(c, { x: p.x, y: p.y, a: p.a, vx: p.tx * 120, vy: p.ty * 120, spin: 0, boost: 0, rocket: 0, glide: 0, voa: false, imp: 0, onR: false, sx: 0, lost: 0, stuck: 0, h: p.e, base: p.e, vh: 0, air: false, ice: 0, inv: 1.8, cut: null, want: -1, fall: 0 });
}
function rank() { return [...race.cars].sort((a, b) => (a.end || 1e9) - (b.end || 1e9) || b.prog - a.prog); }

// Os presentes atuam logo que se apanham. Quem vai atrás recebe coisas melhores e nunca sai um que não servisse de nada.
const SORTE = { // pesos do 1.º ao 4.º lugar; quem vai em primeiro recebe sobretudo confetes e armadilhas, nunca o que faz andar mais depressa
  pimenta: [0, 3, 5, 7], bolha: [2, 2, 1, 1], azeite: [5, 2, 1, 0], fermento: [0, 2, 3, 4], ervilhas: [0, 4, 4, 2],
  mola: [0, 3, 4, 4], iman: [0, 4, 4, 4], despertador: [0, 2, 3, 4], pocao: [0, 2, 3, 3], troca: [0, 1, 2, 2],
  gasosa: [0, 4, 5, 5], nuvem: [0, 3, 3, 3], fantasma: [0, 2, 2, 2], berlindes: [1, 2, 1, 1], buzina: [1, 2, 2, 1], duplo: [0, 1, 2, 3],
  tapete: [0, 3, 4, 4], gelo: [0, 2, 3, 3], patos: [4, 2, 1, 0], confetes: [7, 0, 0, 0],
};
const RECUPERA = ['pimenta', 'gasosa', 'iman', 'mola', 'fermento', 'duplo', 'tapete']; // saem mais quanto mais longe se vai do primeiro
const AZARES = { cola: 3, pneu: 3, tonto: 2, tinta: 3 }; // só nos níveis normal e avançado
function givePower(c) {
  // quem joga apanha sempre um azar de vez em quando, nunca dois seguidos
  c.boas = (c.boas || 0) + 1; if (!c.ruim && (Math.random() < nivel().azar * (rank()[0] === c ? 1.8 : 1) || (c.gente && c.boas > nivel().paciencia))) { c.boas = 0; return azar(c); } c.ruim = false;
  const order = rank(), pos = order.indexOf(c), front = order[pos - 1], gap = front ? front.prog - c.prog : 1e9, behind = order[pos + 1], w = {};
  for (const k in SORTE) w[k] = SORTE[k][pos];
  if (gap > 1000) w.ervilhas = 0; if (gap > 1500 || gap < 60 || (front && (front.end || !alive(front) || front.rocket > 0 || front.cut !== null)) || c.cut !== null) w.troca = 0; if (gap > 2600) w.iman = 0;
  if (front && front.end) w.ervilhas = w.iman = w.pocao = w.nuvem = 0; if (order[0].end || order[0].ice > 0) w.gelo = 0; if (!behind || c.prog - behind.prog > 1400) w.azeite *= .3;
  if (!c.gente) { w.troca = 0; w.despertador *= nv() === 'facil' ? 0 : .4; w.pocao *= nv() === 'facil' ? .2 : .6; w.pimenta *= .6; w.nuvem *= nv() === 'facil' ? .2 : .6; w.duplo *= .5; w.gelo *= nv() === 'facil' ? .2 : .5; }
  if (!race.cars.some(o => o !== c && !o.end && alive(o) && Math.hypot(o.x - c.x, o.y - c.y) < 300)) w.buzina = 0;
  if (pos) { const longe = 1 + clamp((order[0].prog - c.prog) / 1200, 0, 1.5); for (const k of RECUPERA) w[k] *= longe; }
  if (c.last) w[c.last] *= .25;
  let n = Math.random() * Object.values(w).reduce((a, b) => a + b), k = 'bolha'; for (const q in w) if ((n -= w[q]) < 0) { k = q; break; }
  const par = k === 'duplo' ? Math.floor(Math.random() * 8) : k === 'troca' ? qual(front) : null; Multi.diz(['poder', qual(c), k, par]); applyPower(c, k, par);
}
function azar(c) {
  c.ruim = true; c.got = .8; const w = { ...AZARES }; if (!c.gente) w.tinta = 0;
  if (c.shield > 0) { Multi.diz(['salvo', qual(c)]); return salvou(c); }
  let n = Math.random() * Object.values(w).reduce((a, b) => a + b), k = 'cola'; for (const q in w) if ((n -= w[q]) < 0) { k = q; break; }
  Multi.diz(['azar', qual(c), k]); aplicaAzar(c, k);
}
function salvou(c) { c.shield = 0; burst(c.x, c.y, '#9be3ff', 12); if (c.me) { Sound.fx('bolha'); say(fala('A bolha salvou-te!'), 1.2); } }
function aplicaAzar(c, k) {
  const D = PODERES[k].dur; if (k === 'cola') c.goo = D; if (k === 'pneu') c.flat = D; if (k === 'tinta') c.ink = D; if (k === 'tonto' || k === 'banana' || k === 'tubarao') { c.spin = .95 * (k === 'tonto' ? 1 : TOMBO); c.inv = Math.max(c.inv, c.spin + 1); }
  if (BICHADAS.includes(k)) { c.inv = Math.max(c.inv, 1.4); if (k === 'cobra') c.flat = D; if (k === 'croco' || k === 'rugido') c.slow = D; if (k === 'banho') c.rain = D; }
  burst(c.x, c.y, PODERES[k].cor, 14); if (c.me) { c.pw = { k, t: Math.max(3, D), max: Math.max(3, D) }; c.pega = { k, t: 1.2 }; Sound.fx(PODERES[k].som); say(PODERES[k].nome, 1.2); shake = .3; }
}
function maisTempo(c) { race.tempo += 5; race.mais = 1; c.got = .3; c.pega = { k: 'relogio', t: 1.2 }; Sound.fx(PODERES.relogio.som); say(fala('+5 segundos!'), 1); }
// um presente que atinge outro carro
function magoa(o, key, t, k, txt) { if (o.shield > 0) { o.shield = 0; burst(o.x, o.y, '#9be3ff', 12); return; } o[key] = t * (o.gente ? TOMBO * .6 : 1); burst(o.x, o.y, PODERES[k].cor, 12); if (o.me) { Sound.fx('piao'); say(txt, 1); } }
function applyPower(c, k, qualPar) {
  if (c.me) c.pega = { k, t: 1.2 };
  c.last = k; c.got = .8; const cs = Math.cos(c.a), sn = Math.sin(c.a), D = PODERES[k].dur, order = rank(), pos = order.indexOf(c);
  const hurt = (o, key, t, txt) => { if (Multi.papel === 'convidado' && Multi.on || o === c || o.end || !alive(o) || o.rocket > 0) return; Multi.diz(['dano', qual(o), key, t, k, txt, o.shield > 0]); magoa(o, key, t, k, txt); };
  if (k === 'pimenta') { c.rocket = D; c.spin = c.slow = c.small = c.slip = 0; c.want = -1; if (c.me) shake = .35; }
  if (k === 'bolha') c.shield = D;
  if (k === 'confetes') for (const cor of FESTA) burst(c.x, c.y, cor, 9, 300, c.h + 30);
  if (k === 'gasosa') c.fizz = D;
  if (k === 'fantasma') { c.ghost = D; c.spin = c.slip = 0; }
  if (k === 'berlindes') c.orbs = D;
  if (k === 'nuvem' && order[pos - 1]) hurt(order[pos - 1], 'rain', D, fala('Tens uma nuvem em cima!'));
  if (k === 'buzina') { // empurra quem estiver perto para longe
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; race.parts.push({ up: c.h + 10, x: c.x, y: c.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, r: 9, col: i % 2 ? '#ffcf57' : '#fff8e0', t: .6 }); }
    for (const o of race.cars) { const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy) || 1; if (o === c || d > 320 || o.end || o.rocket > 0 || o.big > 0 || o.ghost > 0 || !alive(o)) continue; if (o.shield <= 0 && o.inv <= 0) { const f = o.gente ? 190 : 300; o.vx += dx / d * f; o.vy += dy / d * f; } if (Multi.papel !== 'convidado') hit(o, c, 'buzina'); }
    if (c.me) shake = .5;
  }
  if (k === 'duplo') { const par = [['gasosa', 'berlindes'], ['bolha', 'gasosa'], ['fermento', 'berlindes'], ['pimenta', 'azeite'], ['fantasma', 'gasosa'], ['bolha', 'berlindes'], ['tapete', 'patos'], ['tapete', 'berlindes']][qualPar ?? Math.floor(Math.random() * 8)]; par.forEach(q => applyPower(c, q)); c.last = k; if (c.me) { c.pega = { k, t: 1.2 }; const t = Math.max(3, ...par.map(q => PODERES[q].dur)); c.pw = { k, t, max: t }; Sound.fx('duplo'); c.pw.txt = par.map(q => PODERES[q].nome.replace('!', '')).join(fala(' e ')); say(c.pw.txt + '!', 1.4); } return; }
  if (k === 'fermento') { c.big = D; c.small = 0; }
  if (k === 'iman') c.magnet = D;
  if (k === 'tapete') { c.carpet = D; c.slip = c.goo = c.flat = 0; }
  if (k === 'gelo') hurt(order[0], 'ice', D, fala('Congelaram-te!'));
  if (k === 'patos') for (const [b, l] of [[70, -44], [95, 0], [70, 44]]) race.oils.push({ pato: true, x: c.x - cs * b - sn * l, y: c.y - sn * b + cs * l, h: c.chao ?? c.base, a: c.a + l / 40, r: 24, t: 14, own: c, safe: .9 });
  if (k === 'mola') { c.h = Math.max(c.h, c.base) + 1; c.vh = 330; c.air = true; c.glide = 1.6; burst(c.x, c.y, PODERES[k].cor, 12); }
  if (k === 'azeite') for (const [b, l] of [[70, -34], [100, 30]]) race.oils.push({ x: c.x - cs * b - sn * l, y: c.y - sn * b + cs * l, h: c.chao ?? c.base, r: 36, t: 14, own: c, safe: .9 });
  if (k === 'ervilhas') for (const d of [-26, 0, 26]) race.peas.push({ prog: c.prog + 40, lane: clamp(T.project(c.x, c.y, c.prog).lane + d, -80, 80), v: Math.hypot(c.vx, c.vy) + 340, x: c.x + cs * 40, y: c.y + sn * 40, h: c.chao ?? c.base, t: 2.6, own: c });
  if (k === 'despertador') for (const o of race.cars) hurt(o, 'slow', D, fala('Ficaste em câmara lenta!'));
  if (k === 'pocao') order.slice(0, pos).forEach(o => hurt(o, 'small', D, fala('Encolheram-te!')));
  if (k === 'troca') { const o = race.cars[qualPar] || order[pos - 1]; if (o) { burst(o.x, o.y, PODERES[k].cor, 14); for (const q of ['x', 'y', 'a', 'vx', 'vy', 'prog', 'cut', 'h', 'vh', 'air', 'base', 'onR']) [c[q], o[q]] = [o[q], c[q]]; c.rumo = o.rumo = null; c.marca = o.marca = race.clock; c.inv = o.inv = .8; burst(o.x, o.y, PODERES[k].cor, 14); if (o.me) say(fala('Trocaram de lugar contigo!'), 1); } }
  if (c.me) { c.pw = { k, t: Math.max(3, D), max: Math.max(3, D) }; Sound.fx(PODERES[k].som); say(PODERES[k].nome, 1); }
}

// Dois toques no lado do joystick: a personagem faz uma palhaçada (gracas.js). Só se vê e ouve; a corrida fica igual.
function gracinha(c) {
  const g = GRACAS[c.ch.id]; if (!g || c.graca > 0 || !alive(c)) return; c.graca = GRACAS.dura; if (c.gente && !c.rem) Multi.diz(['graca', qual(c)]);
  const me = race.cars.find(o => o.me), d = me ? Math.hypot(me.x - c.x, me.y - c.y) : 1e9; if (d < 600) Sound.fx(g.som[0], c.me ? 1 : .5, g.som[1]);
}
function surface(c) {
  let sp = FORA, grip = 8, road = false;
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
    if (q.d > 0 && q.d < k.len * .6 && Math.abs(q.lane) < k.half + (c.alvo === i && k.salto ? 62 : 12) && Math.abs(s - k.sIn) < 230) c.cut = i;
  });
  if (c.cut === null) c.prog = m.prog;
  return { sp, grip, road, dist: m.dist, lane: m.lane };
}

// Escolhe o ponto para onde o carro deve olhar. Serve os adversários, o foguete picante e as molas.
function route(c, look, lane, always) {
  const s = ((c.prog % T.L) + T.L) % T.L; let tgt = null;
  T.cuts.forEach((k, i) => {
    const d = k.sIn - s;
    if (d > 0 && d < 300 && (c.decided !== i || always)) { c.decided = i; c.want = always || Math.random() < k.ia * nivel().ia ? i : -1; }
    if (d > 400 || d < -400) { if (c.decided === i) c.decided = -1; }
    if ((c.want === i && d < 60 && d > -240) || c.cut === i) {
      const q = cutPos(k, c.x, c.y), e = q.d + look * .8;
      tgt = e < k.len ? { x: k.a[0] + k.ux * Math.max(70, e), y: k.a[1] + k.uy * Math.max(70, e) } : T.at(k.sOut + Math.min(160, e - k.len));
    }
  });
  if (c.cut === null && c.want >= 0 && s > T.cuts[c.want].sIn + 240) c.want = -1;
  return tgt || T.at(c.prog + look, lane);
}
// Foguete: conduz sozinho, mete pelo atalho se houver um por perto e cola-se à linha.
function rocket(c) {
  const v = Math.hypot(c.vx, c.vy), g = route(c, 70 + v * .22, 0, c.rocket > 0), d = angDiff(Math.atan2(g.y - c.y, g.x - c.x), c.a);
  return { steer: clamp(d * 5, -2, 2), gas: true, auto: true };
}
function think(c, dt) {
  const v = Math.hypot(c.vx, c.vy), look = 95 + v * .3;
  let lane = Math.sin(race.t * .55 + c.seed) * nivel().erra;
  // desvia-se do que está à frente
  const cs = Math.cos(c.a), sn = Math.sin(c.a);
  for (const o of [...race.movers, ...race.oils, ...T.pocas, ...(race.cascas || [])]) {
    if (o.salto || T.castelo && o.ux !== undefined && Math.abs(c.base - (o.e || 0)) > 90) continue; // as armadilhas dos saltos passam-se pelo ar
    const dx = o.x - c.x, dy = o.y - c.y, f = dx * cs + dy * sn, l = -dx * sn + dy * cs;
    if (f > 0 && f < 230 && Math.abs(o.h === undefined ? 0 : o.h - c.h) < 60 && Math.abs(l) < (o.r || 24) + 30) { const here = T.project(o.x, o.y, c.prog, 40, 320).lane; lane = here > 0 ? here - (o.r || 24) - 42 : here + (o.r || 24) + 42; }
  }
  for (const t of T.tapetes) { const d = (((t.s - c.prog) % T.L) + T.L) % T.L; if (Math.abs(t.lane) > 5 && (d < 260 || d > T.L - t.len)) lane = t.v > 0 ? t.lane : -t.lane; }
  const tgt = route(c, look, clamp(lane, -62, 62), false), d = angDiff(Math.atan2(tgt.y - c.y, tgt.x - c.x), c.a);
  const ref = race.cars.find(o => o.me) || rank()[1], n = nivel();
  c.pace = c.end ? .8 : c.me ? 1 : c.skill + n.rival + clamp((ref.prog - c.prog) / 3200, n.alcance, .1);
  return { steer: clamp(d * 3.2, -1, 1), brake: Math.abs(d) > 1 && v > 210 };
}

// O joystick aponta para onde se quer ir no ecrã; o carro vira sozinho até lá.
// AJUDA é igual em todos os níveis: 1 mantinha o carro na pista, 0 deixava tudo nas mãos de quem joga.
function drive(c, dt) {
  const gas = input.gas || input.kg, key = (input.kr ? 1 : 0) - (input.kl ? 1 : 0), v = Math.hypot(c.vx, c.vy), help = c.cut === null || (T.cuts[c.cut].salto && !input.on) ? AJUDA : AJUDA * .5;
  const voa = c.cut === null ? T.zone(c.prog + 20) : null;
  if (voa) { // no loop e afins o carro segue a pista; o joystick só o chega para os lados
    const r = T.at(c.prog + 75 + v * .24, 0), ro = Math.atan2(r.y - c.y, r.x - c.x), up = input.on && !atras() ? angDiff(Math.atan2(input.jy, input.jx), T.at(c.prog).a) : 0, l = input.on && atras() ? clamp(input.jx / 50, -1, 1) : key || (Math.abs(up) < 2 ? clamp(up, -1, 1) : 0);
    c.alvo = -1; c.sx = l * .3; return { gas, brake: input.kb, steer: clamp(angDiff(ro, c.a) * 2.6 + l * .45, -1, 1) };
  }
  const lat = input.on && atras() ? clamp(input.jx / 50, -1, 1) : key;
  // quem aponta para um atalho perto da entrada passa a ter o atalho como caminho, e a ajuda leva-o para lá
  if (c.cut !== null) c.alvo = -1;
  else {
    const sm = ((c.prog % T.L) + T.L) % T.L, r = T.at(c.prog + 75 + v * .24, 0), ro = Math.atan2(r.y - c.y, r.x - c.x), up = input.on && !atras() && !key ? Math.atan2(input.jy, input.jx) : null; let best = -1;
    T.cuts.forEach((t, i) => {
      const ds = sm - t.sIn; if (ds < -230 || ds > 200) return;
      const e = Math.max(150, cutPos(t, c.x, c.y).d + 110), d = angDiff(Math.atan2(t.a[1] + t.uy * e - c.y, t.a[0] + t.ux * e - c.x), ro), side = Math.sign(angDiff(Math.atan2(t.uy, t.ux), T.at(t.sIn).a)), held = c.alvo === i;
      if (up !== null ? angDiff(up, ro) * side > (held ? .05 : .3) && Math.abs(angDiff(up, ro + d)) < 1.5 : lat * side > (held ? -.15 : .3)) best = i;
    });
    c.alvo = best;
  }
  const k = c.cut !== null ? T.cuts[c.cut] : c.alvo >= 0 ? T.cuts[c.alvo] : null, q = k && Math.max(c.cut === null ? 150 : 0, cutPos(k, c.x, c.y).d + 110), road = k ? q < k.len ? { x: k.a[0] + k.ux * q, y: k.a[1] + k.uy * q } : T.at(k.sOut + 90) : T.at(c.prog + 75 + v * .24, 0);
  const off = angDiff(Math.atan2(road.y - c.y, road.x - c.x), c.a), out = { gas, brake: input.kb };
  const lateral = lat;
  if (!input.on || atras() || key) { // volante: só conta para os lados, suave perto do centro
    const x = Math.abs(lateral) < .12 ? 0 : Math.sign(lateral) * (Math.abs(lateral) - .12) / .88, want = Math.sign(x) * Math.abs(x) ** 1.6;
    c.sx += (want - c.sx) * Math.min(1, dt * (Math.abs(want) < Math.abs(c.sx) ? 14 : 9)); const s = c.sx;
    // a ajuda puxa para a pista e perde força à medida que se vira de propósito; nunca deixa dar meia-volta sem querer
    const pull = help && gas ? clamp(off * (1.2 + help * 1.4), -help, help) * (1 - Math.abs(s) * (.85 - help * .35)) : 0, hold = help && s * off < 0 ? clamp(1.25 + (1 - help) * .9 - Math.abs(off) * (1.2 + help), 0, 1) : 1;
    return { ...out, steer: clamp(s * (1 - help * .3) * hold + pull, -1, 1), sharp: Math.abs(s) * .5 };
  }
  // vista de cima: o joystick aponta para onde se quer ir no ecrã
  const aim = Math.atan2(input.jy, input.jx); c.aim = c.aim === undefined || !c.aimOn ? aim : c.aim + angDiff(aim, c.aim) * Math.min(1, dt * 14); c.aimOn = true;
  let d = angDiff(c.aim, c.a); const gap = angDiff(off, d); // distância entre o que se pede e o que a pista pede
  if (help && Math.abs(gap) < .6 + help * .9) d += gap * help * .85;
  return { ...out, steer: clamp(d * 2.1, -1, 1), sharp: Math.abs(d) };
}
function stepCar(c, real) {
  let dt = real;
  if (!input.on) c.aimOn = false;
  if (c.graca > 0) c.graca = Math.max(0, c.graca - dt); else if (!race.demo && !c.gente && race.count <= 0 && !c.end && Math.random() < dt / 24) gracinha(c);
  for (const k of ['spin', 'boost', 'shield', 'big', 'inv', 'slip', 'bump', 'rocket', 'slow', 'small', 'magnet', 'fizz', 'rain', 'ghost', 'orbs', 'got', 'ice', 'goo', 'flat', 'ink', 'carpet']) if (c[k] > 0) c[k] = Math.max(0, c[k] - dt);
  if (c.pw && (c.pw.t -= dt) <= 0) c.pw = null; if (c.pega && (c.pega.t -= dt) <= 0) c.pega = null;
  c.size += ((c.big > 0 ? 1.65 : c.small > 0 ? .6 : 1) - c.size) * Math.min(1, dt * 9);
  if (c.rem) return race.count > 0 ? undefined : Multi.anda(c, dt); // vem de outro aparelho
  dt = real * PRESSA; if (c.glide > 0) c.glide = Math.max(0, c.glide - dt);
  if (c.fall > 0) { c.fall -= dt; c.x += c.vx * dt * .5; c.y += c.vy * dt * .5; if (c.fall <= 0) respawn(c); return; }
  if (race.count > 0) return;
  if (c.rocket > 0 && c.cut !== null) c.rocket = Math.max(c.rocket, .3); // não larga o volante a meio de um atalho
  const fly = c.rocket > 0 || (c.glide > 0 && c.air), cmd = fly ? rocket(c) : c.me && !c.end ? drive(c, dt) : think(c, dt);
  const s = surface(c);
  c.steer += (cmd.steer - c.steer) * Math.min(1, dt * (fly ? 20 : 12));
  let sp = s.sp, grip = s.grip;
  if (s.road) grip *= T.def.grip || 1; // chão molhado ou areia: os carros deslizam mais
  if (c.rocket > 0) { sp = 1; grip = 16; }
  if (c.boost > 0 || c.big > 0 || c.magnet > 0 || c.fizz > 0) sp = Math.max(sp, .88);
  if (c.ghost > 0 || c.carpet > 0) sp = Math.max(sp, 1);
  for (const p of T.pocas) if (!c.big && c.rocket <= 0 && c.ghost <= 0 && c.carpet <= 0 && !c.air && Math.hypot(p.x - c.x, p.y - c.y) < p.r + 6) { if (T.def.festa && Math.random() < .3) burst(c.x, c.y, FESTA[Math.random() * 5 | 0], 5, 170, 12); ESCORREGA[p.t] ? c.slip = .35 : sp = Math.min(sp, .5); }
  // altura: pontes, rampas, trampolins e voo
  const sm = ((c.prog % T.L) + T.L) % T.L, livro = c.cut !== null && T.cuts[c.cut].salto, lp = livro && cutPos(T.cuts[c.cut], c.x, c.y), rp = T.ramps.find(q => sm > q.s && sm < q.s + q.len), base = c.cut === null && Math.abs(s.lane) < T.half + 40 ? T.elev(sm) : 0;
  const onL = !!livro && lp.d > livro.d && lp.d < livro.d + livro.len && Math.abs(lp.lane) < T.cuts[c.cut].half + 14, onP = !!rp && c.cut === null && Math.abs(s.lane) < T.half, onR = onL || onP, rampa = onL ? livro : rp, floor = base + (onL ? (lp.d - livro.d) / livro.len * livro.alt : onP ? (sm - rp.s) / rp.len * rp.alt : 0); c.base = base;
  const land = () => { c.h = floor; c.air = false; c.vh = 0; c.glide = 0; c.voa = false; if (c.me) { Sound.fx('aterra'); shake = .25; } burst(c.x, c.y, '#e8d3a8', 8, 110); };
  if (!c.air) {
    const p = T.at(sm), go = onL || livro ? c.vx * T.cuts[c.cut].ux + c.vy * T.cuts[c.cut].uy : c.vx * p.tx + c.vy * p.ty;
    if (onR) { c.h = floor; c.pitch = Math.atan2(rampa.alt, rampa.len) * (go < 0 ? -1 : 1); c.vh = Math.max(0, go) * rampa.alt / rampa.len; }
    else if (c.onR && c.h - floor > 20) { c.air = true; c.vh += 85; if (c.imp) { c.vh = Math.max(c.vh, c.imp); c.glide = 2; c.voa = true; if (c.me) { shake = .3; Sound.fx('foguete', .6); } burst(c.x, c.y, '#fff3c4', 12, 220, c.h); if (T.def.pum) { burst(c.x, c.y, '#a8c85a', 16, 190, c.h); burst(c.x, c.y, '#8a6a3a', 8, 130, c.h); if (c.me) { Sound.fx('pum'); say(fala('Puuum!'), 1); } } } if (c.me) Sound.fx('salto'); }
    else { c.h = floor; c.vh = 0; c.pitch = base > 0 ? Math.atan((T.elev(sm + 20) - T.elev(sm - 20)) / 40) * Math.cos(c.a - p.a) : 0; }
    if (!c.air) for (const q of T.springs) if (Math.hypot(q.x - c.x, q.y - c.y) < q.r + 8 && go > 60) { c.air = true; c.vh = 270; c.glide = 1.3; if (c.me) Sound.fx('salto'); burst(c.x, c.y, '#fff', 8); }
  }
  c.onR = onR && !c.air; c.imp = onP && rp.grande ? rp.imp : 0; c.chao = c.air ? base : floor;
  // tapetes rolantes, setas de turbo e correntes de água
  const tp = c.cut === null && !c.air && s.dist < T.half && T.tapetes.length ? T.tapete(sm, s.lane) : null, subida = base > 0 && !c.air ? (T.elev(sm + 20) - T.elev(sm - 20)) / 40 : 0;
  if (tp) { const p = T.at(sm); c.x += p.tx * tp.v * .55 * dt; c.y += p.ty * tp.v * .55 * dt; if (tp.v > 0) { sp *= 1 + tp.v / 520; if (c.me && !c.tap) Sound.fx('salto', .5); if (tp.pele === 'turbo' && !(race.tick % 3)) race.parts.push({ up: c.h + 5, x: c.x - p.tx * 30, y: c.y - p.ty * 30, vx: -p.tx * 90, vy: -p.ty * 90, r: 5, col: '#ffe14d', t: .3 }); } else sp *= 1 + tp.v / 900; } c.tap = !!tp && tp.v > 0;
  if (c.rocket <= 0) sp *= 1 - clamp(subida, -.5, .5) * .42; // custa a subir, embala a descer
  if (c.air) { c.vh -= 640 * (T.def.grav || 1) * dt; c.h += c.vh * dt; c.pitch = clamp(c.vh / 420, -.3, .45); if (c.h <= floor) land(); }
  if (c.air) { sp = Math.max(sp, 1); c.slip = 0; }
  if (c.rain > 0) grip = Math.min(grip, 3.5);
  if (c.slip > 0) grip = 1.8;
  if (c.flat > 0) c.steer += Math.sin(race.t * 9 + c.seed) * .16; // pneu furado: o carro abana
  let f = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a);
  if (c.ice > 0) { const k = Math.exp(-5 * dt); c.vx *= k; c.vy *= k; c.slide = 0; }
  else if (c.spin > 0) { const k = Math.exp(-2.4 * dt); c.vx *= k; c.vy *= k; }
  else {
    c.a += c.steer * (fly ? 3.6 : c.me && !c.end ? VIRA : 3.3) * c.ch.curva * (c.me ? clamp(Math.abs(f) / 150, cmd.gas ? .7 : .35, 1) : clamp(f / 150, -1, 1)) * (c.air && !fly ? .35 : 1) * dt;
    const cs = Math.cos(c.a), sn = Math.sin(c.a); f = c.vx * cs + c.vy * sn;
    let l = -c.vx * sn + c.vy * cs;
    const max = BASE * (c.me ? c.ch.vel : 1) * (c.rocket > 0 ? 1.6 : c.pace * (c.slow > 0 ? .55 : 1) * (c.small > 0 ? .78 : 1) * (c.goo > 0 ? .62 : 1) * (c.flat > 0 ? .8 : 1) * (c.rain > 0 ? .74 : 1)) * (c.fizz > 0 && c.rocket <= 0 ? 1.3 : 1) * sp * (c.glide > 0 && c.air ? 1.25 : 1) * (c.magnet > 0 ? 1.2 : 1) * (c.carpet > 0 ? 1.14 : 1) * (c.big > 0 ? 1.06 : 1) * (cmd.sharp ? 1 - .3 * clamp(cmd.sharp - .25, 0, 1) : 1), gas = cmd.gas !== false;
    if (cmd.brake) f = Math.max(-130, f - 760 * dt); else if (!gas) f *= Math.exp(-1.5 * dt); else f += (max - f) * Math.min(1, dt * (f < 0 ? 4 : f > max ? 3.2 : c.rocket > 0 ? 4.5 : 1.9));
    l *= Math.exp(-grip * dt); c.slide = c.air ? 0 : Math.abs(l); c.gas = gas;
    c.vx = cs * f - sn * l; c.vy = sn * f + cs * l;
    if (c.slide > 75 && !(race.tick % 2)) { for (const k of [-1, 1]) race.skids.push([c.x - cs * 17 - sn * 13 * k, c.y - sn * 17 + cs * 13 * k, Math.atan2(c.vy, c.vx), 5, c.h]); }
    if (!s.road && f > 120 && Math.random() < .3) race.parts.push({ x: c.x - cs * 20, y: c.y - sn * 20, vx: -cs * 60 + Math.random() * 60 - 30, vy: -sn * 60 + Math.random() * 60 - 30, r: 3.5, col: '#e8d3a8', t: .4 });
    if (T.def.brilhos && f > 90 && !(race.tick % (c.me ? 4 : 9))) race.parts.push({ up: c.h + 8 + Math.random() * 26, x: c.x - cs * 32 + Math.random() * 44 - 22, y: c.y - sn * 32 + Math.random() * 44 - 22, vx: Math.random() * 40 - 20, vy: Math.random() * 40 - 20, r: 1 + Math.random() * 1.5, col: ['#ffffff', '#ffe27a', '#ff9ae8', '#8ae8ff', '#c8a0ff'][Math.floor(Math.random() * 5)], t: .7 });
    if (c.rocket > 0) for (let i = 0; i < 2; i++) race.parts.push({ up: c.h + 6, x: c.x - cs * 34, y: c.y - sn * 34, vx: -cs * 160 + Math.random() * 50 - 25, vy: -sn * 160 + Math.random() * 50 - 25, r: 6 + Math.random() * 9, col: ['#ff7a1a', '#ffd23f', '#ff3b1a', '#fff3c4'][Math.floor(Math.random() * 4)], t: atras() ? .2 : .35 });
    if (c.fizz > 0) race.parts.push({ up: c.h + 6, x: c.x - cs * 30, y: c.y - sn * 30, vx: -cs * 120 + Math.random() * 80 - 40, vy: -sn * 120 + Math.random() * 80 - 40, r: 4 + Math.random() * 7, col: ['#ffffff', '#ffb0d0', '#ff7fb0'][race.tick % 3], t: atras() ? .25 : .45 });
    for (const [k, col] of [['slow', '#8fd3ff'], ['small', '#b06cf0'], ['magnet', '#ff5a6a'], ['ghost', '#e6ecff'], ['goo', '#ff6fb5'], ['carpet', '#ffd23f']]) if (c[k] > 0 && !(race.tick % 5)) race.parts.push({ up: c.h + 30, x: c.x + Math.random() * 40 - 20, y: c.y + Math.random() * 40 - 20, vx: 0, vy: 0, r: 4, col, t: .6 });
  }
  if (c.voa && c.ice <= 0) { const v = Math.hypot(c.vx, c.vy); if (v > 1 && v < 420) { c.vx *= 420 / v; c.vy *= 420 / v; } } // nos saltos grandes voa-se sempre o suficiente para chegar ao outro lado
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (rp && rp.grande && !onP && !c.air && c.cut === null && s.dist < T.half + 34) { const p = T.at(sm), e = Math.sign(s.lane), o = T.half + 34 - s.dist; c.x -= p.ty * e * o; c.y += p.tx * e * o; }
  // guardas: das pontes ninguém cai
  const d0 = T.def, tor = T.naTorre(sm); if (c.cut === null && c.fall <= 0 && (c.h - base < 45 || tor || T.zone(sm) || d0.guardas || onP && rp.grande || T.castelo && T.dentro(sm))) {
    const zona = T.zone(sm), presa = base > 10 || tor || onP && rp.grande || !!zona || !!T.castelo && T.dentro(sm), q = presa || d0.guardas ? T.half - 22 : 1e9;
    if (q < 1e9) { const m = T.project(c.x, c.y, c.prog); const porta = !presa && T.cuts.some(k => { const d = sm - k.sIn; return d > -280 && d < 280 && m.lane * Math.sign(angDiff(Math.atan2(k.uy, k.ux), T.at(k.sIn).a)) > 0; }); if (!porta && Math.abs(m.lane) > q && m.dist < T.half + 130) { const p = T.at(m.prog), e = Math.sign(m.lane), o = Math.abs(m.lane) - q, k = 1; c.x += p.ty * e * o * k; c.y -= p.tx * e * o * k; const l = (-c.vx * p.ty + c.vy * p.tx) * e; if (l > 0) { c.vx += p.ty * e * l * k; c.vy -= p.tx * e * l * k; } } }
  }

  const R = RAIO * c.size;
  const wall = (px, py, r, ox = 0, oy = 0, loud = 'choque', top = Math.min(r * 1.3, 60)) => {
    if (c.h > top) return;
    const dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy) || 1; if (d >= r + R) return;
    const nx = dx / d, ny = dy / d, vn = (c.vx - ox) * nx + (c.vy - oy) * ny; c.x = px + nx * (r + R); c.y = py + ny * (r + R);
    if (vn < 0) { c.vx -= vn * 1.25 * nx; c.vy -= vn * 1.25 * ny; if (vn < -110 && c.bump <= 0) { c.bump = .3; burst(px + nx * r, py + ny * r, '#fff', 5); if (c.me) { Sound.fx(loud, clamp(-vn / 300, .4, 1)); shake = Math.min(.5, -vn / 600); } } }
  };
  if (c.ghost <= 0) for (const o of T.solids) {
    let px = o.x, py = o.y;
    if (o.x2 !== undefined) { const ex = o.x2 - o.x, ey = o.y2 - o.y, t = clamp(((c.x - o.x) * ex + (c.y - o.y) * ey) / (ex * ex + ey * ey), 0, 1); px += ex * t; py += ey * t; }
    if (Math.abs(px - c.x) < 240 && Math.abs(py - c.y) < 240) wall(px, py, o.r, 0, 0, !/mesa|cozinha/.test(T.def.tema) || /azeitona|tomate|pao/.test(o.t) ? 'choque' : 'loica');
  }
  // entre paredes não há para onde fugir: quem ficar entalado por um obstáculo passa por ele
  if (T.def.paredes && c.stuck > .2) c.passa = 1.2; else if (c.passa > 0) c.passa -= dt;
  if (c.rocket <= 0 && c.ghost <= 0 && c.carpet <= 0 && !(c.passa > 0)) for (const m of race.movers) if (c.h > (m.e || 0) - 60) wall(m.x, m.y, m.r, m.vx, m.vy, 'choque', (m.e || 0) + Math.min(m.r * .9, 30)); // num salto passa-se por cima

  // fora da mesa?
  const d = T.def, q = 120;
  if (d.muro) {
    const m = 42 + R; for (const [k, v, max] of [['x', 'vx', d.w], ['y', 'vy', d.h]]) { const lo = c[k] < m, hi = c[k] > max - m; if (lo || hi) { c[k] = lo ? m : max - m; if (lo ? c[v] < 0 : c[v] > 0) { if (c.me && Math.abs(c[v]) > 110) Sound.fx('choque', .7); c[v] *= -.3; } } }
  }
  const ix = clamp(c.x, q, d.w - q), iy = clamp(c.y, q, d.h - q);
  if (!d.muro && Math.hypot(c.x - ix, c.y - iy) > q + 4) { c.fall = .95; c.rocket = c.big = c.shield = 0; if (c.me) Sound.fx('queda'); return; }
  // perdido, preso ou ao contrário
  c.lost = s.dist > 235 ? c.lost + dt : 0;
  const v = Math.hypot(c.vx, c.vy); c.stuck = v < 32 && c.spin <= 0 && c.ice <= 0 && c.gas !== false ? c.stuck + dt : 0;
  if (c.lost > 1.3 || c.stuck > (c.me ? 1.6 : 1.1) / (c.slow > 0 ? .5 : 1)) { burst(c.x, c.y, '#fff', 8); respawn(c); }
  if (c.me) { const p = T.at(c.prog); c.wrong = c.cut === null && c.vx * p.tx + c.vy * p.ty < -60 ? c.wrong + dt : 0; if (c.wrong > 1) say(fala('Dá meia-volta!'), .3); }

  const lap = Math.floor(c.prog / T.L);
  if (lap > c.lap) {
    c.lap = lap;
    if (lap >= T.def.voltas && !c.end) { c.end = race.t; Multi.diz(['fim', qual(c), c.end]); if (c.me) finish(); else if (Multi.on && screen === 'resultado') Multi.resultados(); }
    else if (c.me) { if (race.tempo !== null) race.tempo += race.volta * .88; Sound.fx('volta'); const last = lap === T.def.voltas - 1; say(last ? fala('Última volta!') : fala('Volta {0}', lap + 1), 1.5); if (last) Sound.rate(1.07); }
  }
}

// debaixo de água: os polvos atiram tinta ao carro mais perto, que ainda se pode desviar, e os carros deitam bolhas
function jorros(dt) {
  const r = race; r.jatos = r.jatos || [];
  if (T.def.mar && !(r.tick % 9)) for (const c of r.cars) if (alive(c)) r.parts.push({ up: c.h + 16, x: c.x - Math.cos(c.a) * 30, y: c.y - Math.sin(c.a) * 30, vx: -c.vx * .1, vy: -c.vy * .1, r: 2 + Math.random() * 4, col: '#e8fbff', t: .7 });
  r.movers.forEach((m, i) => {
    if (!PECAS.JORRO.has(m.t) || r.count > 0) return; if (m.esp === undefined) m.esp = 1.5 + i * .8; m.esp -= dt; if (m.esp > 0) return;
    let alvo = null, bd = 430; for (const c of r.cars) if (alive(c) && !c.end) { const d = Math.hypot(c.x - m.x, c.y - m.y); if (d < bd && d > 90) { bd = d; alvo = c; } } if (!alvo) return;
    m.esp = 3.6; const q = bd / 420, a = Math.atan2(alvo.y + alvo.vy * q * .75 - m.y, alvo.x + alvo.vx * q * .75 - m.x); r.jatos.push({ x: m.x, y: m.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, t: 1.3 }); burst(m.x, m.y, '#3a2070', 10, 120, 40); const me = r.cars.find(c => c.me); if (me && Math.hypot(me.x - m.x, me.y - m.y) < 600) Sound.fx('ervilhas', .7);
  });
  for (const j of r.jatos) {
    j.t -= dt; j.x += j.vx * dt; j.y += j.vy * dt; for (let i = 0; i < 2; i++) r.parts.push({ up: 22, x: j.x + Math.random() * 16 - 8, y: j.y + Math.random() * 16 - 8, vx: j.vx * .2, vy: j.vy * .2, r: 7 + Math.random() * 9, col: i ? '#2a1a5a' : '#5a34a8', t: .32 });
    for (const c of r.cars) if (j.t > 0 && alive(c) && c.h < 70 && Math.hypot(c.x - j.x, c.y - j.y) < 36) { j.t = 0; burst(c.x, c.y, '#2a1a5a', 16); if (!c.gente && !c.me || c.ink > 0 || c.ghost > 0 || c.rocket > 0 || c.end || Multi.on && Multi.papel !== 'mestre') continue; if (c.shield > 0) { Multi.diz(['salvo', qual(c)]); salvou(c); } else { Multi.diz(['azar', qual(c), 'tinta']); aplicaAzar(c, 'tinta'); } }
  }
  r.jatos = r.jatos.filter(j => j.t > 0);
}
// Mundo Selvagem: bichos que mordem, atiram bananas, esguicham água ou rugem. Dão sempre sinal antes, para haver tempo de fugir.
function atinge(c, k) {
  if (Multi.segue() || !alive(c) || c.end || c.inv > 0 || c.spin > 0 || c.ghost > 0 || c.rocket > 0 || c.big > 0 || c.carpet > 0 || race.t < (c.descanso || 0)) return; c.descanso = race.t + 9; // depois de um susto, nove segundos de descanso
  if (c.shield > 0) { Multi.diz(['salvo', qual(c)]); c.inv = 1; return salvou(c); } Multi.diz(['azar', qual(c), k]); aplicaAzar(c, k);
}
// Gigante (ou coração) que faz tremer a pista: a onda sai do pé e, por onde passa, os carros dão um pulo. Segue o relógio da corrida, igual em todos os aparelhos.
const ONDA = 1500, onda = r => { const g = T.def.gigante; return !g || r.clock < g.per ? -1 : r.clock % g.per; };
function treme(dt) {
  const r = race, g = T.def.gigante, q = onda(r); if (q < 0) return; const me = r.cars.find(c => c.me);
  if (q < dt && me && !r.demo) { const d = Math.hypot(me.x - g.x, me.y - g.y), v = clamp(1.25 - d / 3200, .35, 1); shake = Math.max(shake, (g.pe ? 1.5 : .45) * v); Sound.fx('queda', v, g.pe ? .45 : .6); Sound.fx('choque', v, g.pe ? .4 : .5); }
  if (r.count > 0) return; const a = (q - dt) * ONDA, b = q * ONDA;
  for (const c of r.cars) { const d = Math.hypot(c.x - g.x, c.y - g.y); if (c.rem || d < a || d >= b || d > (g.alcance || 9e9) || c.air || c.onR || c.fall > 0 || c.cut !== null || T.zone(c.prog) || T.naTorre(c.prog)) continue; c.air = true; c.vh = (g.pe ? 185 : 105) * clamp(1.2 - d / 4200, .55, 1); c.h += 1; if (!g.pe) { c.vx *= 1.12; c.vy *= 1.12; } burst(c.x, c.y, g.po || '#ffffff', g.pe ? 8 : 4, 150, c.h); }
}
function bicharada(dt) {
  const r = race, me = r.cars.find(c => c.me), ouve = (x, y, n, v, tom) => { if (me && !r.demo && Math.hypot(me.x - x, me.y - y) < 620) Sound.fx(n, v, tom); }; r.cascas = r.cascas || []; r.voos = r.voos || [];
  for (const m of r.movers) { const k = PECAS.MORDE[m.t]; if (k) for (const c of r.cars) if (Math.abs(c.h - (m.e || 0)) < 34 && Math.hypot(c.x - m.x, c.y - m.y) < m.r + RAIO * c.size + 7) atinge(c, k); }
  T.bichos.forEach((b, i) => {
    const s = r.bichos[i]; s.gesto = Math.max(0, s.gesto - dt); if (r.count > 0) return; const k = PECAS.ATIRA[b.t], longe = k === 'rugido' ? 300 : 560;
    if (s.arma > 0) { // já deu sinal: agora é a sério
      if ((s.arma -= dt) > 0) return; s.esp = 3.4 + (i % 3) * .5; s.gesto = .5;
      if (k === 'rugido') { ouve(b.x, b.y, 'fantasma', 1, .5); for (let j = 0; j < 22; j++) { const a = j / 22 * TAU; r.parts.push({ up: b.e + 26, x: b.x, y: b.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, r: 7, col: j % 2 ? '#ffd27a' : '#fff3d0', t: .55 }); } for (const c of r.cars) if (Math.hypot(c.x - b.x, c.y - b.y) < 270 && Math.abs(c.h - b.e) < 90) atinge(c, k); return; }
      const c = r.cars[s.alvo]; if (!c) return; const V = k === 'banho' ? .5 : .8, p = T.at(c.prog + Math.hypot(c.vx, c.vy) * PRESSA * V * .92, clamp(T.project(c.x, c.y, c.prog).lane + Math.sin(r.tick) * 26, -72, 72));
      r.voos.push({ k, x0: b.x, y0: b.y, h0: b.e + 62, x1: p.x, y1: p.y, h1: p.e + T.subida(c.prog), t: 0, V }); ouve(b.x, b.y, k === 'banho' ? 'azeite' : 'salto', .8); return;
    }
    if ((s.esp -= dt) > 0) return; let bd = longe, alvo = -1; r.cars.forEach((c, j) => { const d = Math.hypot(c.x - b.x, c.y - b.y), f = (b.x - c.x) * Math.cos(c.a) + (b.y - c.y) * Math.sin(c.a); if (alive(c) && !c.end && !c.air && Math.abs(c.h - b.e) < 90 && d < bd && (k === 'rugido' || f > -60)) { bd = d; alvo = j; } });
    if (alvo >= 0) { s.alvo = alvo; s.arma = s.gesto = k === 'rugido' ? .7 : .45; if (k === 'rugido') ouve(b.x, b.y, 'motor', .5, .6); }
  });
  for (const v of r.voos) {
    v.t += dt; const u = Math.min(1, v.t / v.V); v.x = lerp(v.x0, v.x1, u); v.y = lerp(v.y0, v.y1, u); v.h = lerp(v.h0, v.h1, u) + Math.sin(u * Math.PI) * (v.k === 'banho' ? 30 : 90);
    if (v.k === 'banho') for (let i = 0; i < 3; i++) r.parts.push({ up: v.h, x: v.x + Math.random() * 20 - 10, y: v.y + Math.random() * 20 - 10, vx: Math.random() * 40 - 20, vy: Math.random() * 40 - 20, r: 5 + Math.random() * 7, col: ['#7fd0f0', '#bfeaff', '#4fb0e0'][i], t: .35 });
    if (u > .7) for (const c of r.cars) if (!v.fim && Math.abs(c.h - v.h) < 46 && Math.hypot(c.x - v.x, c.y - v.y) < 34) { v.fim = true; burst(v.x, v.y, PODERES[v.k].cor, 10, 160, v.h); atinge(c, v.k); }
    if (u >= 1 && !v.fim) { v.fim = true; if (v.k === 'banana') r.cascas.push({ x: v.x1, y: v.y1, h: v.h1, a: v.t * 99, t: 6 }); else burst(v.x, v.y, '#9be0ff', 14, 170, v.h1); }
  }
  r.voos = r.voos.filter(v => !v.fim);
  for (const q of r.cascas) { q.t -= dt; for (const c of r.cars) if (q.t > 0 && alive(c) && Math.abs(c.h - q.h) < 16 && Math.hypot(c.x - q.x, c.y - q.y) < 30) { if (c.inv <= 0) q.t = 0; atinge(c, 'banana'); } } r.cascas = r.cascas.filter(q => q.t > 0).slice(-12);
}
function stepWorld(dt) {
  const r = race; r.t += r.count > 0 ? 0 : dt; r.tick = (r.tick || 0) + 1; r.clock = (r.clock || 0) + dt;
  if (r.count > 0 && !(Multi.on && Multi.espera)) { r.count -= dt; const n = Math.ceil(r.count); if (n < r.beep) { r.beep = n; if (n > 0 && n < 4) { Sound.fx('conta'); say(String(n), .8); } if (n <= 0) { Sound.fx('ja'); say(fala('Já!'), .9); $('dicas').hidden = true; } } }
  for (const m of r.movers) {
    if (m.orbita) { const o = m.orbita, w = TAU / m.per, q = r.clock * w + o.fase, c = Math.cos(q), n = Math.sin(q); m.x = o.x + o.rx * c; m.y = o.y + o.ry * n; m.vx = -o.rx * n * w; m.vy = o.ry * c * w; m.a = Math.atan2(m.vy, m.vx); m.roll = q * 9; continue; }
    const w = TAU / m.per, k = .5 - .5 * Math.cos(r.clock * w), v = .5 * Math.sin(r.clock * w) * w * m.len;
    m.x = lerp(m.a[0], m.b[0], k); m.y = lerp(m.a[1], m.b[1], k); m.vx = m.ux * v; m.vy = m.uy * v; m.roll = k * m.len / m.r;
  }
  const F = T.def.formigas;
  for (const a of r.ants) {
    a.k = (a.k + dt / F.per) % 1; a.x = lerp(F.a[0], F.b[0], a.k) + Math.sin(a.k * 20) * 9; a.y = lerp(F.a[1], F.b[1], a.k); a.a = Math.atan2(F.b[1] - F.a[1], F.b[0] - F.a[0]) + Math.cos(a.k * 20) * .3;
    if (a.jump > 0) a.jump -= dt; a.hop = a.jump > 0 ? Math.sin(a.jump / .6 * Math.PI) : 0; a.fade = clamp(Math.min(a.k, 1 - a.k) * 12, 0, 1);
    for (const c of r.cars) if (a.jump <= 0 && alive(c) && c.h < 15 && Math.hypot(c.x - a.x, c.y - a.y) < 30) { a.jump = .6; if (!c.big && c.rocket <= 0) { c.vx *= .75; c.vy *= .75; } }
  }
  if (!dt) return;
  jorros(dt); bicharada(dt); treme(dt);
  if (r.tempo !== null && r.count <= 0 && !r.done) {
    const a = Math.ceil(r.tempo); r.tempo -= dt; r.mais = Math.max(0, r.mais - dt); const b = Math.ceil(r.tempo); if (b < a && b > 0 && b <= 10) Sound.fx('conta', b <= 5 ? 1 : .5);
    if (r.tempo <= 0) { r.tempo = 0; acabou(); }
  }
  for (const c of r.cars) stepCar(c, dt);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = r.cars[i], b = r.cars[j]; if (!alive(a) || !alive(b) || Math.abs(a.h - b.h) > 25 || a.ghost > 0 || b.ghost > 0) continue;
    const R = RAIO * (a.size + b.size), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d >= R) continue;
    const nx = dx / d, ny = dy / d, W = c => c.ch.peso * (c.rocket > 0 ? 30 : c.big > 0 ? 6 : c.small > 0 ? .4 : 1), ma = W(a), mb = W(b), k = mb / (ma + mb), o = R - d;
    a.x -= nx * o * k; a.y -= ny * o * k; b.x += nx * o * (1 - k); b.y += ny * o * (1 - k);
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn < 0) { const J = -1.4 * vn; a.vx -= nx * J * k; a.vy -= ny * J * k; b.vx += nx * J * (1 - k); b.vy += ny * J * (1 - k); if (vn < -70 && (a.me || b.me) && a.bump <= 0) { a.bump = .25; Sound.fx('choque'); } }
    for (const [p, q] of [[a, b], [b, a]]) if ((p.big > 0 || p.rocket > 0) && !q.big && q.rocket <= 0) hit(q, p, 'gigante');
  }
  const segue = Multi.segue(); // no multiplayer, quem decide caixas e armadilhas é o mestre da sala
  for (const b of r.boxes) {
    if (b.pop > 0) b.pop -= dt; if (b.off > 0) { b.off -= dt; continue; } if (segue) continue;
    for (const c of r.cars) if (!(b.rel && !c.me) && c.got <= 0 && c.rocket <= 0 && !c.end && alive(c) && Math.abs(c.h - b.e) < 60 && Math.hypot(b.x - c.x, b.y - c.y) < 40 * Math.max(1, c.size * .8)) { Multi.diz(['caixa', r.boxes.indexOf(b), qual(c)]); apanha(b, c); b.rel ? maisTempo(c) : givePower(c); break; }
  }
  if (!segue) for (const c of r.cars) if (c.orbs > 0 && alive(c)) for (const o of r.cars) if (o !== c && alive(o) && !o.end && Math.abs(o.h - c.h) < 30 && Math.hypot(o.x - c.x, o.y - c.y) < 78 + RAIO * o.size && o.inv <= 0 && o.spin <= 0) hit(o, c, 'berlindes');
  for (const o of r.oils) { o.t -= dt; o.safe -= dt; if (!segue) for (const c of r.cars) if (alive(c) && !c.end && Math.abs(c.h - o.h) < 15 && c.carpet <= 0 && (c !== o.own || o.safe < 0) && Math.hypot(o.x - c.x, o.y - c.y) < o.r + 8 && !c.big && c.inv <= 0) { hit(c, o.own, o.pato ? 'pato' : 'azeite'); o.t = Math.min(o.t, .15); } }
  for (const p of r.peas) { // as ervilhas rolam pela pista fora, curvas incluídas, até apanharem alguém
    p.t -= dt; p.prog += p.v * dt; let best = null, bd = 420;
    for (const c of r.cars) { if (c === p.own || !alive(c) || c.end) continue; if (Math.abs(c.h - p.h) < 40 && Math.hypot(c.x - p.x, c.y - p.y) < RAIO * c.size + 12) { if (segue) continue; hit(c, p.own, 'ervilhas'); p.t = 0; burst(p.x, p.y, '#8edb4d', 6); } const d = c.prog - p.prog; if (c.cut === null && d > -20 && d < bd) { best = c; bd = d; } }
    if (best) p.lane += clamp(T.project(best.x, best.y, best.prog, 60, 60).lane - p.lane, -260 * dt, 260 * dt);
    const q = T.at(p.prog, p.lane); p.x = q.x; p.y = q.y; p.h = q.e + T.subida(p.prog);
  }
  for (const p of r.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; }
  for (const s of r.skids) s[3] -= dt;
  const keep = o => o.t > 0; r.oils = r.oils.filter(keep); r.peas = r.peas.filter(keep); r.parts = r.parts.filter(keep); r.skids = r.skids.filter(s => s[3] > 0).slice(-300);
  if (r.done && (r.endT -= dt) < 0) { r.done = 0; results(); }
}
function apanha(b, c) { b.off = 4.5; b.pop = b.dur = c.me ? .5 : .35; b.quem = c; for (const cor of b.rel ? ['#3fa9f5', '#ffffff'] : FESTA) burst(b.x, b.y, cor, c.me ? 5 : 2, c.me ? 260 : 150, b.e + 35); if (c.me) Sound.fx('apanha'); }
function acabou() { // o relógio chegou a zero: fica-se em último e não conta para recorde
  const me = race.cars.find(c => c.me); if (!me || me.end) return; me.end = 1e10; Object.assign(race, { done: 1, endT: 2, pos: 3, time: null, record: false }); say(fala('Acabou o tempo!'), 2); Sound.fx('fim'); $('comandos').hidden = true;
}
function finish() {
  const pos = rank().findIndex(c => c.me), me = race.cars.find(c => c.me);
  race.done = 1; race.endT = 2; race.pos = pos; race.time = me.end; const old = save.rec[recId(T.def)]; race.record = !old || me.end < old;
  if (Multi.on) race.record = false;
  if (race.record) save.rec[recId(T.def)] = me.end;
  store();
  say(pos === 0 ? fala('Ganhaste!') : fala('{0} lugar', ordinal(pos + 1)), 2); Sound.fx(pos < 2 ? 'vitoria' : 'fim'); $('comandos').hidden = true;
}
let sayT = 0;
function say(txt, t) { const e = $('aviso'); if (e.textContent !== txt) { e.textContent = txt; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } sayT = t; }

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
let cara = null, caraDe = '';
const dot = (x, y, r, f) => { mg.fillStyle = f; mg.beginPath(); mg.arc(x, y, r, 0, TAU); mg.fill(); };
function drawMap() {
  const s = 164 / T.def.w; mg.setTransform(MS, 0, 0, MS, 0, 0); mg.clearRect(0, 0, 196, 138); mg.translate(16, 16);
  mg.lineJoin = 'round'; for (const [w, c] of [[12, 'rgba(20,28,58,.85)'], [6.5, '#fff6e3']]) { mg.lineWidth = w; mg.strokeStyle = c; mg.beginPath(); for (let i = 0; i < T.N; i += 8) mg.lineTo(T.pts[i].x * s, T.pts[i].y * s); mg.closePath(); mg.stroke(); }
  if (T.castelo) { const k = T.castelo; mg.fillStyle = 'rgba(190,60,50,.55)'; mg.strokeStyle = '#16204a'; mg.lineWidth = 2; mg.beginPath(); mg.rect(k.x * s, k.y * s, k.w * s, k.h * s); mg.fill(); mg.stroke(); }
  for (const b of T.bridges) for (const [w, c] of [[11, '#1f2a56'], [6.5, '#ffcf8a']]) { mg.lineCap = 'butt'; mg.lineWidth = w; mg.strokeStyle = c; mg.beginPath(); for (let q = -b.flat - 90; q <= b.flat + 90; q += 30) { const p = T.at(b.s + q); mg.lineTo(p.x * s, p.y * s); } mg.stroke(); }
  for (const o of race.oils) { dot(o.x * s, o.y * s, 3.6, '#16204a'); dot(o.x * s, o.y * s, 2.4, o.own.me ? '#ffd23f' : '#ff5a6a'); } // armadilhas: amarelas as nossas, vermelhas as dos outros
  for (const c of race.cars) if (!c.me) { dot(c.x * s, c.y * s, 5, '#16204a'); dot(c.x * s, c.y * s, 3.6, c.ch.carro); }
  const m = race.cars.find(c => c.me); if (m) { // nós: a cara da personagem num círculo vermelho, com uma seta para onde vamos
    const x = m.x * s, y = m.y * s, r = 11.5 + Math.sin(race.clock * 5 || 0) * .8, d = atras() ? 1 : 1; mg.save(); mg.translate(x, y); mg.rotate(m.a); mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(r + 8 * d, 0); mg.lineTo(r - 3, -7.5); mg.lineTo(r - 3, 7.5); mg.fill(); mg.fillStyle = '#e8301c'; mg.beginPath(); mg.moveTo(r + 5.5, 0); mg.lineTo(r - 3, -5); mg.lineTo(r - 3, 5); mg.fill(); mg.restore();
    dot(x, y, r + 2, '#fff'); dot(x, y, r, '#e8301c'); dot(x, y, r - 2.4, '#ffe9a8'); if (caraDe !== m.ch.id) { caraDe = m.ch.id; cara = View.face(m.ch, 60); } mg.drawImage(cara, x - 9.5, y - 9.5, 19, 19);
  }
}
const fmt = t => { const m = Math.floor(t / 60), s = (t % 60).toFixed(1).padStart(4, '0'); return m + ':' + (LINGUA === 'en' ? s : s.replace('.', ',')); };
let shown = null;
{ // salpicos de tinta do azar: tapam os lados e o alto, e deixam ver o carro
  const g = $('tinta').firstElementChild, bola = (x, y, r) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); for (const [k, v] of [['cx', x], ['cy', y], ['rx', r], ['ry', r * .8]]) e.setAttribute(k, v); g.append(e); };
  for (const [x, y, r] of [[14, 30, 13], [84, 36, 14], [50, 27, 11], [24, 62, 9], [80, 68, 10], [64, 14, 8]]) { bola(x, y, r); for (let i = 0; i < 9; i++) { const a = i * .7 + x, d = r * (.85 + (i * 7 % 5) * .16); bola(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r * (.14 + (i * 3 % 4) * .07)); } }
}
function hud() {
  const me = race.cars.find(c => c.me); if (!me) return;
  $('pos').textContent = ordinal((me.end && !Multi.on ? race.pos + 1 : rank().indexOf(me) + 1)); $('volta').textContent = clamp(me.lap + 1, 1, T.def.voltas) + '/' + T.def.voltas;
  const w = me.pw, b = $('poder'); if (shown !== (w ? w.k : null)) { shown = w ? w.k : null; b.hidden = !w; if (w) { b.classList.toggle('azar', w.k in AZARES || BICHADAS.includes(w.k)); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; const g = $('poderCv').getContext('2d'); g.clearRect(0, 0, 192, 192); g.drawImage(View.icon(w.k), 0, 0); $('poderTit').textContent = PODERES[w.k].nome; $('poderNome').textContent = w.txt || PODERES[w.k].faz; } }
  if (w) b.style.setProperty('--v', clamp(w.t / w.max, 0, 1));
  const rel = race.tempo !== null, e = $('tempo'); if (e.hidden === rel) { e.hidden = !rel; document.body.classList.toggle('relogio', rel); }
  if (rel) { const s = Math.ceil(race.tempo), x = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (e.textContent !== x) e.textContent = x; e.className = race.mais > 0 ? 'mais' : s <= 10 ? 'pouco' : ''; }
  const k = clamp(me.ink * 1.6, 0, 1); if ($('tinta').style.opacity !== String(k)) { $('tinta').style.opacity = k; $('tinta').toggleAttribute('hidden', !k); }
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
  if (!paused) { acc += dt; const h = 1 / 60; while (acc >= h) { stepWorld(h); acc -= h; if (!race) return; } Multi.passo(); if (!race) return; }
  const me = race.cars.find(c => c.me); shake = Math.max(0, shake - dt * 1.6);
  View.draw(race, paused ? 0 : dt, atras() ? 'tras' : 'corrida', me || rank()[0], calm.matches ? 0 : shake);
  if (screen === 'corrida' && !paused && !document.hidden) watch(now - prev); prev = now;
  if (sayT > 0 && !paused && (sayT -= dt) <= 0) $('aviso').textContent = '';
  if (feitoT > 0 && !paused && (feitoT -= dt) <= 0) $('feito').hidden = true;
  if (me) hud();
  Sound.engine(me ? Math.hypot(me.vx, me.vy) : 0, me && me.slide || 0, me && me.gas && race.count <= 0, !!me && !paused && screen === 'corrida' && me.fall <= 0);
}

/* ---------- ecrãs ---------- */
function show(id) {
  screen = id; document.body.classList.toggle('tres', id === 'escolha' || !!race); for (const s of document.querySelectorAll('.ecra')) s.hidden = s.id !== id;
  $('hud').hidden = id !== 'corrida' && id !== 'pausa'; $('comandos').hidden = id !== 'corrida';
  document.body.classList.toggle('a-correr', id === 'corrida');
}
function toMenu() { treino = null; paused = false; Sound.music('menu'); Sound.rate(1); $('aviso').textContent = ''; sayT = 0; race = null; Sound.engine(0, 0, false, false); show('titulo'); }
// As músicas rodam: cada pista que começa leva a seguinte. Recomeçar a mesma pista não muda.
// um circuito pode trazer as suas músicas, uma por pista; onde não há, toca a seguinte da lista
const MUSICAS = ['corrida', 'feira', 'quarto', 'voo', 'ondas', 'orbita', 'recreio'], propria = (i = pistaAtual()) => circ.musicas && circ.musicas[i % circ.musicas.length] || MUSICAS[save.faixa];
// Repetir uma pista já feita: corre-se na mesma, mas os pontos do circuito ficam como estavam.
function repetir(i, meio) { treino = { i, solto: !meio }; start(); }
function voltarAoCircuito() { const solto = treino.solto; treino = null; paused = false; releaseAll(); Sound.rate(1); Sound.engine(0, 0, false, false); Sound.music('menu'); $('aviso').textContent = ''; sayT = 0; race = null; cups(!solto); }
function startTrack() { treino = null; save.faixa = (save.faixa + 1) % MUSICAS.length; store(); Sound.music(propria()); start(); }
function startCup() {
  const me = PERSONAGENS.find(p => p.id === save.quem) || PERSONAGENS[0];
  taca = { i: 0, pontos: {}, lugares: [], rivais: PERSONAGENS.filter(p => p !== me).sort(() => Math.random() - .5).slice(0, 3) };
  startTrack();
}
function next() { const l = prontas(circ); if (taca.i + 1 < l.length) { taca.i++; cups(true); } else if (l.length > 1) podium(); else startCup(); }
const breathe = () => new Promise(ok => { const t = setTimeout(ok, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 0)); });
let loading = false;
async function start() {
  const p = (treino && treino.solto ? pistasLivres(circ) : circ.pistas).filter(q => q.def)[pistaAtual()], chave = p.def.id + ' ' + nv(); if (loading) return;
  if (!T || T.chave !== chave) { // a pista só se monta quando é escolhida
    loading = true; releaseAll(); const e = $('montar'); $('montarImg').src = 'img/' + p.img + '.jpg'; $('montarNome').textContent = p.nome; e.hidden = false; const bar = v => { $('montarBarra').firstChild.style.transform = 'scaleX(' + v + ')'; };
    try { bar(.15); await breathe(); View.icons(); bar(.35); await breathe(); loadTrack(variante(p.def, nv())); T.chave = chave; bar(.8); await breathe(); newRace(false); resize(); View.draw(race, 0, atras() ? 'tras' : 'corrida', race.cars.find(c => c.me), 0); bar(1); await breathe(); }
    catch (x) { console.error(x); T = null; race = null; e.hidden = true; loading = false; $('falha').hidden = false; return; }
    e.hidden = true; loading = false;
  }
  $('btOutra').disabled = false; paused = false; releaseAll(); $('aviso').textContent = ''; $('feito').hidden = true; Sound.rate(1); Sound.music(propria()); shown = undefined; $('dicas').hidden = false; newRace(false); $('dica1').textContent = atras() ? fala('Vira para os lados') : fala('Aponta para onde queres ir'); show('corrida'); acc = 0; last = performance.now(); }
function pause() { if (screen !== 'corrida') return; if (race.done) return; $('btVista').hidden = secreto(); const mu = Multi.on; if (mu && Multi.espera) return; paused = !mu; $('pausaTit').textContent = mu ? fala('A corrida continua') : fala('Pausa'); $('btReiniciar').hidden = mu; releaseAll(); $('btVista').textContent = atras() ? fala('Ver de cima') : fala('Ver de trás do carro'); $('btSair').textContent = mu ? fala('Sair do multiplayer') : treino ? treino.solto ? fala('Escolher outra pista') : fala('Voltar ao circuito') : fala('Sair da corrida'); show('pausa'); }
function resume() { paused = false; show('corrida'); last = performance.now(); acc = 0; }
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
const faceCanvas = (ch, px) => View.face(ch, px);
function results() {
  if (Multi.on) return Multi.resultados();
  const order = rank(), pos = race.pos;
  // quem ainda não chegou fica pela ordem em que ia
  order.splice(order.findIndex(c => c.me), 1); order.splice(pos, 0, race.cars.find(c => c.me));
  $('resTitulo').textContent = [fala('Primeiro lugar!'), fala('Segundo lugar!'), fala('Terceiro lugar!'), fala('Quarto lugar')][pos];
  if (race.time === null) $('resTitulo').textContent = fala('Acabou o tempo!');
  $('resTempo').textContent = race.time === null ? fala('Apanha as caixas azuis com o relógio: cada uma dá mais 5 segundos.') : race.record ? fala('Tempo {0}, o teu novo recorde', fmt(race.time)) : fala('Tempo {0}. Recorde {1}', fmt(race.time), fmt(save.rec[recId(T.def)]));
  $('btMenu').textContent = treino ? fala('Repetir outra vez') : fala('Menu');
  if (treino) {
    $('btOutra').textContent = treino.solto ? fala('Escolher outra pista') : fala('Voltar ao circuito'); $('resNota').textContent = treino.solto ? '' : fala('Estás a repetir a pista, por isso os pontos do circuito não mudam.'); const ol = $('resLista'); ol.textContent = '';
    order.forEach((c, i) => { const li = el('li', c.me ? 'eu' : ''); li.append(el('b', '', ordinal(i + 1)), faceCanvas(c.ch, 40), el('span', '', c.nome)); ol.append(li); });
    Sound.rate(1); Sound.music('menu'); show('resultado'); return;
  }
  const l = prontas(circ), many = l.length > 1;
  order.forEach((c, i) => { taca.pontos[c.ch.id] = (taca.pontos[c.ch.id] || 0) + PONTOS[i]; });
  taca.lugares[taca.i] = pos + 1; const mine = taca.pontos[save.quem]; if (taca.i === l.length - 1) { save.taca[tacaId(circ)] = Math.max(save.taca[tacaId(circ)] || 0, mine); store(); }
  $('btOutra').textContent = taca.i < l.length - 1 ? fala('Próxima pista') : many ? fala('Ver quem ganhou') : fala('Correr outra vez');
  const soon = circ.pistas.find(p => !p.def); $('resNota').textContent = soon && taca.i === l.length - 1 ? fala('A pista seguinte, {0}, ainda não está feita.', soon.nome.toLowerCase()) : '';
  const ol = $('resLista'); ol.textContent = '';
  order.forEach((c, i) => { const li = el('li', c.me ? 'eu' : ''); li.append(el('b', '', ordinal(i + 1)), faceCanvas(c.ch, 40), el('span', '', c.nome), el('strong', '', '+' + PONTOS[i] + (many ? ' = ' + taca.pontos[c.ch.id] : ''))); ol.append(li); });
  Sound.rate(1); Sound.music('menu'); show('resultado');
}
function podium() {
  const order = rank().map(c => ({ c, p: taca.pontos[c.ch.id] })).sort((a, b) => b.p - a.p), i = order.findIndex(o => o.c.me);
  $('resTitulo').textContent = i === 0 ? fala('Ganhaste o circuito {0}!', circ.nome) : fala('Ficaste em {0} no circuito {1}', ordinal(i + 1), circ.nome);
  $('resTempo').textContent = fala('Pontos somados das {0} pistas.', prontas(circ).length);
  const ol = $('resLista'); ol.textContent = '';
  order.forEach((o, n) => { const li = el('li', o.c.me ? 'eu' : ''); li.append(el('b', '', ordinal(n + 1)), faceCanvas(o.c.ch, 40), el('span', '', o.c.nome), el('strong', '', String(o.p))); ol.append(li); });
  $('btOutra').textContent = fala('Correr outra vez'); taca.fim = true; Sound.fx(i < 2 ? 'vitoria' : 'fim');
}
function buildPick() {
  const w = $('lista');
  PERSONAGENS.forEach(p => { const b = el('button', 'pessoa'); b.type = 'button'; b.dataset.id = p.id; b.append(faceCanvas(p, 58), vivo(el('span'), () => p.nome)); b.onclick = () => { save.quem = p.id; store(); Sound.fx('clique'); pick(); }; w.append(b); });
  pick();
}
function pick() {
  const p = PERSONAGENS.find(q => q.id === save.quem) || PERSONAGENS[0];
  for (const b of $('lista').children) b.setAttribute('aria-pressed', b.dataset.id === p.id);
  $('lema').textContent = p.lema; $('nome').placeholder = p.nome;
  const bar = (id, v, a, b) => $(id).style.setProperty('--v', lerp(.25, 1, clamp((v - a) / (b - a), 0, 1)));
  const b0 = $('lista').querySelector('[aria-pressed=true]'); if (b0) $('lista').scrollLeft = b0.offsetLeft - $('lista').offsetLeft - $('lista').clientWidth / 2 + b0.offsetWidth / 2;
  bar('bVel', p.vel, .98, 1.03); bar('bCurva', p.curva, .96, 1.1); bar('bPeso', p.peso, .85, 1.6);
}
// Três modos: no livre escolhe-se qualquer pista de qualquer circuito; na competição fazem-se as 5 de um circuito, com pontos.
function modos() {
  const w = $('modoLista'); w.textContent = '';
  const um = (id, nome, txt, pistas) => { const b = el('button', 'modo'), f = el('div', 'fotos'), t = el('div', 'texto'); b.type = 'button'; for (const p of pistas) { const im = el('img'); im.src = 'img/' + p.img + '.jpg'; im.alt = ''; f.append(im); } t.append(el('h3', '', nome), el('p', '', txt)); b.append(f, t); b.onclick = () => { Sound.init(); Sound.fx('clique'); save.modo = id; store(); cups(); }; w.append(b); };
  um('livre', fala('Modo livre'), fala('Escolhe a pista que quiseres, de qualquer circuito.'), CIRCUITOS.slice(0, 6).map((c, i) => c.pistas[(i * 2 + 1) % 5]));
  um('comp', fala('Competição'), fala('Faz um circuito completo, soma pontos e luta pelo primeiro lugar.'), circ.pistas);
  const m = el('button', 'modo muitos'), f = el('div', 'fotos'), t = el('div', 'texto'), sem = !navigator.onLine || !window.RTCPeerConnection; m.type = 'button'; m.disabled = sem; for (const n of ['parque', 'aneis']) { const im = el('img'); im.src = 'img/' + n + '.jpg'; im.alt = ''; f.append(im); }
  t.append(el('h3', '', 'Multiplayer'), el('p', '', sem ? fala('Precisa de internet para os aparelhos se encontrarem.') : fala('Até 4 pessoas em casa, cada uma no seu telemóvel ou tablet.'))); m.append(f, t); m.onclick = () => { Sound.init(); Sound.fx('clique'); Multi.abre(); }; w.append(m);
  show('modo');
}
// Página que explica tudo o que pode sair das caixas.
function presentes() {
  const w = $('preLista'); w.textContent = ''; for (const [t, n, ks] of [
    ['Ajudam-te', '', ['pimenta', 'gasosa', 'iman', 'mola', 'fermento', 'bolha', 'fantasma', 'tapete', 'troca', 'duplo']],
    ['Só para quem vai em primeiro', 'Quem vai à frente recebe coisas mais fracas, para os outros o poderem apanhar.', ['confetes']],
    ['Atrapalham os outros', '', ['patos', 'azeite', 'ervilhas', 'berlindes', 'buzina', 'despertador', 'pocao', 'nuvem', 'gelo']],
    ['Azares', 'Só nos níveis normal e avançado. A bolha protege-te.', Object.keys(AZARES)],
    ['Bichos do Mundo Selvagem', 'Vivem nas pistas desse circuito. A bolha protege-te.', BICHADAS],
    ['Caixas azuis', 'Só no nível avançado, que é contra o relógio.', ['relogio']]]) {
    w.append(el('h3', '', fala(t))); if (n) w.append(el('p', 'nota', fala(n))); const ul = el('ul'); w.append(ul);
    for (const k of ks) { const li = el('li'), c = el('canvas'), d = el('div'); c.width = c.height = 120; c.getContext('2d').drawImage(View.icon(k), 0, 0, 120, 120); d.append(el('b', '', PODERES[k].nome.replace(/^[^!]+! /, '').replace('!', '')), el('span', '', PODERES[k].faz)); li.append(c, d); ul.append(li); }
  }
  show('presentes'); $('presentes').scrollTop = 0;
}
let livreI = 0;
function correrLivre() { treino = { i: livreI, solto: true }; save.faixa = (save.faixa + 1) % MUSICAS.length; store(); start(); }
const resumo = d => fala('{0} voltas', d.voltas) + (save.nivel === 'avancado' ? fala(', contra o relógio') : '') + (save.rec[recId(d)] ? fala('. Recorde {0}', fmt(save.rec[recId(d)])) : '');
// Mostra o circuito: em grande a pista que vem a seguir (ou a escolhida, no modo livre) e por baixo as 5.
// "meio" é a passagem entre pistas, com os lugares já conseguidos.
function cups(meio) {
  const livre = !meio && save.modo === 'livre', pistas = livre ? pistasLivres(circ) : circ.pistas; livreI = Math.min(livreI, pistas.length - 1); const i = meio ? taca.i : livre ? livreI : 0, p = pistas[i], nav = $('circuitos'), ol = $('percurso'), de = nav.scrollLeft, dl = ol.scrollLeft, outra = screen !== 'tacas';
  nav.hidden = !!meio; nav.textContent = '';
  for (const c of CIRCUITOS) { const s = el('li', c === circ ? 'este' : ''), b = el('button', '', c.nome); b.type = 'button'; b.setAttribute('aria-pressed', c === circ); b.onclick = () => { if (c === circ) return; circ = c; livreI = 0; save.circ = c.id; store(); Sound.fx('clique'); cups(); }; s.append(b); nav.append(s); }
  $('tacaTitulo').textContent = meio ? fala('A seguir') : livre ? fala('Modo livre') : fala('Competição');
  $('tacaPontos').textContent = meio ? fala('Tens {0} pontos', taca.pontos[save.quem]) : livre ? fala('Toca na pista que queres') : save.taca[tacaId(circ)] ? fala('O teu melhor: {0} pontos', save.taca[tacaId(circ)]) : fala('Somas pontos em 5 pistas');
  $('heroi').src = 'img/' + p.img + '.jpg'; $('heroiNome').textContent = p.nome; $('heroiInfo').textContent = (livre ? '' : fala('Pista {0} de {1}, ', i + 1, circ.pistas.length)) + resumo(p.def);
  ol.textContent = ''; ol.setAttribute('aria-label', livre ? fala('Escolhe a pista') : fala('Pistas do circuito'));
  ol.classList.toggle('seis', pistas.length > 5);
  pistas.forEach((q, n) => {
    const st = livre ? (n === i ? 'agora' : 'feita') : n < i ? 'feita' : n === i ? 'agora' : 'depois', li = el('li', st), im = el('img'); im.src = 'img/' + q.img + '.jpg'; im.alt = ''; const f = el('div'); f.append(im, el('b', '', q === circ.secreta ? '?' : String(n + 1))); if (q === circ.secreta) li.classList.add('secreta');
    const pode = livre || (meio && st === 'feita'), alvo = pode ? el('button', 'repetir') : li;
    if (pode) { alvo.type = 'button'; alvo.setAttribute('aria-label', fala(livre ? 'Escolher {0}' : 'Repetir {0}', q.nome)); if (livre) alvo.setAttribute('aria-pressed', n === i); alvo.onclick = () => { Sound.init(); Sound.fx('clique'); if (livre) { livreI = n; cups(); } else repetir(n, meio); }; li.append(alvo); }
    const rec = save.rec[recId(q.def)];
    alvo.append(f, el('span', '', q.nome), el('small', '', livre ? (n === i ? fala('Escolhida') : rec ? fmt(rec) : q === circ.secreta ? fala('Nível secreto') : '') : { feita: taca && taca.lugares[n] ? fala('{0} lugar', ordinal(taca.lugares[n])) : '', agora: meio ? fala('Agora') : fala('A primeira'), depois: fala('A seguir') }[st])); if (pode && !livre) f.append(el('em', '', fala('Repetir'))); if (st === 'agora') li.setAttribute('aria-current', 'step'); ol.append(li);
  });
  $('btTacasVoltar').textContent = meio ? fala('Sair') : fala('Voltar'); $('btCorrer').onclick = () => { Sound.init(); Sound.fx('clique'); meio ? startTrack() : livre ? correrLivre() : startCup(); };
  Sound.need(MUSICAS[(save.faixa + 1) % MUSICAS.length]); if (circ.musicas) Sound.need(propria(i));
  $('tacas').dataset.meio = meio ? 1 : ''; show('tacas'); const a = ol.querySelector('.agora'), e = nav.querySelector('.este');
  if (outra) $('tacas').scrollTop = 0; if (!livre || outra) ol.scrollLeft = a.offsetLeft - ol.offsetLeft - (meio || livre ? a.offsetWidth + 16 : 30); else ol.scrollLeft = dl; // a anterior fica à vista, para se poder repetir
  nav.scrollLeft = outra ? e.offsetLeft - nav.offsetLeft - 30 : de;
}

/* ---------- controlos ---------- */
const pad = $('comandos'), stick = $('stick'), knob = $('knob'), REACH = 56;
let joy = null, toque = null, toqueT = 0; const pedals = new Set();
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
  if (e.target.closest('#btPausa')) { pause(); return; }
  try { pad.setPointerCapture(e.pointerId); } catch {}
  if (stickSide(e.clientX)) { if (joy) return; const n = performance.now(); if (n - toqueT < 330 && race) { toqueT = 0; toque = null; gracinha(race.cars.find(c => c.me)); } else toque = { t: n, x: e.clientX, y: e.clientY }; restStick(); const b = stick.getBoundingClientRect(); joy = { id: e.pointerId, x: e.clientX, y: e.clientY, home: { x: b.x + b.width / 2, y: b.y + b.height / 2 } }; moveStick(e); }
  else { pedals.add(e.pointerId); input.gas = true; }
  sync();
});
pad.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) { if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 16) toque = null; moveStick(e); sync(); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (joy && joy.id === e.pointerId) { if (toque && n === 'pointerup' && performance.now() - toque.t < 240) toqueT = performance.now(); toque = null; restStick(); } if (pedals.delete(e.pointerId)) input.gas = pedals.size > 0; sync(); });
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
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && race) gracinha(race.cars.find(c => c.me)); }
  if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => { if (keys[e.code]) { input[keys[e.code]] = false; sync(); } if (e.code === 'Space' && screen === 'corrida') e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.suspend(); } else if (Sound.state !== 'none') Sound.init(); });
// O iOS só deixa haver som depois de um toque.
for (const n of ['pointerup', 'touchend', 'keydown']) addEventListener(n, () => Sound.init(), { passive: true });

const go = (id, f) => $(id).addEventListener('click', () => { Sound.init(); Sound.fx('clique'); f(); });
go('btJogar', () => show('escolha')); go('btDef', () => { show('definicoes'); updateUi(); }); go('btEscVoltar', () => show('titulo')); go('btPresentes', presentes); go('btAjuda', () => { show('ajuda'); $('ajuda').scrollTop = 0; }); go('btAjudaVoltar', () => show('titulo')); go('btPreVoltar', () => show('titulo'));
$('formNome').addEventListener('submit', e => { e.preventDefault(); save.nome = $('nome').value.trim().slice(0, 12); store(); $('nome').blur(); Sound.fx('clique'); modos(); });
go('btTacasVoltar', () => $('tacas').dataset.meio ? toMenu() : modos()); go('btModoVoltar', () => show('escolha')); go('btContinuar', resume); go('btReiniciar', start); go('btSair', () => Multi.on ? Multi.sair() : treino ? voltarAoCircuito() : toMenu()); go('btVista', () => { const v = atras() ? 'cima' : 'tras'; if (T.def.paredes) vistaDentro = v; else { save.visao = v; $('visao').checked = atras(); store(); } $('dica1').textContent = atras() ? fala('Vira para os lados') : fala('Aponta para onde queres ir'); $('btVista').textContent = atras() ? fala('Ver de cima') : fala('Ver de trás do carro'); }); go('btOutra', () => Multi.on ? Multi.outra() : treino ? voltarAoCircuito() : taca.fim ? startCup() : next()); go('btMenu', () => Multi.on ? Multi.sair() : treino ? start() : toMenu()); go('btDefVoltar', () => show('titulo'));
$('musica').checked = save.musica; $('efeitos').checked = save.efeitos; $('nome').value = save.nome;
$('musica').onchange = e => { save.musica = Sound.on.music = e.target.checked; Sound.apply(); store(); };
const side = () => document.body.classList.toggle('trocado', save.trocar); side();
$('visao').checked = save.visao === 'tras'; $('visao').onchange = e => { save.visao = e.target.checked ? 'tras' : 'cima'; store(); };
$('trocar').checked = save.trocar; $('trocar').onchange = e => { save.trocar = e.target.checked; store(); side(); };
// As bandeiras mudam o jogo todo na hora; estão no ecrã inicial e nas definições.
traduzTabelas(); traduz();
const bandeiras = () => { for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', b.dataset.l === LINGUA); }; bandeiras();
for (const b of document.querySelectorAll('[data-l]')) b.onclick = () => { Sound.init(); Sound.fx('clique'); if (b.dataset.l === LINGUA) return; LINGUA = save.lingua = b.dataset.l; store(); traduzTabelas(); traduz(); bandeiras(); levels(); pick(); updateUi(); };
// A dificuldade escolhe-se nas definições ou antes de correr; os dois sítios andam sempre a par.
for (const w of document.querySelectorAll('.niveis')) for (const k in NIVEIS) { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'nivel-' + w.dataset.onde; i.value = k; l.append(i, vivo(el('span'), () => NIVEIS[k].nome)); i.onchange = () => { save.nivel = k; store(); Sound.fx('clique'); levels(); if (screen === 'tacas') cups(!!$('tacas').dataset.meio); }; w.append(l); }
function levels() { for (const i of document.querySelectorAll('.niveis input')) i.checked = i.value === save.nivel; for (const n of document.querySelectorAll('.nivelNota')) n.textContent = nivel().nota; }
levels();
$('efeitos').onchange = e => { save.efeitos = Sound.on.fx = e.target.checked; Sound.apply(); store(); };

/* ---------- atualizações ---------- */
let reg = null, wantReload = false;
let canSW = false; try { canSW = !!navigator.serviceWorker; } catch {}
const upd = $('btAtualizar'), updMsg = $('updMsg');
function updateUi() {
  $('versao').textContent = fala('Versão {0}', VERSION); $('instalar').hidden = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!canSW) { upd.disabled = true; upd.textContent = fala('Procurar atualizações'); updMsg.textContent = fala('Isto é uma prévia. As atualizações funcionam na versão instalada.'); return; }
  const w = reg && reg.active && reg.waiting; upd.textContent = w ? fala('Atualizar agora') : fala('Procurar atualizações'); if (w) updMsg.textContent = fala('Há uma versão nova pronta.'); $('novo').hidden = !w;
}
upd.onclick = async () => {
  if (reg && reg.waiting) { wantReload = true; reg.waiting.postMessage('atualizar'); updMsg.textContent = fala('A atualizar…'); return; }
  upd.disabled = true; updMsg.textContent = fala('A procurar…');
  try {
    if (!reg) reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    await reg.update(); const w = reg.installing;
    if (w) await new Promise((ok, no) => { const f = () => w.state === 'installed' || w.state === 'activated' ? ok() : w.state === 'redundant' ? no() : 0; w.addEventListener('statechange', f); f(); });
    updMsg.textContent = reg.waiting ? '' : fala('Já tens a versão mais recente.');
  } catch { updMsg.textContent = fala('Não consegui procurar. Vê se tens internet e tenta outra vez.'); }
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
  const steps = [...View.boot(canvas), [fala('A chamar os pilotos…'), () => { buildPick(); Multi.liga(); resize(); updateUi(); show('titulo'); }]];
  for (let i = 0; i < steps.length; i++) { progress(.45 + .55 * i / steps.length, steps[i][0]); await breathe(); steps[i][1](); }
  progress(1, fala('Partida!')); await breathe(); document.body.classList.add('pronto'); requestAnimationFrame(frame);
  setTimeout(() => { $('splash').remove(); Sound.more(); offline(); }, 600);
})().catch(e => { console.error(e); $('falha').hidden = false; $('splash').hidden = true; });
