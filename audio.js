'use strict';
// Música gravada com instrumentos reais e efeitos em ficheiros (pasta som/). Ver ferramentas/som.py.
const Sound = (() => {
  const LOOPS = { corrida: 46.829268, menu: 33.103448, quarto: 51.2, ondas: 44.651163, feira: 50.526316, voo: 44.651163, susto: 51.891892, orbita: 53.333333, assombro: 65.084746, valsa: 76.8, recreio: 51.2, anos: 60.952381, deserto: 61.935484, fadas: 58.181818, futuro: 51.200000, lisboa: 60.000000, londres: 55.652174, natal: 54.857143, paris: 32.727273, roma: 27.692308, selva: 65.084746, toquio: 57.313433, torneio: 58.181818, verao: 66.206897, amazonia: 55.652174, savana: 61.935484, mergulho: 60.000000, gruta: 58.181818, outback: 53.333333, gulosa: 54.084507, digestao: 60.952381, batimento: 56.470588, ideias: 59.076923, tripas: 51.891892, carnaval: 56.470588, guitarradas: 55.652174, estrada66: 52.602740, muralha: 60.952381, especiaria: 58.181818 }, FX = ['motor', 'derrapa', 'choque', 'loica', 'foguete', 'mola', 'iman', 'despertador', 'encolhe', 'troca', 'bolha', 'azeite', 'fermento', 'ervilhas', 'piao', 'queda', 'salto', 'aterra', 'pum', 'clique', 'apanha', 'volta', 'conta', 'ja', 'vitoria', 'fim'];
  const VOL = { clique: .35, conta: .6, ja: .7, apanha: .5, volta: .5, choque: .55, loica: .45, foguete: .75, mola: .5, iman: .4, despertador: .4, encolhe: .45, troca: .55, gasosa: .5, nuvem: .55, fantasma: .45, berlindes: .5, buzina: .6, duplo: .55, bolha: .55, azeite: .6, fermento: .55, ervilhas: .5, piao: .5, queda: .5, salto: .4, aterra: .6, pum: .6, vitoria: .8, fim: .7 };
  const raw = {}, buf = {}, on = { music: true, fx: true };
  let ac, musicBus, fxBus, duck, eng, want = 'menu', playing = null, rate = 1;
  // Nada se descarrega antes de o menu aparecer; as músicas das corridas só quando vão tocar.
  const get = n => raw[n] = fetch('som/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).catch(() => { delete raw[n]; return null; });
  const need = n => { if (!raw[n]) { get(n); if (ac) decode(n); } };
  const decode = n => raw[n].then(b => b && ac.decodeAudioData(b)).then(b => { if (!b) return; buf[n] = b; if (n === want) music(want); if (buf.motor && buf.derrapa && !eng) engineStart(); }).catch(() => {});

  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    const out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 5; out.connect(ac.destination);
    musicBus = ac.createGain(); duck = ac.createGain(); musicBus.connect(duck); duck.connect(out); fxBus = ac.createGain(); fxBus.connect(out);
    musicBus.gain.value = fxBus.gain.value = 0; apply();
    for (const n in raw) decode(n);
    ac.resume().catch(() => {});
  }
  function apply() { if (!ac) return; musicBus.gain.setTargetAtTime(on.music ? .42 : 0, ac.currentTime, .05); fxBus.gain.setTargetAtTime(on.fx ? 1 : 0, ac.currentTime, .03); }
  function music(name) {
    want = name; need(name);
    for (const n in LOOPS) if (n !== name && n !== 'menu' && buf[n]) { delete buf[n]; delete raw[n]; } // liberta a memória das outras
    if (!ac || !buf[name] || (playing && playing.name === name)) return;
    const t = ac.currentTime;
    if (playing) { playing.g.gain.setTargetAtTime(0, t, .12); playing.s.stop(t + .8); }
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[name]; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + LOOPS[name]; s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .05); s.connect(g); g.connect(musicBus); s.start(t, .26); playing = { name, s, g };
  }
  function engineStart() {
    const loop = n => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; s.loopStart = .1; s.loopEnd = 1.1; g.gain.value = 0; s.connect(g); s.start(0, .1); return { s, g }; };
    const m = loop('motor'), d = loop('derrapa'), f = ac.createBiquadFilter(); f.type = 'lowpass'; m.g.connect(f); f.connect(fxBus); d.g.connect(fxBus); eng = { m, d, f };
  }
  return {
    init, on, apply, music, need, more() { need('menu'); FX.forEach(need); },
    rate(v) { rate = v; if (playing) playing.s.playbackRate.setTargetAtTime(v, ac.currentTime, .2); },
    fx(n, vol = 1, tom = 1) {
      if (!ac || !on.fx || !buf[n] || ac.state !== 'running') return;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; g.gain.value = (VOL[n] || .5) * vol;
      if (n === 'choque' || n === 'loica') s.playbackRate.value = .9 + Math.random() * .25; if (tom !== 1) s.playbackRate.value = tom;
      s.connect(g); g.connect(fxBus); s.start();
      if (n === 'vitoria' || n === 'fim') { const t = ac.currentTime; duck.gain.setTargetAtTime(.25, t, .05); duck.gain.setTargetAtTime(1, t + 2.6, .5); }
    },
    engine(speed, slide, gas, active) {
      if (!eng) return; const t = ac.currentTime;
      eng.m.s.playbackRate.setTargetAtTime(.75 + speed / 300, t, .07); eng.f.frequency.setTargetAtTime(500 + speed * 4 + (gas ? 1200 : 0), t, .08);
      eng.m.g.gain.setTargetAtTime(active ? (gas ? .2 : .1) : 0, t, .07); eng.d.g.gain.setTargetAtTime(active ? Math.min(.13, Math.max(0, slide - 80) / 900) : 0, t, .05);
    },
    suspend() { if (ac) ac.suspend().catch(() => {}); },
    get state() { return ac ? ac.state : 'none'; }, get loaded() { return Object.keys(buf).length; },
  };
})();
