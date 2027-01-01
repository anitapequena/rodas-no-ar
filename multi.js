'use strict';
// Multiplayer: cada aparelho conduz o seu carro e diz aos outros onde vai. Quem criou a sala (o "mestre") conduz também os
// rivais e decide o que é de todos: caixas, presentes e quem apanhou quem. O convidado recebe essas decisões e repete-as.
const Multi = (() => {
  const LUGARES = 2, ESCOLHA = 60; // primeira versão: dois aparelhos e uma pista
  const M = { on: false, papel: null, nivel: 'normal' };
  let sala = null, liga = null, porta = null, eu = 0, relogio = 0, visto = 0, vivo = 0, antes = 0, passos = 0, ordem = 0, ultima = -1, rtt = .03, tira = false, pedido = 0, avisado = '';
  const agora = () => performance.now(), texto = (v, n) => String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n), pessoa = id => PERSONAGENS.find(p => p.id === id);
  const mestre = () => M.papel === 'mestre', carro = i => race && race.cars[i];
  M.segue = () => M.on && M.papel === 'convidado' && !tira; // o convidado não decide nada sozinho
  M.diz = m => { if (M.on && liga && !tira) liga.manda(m); };
  const aviso = t => { const e = $('feito'); e.textContent = t; e.className = ''; e.hidden = false; feitoT = 3.5; };

  /* ---------- sala ---------- */
  const ERROS = { sala: 'Não encontrei essa sala. Confirma o código.', cheia: 'Essa sala já está cheia ou a corrida já começou.', versao: 'Os dois aparelhos têm versões diferentes do jogo. Atualizem nas definições e tentem outra vez.', rede: 'O multiplayer só funciona no wi-fi de casa. Liguem os dois aparelhos ao mesmo wi-fi.', ligacao: 'Não consegui ligar os dois aparelhos. Confirma que estão no mesmo wi-fi.', servico: 'Não consegui chegar à internet. Tenta outra vez daqui a pouco.' };
  const diz = t => { $('multiErro').textContent = t || ''; };
  const livre = (ch, menos) => { const usados = sala.jog.filter((_, i) => i !== menos).map(j => j.ch); return !usados.includes(ch); };
  const espalha = () => { if (mestre() && liga) liga.manda(['sala', { ...sala, falta: falta(), codigo: M.codigo }]); pinta(); };
  const falta = () => sala && sala.prazo ? Math.max(0, Math.ceil((sala.prazo - agora()) / 1000)) : null;
  function abre() { $('multiInicio').hidden = false; $('multiSala').hidden = true; diz(''); $('multiCriar').disabled = $('multiEntrar').disabled = false; show('multi'); }
  function fecha(t) { // larga tudo e volta ao princípio do multiplayer
    pedido++; clearInterval(relogio); relogio = 0; if (liga) { const l = liga; liga = null; l.fecha(); } if (porta) porta.fecha(); porta = null; sala = null; M.on = false; M.papel = null; if (race) { race = null; treino = null; paused = false; releaseAll(); Sound.rate(1); Sound.engine(0, 0, false, false); Sound.music('menu'); $('aviso').textContent = ''; sayT = 0; }
    circ = CIRCUITOS.find(c => c.id === save.circ) || CIRCUITOS[0]; $('montar').hidden = true; abre(); diz(t);
  }
  async function criar() {
    const meu = ++pedido; diz('A criar a sala…'); $('multiCriar').disabled = $('multiEntrar').disabled = true;
    try { const p = await Rede.criar(() => sala && sala.jog.length < LUGARES && !M.on && !liga, chega); if (meu !== pedido) return p.fecha(); porta = p; M.papel = 'mestre'; M.codigo = p.codigo; eu = 0;
      const c = circ; sala = { jog: [{ nome: nome(), ch: save.quem, pronto: false, ca: true }], circ: c.id, pista: Math.min(livreI, 4), nivel: save.nivel, prazo: 0 }; $('multiNome').value = nome(); comeca(); }
    catch (e) { if (meu === pedido) { abre(); diz(ERROS[e.message] || ERROS.servico); } }
  }
  async function entrar() {
    const cod = $('multiCodigo').value.replace(/\D/g, ''); if (cod.length !== 5) return diz('O código tem 5 números.'); const meu = ++pedido; $('multiCodigo').blur(); diz('À procura da sala…'); $('multiCriar').disabled = $('multiEntrar').disabled = true;
    try { const c = await Rede.entrar(cod); if (meu !== pedido) return c.fecha(); liga = c; M.papel = 'convidado'; M.codigo = cod; eu = 1; visto = agora(); c.ouve(recebe, caiu); c.manda(['ola', { nome: nome(), ch: save.quem }]); }
    catch (e) { if (meu === pedido) { abre(); diz(ERROS[e.message] || ERROS.ligacao); } }
  }
  const nome = () => texto(save.nome, 12) || (pessoa(save.quem) || PERSONAGENS[0]).nome;
  function chega(c) { if (!sala || liga || M.on || sala.jog.length >= LUGARES) return c.fecha(); liga = c; visto = agora(); c.ouve(recebe, caiu); }
  function comeca() { $('multiInicio').hidden = true; $('multiSala').hidden = false; diz(''); pinta(); show('multi'); clearInterval(relogio); relogio = setInterval(tique, 250); }
  let seg = null;
  function tique() {
    if (!sala) return; if (liga) liga.rapida(['ping', agora()]);
    if (M.on) return;
    if (mestre()) { const todos = sala.jog.length === LUGARES && sala.jog.every(j => j.ca); if (!todos) { if (sala.prazo) { sala.prazo = 0; espalha(); } } else if (!sala.prazo) { sala.prazo = agora() + ESCOLHA * 1000; Sound.fx('conta'); espalha(); } else if (agora() >= sala.prazo || sala.jog.every(j => j.pronto)) return prepara(); }
    const f = falta(); if (f !== seg) { seg = f; if (mestre() && liga && f !== null) liga.manda(['falta', f]); if (f !== null && f <= 5 && f > 0) Sound.fx('conta'); pintaTempo(); }
  }
  function pintaTempo() {
    const f = falta(), s = sala, e = $('multiTempo'); if (!s) return;
    e.textContent = s.jog.length < LUGARES ? 'À espera que alguém entre com o código' : f === null ? 'À espera que todos voltem à sala' : sala.jog[eu] && sala.jog[eu].pronto ? 'À espera dos outros: ' + f + ' s' : 'Faltam ' + f + ' s para escolher'; e.classList.toggle('pouco', f !== null && f <= 10);
  }
  function pinta() {
    if (!sala) return; const s = sala, c = CIRCUITOS.find(q => q.id === s.circ), p = c.pistas[s.pista]; pintaTempo(); $('multiCod').textContent = M.codigo;
    const ul = $('multiJog'); ul.textContent = ''; for (let i = 0; i < LUGARES; i++) { const j = s.jog[i], li = el('li', i === eu ? 'eu' : ''); if (j) li.append(faceCanvas(pessoa(j.ch), 40), el('span', '', j.nome), el('small', '', !j.ca ? 'A ver os resultados' : j.pronto ? 'Pronto' : 'A escolher')); else { li.className = 'vago'; li.append(el('span', '', 'Lugar livre')); } ul.append(li); }
    $('multiImg').src = 'img/' + p.img + '.jpg'; $('multiPistaNome').textContent = p.nome + ', ' + NIVEIS[s.nivel].nome.toLowerCase(); $('multiPistaNome').hidden = mestre(); $('multiMestre').hidden = !mestre(); if (mestre()) { $('multiPista').value = s.circ + ' ' + s.pista; $('multiNivel').value = s.nivel; }
    const meu = s.jog[eu]; if (!meu) return; for (const b of $('multiLista').children) { b.setAttribute('aria-pressed', b.dataset.id === meu.ch); b.disabled = !livre(b.dataset.id, eu) || meu.pronto; }
    $('multiNome').disabled = meu.pronto; $('multiPista').disabled = $('multiNivel').disabled = meu.pronto; $('multiPronto').textContent = meu.pronto ? 'Ainda quero mudar' : 'Estou pronto'; $('multiPronto').classList.toggle('sim', !meu.pronto);
  }
  // o que cada um quer: o mestre confirma e espalha a sala, para nunca haver duas personagens iguais
  function muda(i, q) { const j = sala && sala.jog[i]; if (!j) return; if (q.nome !== undefined) j.nome = texto(q.nome, 12) || pessoa(j.ch).nome; if (q.ch !== undefined && pessoa(q.ch) && livre(q.ch, i)) { if (j.nome === pessoa(j.ch).nome) j.nome = pessoa(q.ch).nome; j.ch = q.ch; } if (q.pronto !== undefined) j.pronto = !!q.pronto; if (q.ca !== undefined) { j.ca = !!q.ca; if (j.ca) j.pronto = false; } espalha(); }
  const quero = q => { if (!sala) return; if (mestre()) muda(0, q); else if (liga) liga.manda(['quero', q]); };

  /* ---------- da sala para a corrida ---------- */
  function prepara() {
    const usados = sala.jog.map(j => j.ch), rivais = PERSONAGENS.filter(p => !usados.includes(p.id)).sort(() => Math.random() - .5).slice(0, 4 - sala.jog.length);
    const grelha = [...rivais.map(p => ({ ch: p.id, nome: p.nome, dono: -1 })), ...sala.jog.map((j, i) => ({ ch: j.ch, nome: j.nome, dono: i })).sort(() => Math.random() - .5)];
    const d = { circ: sala.circ, pista: sala.pista, nivel: sala.nivel, grelha }; liga.manda(['prepara', d]); arranca(d);
  }
  async function arranca(d) {
    const c = CIRCUITOS.find(q => q.id === d.circ), g = d.grelha; if (!c || !c.pistas[d.pista] || !NIVEIS[d.nivel] || !Array.isArray(g) || g.length !== 4 || g.some(q => !pessoa(q.ch))) return fecha(ERROS.ligacao);
    M.on = true; M.nivel = d.nivel; M.grelha = g.map(q => ({ ch: pessoa(q.ch), nome: texto(q.nome, 12), dono: q.dono, eu: q.dono === eu })); M.espera = true; M.carregados = 0; sala.prazo = 0; seg = null; sala.jog.forEach(j => { j.ca = false; j.pronto = false; }); ultima = -1; ordem = 0; circ = c; treino = { i: d.pista, solto: true }; const l = liga;
    await start(); if (!M.on || l !== liga) return; visto = agora(); if (!race) return fecha('Não consegui montar a pista neste aparelho.'); say('À espera dos outros…', 60); mestre() ? pronta() : liga.manda(['carregou']);
  }
  function pronta() { if (++M.carregados < 2) return; liga.manda(['partida']); partida(0); }
  function partida(atraso) { M.espera = false; vivo = agora(); if (!race) return; race.count = 3.6 - atraso; race.beep = 4; race.clock = atraso; sayT = 0; $('aviso').textContent = ''; }
  M.nova = r => { // chamado quando a corrida nasce
    r.cars.forEach((c, i) => { const g = M.grelha[i]; c.gente = g.dono >= 0; c.dono = g.dono; c.rem = mestre() ? g.dono > 0 : !g.eu; });
  };

  /* ---------- durante a corrida ---------- */
  const R1 = v => Math.round(v * 10) / 10, R3 = v => Math.round(v * 1000) / 1000;
  const estado = (c, i) => [i, R1(c.x), R1(c.y), R3(c.a), R1(c.vx), R1(c.vy), R1(c.h), R1(c.base), R1(c.prog), R3(c.steer), Math.round(c.slide || 0), R3(c.pitch), (c.air ? 1 : 0) | (c.gas ? 2 : 0), c.cut, R3(c.fall), R1(c.rocket), R1(c.spin), R1(c.ice), R1(c.inv)];
  function vale(e) { return Array.isArray(e) && e.length === 19 && e.every((v, i) => i === 13 && v === null || Number.isFinite(v)) && carro(e[0]) && (e[13] === null || T.cuts[e[13]]); }
  const veste = (c, e) => { c.h = e[6]; c.base = e[7]; c.air = !!(e[12] & 1); c.gas = !!(e[12] & 2); c.cut = e[13]; c.fall = e[14]; };
  function posicao(e, lag) {
    const c = carro(e[0]); if (!c || !c.rem) return; const p = { x: e[1] + e[4] * lag, y: e[2] + e[5] * lag, a: e[3], vx: e[4], vy: e[5], h: e[6], base: e[7], prog: e[8] + Math.hypot(e[4], e[5]) * lag, steer: e[9], slide: e[10], pitch: e[11], t: 0 }; c.rumo = p; c.air = !!(e[12] & 1); c.gas = !!(e[12] & 2); c.cut = e[13]; c.fall = e[14];
    if (!(c.marca > race.clock - .45)) { c.rocket = e[15]; c.spin = e[16]; c.ice = e[17]; c.inv = e[18]; } // logo a seguir a um acontecimento, vale o acontecimento
  }
  // carro de outro aparelho: continua em frente até chegar notícia e acerta-se devagar, para não dar saltos
  M.anda = (c, dt) => {
    const p = c.rumo; if (!p) return; p.t += dt; const k = 1 - Math.exp(-dt * 13), v = p.t > .4 ? Math.exp(-dt * 4) : 1; p.vx *= v; p.vy *= v; const t = T.at(p.prog); p.x += p.vx * dt; p.y += p.vy * dt; if (c.cut === null) p.prog += (p.vx * t.tx + p.vy * t.ty) * dt; c.vx = p.vx; c.vy = p.vy;
    if (Math.hypot(p.x - c.x, p.y - c.y) > 260) { c.x = p.x; c.y = p.y; c.a = p.a; c.h = p.h; c.prog = p.prog; } else { c.x += c.vx * dt; c.y += c.vy * dt; c.x += (p.x - c.x) * k; c.y += (p.y - c.y) * k; c.a += angDiff(p.a, c.a) * k; c.h += (p.h - c.h) * (1 - Math.exp(-dt * 22)); c.prog += (p.prog - c.prog) * k; }
    c.base = p.base; c.steer += (p.steer - c.steer) * k; c.slide = p.slide; c.pitch = p.pitch; c.lap = Math.max(c.lap, Math.floor(p.prog / T.L));
    if (c.rocket > 0) race.parts.push({ up: c.h + 6, x: c.x - Math.cos(c.a) * 34, y: c.y - Math.sin(c.a) * 34, vx: -Math.cos(c.a) * 160, vy: -Math.sin(c.a) * 160, r: 6 + Math.random() * 9, col: ['#ff7a1a', '#ffd23f', '#ff3b1a'][Math.floor(Math.random() * 3)], t: .2 });
  };
  // uma vez por imagem: manda as posições e vê se alguém deixou de responder
  M.passo = () => {
    if (!M.on || !race) return; const n = agora(); if (n - antes > 500) visto = vivo = n; antes = n; if (!liga) return;
    if (++passos % 2 === 0) liga.rapida(['e', ordem++, R3(race.clock), R3(race.t), R3(race.count), race.cars.map((c, i) => c.rem ? null : estado(c, i)).filter(Boolean)]);
    if (M.espera) { if (n - visto > 20000) caiu(); return; }
    const mudo = n - vivo, acabou = race.cars.every(c => !c.gente || c.end); if (n - visto > 45000) return caiu(); if (acabou) return;
    if (!mestre()) { if (mudo > 3000) caiu(); } else if (mudo > 1300) race.cars.forEach(c => { if (c.rem) { c.rem = false; c.entregue = true; c.want = -1; c.cut = null; if (!c.end) aviso(c.nome + ' perdeu a ligação. O jogo conduz por enquanto.'); } });
  };
  function caiu() { // a ligação acabou de vez
    const l = liga; liga = null; if (l) l.fecha(); if (!M.on) { if (mestre() && sala) { sala.jog.length = 1; sala.jog[0].pronto = false; sala.prazo = 0; pinta(); diz('A outra pessoa saiu da sala.'); } else fecha('A sala fechou.'); return; }
    if (M.espera || !race) return fecha('A outra pessoa perdeu a ligação.');
    const q = race.cars.find(c => c.gente && !c.me); race.cars.forEach(c => { if (c.rem) { c.rem = false; c.cut = null; c.want = -1; } }); M.papel = 'sozinho'; if (q && !q.end) aviso(q.nome + ' perdeu a ligação. O jogo conduz por essa pessoa.'); if (screen === 'resultado') M.resultados();
  }
  const ACOES = { // o que o mestre decidiu, repetido aqui
    caixa: (b, i) => { const q = race.boxes[b], c = carro(i); if (q && c) apanha(q, c); },
    poder: (i, k, par) => { const c = carro(i); if (c && k in PODERES) { c.marca = race.clock; applyPower(c, k, par); } },
    azar: (i, k) => { const c = carro(i); if (c && k in AZARES) { c.marca = race.clock; aplicaAzar(c, k); } },
    salvo: i => { const c = carro(i); if (c) salvou(c); },
    hit: (i, a, como, bolha) => { const c = carro(i), o = carro(a); if (!c) return; c.marca = race.clock; c.shield = bolha ? 1 : 0; derruba(c, o, como); const perto = l => l.reduce((m, q) => !m || Math.hypot(q.x - c.x, q.y - c.y) < Math.hypot(m.x - c.x, m.y - c.y) ? q : m, null), t = como === 'ervilhas' ? perto(race.peas) : como === 'pato' || como === 'azeite' ? perto(race.oils.filter(q => !!q.pato === (como === 'pato'))) : null; if (t && Math.hypot(t.x - c.x, t.y - c.y) < 260) t.t = Math.min(t.t, como === 'ervilhas' ? 0 : .15); },
    dano: (i, ch, t, k, txt, bolha) => { const c = carro(i); if (c && ['rain', 'ice', 'slow', 'small'].includes(ch)) { c.marca = race.clock; c.shield = bolha ? 1 : 0; magoa(c, ch, t, k, texto(txt, 60)); } },
  };
  function recebe(m) {
    if (!Array.isArray(m)) return; visto = agora(); const [k, ...a] = m;
    if (k === 'ping') { if (liga) liga.rapida(['pong', a[0]]); return; } if (k === 'pong') { const d = (agora() - a[0]) / 1000; if (d >= 0 && d < 1) rtt += (d - rtt) * .15; return; }
    if (k === 'e') { if (!M.on || !race || M.espera || a[0] <= ultima) return; ultima = a[0]; vivo = agora(); const lag = Math.min(.15, rtt / 2), l = a[4].filter(vale);
      if (mestre()) { const e = l[0], c = e && carro(e[0]); if (!c || c.dono !== 1) return; if (c.entregue) { if (!(c.pedi > agora() - 800)) { c.pedi = agora(); liga.manda(['retoma', estado(c, e[0])]); } return; } posicao(e, lag); }
      else { const d = a[1] + lag - race.clock; if (Math.abs(d) > .3) { race.clock += d; race.t += d * (race.count > 0 ? 0 : 1); } else { race.clock += d * .05; } if (a[3] > 0) { if (Math.abs(a[3] - lag - race.count) > .1) race.count = Math.max(.01, a[3] - lag); } else race.t += (a[2] + lag - race.t) * .05; l.forEach(e => posicao(e, lag)); }
      return; }
    if (k === 'adeus') return caiu();
    if (k === 'volta' && race) { const c = carro(a[0]); if (c && c.rem) { respawn(c, true); c.rumo = null; c.marca = race.clock; } return; }
    if (k === 'fim' && race) { const c = carro(a[0]); if (c && !c.end && Number.isFinite(a[1])) { c.end = a[1]; if (c.me) finish(); else if (screen === 'resultado') M.resultados(); } return; }
    if (mestre()) {
      if (k === 'ola' && sala && sala.jog.length < LUGARES) { const q = a[0] || {}, ch = pessoa(q.ch) && livre(q.ch) ? q.ch : PERSONAGENS.find(p => livre(p.id)).id; sala.jog.push({ nome: texto(q.nome, 12) || pessoa(ch).nome, ch, pronto: false, ca: true }); Sound.fx('apanha'); diz(''); tique(); espalha(); }
      if (k === 'quero' && a[0] && !(M.on && a[0].ca === undefined)) muda(1, a[0]); if (k === 'carregou' && M.on) pronta(); if (k === 'retomei' && race) race.cars.forEach(c => { if (c.entregue && c.dono === 1) { c.entregue = false; c.rem = true; c.rumo = null; } });
    } else {
      if (k === 'sala') { const s = a[0]; if (!s || !Array.isArray(s.jog) || s.jog.some(j => !pessoa(j.ch)) || !CIRCUITOS.some(c => c.id === s.circ && c.pistas[s.pista]) || !NIVEIS[s.nivel]) return; s.jog.forEach(j => j.nome = texto(j.nome, 12)); const nova = !sala; sala = { ...s, prazo: s.falta ? agora() + s.falta * 1000 : 0 }; if (nova) { $('multiNome').value = s.jog[eu] ? s.jog[eu].nome : ''; Sound.fx('apanha'); comeca(); } else if (!M.on) pinta(); }
      if (k === 'falta' && sala) { sala.prazo = agora() + a[0] * 1000; if (!M.on) pintaTempo(); } if (k === 'prepara' && sala && a[0]) arranca(a[0]); if (k === 'partida') partida(rtt / 2);
      if (k === 'retoma' && race && vale(a[0])) { const c = carro(a[0][0]); if (c && c.me) { const e = a[0]; Object.assign(c, { x: e[1], y: e[2], a: e[3], vx: e[4], vy: e[5], prog: e[8], lap: Math.max(c.lap, Math.floor(e[8] / T.L)), vh: 0, spin: 0, inv: 1, onR: false }); veste(c, e); c.air = false; liga.manda(['retomei']); } }
      if (k in ACOES && race && !race.parada) { tira = true; try { ACOES[k](...a); } finally { tira = false; } }
    }
  }
  // no fim mostra a ordem de chegada, que se acerta à medida que os outros chegam
  M.resultados = () => {
    const o = rank(), me = o.find(c => c.me), pos = o.indexOf(me), ol = $('resLista'); $('resTitulo').textContent = ['Primeiro lugar!', 'Segundo lugar!', 'Terceiro lugar!', 'Quarto lugar'][pos]; $('resTempo').textContent = 'Tempo ' + fmt(me.end); ol.textContent = '';
    o.forEach((c, i) => { const li = el('li', c.me ? 'eu' : ''); li.append(el('b', '', (i + 1) + 'º'), faceCanvas(c.ch, 40), el('span', '', c.nome), el('strong', 'hora', c.end ? fmt(c.end) : 'A correr')); ol.append(li); });
    $('resNota').textContent = liga ? '' : 'A ligação perdeu-se. Para jogarem outra vez, criem uma sala nova.'; const outro = liga && o.find(c => c.gente && !c.end); $('btOutra').disabled = !!outro; $('btOutra').textContent = outro ? 'À espera de ' + outro.nome : liga ? 'Voltar à sala' : 'Nova sala'; $('btMenu').textContent = 'Sair'; if (screen !== 'resultado') { Sound.rate(1); Sound.music('menu'); show('resultado'); }
  };
  M.outra = () => { if (!liga) return fecha(''); M.on = false; race = null; treino = null; releaseAll(); Sound.engine(0, 0, false, false); $('aviso').textContent = ''; sayT = 0; circ = CIRCUITOS.find(c => c.id === sala.circ); M.papel === 'sozinho' ? fecha('') : (comeca(), quero({ ca: true })); };
  M.sair = () => { if (liga) liga.manda(['adeus']); const l = liga; liga = null; if (l) { l.caiu = null; setTimeout(() => l.fecha(), 250); } fecha(''); };
  M.abre = abre;
  M.liga = () => { // prepara os botões, uma vez, no arranque
    for (const c of CIRCUITOS) { const g = el('optgroup'); g.label = c.nome; c.pistas.forEach((p, i) => { const o = el('option', '', p.nome); o.value = c.id + ' ' + i; g.append(o); }); $('multiPista').append(g); } for (const k in NIVEIS) { const o = el('option', '', NIVEIS[k].nome); o.value = k; $('multiNivel').append(o); }
    for (const p of PERSONAGENS) { const b = el('button', 'pessoa'); b.type = 'button'; b.dataset.id = p.id; b.append(faceCanvas(p, 58), el('span', '', p.nome)); b.onclick = () => { Sound.fx('clique'); if (livre(p.id, eu)) { save.quem = p.id; store(); pick(); quero({ ch: p.id }); } }; $('multiLista').append(b); }
    go('multiCriar', criar); $('multiForm').addEventListener('submit', e => { e.preventDefault(); Sound.init(); Sound.fx('clique'); entrar(); }); go('multiVoltar', () => { if (sala || porta || liga) M.sair(); else { pedido++; modos(); } }); go('multiPronto', () => { const j = sala && sala.jog[eu]; if (!j) return; guarda(); quero({ pronto: !j.pronto }); });
    const guarda = () => { const n = texto($('multiNome').value, 12); if (n && sala && sala.jog[eu] && n !== sala.jog[eu].nome) { save.nome = n; $('nome').value = n; store(); quero({ nome: n }); } }; $('multiNome').addEventListener('change', guarda);
    $('multiPista').onchange = e => { const [c, i] = e.target.value.split(' '); sala.circ = c; sala.pista = +i; espalha(); }; $('multiNivel').onchange = e => { sala.nivel = e.target.value; espalha(); };
    addEventListener('pagehide', e => { if (!e.persisted && liga) liga.manda(['adeus']); }); for (const n of ['online', 'offline']) addEventListener(n, () => { if (screen === 'modo') modos(); });
  };
  M._ = { get sala() { return sala; }, get liga() { return liga; }, get rtt() { return rtt; } };
  return M;
})();
