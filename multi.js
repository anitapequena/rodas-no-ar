'use strict';
// Multiplayer: cada aparelho conduz o seu carro e diz aos outros onde vai. Quem criou a sala (o "mestre") conduz também os
// rivais e decide o que é de todos: caixas, presentes e quem apanhou quem. Os convidados recebem essas decisões e repetem-nas.
// Cada convidado só está ligado ao mestre, que passa a cada um o que os outros fazem. Cada pessoa tem um número (id); o mestre é o 0.
const Multi = (() => {
  const LUGARES = 4;
  const M = { on: false, papel: null, nivel: 'normal' };
  let sala = null, ligas = [], porta = null, eu = 0, proximo = 1, relogio = 0, antes = 0, passos = 0, ordem = 0, tira = false, pedido = 0, copa = null;
  const agora = () => performance.now(), texto = (v, n) => String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n), pessoa = id => PERSONAGENS.find(p => p.id === id);
  const mestre = () => M.papel === 'mestre', carro = i => race && race.cars[i];
  M.segue = () => M.on && M.papel === 'convidado' && !tira; // o convidado não decide nada sozinho
  M.diz = m => { if (M.on && !tira) manda(m); };
  const manda = (m, menos) => { for (const l of ligas) if (l !== menos && (l.id !== undefined || !mestre())) l.c.manda(m); };
  const junta = (c, id) => { const l = { c, id, visto: agora(), vivo: agora(), ultima: -1, rtt: .03, carregou: false }; ligas.push(l); c.ouve(m => recebe(m, l), () => caiu(l)); return l; };
  const eliga = id => ligas.some(l => l.id === id), jog = id => sala && sala.jog.find(j => j.id === id);
  // um circuito são sempre 5 pistas, escritas "circuito número"; o personalizado junta pistas de qualquer circuito
  const MEU = 'meu', pistasDe = id => [0, 1, 2, 3, 4].map(i => id + ' ' + i), pista = q => { const [c, i] = String(q).split(' '), k = CIRCUITOS.find(x => x.id === c); return k && k.pistas[i] ? { c: k, i: +i, p: k.pistas[i] } : null; };
  const listaBoa = l => Array.isArray(l) && l.length === 5 && l.every(pista) && new Set(l).size === 5, nomeCirc = id => (CIRCUITOS.find(c => c.id === id) || { nome: fala('Circuito personalizado') }).nome;
  const aviso = t => { const e = $('feito'); e.textContent = t; e.className = ''; e.hidden = false; feitoT = 3.5; };

  /* ---------- sala ---------- */
  const ERROS = { sala: 'Não encontrei essa sala. Confirma o código.', cheia: 'Essa sala já está cheia. Cabem {0} pessoas.', comecou: 'A corrida já começou. Espera que acabe e tenta outra vez.', versao: 'Os dois aparelhos têm versões diferentes do jogo. Atualizem nas definições e tentem outra vez.', rede: 'O multiplayer só funciona no wi-fi de casa. Liguem os dois aparelhos ao mesmo wi-fi.', ligacao: 'Não consegui ligar os dois aparelhos. Confirma que estão no mesmo wi-fi.', servico: 'Não consegui chegar à internet. Tenta outra vez daqui a pouco.' };
  const diz = t => { $('multiErro').textContent = t || ''; };
  const livre = (ch, menos) => !sala.jog.some(j => j.id !== menos && j.ch === ch);
  const espalha = () => { if (mestre()) for (const l of ligas) if (l.id !== undefined) l.c.manda(['sala', { ...sala, eu: l.id }]); pinta(); };
  function abre() { $('multiInicio').hidden = false; $('multiSala').hidden = true; diz(''); $('multiCriar').disabled = $('multiEntrar').disabled = false; show('multi'); }
  function fecha(t) { // larga tudo e volta ao princípio do multiplayer
    pedido++; clearInterval(relogio); relogio = 0; for (const l of ligas.splice(0)) l.c.fecha(); if (porta) porta.fecha(); porta = null; sala = null; copa = null; M.on = false; M.papel = null; if (race) { race = null; treino = null; paused = false; releaseAll(); Sound.rate(1); Sound.engine(0, 0, false, false); Sound.music('menu'); $('aviso').textContent = ''; sayT = 0; }
    circ = CIRCUITOS.find(c => c.id === save.circ) || CIRCUITOS[0]; $('montar').hidden = true; abre(); diz(t);
  }
  async function criar() {
    const meu = ++pedido; diz(fala('A criar a sala…')); $('multiCriar').disabled = $('multiEntrar').disabled = true;
    try { const p = await Rede.criar(() => M.on ? 'comecou' : !sala || ligas.length >= LUGARES - 1 ? 'cheia' : '', c => junta(c)); if (meu !== pedido) return p.fecha(); porta = p; M.papel = 'mestre'; M.codigo = p.codigo; eu = 0; proximo = 1;
      const c = circ; sala = { jog: [{ id: 0, nome: nome(), ch: save.quem, pronto: false, ca: true }], circ: c.id, lista: pistasDe(c.id), nivel: save.nivel }; $('multiNome').value = nome(); comeca(); }
    catch (e) { if (meu === pedido) { abre(); diz(fala(ERROS[e.message] || ERROS.servico, LUGARES)); } }
  }
  async function entrar() {
    const cod = $('multiCodigo').value.replace(/\D/g, ''); if (cod.length !== 5) return diz(fala('O código tem 5 números.')); const meu = ++pedido; $('multiCodigo').blur(); diz(fala('À procura da sala…')); $('multiCriar').disabled = $('multiEntrar').disabled = true;
    try { const c = await Rede.entrar(cod); if (meu !== pedido) return c.fecha(); M.papel = 'convidado'; M.codigo = cod; eu = -1; junta(c, 0); c.manda(['ola', { nome: nome(), ch: save.quem }]); }
    catch (e) { if (meu === pedido) { abre(); diz(fala(ERROS[e.message] || ERROS.ligacao, LUGARES)); } }
  }
  const nome = () => texto(save.nome, 12) || (pessoa(save.quem) || PERSONAGENS[0]).nome;
  function comeca() { $('multiInicio').hidden = true; $('multiSala').hidden = false; diz(''); pinta(); show('multi'); clearInterval(relogio); relogio = setInterval(tique, 250); }
  function tique() { if (sala) for (const l of ligas) l.c.rapida(['ping', agora()]); }
  function pintaTempo() {
    const s = sala, outros = s.jog.filter(j => j.id), faltam = outros.filter(j => !j.pronto || !j.ca).map(j => j.nome);
    $('multiTempo').textContent = !mestre() ? fala('À espera que {0} comece', s.jog[0].nome) : !outros.length ? fala('Diz este código a quem vai jogar') : faltam.length ? fala('Ainda a escolher: {0}', faltam.join(', ')) : fala('Todos prontos. Podes começar!');
  }
  function pinta() {
    if (!sala) return; const s = sala; pintaTempo(); $('multiCod').textContent = M.codigo;
    const ul = $('multiJog'); ul.textContent = ''; for (let i = 0; i < LUGARES; i++) { const j = s.jog[i], li = el('li', j && j.id === eu ? 'eu' : ''); if (j) li.append(faceCanvas(pessoa(j.ch), 40), el('span', '', nomeDe(pessoa(j.ch), j.nome)), el('small', '', !j.id ? fala('Criou a sala') : !j.ca ? fala('A ver os resultados') : j.pronto ? fala('Pronto') : fala('A escolher'))); else { li.className = 'vago'; li.append(el('span', '', fala('Lugar livre'))); } ul.append(li); }
    const im = $('multiImgs'); im.textContent = ''; for (const q of s.lista) { const e = el('img'), p = pista(q).p; e.src = 'img/' + p.img + '.jpg'; e.alt = p.nome; im.append(e); } $('multiPistaNome').textContent = nomeCirc(s.circ) + ', ' + NIVEIS[s.nivel].nome.toLowerCase(); $('multiPistaNome').hidden = mestre(); $('multiMestre').hidden = !mestre(); if (mestre()) { $('multiCirc').value = s.circ; $('multiMudar').hidden = s.circ !== MEU; $('multiNivel').value = s.nivel; }
    const meu = jog(eu); if (!meu) return; for (const b of $('multiLista').children) { b.setAttribute('aria-pressed', b.dataset.id === meu.ch); b.disabled = !livre(b.dataset.id, eu) || meu.pronto; }
    $('multiNome').disabled = meu.pronto; $('multiPronto').disabled = mestre() && s.jog.length < 2; $('multiPronto').textContent = mestre() ? fala('Começar o circuito') : meu.pronto ? fala('Ainda quero mudar') : fala('Estou pronto'); $('multiPronto').classList.toggle('sim', !meu.pronto);
  }
  // o que cada um quer: o mestre confirma e espalha a sala, para nunca haver duas personagens iguais
  function muda(i, q) { const j = jog(i); if (!j) return; if (q.nome !== undefined) j.nome = texto(q.nome, 12) || pessoa(j.ch).nome; if (q.ch !== undefined && pessoa(q.ch) && livre(q.ch, i)) { if (pessoa(j.ch).nomes.includes(j.nome)) j.nome = pessoa(q.ch).nome; j.ch = q.ch; } if (q.pronto !== undefined) j.pronto = !!q.pronto; if (q.ca !== undefined) { j.ca = !!q.ca; if (j.ca) j.pronto = false; } espalha(); }
  const quero = q => { if (!sala) return; if (mestre()) muda(0, q); else manda(['quero', q]); };

  /* ---------- da sala para a corrida ---------- */
  function prepara() {
    if (M.on || !sala || sala.jog.length < 2) return;
    const usados = sala.jog.map(j => j.ch), rivais = PERSONAGENS.filter(p => !usados.includes(p.id)).sort(() => Math.random() - .5).slice(0, 4 - sala.jog.length);
    const grelha = [...rivais.map(p => ({ ch: p.id, nome: p.nome, dono: -1 })), ...sala.jog.map(j => ({ ch: j.ch, nome: j.nome, dono: j.id })).sort(() => Math.random() - .5)];
    segue({ circ: sala.circ, lista: sala.lista, n: 0, nivel: sala.nivel, grelha, pontos: grelha.map(() => 0) });
  }
  const segue = d => { manda(['prepara', d]); arranca(d); };
  // a pista seguinte, com a mesma grelha; quem saiu passa a ser conduzido pelo jogo até ao fim
  const seguinte = () => segue({ ...copa, n: copa.n + 1, grelha: copa.grelha.map(g => g.dono > 0 && !eliga(g.dono) ? { ...g, dono: -1 } : g) });
  async function arranca(d) {
    const g = d.grelha, q = listaBoa(d.lista) && pista(d.lista[d.n]); if (!q || !Array.isArray(d.pontos) || d.pontos.length !== 4 || !d.pontos.every(Number.isFinite) || !NIVEIS[d.nivel] || !Array.isArray(g) || g.length !== 4 || g.some(q => !pessoa(q.ch))) return fecha(ERROS.ligacao); copa = { ...d, fim: false }; save.faixa = (save.faixa + 1) % MUSICAS.length;
    M.on = true; M.nivel = d.nivel; M.grelha = g.map(q => ({ ch: pessoa(q.ch), nome: texto(q.nome, 12), dono: q.dono, eu: q.dono === eu })); M.espera = true; M.carregou = false; M.vez = (M.vez || 0) + 1; const vez = M.vez; ligas.forEach(l => { l.carregou = false; l.ultima = -1; l.vivo = agora(); }); sala.jog.forEach(j => { j.ca = false; j.pronto = false; }); ordem = 0; circ = q.c; treino = { i: q.i, solto: true }; race = null; // a corrida anterior não pode continuar com a pista nova
   
    await start(); if (!M.on || vez !== M.vez) return; ligas.forEach(l => l.visto = agora()); if (!race) return fecha(fala('Não consegui montar a pista neste aparelho.')); say(fala('À espera dos outros…'), 60); M.carregou = true; mestre() ? pronta() : M.papel === 'sozinho' ? partida(0) : manda(['carregou']);
  }
  function pronta() { if (!M.on || !M.espera || !M.carregou || ligas.some(l => l.id !== undefined && !l.carregou)) return; manda(['partida']); partida(0); }
  function partida(atraso) { M.espera = false; ligas.forEach(l => l.vivo = agora()); if (!race) return; race.count = 3.6 - atraso; race.beep = 4; race.clock = atraso; sayT = 0; $('aviso').textContent = ''; }
  M.nova = r => { // chamado quando a corrida nasce
    r.cars.forEach((c, i) => { const g = M.grelha[i]; c.gente = g.dono >= 0; c.dono = g.dono; c.rem = mestre() ? g.dono > 0 && eliga(g.dono) : !g.eu; c.foi = mestre() && g.dono > 0 && !c.rem; });
  };

  /* ---------- durante a corrida ---------- */
  const R1 = v => Math.round(v * 10) / 10, R3 = v => Math.round(v * 1000) / 1000;
  const estado = (c, i) => { const p = c.rem && c.rumo || c; return [i, R1(p.x), R1(p.y), R3(p.a), R1(c.vx), R1(c.vy), R1(p.h), R1(c.base), R1(p.prog), R3(c.steer), Math.round(c.slide || 0), R3(c.pitch), (c.air ? 1 : 0) | (c.gas ? 2 : 0), c.cut, R3(c.fall), R1(c.rocket), R1(c.spin), R1(c.ice), R1(c.inv)]; };
  function vale(e) { return Array.isArray(e) && e.length === 19 && e.every((v, i) => i === 13 && v === null || Number.isFinite(v)) && carro(e[0]) && (e[13] === null || T.cuts[e[13]]); }
  const veste = (c, e) => { c.h = e[6]; c.base = e[7]; c.air = !!(e[12] & 1); c.gas = !!(e[12] & 2); c.cut = e[13]; c.fall = e[14]; };
  function posicao(e, lag) {
    const c = carro(e[0]); if (!c || !c.rem) return; lag *= PRESSA; const p = { x: e[1] + e[4] * lag, y: e[2] + e[5] * lag, a: e[3], vx: e[4], vy: e[5], h: e[6], base: e[7], prog: e[8] + Math.hypot(e[4], e[5]) * lag, steer: e[9], slide: e[10], pitch: e[11], t: 0 }; c.rumo = p; c.air = !!(e[12] & 1); c.gas = !!(e[12] & 2); c.cut = e[13]; c.fall = e[14];
    if (!(c.marca > race.clock - .45)) { c.rocket = e[15]; c.spin = e[16]; c.ice = e[17]; c.inv = e[18]; } // logo a seguir a um acontecimento, vale o acontecimento
  }
  // carro de outro aparelho: continua em frente até chegar notícia e acerta-se devagar, para não dar saltos
  M.anda = (c, dt) => {
    const p = c.rumo; if (!p) return; p.t += dt; const k = 1 - Math.exp(-dt * 13), v = p.t > .4 ? Math.exp(-dt * 4) : 1; p.vx *= v; p.vy *= v; const t = T.at(p.prog); const an = dt * PRESSA; p.x += p.vx * an; p.y += p.vy * an; if (c.cut === null) p.prog += (p.vx * t.tx + p.vy * t.ty) * an; c.vx = p.vx; c.vy = p.vy;
    if (Math.hypot(p.x - c.x, p.y - c.y) > 260) { c.x = p.x; c.y = p.y; c.a = p.a; c.h = p.h; c.prog = p.prog; } else { c.x += c.vx * an; c.y += c.vy * an; c.x += (p.x - c.x) * k; c.y += (p.y - c.y) * k; c.a += angDiff(p.a, c.a) * k; c.h += (p.h - c.h) * (1 - Math.exp(-dt * 22)); c.prog += (p.prog - c.prog) * k; }
    c.base = p.base; c.steer += (p.steer - c.steer) * k; c.slide = p.slide; c.pitch = p.pitch; c.lap = Math.max(c.lap, Math.floor(p.prog / T.L));
    if (c.rocket > 0) race.parts.push({ up: c.h + 6, x: c.x - Math.cos(c.a) * 34, y: c.y - Math.sin(c.a) * 34, vx: -Math.cos(c.a) * 160, vy: -Math.sin(c.a) * 160, r: 6 + Math.random() * 9, col: ['#ff7a1a', '#ffd23f', '#ff3b1a'][Math.floor(Math.random() * 3)], t: .2 });
  };
  // uma vez por imagem: manda as posições e vê se alguém deixou de responder
  M.passo = () => {
    if (!M.on || !race) return; const n = agora(); if (n - antes > 500) ligas.forEach(l => l.visto = l.vivo = n); antes = n; if (mestre() && !M.espera && !race.contas && race.cars.every(c => !c.gente || c.foi || c.end)) conta(); if (!ligas.length) return;
    if (++passos % 2 === 0) { const q = race.cars.map((c, i) => c.rem && (!mestre() || !c.rumo) ? null : [c.dono, estado(c, i)]).filter(Boolean), m = ['e', ordem++, R3(race.clock), R3(race.t), R3(race.count)]; for (const l of ligas) if (l.id !== undefined) l.c.rapida([...m, q.filter(e => !mestre() || e[0] !== l.id).map(e => e[1])]); }
    const acabou = race.cars.every(c => !c.gente || c.foi || c.end);
    for (const l of [...ligas]) {
      if (n - l.visto > (M.espera ? 20000 : 45000)) { caiu(l); if (!race) return; continue; } if (M.espera || acabou) continue; const mudo = n - l.vivo;
      if (!mestre()) { if (mudo > 10000) return caiu(l); if (mudo > 2000 && !l.lento) aviso(fala('À espera de {0}…', sala.jog[0].nome)); l.lento = mudo > 2000; } else if (mudo > 1300) race.cars.forEach(c => { if (c.rem && c.dono === l.id) { larga(c); c.entregue = true; if (!c.end) { aviso(fala(FALHOU, c.nome)); manda(['falhou', c.dono], l); } } });
    }
  };
  const FALHOU = '{0} perdeu a ligação. O jogo conduz por enquanto.', FOI = '{0} saiu da corrida. O jogo conduz por essa pessoa.';
  const larga = c => { c.rem = false; c.cut = null; c.want = -1; }, seu = id => race && race.cars.find(c => c.dono === id);
  function foi(id) { const c = seu(id); if (!c || c.foi) return; c.foi = true; if (!c.end) aviso(fala(FOI, c.nome)); if (screen === 'resultado') M.resultados(); }
  function caiu(l) { // uma ligação acabou de vez
    const i = ligas.indexOf(l); if (i < 0) return; ligas.splice(i, 1); l.c.fecha();
    if (mestre()) { // sai uma pessoa, os outros continuam
      const j = l.id === undefined ? null : jog(l.id); if (!j) return; sala.jog.splice(sala.jog.indexOf(j), 1); espalha(); if (!M.on) return diz(fala('{0} saiu da sala.', j.nome));
      const c = seu(l.id); if (c) { if (c.rem) larga(c); c.entregue = false; foi(l.id); } manda(['foi', l.id]); if (M.espera) pronta(); return;
    }
    if (!M.on) return fecha(fala('A sala fechou.')); if (M.espera || !race) return fecha(fala('A ligação à sala perdeu-se.'));
    const q = seu(0), mais = race.cars.some(c => c.dono > 0 && !c.me && !c.foi); race.cars.forEach(c => { if (c.rem) larga(c); if (c.gente && !c.me) c.foi = true; }); M.papel = 'sozinho';
    if (!race.cars.every(c => !c.gente || c.end)) aviso(mais ? fala('A ligação à sala perdeu-se. Acabas a corrida contra o jogo.') : fala(FOI, q.nome)); if (screen === 'resultado') M.resultados();
  }
  // quando todas as pessoas chegam, o mestre fecha a classificação e soma os pontos, para serem iguais em todos
  function conta() { const ordem = rank().map(c => race.cars.indexOf(c)), pontos = copa.pontos.slice(); ordem.forEach((i, l) => pontos[i] += PONTOS[l]); manda(['pontos', ordem, pontos]); contado(ordem, pontos); }
  function contado(ordem, pontos) { if (!race || !copa || ![ordem, pontos].every(l => Array.isArray(l) && l.length === 4 && l.every(Number.isFinite)) || !ordem.every(carro)) return; race.contas = { ordem }; copa.pontos = pontos; if (screen === 'resultado') M.resultados(); }
  const ACOES = { // o que o mestre decidiu, repetido aqui
    caixa: (b, i) => { const q = race.boxes[b], c = carro(i); if (q && c) apanha(q, c); },
    poder: (i, k, par) => { const c = carro(i); if (c && k in PODERES) { c.marca = race.clock; applyPower(c, k, par); } },
    azar: (i, k) => { const c = carro(i); if (c && (k in AZARES || BICHADAS.includes(k))) { c.marca = race.clock; aplicaAzar(c, k); } },
    salvo: i => { const c = carro(i); if (c) salvou(c); },
    hit: (i, a, como, bolha) => { const c = carro(i), o = carro(a); if (!c) return; c.marca = race.clock; c.shield = bolha ? 1 : 0; derruba(c, o, como); const perto = l => l.reduce((m, q) => !m || Math.hypot(q.x - c.x, q.y - c.y) < Math.hypot(m.x - c.x, m.y - c.y) ? q : m, null), t = como === 'ervilhas' ? perto(race.peas) : como === 'pato' || como === 'azeite' ? perto(race.oils.filter(q => !!q.pato === (como === 'pato'))) : null; if (t && Math.hypot(t.x - c.x, t.y - c.y) < 260) t.t = Math.min(t.t, como === 'ervilhas' ? 0 : .15); },
    dano: (i, ch, t, k, txt, bolha) => { const c = carro(i); if (c && ['rain', 'ice', 'slow', 'small'].includes(ch)) { c.marca = race.clock; c.shield = bolha ? 1 : 0; magoa(c, ch, t, k, texto(txt, 60)); } },
  };
  function recebe(m, L) {
    if (!Array.isArray(m)) return; L.visto = agora(); const [k, ...a] = m;
    if (k === 'ping') { L.c.rapida(['pong', a[0]]); return; } if (k === 'pong') { const d = (agora() - a[0]) / 1000; if (d >= 0 && d < 1) L.rtt += (d - L.rtt) * .15; return; }
    if (k === 'e') { if (!M.on || !race || M.espera || a[0] <= L.ultima || !Array.isArray(a[4])) return; L.ultima = a[0]; L.vivo = agora(); const lag = Math.min(.15, L.rtt / 2), l = a[4].filter(vale);
      if (mestre()) { const e = l[0], c = e && carro(e[0]); if (!c || c.dono !== L.id) return; if (c.entregue) { if (!(c.pedi > agora() - 800)) { c.pedi = agora(); L.c.manda(['retoma', estado(c, e[0])]); } return; } posicao(e, lag); }
      else { const d = a[1] + lag - race.clock; if (Math.abs(d) > .3) { race.clock += d; race.t += d * (race.count > 0 ? 0 : 1); } else { race.clock += d * .05; } if (a[3] > 0) { if (Math.abs(a[3] - lag - race.count) > .1) race.count = Math.max(.01, a[3] - lag); } else race.t += (a[2] + lag - race.t) * .05; l.forEach(e => posicao(e, lag)); }
      return; }
    if (k === 'adeus') return caiu(L);
    if (mestre() && (k === 'volta' || k === 'fim' || k === 'graca')) { const c = carro(a[0]); if (!c || c.dono !== L.id) return; manda(m, L); }
    if (k === 'graca') { const c = race && carro(a[0]); if (c && c.rem) gracinha(c); return; }
    if (k === 'volta' && race) { const c = carro(a[0]); if (c && c.rem) { respawn(c, true); c.rumo = null; c.marca = race.clock; } return; }
    if (k === 'fim' && race) { const c = carro(a[0]); if (c && !c.end && Number.isFinite(a[1])) { c.end = a[1]; if (c.me) finish(); else if (screen === 'resultado') M.resultados(); } return; }
    if (mestre()) {
      if (k === 'ola' && sala && L.id === undefined && sala.jog.length < LUGARES) { const q = a[0] || {}, ch = pessoa(q.ch) && livre(q.ch) ? q.ch : PERSONAGENS.find(p => livre(p.id)).id; L.id = proximo++; sala.jog.push({ id: L.id, nome: texto(q.nome, 12) || pessoa(ch).nome, ch, pronto: false, ca: true }); Sound.fx('apanha'); diz(''); espalha(); }
      if (L.id === undefined) return; if (k === 'quero' && a[0] && !(M.on && a[0].ca === undefined)) muda(L.id, a[0]); if (k === 'carregou' && M.on) { L.carregou = true; pronta(); } if (k === 'retomei' && race) race.cars.forEach(c => { if (c.entregue && c.dono === L.id) { c.entregue = false; c.rem = true; c.rumo = null; } });
    } else {
      if (k === 'sala') { const s = a[0]; if (!s || !Array.isArray(s.jog) || !s.jog.length || s.jog.some(j => !pessoa(j.ch)) || !listaBoa(s.lista) || !NIVEIS[s.nivel]) return; s.jog.forEach(j => j.nome = texto(j.nome, 12)); const nova = !sala; sala = s; eu = s.eu; if (nova) { $('multiNome').value = jog(eu) ? jog(eu).nome : ''; Sound.fx('apanha'); comeca(); } else if (!M.on) pinta(); }
      if (k === 'foi') foi(a[0]); if (k === 'pontos') contado(...a); if (k === 'falhou' && seu(a[0])) aviso(fala(FALHOU, seu(a[0]).nome)); if (k === 'prepara' && sala && a[0]) arranca(a[0]); if (k === 'partida') partida(L.rtt / 2);
      if (k === 'retoma' && race && vale(a[0])) { const c = carro(a[0][0]); if (c && c.me) { const e = a[0]; Object.assign(c, { x: e[1], y: e[2], a: e[3], vx: e[4], vy: e[5], prog: e[8], lap: Math.max(c.lap, Math.floor(e[8] / T.L)), vh: 0, spin: 0, inv: 1, onR: false }); veste(c, e); c.air = false; manda(['retomei']); } }
      if (k in ACOES && race && !race.parada) { tira = true; try { ACOES[k](...a); } finally { tira = false; } }
    }
  }
  // no fim de cada pista mostra a ordem de chegada, que se acerta à medida que os outros chegam, e depois os pontos
  const linhas = l => { const ol = $('resLista'); ol.textContent = ''; l.forEach(([c, txt], i) => { const li = el('li', c.me ? 'eu' : ''); li.append(el('b', '', ordinal(i + 1)), faceCanvas(c.ch, 40), el('span', '', c.nome), el('strong', /^\+|^\d+$/.test(txt) ? '' : 'hora', txt)); ol.append(li); }); };
  const botao = (t, pode) => { $('btOutra').textContent = t; $('btOutra').disabled = !pode; };
  M.resultados = () => {
    if (!race || !copa) return; if (copa.fim) return podio(); const cs = race.contas, o = cs ? cs.ordem.map(carro) : rank(), me = o.find(c => c.me), pos = o.indexOf(me), ult = copa.n === 4, ligado = mestre() || ligas.length > 0;
    $('resTitulo').textContent = [fala('Primeiro lugar!'), fala('Segundo lugar!'), fala('Terceiro lugar!'), fala('Quarto lugar')][pos]; $('resTempo').textContent = fala('Pista {0} de 5. Tempo {1}', copa.n + 1, fmt(me.end));
    linhas(o.map((c, i) => [c, cs ? '+' + PONTOS[i] + ' = ' + copa.pontos[race.cars.indexOf(c)] : c.end ? fmt(c.end) : fala('A correr')])); $('resNota').textContent = ligado ? '' : fala('A ligação perdeu-se. Para jogarem outra vez, criem uma sala nova.');
    const outro = o.find(c => c.gente && !c.foi && !c.end); if (!ligado) botao(fala('Nova sala'), true); else if (!cs) botao(outro ? fala('À espera de {0}', outro.nome) : fala('A contar os pontos…'), false); else if (ult) botao(fala('Ver quem ganhou'), true); else mestre() ? botao(fala('Próxima pista'), true) : botao(fala('À espera de {0}', sala.jog[0].nome), false);
    $('btMenu').textContent = fala('Sair'); if (screen !== 'resultado') { Sound.rate(1); Sound.music('menu'); show('resultado'); }
  };
  function podio() {
    const o = race.contas.ordem.map(i => [carro(i), copa.pontos[i]]).sort((a, b) => b[1] - a[1]), i = o.findIndex(q => q[0].me), ligado = mestre() || ligas.length > 0;
    $('resTitulo').textContent = i === 0 ? fala('Ganhaste o circuito!') : fala('{0} ganhou o circuito!', o[0][0].nome); $('resTempo').textContent = fala('{0}: pontos somados das 5 pistas.', nomeCirc(copa.circ)); linhas(o.map(([c, p]) => [c, String(p)]));
    $('resNota').textContent = ligado ? '' : fala('A ligação perdeu-se. Para jogarem outra vez, criem uma sala nova.'); botao(ligado ? fala('Voltar à sala') : fala('Nova sala'), true); if (!copa.fim) { copa.fim = true; Sound.fx(i < 2 ? 'vitoria' : 'fim'); }
  }
  M.outra = () => {
    if (!mestre() && !ligas.length) return fecha(''); if (!copa.fim) return copa.n === 4 ? podio() : mestre() && seguinte();
    M.on = false; race = null; treino = null; copa = null; releaseAll(); Sound.engine(0, 0, false, false); $('aviso').textContent = ''; sayT = 0; circ = CIRCUITOS.find(c => c.id === save.circ) || CIRCUITOS[0]; comeca(); quero({ ca: true });
  };
  // circuito personalizado: toca-se em 5 pistas, pela ordem em que se vão correr
  let escolha = [];
  function escolhe() { escolha = (sala.circ === MEU ? sala.lista : listaBoa(save.meu) ? save.meu : []).slice(); marca(); show('multiPistas'); $('multiPistas').scrollTop = 0; }
  function marca() { for (const b of $('multiTodas').querySelectorAll('button')) { const n = escolha.indexOf(b.dataset.q); b.setAttribute('aria-pressed', n >= 0); b.disabled = n < 0 && escolha.length === 5; b.querySelector('b').textContent = n >= 0 ? n + 1 : ''; } const f = 5 - escolha.length; $('multiUsar').disabled = f > 0; $('multiUsar').textContent = f ? (f === 1 ? fala('Falta 1 pista') : fala('Faltam {0} pistas', f)) : fala('Usar estas 5 pistas'); }
  M.sair = () => { const l = ligas.splice(0); for (const q of l) { q.c.manda(['adeus']); q.c.caiu = null; } setTimeout(() => l.forEach(q => q.c.fecha()), 250); fecha(''); };
  M.abre = abre;
  M.liga = () => { // prepara os botões, uma vez, no arranque
    for (const c of [...CIRCUITOS, { id: MEU }]) { const o = vivo(el('option'), () => c.nome || fala('Personalizado…')); o.value = c.id; $('multiCirc').append(o); }
    for (const c of CIRCUITOS) { const d = el('div'); c.pistas.forEach((p, i) => { const b = el('button'), im = el('img'); b.type = 'button'; b.dataset.q = c.id + ' ' + i; im.src = 'img/' + p.img + '.jpg'; im.alt = ''; im.loading = 'lazy'; b.append(im, el('b'), vivo(el('span'), () => p.nome)); b.onclick = () => { Sound.fx('clique'); const n = escolha.indexOf(b.dataset.q); n >= 0 ? escolha.splice(n, 1) : escolha.push(b.dataset.q); marca(); }; d.append(b); }); $('multiTodas').append(vivo(el('h3'), () => c.nome), d); }
    go('multiMudar', escolhe); go('multiPistasVoltar', () => show('multi')); go('multiUsar', () => { if (!mestre() || !listaBoa(escolha)) return; save.meu = escolha.slice(); store(); sala.circ = MEU; sala.lista = escolha.slice(); show('multi'); espalha(); });
    for (const k in NIVEIS) { const o = vivo(el('option'), () => NIVEIS[k].nome); o.value = k; $('multiNivel').append(o); }
    for (const p of PERSONAGENS) { const b = el('button', 'pessoa'); b.type = 'button'; b.dataset.id = p.id; b.append(faceCanvas(p, 58), vivo(el('span'), () => p.nome)); b.onclick = () => { Sound.fx('clique'); if (livre(p.id, eu)) { save.quem = p.id; store(); pick(); quero({ ch: p.id }); } }; $('multiLista').append(b); }
    go('multiCriar', criar); $('multiForm').addEventListener('submit', e => { e.preventDefault(); Sound.init(); Sound.fx('clique'); entrar(); }); go('multiVoltar', () => { if (sala || porta || ligas.length) M.sair(); else { pedido++; modos(); } }); go('multiPronto', () => { const j = jog(eu); if (!j) return; guarda(); mestre() ? prepara() : quero({ pronto: !j.pronto }); });
    const guarda = () => { const n = texto($('multiNome').value, 12); if (n && jog(eu) && n !== jog(eu).nome) { save.nome = n; $('nome').value = n; store(); quero({ nome: n }); } }; $('multiNome').addEventListener('change', guarda);
    $('multiCirc').onchange = e => { const c = e.target.value; if (c === MEU) { escolhe(); return pinta(); } sala.circ = c; sala.lista = pistasDe(c); espalha(); }; $('multiNivel').onchange = e => { sala.nivel = e.target.value; espalha(); };
    addEventListener('pagehide', e => { if (!e.persisted) manda(['adeus']); }); for (const n of ['online', 'offline']) addEventListener(n, () => { if (screen === 'modo') modos(); });
  };
  M._ = { get sala() { return sala; }, get ligas() { return ligas; } };
  return M;
})();
