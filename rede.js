'use strict';
// Liga dois aparelhos diretamente um ao outro (WebRTC). O jogo nunca passa por um servidor: o serviço público do PeerJS
// só serve para os aparelhos se encontrarem pelo código da sala. Só aceita ligações dentro da mesma rede.
const Rede = (() => {
  const cfg = { servidor: {}, prefixo: 'rodas-no-ar-', gelo: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const acaso = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
  const espera = ms => new Promise(ok => setTimeout(ok, ms)), limite = (ms, erro) => espera(ms).then(() => { throw new Error(erro); });

  // posto de encontro: o programa oficial do PeerJS (lib/peerjs.js). Se a ligação ao serviço cair, volta a ligar com o mesmo nome
  function posto(nome) {
    const p = new Peer(nome, { debug: 0, config: { iceServers: cfg.gelo }, ...cfg.servidor }); let fechado = false, aberto = false, falhas = 0;
    const liga = () => { if (!fechado && !p.destroyed && p.disconnected) try { p.reconnect(); } catch {} }, volta = () => { if (!document.hidden) { falhas = 0; liga(); } };
    const pronto = new Promise((ok, no) => { p.on('open', () => { aberto = true; falhas = 0; ok(); }); p.on('error', e => { if (!aberto) no(new Error(e.type === 'unavailable-id' ? 'ocupado' : 'servico')); }); setTimeout(() => no(new Error('servico')), 12000); }); pronto.catch(() => {});
    p.on('disconnected', () => { if (aberto && !fechado && ++falhas < 40) setTimeout(liga, Math.min(5000, 600 * falhas)); }); document.addEventListener('visibilitychange', volta);
    // larga só o serviço: as conversas já abertas entre os aparelhos continuam
    return { p, pronto, fecha: () => { fechado = true; document.removeEventListener('visibilitychange', volta); try { aberto ? p.disconnect() : p.destroy(); } catch {} } };
  }

  /* ---- a mesma rede ---- */
  const caminhos = sdp => (sdp || '').split(/\r?\n/).filter(l => /^(a=)?candidate:/.test(l)).map(l => { const p = l.split(' '); return { l, ip: p[4].toLowerCase(), t: p[p.indexOf('typ') + 1] }; });
  const v6 = ip => ip.includes(':'), casa6 = ip => { const [a, b] = ip.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : []; if (b !== undefined) while (x.length + y.length < 8) x.push('0'); return [...x, ...y].slice(0, 4).map(h => parseInt(h || '0', 16)).join(':'); };
  const publicos = sdp => caminhos(sdp).filter(c => c.t === 'srflx').map(c => c.ip);
  const igual = (ip, meus) => meus.some(m => v6(m) === v6(ip) && (v6(ip) ? casa6(m) === casa6(ip) : m === ip));
  const local = ip => ip.endsWith('.local') || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|127\.)/.test(ip) || /^(fe[89ab]|f[cd])/.test(ip);
  // só servem os caminhos de dentro de casa: os que passam pela internet não entram
  const deCasa = (c, meus) => c.t !== 'relay' && (c.t === 'host' && local(c.ip) || igual(c.ip, meus));
  const outraRede = (sdp, meus) => { const seus = publicos(sdp).filter(ip => meus.some(m => v6(m) === v6(ip))); return seus.length > 0 && !seus.some(ip => igual(ip, meus)); };

  const junta = async pc => { if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise(ok => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok())), espera(2500)]); return pc.localDescription.sdp; };
  async function meusPublicos() { const pc = new RTCPeerConnection({ iceServers: cfg.gelo }); try { pc.createDataChannel('x'); await pc.setLocalDescription(await pc.createOffer()); return publicos(await junta(pc)); } finally { pc.close(); } }

  // põe o filtro na ligação antes de chegar o primeiro caminho do outro; fora() é chamado se ele estiver noutra rede
  function vigia(pc, meus, fora) {
    const junta1 = pc.addIceCandidate.bind(pc), seus = []; let certo = false;
    pc.addIceCandidate = async k => { const c = caminhos(k && k.candidate)[0]; if (!c) return; const eu = await meus; if (c.t === 'srflx') { seus.push(k.candidate); certo = certo || igual(c.ip, eu); if (!certo && fora && outraRede(seus.join('\n'), eu)) fora(); } if (deCasa(c, eu) && pc.signalingState !== 'closed') return junta1(k); };
  }

  // dois canais: um certo e por ordem, para o que acontece; outro rápido, para as posições, onde perder uma não faz mal
  function conversa(con) {
    const c = { aberta: false, recebe: null, caiu: null, fila: [], manda: m => { if (!morta && con.open) con.send(m); }, rapida: m => { if (rapido && rapido.readyState === 'open' && rapido.bufferedAmount < 20000) rapido.send(JSON.stringify(m)); }, fecha: () => { c.caiu = null; fim(); } };
    let morta = false, rapido = null; const fim = () => { if (morta) return; morta = true; c.aberta = false; try { con.close(); } catch {} if (c.caiu) c.caiu(); };
    const le = m => { if (c.recebe) c.recebe(m); else c.fila.push(m); }; con.on('data', le); con.on('close', fim); con.on('error', () => {});
    c.pronta = Promise.race([new Promise((ok, no) => { con.on('close', () => no(new Error('ligacao'))); con.on('open', () => { rapido = con.peerConnection.createDataChannel('rapido', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }); rapido.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } le(m); }; c.aberta = true; ok(c); }); }), limite(14000, 'ligacao')]); c.pronta.catch(() => { if (!c.aberta) fim(); });
    c.ouve = (f, g) => { c.recebe = f; c.caiu = g; if (morta) g(); else for (const m of c.fila.splice(0)) f(m); }; return c;
  }

  // cria uma sala e devolve o código; chega(conversa) é chamado por cada pessoa que entra, se aceita() disser que há lugar
  async function criar(aceita, chega) {
    const meus = meusPublicos().catch(() => []);
    for (let n = 0; n < 4; n++) {
      const codigo = String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000), p = posto(cfg.prefixo + codigo);
      p.p.on('connection', con => { vigia(con.peerConnection, meus); const c = conversa(con);
        c.pronta.then(() => { const erro = (con.metadata || {}).versao !== VERSION ? 'versao' : !aceita() ? 'cheia' : ''; c.manda({ erro }); if (erro) setTimeout(c.fecha, 1500); else chega(c); }, () => {}); });
      try { await p.pronto; return { codigo, fecha: p.fecha }; } catch (e) { p.fecha(); if (e.message !== 'ocupado') throw e; }
    }
    throw new Error('servico');
  }
  async function entrar(codigo) {
    const meus = meusPublicos().catch(() => []), p = posto(cfg.prefixo + 'j' + acaso()); let c = null;
    try {
      await p.pronto; await meus; let falha; const erro = new Promise((_, no) => { falha = e => no(new Error(e)); }); erro.catch(() => {});
      p.p.on('error', e => { if (e.type === 'peer-unavailable') falha('sala'); });
      const con = p.p.connect(cfg.prefixo + codigo, { reliable: true, serialization: 'json', metadata: { versao: VERSION } }); if (!con) throw new Error('servico');
      vigia(con.peerConnection, meus, () => falha('rede')); c = conversa(con); await Promise.race([c.pronta, erro]);
      // a primeira resposta do mestre diz se há lugar
      const r = await Promise.race([new Promise((ok, no) => c.ouve(ok, () => no(new Error('ligacao')))), limite(5000, 'ligacao')]); if (r.erro) throw new Error(r.erro);
      c.recebe = c.caiu = null; return c;
    } catch (e) { if (c) c.fecha(); throw e; } finally { p.fecha(); }
  }
  return { cfg, criar, entrar, _: { deCasa, outraRede, caminhos } };
})();
