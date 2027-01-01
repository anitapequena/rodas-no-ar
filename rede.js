'use strict';
// Liga dois aparelhos diretamente um ao outro (WebRTC). O jogo nunca passa por um servidor: o serviço público do PeerJS
// só serve para os aparelhos se encontrarem pelo código da sala. Só aceita ligações dentro da mesma rede.
const Rede = (() => {
  const cfg = { servidor: 'wss://0.peerjs.com/peerjs', chave: 'peerjs', prefixo: 'rodas-no-ar-', gelo: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const acaso = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
  const espera = ms => new Promise(ok => setTimeout(ok, ms));

  // posto de encontro: entrega mensagens a quem tiver um certo nome. Se a ligação cair, volta a ligar com o mesmo nome
  function posto(nome, recebe) {
    const senha = acaso(); let ws = null, bate = 0, fechado = false, aberto = false, tentativas = 0, ok, no; const pronto = new Promise((a, b) => { ok = a; no = b; });
    const liga = () => {
      if (fechado) return; ws = new WebSocket(`${cfg.servidor}?key=${cfg.chave}&id=${nome}&token=${senha}&version=1.5.5`); const este = ws;
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'OPEN') { aberto = true; tentativas = 0; ok(); } else if (m.type === 'ID-TAKEN') { if (!aberto) { fechado = true; no(new Error('ocupado')); } } else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') { if (!aberto) { fechado = true; no(new Error('servico')); } } else recebe(m); };
      ws.onclose = () => { clearInterval(bate); if (fechado || este !== ws) return; if (++tentativas > (aberto ? 40 : 3)) { no(new Error('servico')); return; } setTimeout(liga, Math.min(5000, 600 * tentativas)); };
      bate = setInterval(() => { if (ws.readyState === 1) ws.send('{"type":"HEARTBEAT"}'); }, 5000);
    };
    liga(); const volta = () => { if (!document.hidden && !fechado && ws.readyState > 1) { tentativas = 0; liga(); } }; document.addEventListener('visibilitychange', volta);
    return { pronto, manda: (dst, type, payload) => { if (ws.readyState === 1) ws.send(JSON.stringify({ type, dst, payload })); }, fecha: () => { fechado = true; clearInterval(bate); document.removeEventListener('visibilitychange', volta); no(new Error('fechado')); try { ws.close(); } catch {} } };
  }

  /* ---- a mesma rede ---- */
  const caminhos = sdp => (sdp || '').split(/\r?\n/).filter(l => l.startsWith('a=candidate:')).map(l => { const p = l.split(' '); return { l, ip: p[4].toLowerCase(), t: p[p.indexOf('typ') + 1] }; });
  const v6 = ip => ip.includes(':'), casa6 = ip => { const [a, b] = ip.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : []; if (b !== undefined) while (x.length + y.length < 8) x.push('0'); return [...x, ...y].slice(0, 4).map(h => parseInt(h || '0', 16)).join(':'); };
  const publicos = sdp => caminhos(sdp).filter(c => c.t === 'srflx').map(c => c.ip);
  const igual = (ip, meus) => meus.some(m => v6(m) === v6(ip) && (v6(ip) ? casa6(m) === casa6(ip) : m === ip));
  const local = ip => ip.endsWith('.local') || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|127\.)/.test(ip) || /^(fe[89ab]|f[cd])/.test(ip);
  // tira da proposta do outro os caminhos que passam pela internet: só ficam os de dentro de casa
  const soCasa = (sdp, meus) => { const fora = new Set(caminhos(sdp).filter(c => c.t === 'relay' || !(c.t === 'host' && local(c.ip)) && !igual(c.ip, meus)).map(c => c.l)); return sdp.split(/\r?\n/).filter(l => !fora.has(l)).join('\r\n'); };
  const outraRede = (sdp, meus) => { const seus = publicos(sdp).filter(ip => meus.some(m => v6(m) === v6(ip))); return seus.length > 0 && !seus.some(ip => igual(ip, meus)); };

  const junta = async pc => { if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise(ok => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok())), espera(2500)]); return pc.localDescription.sdp; };
  async function meusPublicos() { const pc = new RTCPeerConnection({ iceServers: cfg.gelo }); try { pc.createDataChannel('x'); await pc.setLocalDescription(await pc.createOffer()); return publicos(await junta(pc)); } finally { pc.close(); } }

  // dois canais: um certo e por ordem, para o que acontece; outro rápido, para as posições, onde perder uma não faz mal
  function conversa(pc, certo, rapido) {
    const c = { aberta: false, recebe: null, caiu: null, fila: [], manda: m => { if (certo.readyState === 'open') certo.send(JSON.stringify(m)); }, rapida: m => { if (rapido.readyState === 'open' && rapido.bufferedAmount < 20000) rapido.send(JSON.stringify(m)); }, fecha: () => { c.caiu = null; fim(); } };
    let morta = false; const fim = () => { if (morta) return; morta = true; c.aberta = false; try { pc.close(); } catch {} if (c.caiu) c.caiu(); };
    const le = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (c.recebe) c.recebe(m); else c.fila.push(m); }; certo.onmessage = rapido.onmessage = le;
    certo.onclose = fim; pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') fim(); });
    c.pronta = new Promise((ok, no) => { const v = () => { if (certo.readyState === 'open' && rapido.readyState === 'open') { c.aberta = true; ok(c); } }; certo.onopen = rapido.onopen = v; v(); setTimeout(() => { if (!c.aberta) { fim(); no(new Error('ligacao')); } }, 12000); });
    c.ouve = (f, g) => { c.recebe = f; c.caiu = g; if (morta) g(); else for (const m of c.fila.splice(0)) f(m); }; return c;
  }

  // cria uma sala e devolve o código; chega(conversa) é chamado por cada pessoa que entra, se aceita() disser que há lugar
  async function criar(aceita, chega) {
    const meus = meusPublicos().catch(() => []);
    for (let n = 0; n < 4; n++) {
      const codigo = String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000); let p = null;
      const ofer = async m => { if (m.type !== 'OFFER' || !m.payload) return; const nega = erro => p.manda(m.src, 'ANSWER', { erro }); let pc = null;
        try {
          if (m.payload.versao !== VERSION) return nega('versao'); if (!aceita()) return nega('cheia'); const eu = await meus; if (outraRede(m.payload.sdp, eu)) return nega('rede');
          pc = new RTCPeerConnection({ iceServers: cfg.gelo }); const canais = {}, todos = new Promise(ok => { pc.ondatachannel = e => { canais[e.channel.label] = e.channel; if (canais.certo && canais.rapido) ok(); }; });
          await pc.setRemoteDescription({ type: 'offer', sdp: soCasa(m.payload.sdp, eu) }); await pc.setLocalDescription(await pc.createAnswer()); p.manda(m.src, 'ANSWER', { sdp: await junta(pc) });
          await Promise.race([todos, espera(12000).then(() => { throw new Error('ligacao'); })]); chega(await conversa(pc, canais.certo, canais.rapido).pronta);
        } catch { if (pc) pc.close(); } };
      p = posto(cfg.prefixo + codigo, ofer); try { await p.pronto; return { codigo, fecha: p.fecha }; } catch (e) { p.fecha(); if (e.message !== 'ocupado') throw e; }
    }
    throw new Error('servico');
  }
  async function entrar(codigo) {
    const pc = new RTCPeerConnection({ iceServers: cfg.gelo }), c = conversa(pc, pc.createDataChannel('certo'), pc.createDataChannel('rapido', { ordered: false, maxRetransmits: 0 })); c.pronta.catch(() => {}); let p = null;
    try {
      await pc.setLocalDescription(await pc.createOffer()); const sdp = await junta(pc), meus = publicos(sdp); let ok, no; const resposta = new Promise((a, b) => { ok = a; no = b; });
      p = posto(cfg.prefixo + 'j' + acaso(), m => { if (m.type === 'ANSWER' && m.payload) m.payload.erro ? no(new Error(m.payload.erro)) : ok(m.payload.sdp); else if (m.type === 'EXPIRE') no(new Error('sala')); });
      await p.pronto; p.manda(cfg.prefixo + codigo, 'OFFER', { sdp, versao: VERSION });
      const r = await Promise.race([resposta, espera(11000).then(() => { throw new Error('sala'); })]); if (outraRede(r, meus)) throw new Error('rede');
      await pc.setRemoteDescription({ type: 'answer', sdp: soCasa(r, meus) }); return await c.pronta;
    } catch (e) { c.fecha(); throw e; } finally { if (p) p.fecha(); }
  }
  return { cfg, criar, entrar, _: { soCasa, outraRede, caminhos } };
})();
