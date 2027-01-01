'use strict';
// Tudo o que se vê em 3D. A física vive em game.js, em unidades de mesa; aqui 50 dessas unidades = 1.
const View = (() => {
  const U = 1 / 50, V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
  let rd, scene, cam, sun, env, world, T, W = 1, H = 1, t = 0, mats, tex = {};
  const look = V(0, 0, 0), eye = V(0, 20, 10), rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  /* ---- texturas pintadas ---- */
  function canvasTex(w, h, f, o = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
    const x = new THREE.CanvasTexture(c); x.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; x.anisotropy = 8;
    if (o.rep) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(o.rep[0], o.rep[1]); } return x;
  }
  // cada textura é pintada na primeira vez que alguém a usa
  const lazy = (n, f) => Object.defineProperty(tex, n, { configurable: true, get() { const v = f(); Object.defineProperty(tex, n, { value: v }); return v; } });
  function makeTex() {
    const plank = (g, w, h, data, hue = [24, 50, 39]) => {
      const R = rnd(9), n = 6, ph = h / n;
      for (let i = 0; i < n; i++) {
        const l = R(); g.fillStyle = data ? '#888' : `hsl(${hue[0] + l * 6} ${hue[1] + l * 10}% ${hue[2] + l * 9}%)`; g.fillRect(0, i * ph, w, ph);
        for (let k = 0; k < 90; k++) { // veios periódicos em x, para não se notar a emenda
          const y = i * ph + R() * ph, a = R() * 5, q = 1 + Math.floor(R() * 3), f = R() * 6; g.strokeStyle = data ? `rgba(0,0,0,${R() * .25})` : `rgba(${60 + R() * 30},${26 + R() * 12},8,${.05 + R() * .2})`; g.lineWidth = .5 + R() * 2.2;
          g.beginPath(); for (let x = 0; x <= w; x += 32) { const yy = Math.min((i + 1) * ph - 2, Math.max(i * ph + 2, y + Math.sin(x / w * TAU * q + f) * a)); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
        }
        g.fillStyle = data ? '#000' : 'rgba(40,16,4,.75)'; g.fillRect(0, i * ph, w, 2.5); g.fillRect((i * .37 % 1) * w, i * ph, 2.5, ph);
      }
    };
    lazy('wood', () => canvasTex(2048, 1024, (g, w, h) => plank(g, w, h), { rep: [1, 1] })); lazy('woodB', () => canvasTex(1024, 512, (g, w, h) => plank(g, w, h, 1), { rep: [1, 1], data: 1 }));
    lazy('birch', () => canvasTex(2048, 1024, (g, w, h) => plank(g, w, h, 0, [33, 48, 66]), { rep: [1, 1] }));
    // pista de plástico de encaixar, com emendas
    lazy('plastic', () => canvasTex(512, 512, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#4a3b8c'); q.addColorStop(.5, '#5a49a6'); q.addColorStop(1, '#4a3b8c'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      for (const x of [34, w - 46]) { g.fillStyle = '#ffffff'; g.fillRect(x, 0, 12, h); } for (let y = 0; y < h; y += 128) { g.fillStyle = '#b9f24a'; g.beginPath(); g.moveTo(w / 2 - 34, y + 78); g.lineTo(w / 2, y + 44); g.lineTo(w / 2 + 34, y + 78); g.lineTo(w / 2 + 34, y + 98); g.lineTo(w / 2, y + 64); g.lineTo(w / 2 - 34, y + 98); g.fill(); }
      g.fillStyle = 'rgba(15,8,50,.55)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 5, w, 3); for (const x of [w * .28, w * .72]) { g.fillStyle = 'rgba(15,8,50,.45)'; g.beginPath(); g.arc(x, 2, 20, 0, Math.PI); g.fill(); }
    }, { rep: [1, 1] }));
    lazy('rug', () => canvasTex(1024, 640, (g, w, h) => {
      const R = rnd(44); g.fillStyle = '#1f9e9a'; g.fillRect(0, 0, w, h); g.lineWidth = 20; g.strokeStyle = '#ffe3a3'; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 7; g.strokeStyle = '#f2653c'; g.strokeRect(50, 50, w - 100, h - 100);
      const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
      for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) star(110 + i * 101 + (j % 2) * 40 - 10, 110 + j * 105, 19 + R() * 13, ['#ffe3a3', '#58c7c0', '#f9a03f', '#ffffff'][(i * 2 + j) % 4]);
      for (let i = 0; i < 16000; i++) { g.fillStyle = R() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,30,40,.09)'; g.fillRect(R() * w, R() * h, 2, 4); }
    }));
    lazy('letters', () => ['A', 'N', 'R'].map((l, i) => canvasTex(128, 128, g => { const c = ['#e8301c', '#0f86d6', '#2fa03c'][i]; g.fillStyle = '#f0cf98'; g.fillRect(0, 0, 128, 128); g.strokeStyle = c; g.lineWidth = 11; g.strokeRect(12, 12, 104, 104); g.fillStyle = c; g.font = '900 78px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 64, 69); })));
    lazy('cartao', () => canvasTex(512, 512, (g, w, h) => { const R = rnd(5); g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,235,200' : '90,50,15'},.06)`; g.fillRect(R() * w, 0, 2, h); } g.fillStyle = 'rgba(245,225,185,.75)'; g.fillRect(w * .42, 0, w * .16, h); }));
    const weave = (g, w, h) => { const R = rnd(4); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const o = ((x + y) / 8) % 2, l = 110 + R() * 70; g.fillStyle = `rgb(${l},${l},${l})`; o ? g.fillRect(x, y + 1, 8, 6) : g.fillRect(x + 1, y, 6, 8); } };
    lazy('weave', () => canvasTex(256, 256, weave, { rep: [1, 1], data: 1 }));
    // passadeira de tecido: a largura da pista corre ao longo de u
    lazy('road', () => canvasTex(512, 512, (g, w, h) => {
      const R = rnd(21); g.fillStyle = '#26466d'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const o = ((x + y) / 4) % 2; g.fillStyle = `rgba(${o ? 255 : 0},${o ? 255 : 0},${o ? 255 : 20},${.02 + R() * .07})`; g.fillRect(x, y, 4, 4); }
      for (const s of [0, 1]) { const X = (v, ww, c) => { g.fillStyle = c; g.fillRect(s ? w - v - ww : v, 0, ww, h); }; X(0, 30, '#f6ead2'); X(30, 5, 'rgba(0,10,40,.35)'); for (let y = 0; y < h; y += 32) { g.fillStyle = '#e8432a'; g.fillRect(s ? w - 20 : 10, y + 5, 10, 22); } }
      g.fillStyle = 'rgba(246,234,210,.8)'; for (let y = 0; y < h; y += 256) { g.beginPath(); g.roundRect(w / 2 - 6, y + 50, 12, 130, 6); g.fill(); }
    }, { rep: [1, 1] }));
    lazy('check', () => canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? '#fdf8ee' : '#16192a'; g.fillRect(i * 16, j * 16, 16, 16); } }));
    lazy('floor', () => canvasTex(512, 512, (g, w, h) => { const R = rnd(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = R() * 5; g.fillStyle = (i + j) % 2 ? `hsl(200 16% ${27 + l}%)` : `hsl(34 25% ${58 + l}%)`; g.fillRect(i * 128, j * 128, 126, 126); } }, { rep: [10, 8] }));
    lazy('noise', () => canvasTex(256, 256, (g, w, h) => { const R = rnd(8), d = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const l = 90 + R() * 120; d.data.set([l, l, l, 255], i * 4); } g.putImageData(d, 0, 0); }, { rep: [4, 4], data: 1 }));
    lazy('napkin', () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff7ef'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(226,54,92,.5)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, h); g.fillRect(0, i * 64, w, 32); } }));
    lazy('caldo', () => canvasTex(512, 512, (g, w, h) => {
      const R = rnd(12); g.fillStyle = '#a9c04f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(214,222,120,${R() * .3})`; g.beginPath(); g.arc(R() * w, R() * h, 10 + R() * 40, 0, TAU); g.fill(); }
      for (let i = 0; i < 260; i++) { g.strokeStyle = ['#2c6a25', '#3f8530', '#1f5420'][i % 3]; g.lineWidth = 3 + R() * 5; g.lineCap = 'round'; const x = R() * w, y = R() * h, a = R() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20, x + Math.cos(a + .7) * 44, y + Math.sin(a + .7) * 44); g.stroke(); }
    }));
    lazy('nata', () => canvasTex(256, 256, (g, w, h) => { const R = rnd(31), q = g.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, '#ffd34a'); q.addColorStop(1, '#f0a021'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = 30 + R() * 196, y = 30 + R() * 196, r = 6 + R() * 24, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(60,22,4,.9)'); k.addColorStop(.6, 'rgba(120,52,8,.6)'); k.addColorStop(1, 'rgba(160,80,10,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); } }));
    lazy('q', () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffb400'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff3cf'; g.lineWidth = 9; g.beginPath(); g.roundRect(9, 9, 110, 110, 22); g.stroke(); g.fillStyle = '#fff'; g.font = '900 88px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 70); }));
    lazy('soft', () => canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }));
    // parede da sala, só para a vista de trás do carro
    lazy('wall', () => canvasTex(2048, 1024, (g, w, h) => {
      g.fillStyle = '#f0c987'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,246,222,.55)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, 700);
      g.fillStyle = '#fbf3e2'; g.fillRect(0, 700, w, 324); g.fillStyle = '#e2d3b6'; for (let x = 20; x < w; x += 170) { g.fillRect(x, 750, 130, 6); g.fillRect(x, 750, 6, 200); } g.fillStyle = '#fffaf0'; g.fillRect(0, 690, w, 22); g.fillStyle = '#b9966a'; g.fillRect(0, 985, w, 39);
      const win = x => { g.fillStyle = '#fffaf0'; g.fillRect(x - 14, 126, 408, 468); const q = g.createLinearGradient(0, 140, 0, 580); q.addColorStop(0, '#6fc3ee'); q.addColorStop(1, '#d9f2fb'); g.fillStyle = q; g.fillRect(x, 140, 380, 440); g.fillStyle = '#fff'; for (const [cx, cy, r] of [[90, 130, 34], [130, 118, 44], [176, 134, 32], [270, 210, 26], [304, 202, 34]]) { g.beginPath(); g.arc(x + cx, 140 + cy, r, 0, TAU); g.fill(); } g.fillStyle = '#6db14e'; g.beginPath(); g.ellipse(x + 110, 600, 190, 90, 0, Math.PI, 0); g.fill(); g.fillStyle = '#4f9a42'; g.beginPath(); g.ellipse(x + 300, 600, 130, 120, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(x - 14, 580, 408, 40); g.fillRect(x + 183, 140, 14, 440); g.fillRect(x, 340, 380, 12); g.fillStyle = '#e8503a'; for (const e of [0, 1]) { g.beginPath(); const b = e ? x + 440 : x - 60, k = e ? -1 : 1; g.moveTo(b, 90); g.lineTo(b + k * 150, 90); g.quadraticCurveTo(b + k * 130, 400, b + k * 40, 480); g.lineTo(b + k * 50, 660); g.lineTo(b, 660); g.fill(); } g.fillStyle = '#7a4a2a'; g.fillRect(x - 84, 78, 548, 16); };
      win(200); win(1230); for (const [x, y, c, d] of [[800, 200, '#2f7f8f', '#ffd25e'], [960, 290, '#e8503a', '#fff3da'], [1830, 230, '#4b9a5a', '#ffb3c7']]) { g.fillStyle = '#7a4a2a'; g.fillRect(x, y, 130, 160); g.fillStyle = '#fffaf0'; g.fillRect(x + 10, y + 10, 110, 140); g.fillStyle = c; g.fillRect(x + 22, y + 22, 86, 116); g.fillStyle = d; g.beginPath(); g.arc(x + 65, y + 76, 26, 0, TAU); g.fill(); }
    }));
    // luz de janela sobre a mesa
    lazy('window', () => canvasTex(512, 512, (g, w, h) => { g.filter = 'blur(9px)'; g.fillStyle = '#fff'; g.transform(1, .12, -.45, 1, 120, 0); for (const x of [30, 170]) for (const y of [20, 180, 340]) g.fillRect(x, y, 124, 138); }));
  }
  function makeMats() {
    const ph = o => new THREE.MeshPhysicalMaterial(o), st = o => new THREE.MeshStandardMaterial(o), vc = { vertexColors: true };
    mats = {
      gloss: ph({ ...vc, roughness: .32, clearcoat: 1, clearcoatRoughness: .08 }), glaze: ph({ ...vc, roughness: .18, clearcoat: .6, clearcoatRoughness: .05 }), soft: st({ ...vc, roughness: .72 }), rough: st({ ...vc, roughness: .9, bumpMap: tex.noise, bumpScale: 2 }),
      rubber: st({ ...vc, roughness: .85 }), metal: st({ ...vc, metalness: 1, roughness: .2 }), glow: new THREE.MeshBasicMaterial({ ...vc }),
      glass: ph({ color: '#eaf8ff', transparent: true, opacity: .26, roughness: .03, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false }),
    };
  }

  /* ---- construtor de peças: junta formas do mesmo material numa só malha ---- */
  function kit() {
    const by = {};
    const k = {
      add(mat, geo, col, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
        const g = geo.index ? geo.toNonIndexed() : geo.clone(), m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s));
        g.applyMatrix4(m); const n = g.attributes.position.count, c = C(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(a, 3)); for (const q of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(q)) g.deleteAttribute(q);
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.morphAttributes = {}; g.clearGroups();
        (by[mat] = by[mat] || []).push(g); return k;
      },
      done(shadow = true) { const o = new THREE.Group(); for (const m in by) { const q = new THREE.Mesh(THREE.mergeGeometries(by[m]), mats[m]); q.castShadow = shadow && m !== 'glass'; q.receiveShadow = m !== 'glass'; if (m === 'glass') q.renderOrder = 3; o.add(q); } return o; },
    }; return k;
  }
  const sph = (r = 1, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b), cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), rbox = (x, y, z, r = .05) => new THREE.RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.01, y / 2.01, z / 2.01));
  const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), cone = (r, h, n = 20) => new THREE.ConeGeometry(r, h, n), torus = (r, q, a = TAU) => new THREE.TorusGeometry(r, q, 10, 40, a);
  function shapeOf(pts, closed = true) { const s = new THREE.Shape(); const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), closed, 'catmullrom', .5).getPoints(72); c.forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); return s; }
  const slab = (s, d, b = .04, seg = 4) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 20 });
  function lumpy(g, amt, f, seed = 1) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * f + seed) * Math.sin(v.y * f * 1.3 + seed * 2) * Math.sin(v.z * f * 1.1 + seed * 3); v.multiplyScalar(1 + n * amt); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
  function blobShape(r, seed) { const R = rnd(seed), a = R() * 6, b = R() * 6, pts = []; for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, k = r * (1 + .13 * Math.sin(3 * q + a) + .09 * Math.sin(5 * q + b)); pts.push([Math.cos(q) * k, Math.sin(q) * k]); } return shapeOf(pts); }

  /* ---- personagens e carros ---- */
  function head(k, c, [x, y, z], s) {
    const a = (m, g, col, p, r, q = 1) => k.add(m, g, col, [x + p[0] * s, y + p[1] * s, z + p[2] * s], r, Array.isArray(q) ? q.map(v => v * s) : q * s), b = c.bicho, two = f => { f(-1); f(1); };
    a('soft', sph(1, 28, 20), c.pelo, [0, 0, 0], [0, 0, 0], [.95, .92, 1.06]);
    if (b === 'raposa') { a('soft', sph(1), c.claro, [.74, -.2, 0], [0, 0, -.08], [.56, .3, .4]); a('gloss', sph(.15), '#22202c', [1.27, -.14, 0]); two(e => { a('soft', cone(.42, .9, 4), c.pelo, [-.12, .98, e * .58], [e * .25, .78, 0], [.7, 1, 1]); a('soft', cone(.24, .55, 4), '#2b2130', [-.1, 1.26, e * .64], [e * .25, .78, 0], [.72, .8, 1]); a('soft', sph(.45), c.claro, [.45, -.35, e * .55], [0, 0, 0], [.9, .8, .9]); }); }
    if (b === 'gata') { a('soft', sph(.42), c.claro, [.72, -.28, 0], [0, 0, 0], [1, .8, 1.3]); a('gloss', sph(.1), '#ff7f9f', [1.1, -.12, 0]); two(e => { a('soft', cone(.4, .75, 4), c.pelo, [-.05, .95, e * .6], [e * .3, .78, 0], [.7, 1, 1]); a('soft', cone(.25, .5, 4), c.claro, [.07, .95, e * .6], [e * .3, .78, 0], [.6, 1, 1]); for (const q of [-.1, .1]) a('glow', cyl(.018, .018, .8, 5), '#ffffff', [.85, -.25 + q, e * .7], [1.4 + q, e * .5, 0]); }); }
    if (b === 'coelha') { a('soft', sph(.4), '#ffffff', [.72, -.28, 0], [0, 0, 0], [1, .8, 1.2]); a('gloss', sph(.11), '#ff6f95', [1.1, -.14, 0]); two(e => { a('soft', sph(1), c.pelo, [-.35, 1.45, e * .42], [e * .22, 0, .3], [.2, .88, .3]); a('soft', sph(1), c.claro, [-.22, 1.47, e * .43], [e * .22, 0, .3], [.13, .66, .18]); }); }
    if (b === 'urso') { a('soft', sph(.45), c.claro, [.7, -.25, 0], [0, 0, 0], [1, .85, 1.15]); a('gloss', sph(.17), '#2b1a14', [1.12, -.08, 0], [0, 0, 0], [.8, .8, 1.2]); two(e => { a('soft', sph(.38), c.pelo, [-.05, .78, e * .75], [0, 0, 0], [.6, 1, 1]); a('soft', sph(.24), c.claro, [.12, .8, e * .76], [0, 0, 0], [.6, 1, 1]); }); }
    if (b === 'pinguim') { two(e => a('soft', sph(.6), c.claro, [.5, -.08, e * .36], [0, 0, 0], [.85, 1.05, .8])); a('gloss', cone(.26, .6), '#ff9a1a', [1.12, -.2, 0], [0, 0, -1.57], [1, 1, 1.3]); }
    if (b === 'sapo') { a('soft', sph(.85), c.claro, [.28, -.32, 0], [0, 0, 0], [.95, .7, 1.05]); a('rubber', torus(.62, .045, 2.2), '#1f4a1a', [.42, -.18, 0], [1.5, 0, -1.1 - .0], 1); two(e => { a('soft', sph(.42), c.pelo, [.2, .78, e * .5]); a('glaze', sph(.33), '#ffffff', [.36, .84, e * .52]); a('gloss', sph(.19), '#15151f', [.58, .88, e * .53]); }); }
    else two(e => { a('glaze', sph(.25), '#ffffff', [.74, .2, e * .42], [0, 0, 0], [.7, 1.1, .9]); a('gloss', sph(.17), '#15151f', [.88, .2, e * .41], [0, 0, 0], [.6, 1.1, .9]); a('glow', sph(.05, 8, 6), '#ffffff', [.99, .29, e * .37]); });
  }
  const wheelGeo = {};
  function wheel(r, w, rim) { const key = r + rim; if (wheelGeo[key]) return wheelGeo[key].clone(); const k = kit(); k.add('rubber', lathe([[r * .5, -w / 2], [r * .9, -w / 2], [r, -w * .32], [r, w * .32], [r * .9, w / 2], [r * .5, w / 2]], 22), '#1b1c24', [0, 0, 0], [Math.PI / 2, 0, 0]); k.add('gloss', cyl(r * .58, r * .58, w * .9, 20), rim, [0, 0, 0], [Math.PI / 2, 0, 0]); k.add('metal', cyl(r * .2, r * .2, w * 1.06, 12), '#f4f4f4', [0, 0, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) k.add('rubber', rbox(.05, .03, w * .9, .01), '#101118', [Math.cos(i * TAU / 8) * r * 1.0, Math.sin(i * TAU / 8) * r, 0], [0, 0, i * TAU / 8 + 1.57]); return (wheelGeo[key] = k.done()).clone(); }
  const PERFIS = {
    faisca: { w: .34, p: [[-.5, .16], [-.5, .3], [-.3, .36], [-.02, .3], [.25, .3], [.55, .2], [.56, .13], [0, .1]], r: [.18, .15], rim: '#ffd23f' },
    salpico: { w: .42, p: [[-.5, .14], [-.52, .34], [-.3, .44], [0, .36], [.3, .38], [.52, .28], [.53, .14], [0, .1]], r: [.15, .15], rim: '#ffffff' },
    trufa: { w: .38, p: [[-.52, .15], [-.55, .28], [-.35, .36], [0, .3], [.3, .29], [.58, .2], [.58, .13], [0, .1]], r: [.15, .15], rim: '#ffb3c7' },
    pantufa: { w: .46, p: [[-.54, .18], [-.55, .36], [-.3, .36], [.05, .38], [.4, .42], [.54, .36], [.55, .17], [0, .14]], r: [.19, .19], rim: '#c2391f' },
    gelado: { w: .38, p: [[-.5, .14], [-.54, .3], [-.3, .38], [0, .32], [.3, .33], [.57, .26], [.6, .16], [0, .1]], r: [.15, .14], rim: '#ffffff' },
    pipoca: { w: .36, p: [[-.52, .16], [-.54, .36], [-.32, .42], [0, .32], [.3, .3], [.55, .24], [.56, .14], [0, .11]], r: [.2, .14], rim: '#2b2f45' },
  };
  function car(c) {
    const P = PERFIS[c.id], k = kit(), w = P.w, side = w / 2 + .05, G = '#dfe4ee', g = new THREE.Group(), body = new THREE.Group();
    k.add('gloss', slab(shapeOf(P.p), w - .1, .07, 5), c.carro, [0, 0, -(w - .1) / 2]);
    // habitáculo, volante, para-brisas
    k.add('rubber', cyl(.17, .15, .1, 24), '#1d2030', [-.1, .345, 0], [0, 0, 0], [1.1, 1, 1]); k.add('gloss', torus(.18, .028), c.risca, [-.1, .385, 0], [Math.PI / 2, 0, 0], [1.1, 1, 1]);
    k.add('glass', new THREE.CylinderGeometry(.2, .23, .15, 24, 1, true, .55, 2.05), '#fff', [-.06, .44, 0]);
    for (const e of [-1, 1]) {
      k.add('glow', sph(.055, 14, 10), '#fff8d8', [.53, .24, e * w * .36], [0, 0, 0], [.6, 1, 1]); k.add('metal', torus(.056, .014), G, [.545, .24, e * w * .36], [0, Math.PI / 2, 0]); k.add('glow', sph(.035, 10, 8), '#ff2a2a', [-.545, .27, e * w * .36], [0, 0, 0], [.5, 1, 1.4]);
      k.add('metal', cyl(.03, .03, .16, 12), G, [-.58, .17, e * .07], [0, 0, Math.PI / 2]); k.add('rubber', cyl(.02, .02, .17, 10), '#111', [-.585, .17, e * .07], [0, 0, Math.PI / 2]);
      for (const [x, r] of [[-.33, P.r[0]], [.34, P.r[1]]]) k.add('gloss', torus(r + .035, .035, Math.PI), c.carro, [x, r, e * (side + .03)], [0, 0, 0], [1, 1, 1.9]);
    }
    k.add('metal', rbox(.05, .05, w + .12, .02), G, [.585, .14, 0]); k.add('rubber', rbox(1, .05, w + .02, .02), '#20222e', [0, .1, 0]);
    if (c.id === 'faisca' || c.id === 'pipoca') for (const e of [-1, 1]) k.add('gloss', rbox(.34, .02, .05, .01), c.risca, [.34, .345 - (c.id === 'pipoca' ? .01 : .005), e * .07], [0, 0, -.2]);
    if (c.id === 'faisca') { for (const e of [-1, 1]) k.add('metal', rbox(.03, .16, .03, .01), G, [-.44, .43, e * .12]); k.add('gloss', rbox(.17, .03, .5, .015), c.risca, [-.47, .52, 0], [0, 0, .15]); }
    if (c.id === 'salpico') for (const [x, y, z, r] of [[.34, .415, .1, .055], [.28, .42, -.11, .045], [.44, .37, -.03, .04], [-.4, .455, .09, .05], [-.38, .46, -.1, .055]]) k.add('gloss', sph(r, 14, 10), c.risca, [x, y, z], [0, 0, 0], [1, .35, 1]);
    if (c.id === 'trufa') { k.add('gloss', rbox(.07, .02, w + .04, .01), c.risca, [.3, .355, 0], [0, 0, -.1]); k.add('soft', sph(.11), '#ffffff', [-.6, .34, 0]); }
    if (c.id === 'pantufa') { for (const e of [-1, 1]) { k.add('gloss', rbox(.3, .1, .04, .02), c.risca, [-.42, .46, e * .2]); k.add('metal', cyl(.025, .025, .34, 10), G, [.1, .5, e * .25]); } k.add('gloss', rbox(.04, .1, .44, .02), c.risca, [-.56, .46, 0]); k.add('metal', rbox(.04, .16, .34, .01), G, [.6, .28, 0]); k.add('soft', sph(.1), '#c58b4b', [-.43, .46, .06]); k.add('soft', sph(.08), '#d9a266', [-.37, .45, -.08]); }
    if (c.id === 'gelado') { k.add('gloss', sph(.19), c.risca, [.36, .31, 0], [0, 0, 0], [1, .55, .85]); k.add('gloss', sph(.045), '#e8301c', [.4, .44, 0]); }
    if (c.id === 'pipoca') { k.add('metal', rbox(.2, .12, .17, .03), G, [.3, .42, 0]); for (const e of [-1, 1]) for (const i of [0, 1, 2]) k.add('metal', cyl(.022, .022, .16, 8), G, [.24 + i * .07, .41, e * .14], [e * 1.1, 0, 0]); }
    k.add('soft', sph(.15), c.pelo, [-.12, .42, 0], [0, 0, 0], [.9, 1, 1]); k.add('soft', torus(.12, .05), c.risca, [-.11, .52, 0], [Math.PI / 2, 0, 0]);
    head(k, c, [-.09, .7, 0], .215);
    body.add(k.done()); g.add(body);
    const wh = []; for (const [x, r, f] of [[-.33, P.r[0], 0], [.34, P.r[1], 1]]) for (const e of [-1, 1]) { const q = new THREE.Group(), s = wheel(r, .15, P.rim); q.add(s); q.position.set(x, r, e * (side + .05)); g.add(q); wh.push({ q, s, r, f }); }
    g.userData = { body, wh, ch: c }; g.scale.setScalar(1.06); return g;
  }

  /* ---- comida e loiça ---- */
  const disc3 = (r, tx, y, o) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshPhysicalMaterial({ map: tx, roughness: .3, clearcoat: .5, ...o })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m; };
  function platek(k, r, col) { k.add('glaze', lathe([[0, .05], [r * .55, .05], [r * .62, .07], [r * .97, .3], [r, .33], [r * .97, .36], [r * .64, .15], [r * .58, .12], [0, .12]], 72), '#fbfaf6'); k.add('glaze', lathe([[r * .89, .305], [r * .93, .337], [r * .93, .345], [r * .88, .31]], 72), col); k.add('glaze', lathe([[r * .7, .195], [r * .72, .207], [r * .72, .215], [r * .7, .203]], 72), col); }
  const FOOD = {
    bitoque(r) { const k = kit(), R = rnd(6); platek(k, r, '#1d5fae');
      k.add('rough', lumpy(sph(1, 40, 24), .18, 3, 2), '#7a3b1c', [.55, .32, -.65], [0, .3, 0], [1.55, .27, .95]); k.add('glaze', slab(blobShape(.82, 5), .03, .06, 4), '#fffdf6', [.5, .6, -.68], [Math.PI / 2, 0, 0]); k.add('gloss', sph(.34), '#ffa51a', [.55, .6, -.7], [0, 0, 0], [1, .62, 1]);
      for (let i = 0; i < 46; i++) k.add('soft', rbox(1.05, .17, .17, .03), ['#f4bf3c', '#eaa92a', '#f8cd58'][i % 3], [-.95 + R() * 1.7, .22 + R() * .42, .55 + R() * 1.25], [R() * .5 - .25, R() * 3.1, R() * .5 - .25]);
      for (let i = 0; i < 4; i++) { const p = [1.5 - i * .1, .3 + i * .05, .5 + i * .3]; k.add('gloss', cyl(.36, .36, .09, 30), '#d92a1c', p, [.3, 0, .15]); k.add('gloss', cyl(.28, .28, .1, 24), '#f2644d', p, [.3, 0, .15]); } for (let i = 0; i < 9; i++) k.add('soft', lumpy(sph(.3, 12, 8), .5, 9, i), i % 2 ? '#4f9a35' : '#3b7f2b', [-1.5 + R() * .5, .3, -.9 + R() * .9], [R(), R() * 3, R()], [1, .4, 1]);
      return k.done(); },
    sopa(r) { const k = kit(); k.add('glaze', lathe([[0, .04], [r * .5, .04], [r * .55, .1], [r * .9, .62], [r, .72], [r * .97, .78], [r * .86, .68], [r * .55, .2], [0, .16]], 72), '#f9f6ee'); k.add('glaze', lathe([[r * .96, .7], [r * 1.005, .74], [r * .965, .795], [r * .92, .74]], 72), '#d9432a');
      for (const [x, z, q] of [[-.5, -.3, .2], [.55, .1, -.15], [-.1, .7, .1], [.15, -.85, -.1]]) { k.add('gloss', cyl(.36, .36, .14, 28), '#8f2415', [x, .58, z], [q, 0, q]); k.add('soft', cyl(.3, .3, .15, 24), '#c04a32', [x, .583, z], [q, 0, q]); for (let i = 0; i < 4; i++) k.add('soft', sph(.05, 8, 6), '#f0c2ad', [x + Math.cos(i * 1.7) * .16, .655, z + Math.sin(i * 1.7) * .16], [0, 0, 0], [1, .4, 1]); }
      const g = k.done(); g.add(disc3(r * .84, tex.caldo, .56)); return g; },
    nata(r) { const k = kit(), g = new THREE.Group(); platek(k, r, '#1f8f6a'); for (const [x, z] of [[-.58, -.36], [.62, -.28], [.02, .66]]) { k.add('soft', lathe([[.4, .15], [.6, .52], [.64, .55], [.58, .55], [.5, .47], [0, .45]], 40), '#d08a33', [x, 0, z]); for (let i = 0; i < 18; i++) k.add('soft', sph(.07, 8, 6), i % 2 ? '#c47a26' : '#e0a04a', [x + Math.cos(i * TAU / 18) * .61, .53, z + Math.sin(i * TAU / 18) * .61], [0, 0, 0], [1, .8, 1]); const d = disc3(.56, tex.nata, .5, { clearcoat: 1 }); d.position.x = x; d.position.z = z; g.add(d); } g.add(k.done()); return g; },
    pao(r) { const k = kit(), R = rnd(2), g = new THREE.Group(); const b = new THREE.Mesh(cyl(r, r, .28, 64), [new THREE.MeshStandardMaterial({ color: '#8a5527', roughness: .6 }), new THREE.MeshStandardMaterial({ map: tex.wood, color: '#ffe2bd', roughness: .5 }), mats.soft]); b.position.y = .14; b.castShadow = b.receiveShadow = true; g.add(b);
      k.add('rough', lumpy(sph(1, 48, 28), .06, 4, 3), '#c67a30', [-.1, .85, -.55], [0, .45, 0], [2.3, .85, 1.1]); for (const i of [-1.3, -.45, .4, 1.2]) k.add('rough', sph(1, 20, 12), '#f2d49b', [-.1 + i * .9, 1.52 - Math.abs(i) * .22, -.55 - i * .43], [0, .95, -i * .2], [.5, .16, .15]);
      for (const [x, z, q] of [[.6, 1.45, .3], [1.5, 1.05, .8]]) { k.add('rough', cyl(.82, .82, .24, 36), '#b56b28', [x, .42, z], [.06, q, .1], [1.15, 1, .78]); k.add('rough', cyl(.73, .73, .26, 36), '#f8e3b6', [x, .42, z], [.06, q, .1], [1.15, 1, .78]); } for (let i = 0; i < 30; i++) k.add('rough', new THREE.DodecahedronGeometry(.03 + R() * .06), '#d79a50', [R() * 5 - 2.5, .31, R() * 2 + .4]);
      g.add(k.done()); g.rotation.y = .35; return g; },
    agua(r) { return glass(r, '#a9dcf0', .5); }, sumo(r) { const g = glass(r, '#ff9a16', .94), k = kit(); k.add('gloss', cyl(.07, .07, 2.7, 14), '#e8301c', [.25, 1.45, -.15], [-.18, 0, -.32]); for (let i = 0; i < 4; i++) k.add('gloss', cyl(.072, .072, .16, 14), '#ffffff', [.25 + Math.sin(.32) * (i * .33), 1.45 + i * .31 + .05, -.15 - i * .06], [-.18, 0, -.32]); k.add('gloss', cyl(.42, .42, .09, 28), '#ff8a00', [-.62, 2.02, .3], [1.3, .4, .3]); k.add('soft', cyl(.36, .36, .1, 28), '#ffc25a', [-.62, 2.02, .3], [1.3, .4, .3]); g.add(k.done()); return g; },
    azeitona(r) { const k = kit(); k.add('gloss', sph(r, 24, 16), '#66761a', [0, r * .86, 0], [0, .6, 0], [1.2, .9, .95]); k.add('gloss', sph(r * .34), '#e0301c', [r * .88, r * 1.1, -r * .5]); return k.done(); },
    tomate(r) { const k = kit(), q = sph(r, 40, 26), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), m = 1 + .045 * Math.cos(a * 5), top = Math.max(0, p.getY(i) / r - .75) * .7; p.setXYZ(i, p.getX(i) * m, p.getY(i) * (1 - top), p.getZ(i) * m); } q.computeVertexNormals(); k.add('gloss', q, '#e02a1a', [0, r * .82, 0], [0, 0, 0], [1, .84, 1]); for (let i = 0; i < 6; i++) k.add('soft', sph(1, 12, 8), '#3c8a30', [Math.cos(i * 1.047) * r * .3, r * 1.44, Math.sin(i * 1.047) * r * .3], [0, -i * 1.047, -.25], [r * .32, r * .04, r * .09]); k.add('soft', cyl(r * .05, r * .07, r * .3, 8), '#2f6d27', [0, r * 1.55, 0], [.2, 0, .2]); return k.done(); },
    garfo: L => cutlery(L, 'garfo'), faca: L => cutlery(L, 'faca'), colher: L => cutlery(L, 'colher'),
    laranja(r) { const m = new THREE.Mesh(sph(r, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#ff8a0a', roughness: .42, clearcoat: .5, clearcoatRoughness: .3, bumpMap: tex.noise, bumpScale: 1.2 })); const k = kit(); k.add('soft', sph(.09), '#4c7a2a', [0, r * .98, 0], [0, 0, 0], [1, .5, 1]); k.add('gloss', sph(1, 16, 8), '#3f9a35', [.24, r * 1.03, 0], [0, 0, -.25], [.28, .03, .13]); m.add(k.done()); m.castShadow = true; return m; },
    ovo(r) { const g = sph(r, 36, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r; p.setXYZ(i, p.getX(i) * 1.28, p.getY(i) * (1 - x * .14), p.getZ(i) * (1 - x * .14)); } g.computeVertexNormals(); const k = kit(); k.add('glaze', g, '#f0c7a0'); return k.done(); },
    noz(r) { const k = kit(); for (const e of [-1, 1]) k.add('rough', lumpy(sph(r, 30, 20), .22, 11, 2 + e), '#a9713c', [0, 0, e * r * .1], [0, 0, 0], [1.1, .95, .9]); k.add('rough', torus(r * 1.0, r * .09), '#7d4d24', [0, 0, 0], [0, 0, 0], [1.1, .98, 1]); return k.done(); },
  };
  Object.assign(FOOD, {
    urso(r) { const k = kit(), g = new THREE.Group(), s = r / 2.9, c = '#b9793f', l = '#ecc998'; k.add('rough', sph(1, 32, 22), c, [0, 1.45 * s, 0], [0, 0, 0], [1.25 * s, 1.5 * s, 1.35 * s]); k.add('rough', sph(1, 28, 18), l, [.55 * s, 1.4 * s, 0], [0, 0, 0], [.85 * s, 1.1 * s, .95 * s]);
      for (const e of [-1, 1]) { k.add('rough', sph(1, 24, 16), c, [1.35 * s, .55 * s, e * 1.15 * s], [0, e * -.35, 0], [1.35 * s, .55 * s, .58 * s]); k.add('rough', sph(1, 20, 14), l, [2.5 * s, .6 * s, e * 1.55 * s], [0, 0, 0], [.22 * s, .42 * s, .42 * s]); k.add('rough', sph(1, 24, 16), c, [.35 * s, 1.75 * s, e * 1.45 * s], [e * .7, 0, .3], [.5 * s, 1.05 * s, .5 * s]); }
      head(k, { bicho: 'urso', pelo: c, claro: l }, [.25 * s, 3.55 * s, 0], 1.25 * s); for (const e of [-1, 1]) k.add('soft', cone(.5 * s, .8 * s, 18), '#e8301c', [1.05 * s, 2.55 * s, e * .42 * s], [e * 1.57, 0, 0], [.5, 1, 1]); k.add('soft', sph(.2 * s), '#b81f10', [1.15 * s, 2.55 * s, 0]); const b = k.done(); b.rotation.y = -Math.PI / 2 + .3; g.add(b); return g; },
    tambor(r) { const k = kit(), h = r * .85; k.add('gloss', cyl(r * .95, r * .95, h, 56), '#e2331f', [0, h / 2 + .05, 0]); k.add('soft', cyl(r * .9, r * .9, .04, 56), '#fff8ea', [0, h + .13, 0]); for (const y of [.14, h + .06]) k.add('metal', torus(r * .96, .1), '#ffcf57', [0, y, 0], [Math.PI / 2, 0, 0]); const n = 12; for (let i = 0; i < n * 2; i++) { const a = (i + .5) * Math.PI / n; k.add('soft', cyl(.035, .035, Math.hypot(h, r * Math.PI / n), 6), '#fff3cf', [Math.cos(a) * r * .97, h / 2 + .05, Math.sin(a) * r * .97], [0, -a, 0].map((v, j) => j === 0 ? (i % 2 ? 1 : -1) * Math.atan2(r * Math.PI / n, h) : v)); }
      for (const e of [-1, 1]) { k.add('soft', cyl(.07, .07, r * 1.5, 10), '#d99a52', [e * r * .18, h + .28, 0], [1.5, 0, e * .5]); k.add('gloss', sph(.17), '#ffb800', [e * r * (.18 + .34), h + .3, -r * .68]); } return k.done(); },
    argolas(r) { const k = kit(), cs = ['#8a3fe0', '#0f86d6', '#2fa03c', '#ffb800', '#f2701d', '#e8301c']; k.add('soft', cyl(r, r, .22, 40), '#dba662', [0, .11, 0]); cs.forEach((c, i) => k.add('gloss', torus(r * (.66 - i * .075), .29), c, [0, .48 + i * .5, 0], [Math.PI / 2, 0, 0])); k.add('soft', cyl(.14, .14, 3.3, 14), '#dba662', [0, 1.7, 0]); k.add('gloss', sph(.38), '#e8301c', [0, 3.6, 0]); return k.done(); },
    robo(r) { const k = kit(), g = new THREE.Group(), s = r / 1.6; k.add('gloss', rbox(1.1 * s, 1.5 * s, 1.5 * s, .16), '#12b88f', [0, 1.35 * s, 0]); k.add('gloss', rbox(.95 * s, .85 * s, 1.15 * s, .16), '#f4f6fb', [0, 2.6 * s, 0]); k.add('rubber', rbox(.1, .46 * s, .9 * s, .05), '#17203f', [.48 * s, 2.62 * s, 0]); k.add('metal', cyl(.04, .04, .45 * s, 8), '#ddd', [0, 3.2 * s, 0]); k.add('glow', sph(.13 * s), '#ff5a3c', [0, 3.5 * s, 0]);
      for (const e of [-1, 1]) { k.add('glow', sph(.13 * s), '#7df3ff', [.53 * s, 2.64 * s, e * .22 * s]); k.add('rubber', rbox(1.45 * s, .55 * s, .4 * s, .2), '#2a2e44', [.05 * s, .3 * s, e * .55 * s]); k.add('metal', cyl(.12 * s, .12 * s, .95 * s, 12), '#cfd5e2', [.2 * s, 1.5 * s, e * .98 * s], [0, 0, .7]); k.add('gloss', sph(.24 * s), '#ffb800', [.55 * s, 1.15 * s, e * .98 * s]); } k.add('glow', sph(.1 * s), '#ffb800', [.56 * s, 1.6 * s, -.3 * s]); k.add('glow', sph(.1 * s), '#ff5a3c', [.56 * s, 1.6 * s, 0]); k.add('glow', sph(.1 * s), '#7df3ff', [.56 * s, 1.6 * s, .3 * s]); const b = k.done(); b.rotation.y = -Math.PI / 2 - .35; g.add(b); return g; },
    pato(r) { const k = kit(), g = new THREE.Group(), s = r / 1.4; k.add('gloss', sph(1, 32, 22), '#ffc814', [0, .72 * s, 0], [0, 0, .1], [1.35 * s, .78 * s, 1 * s]); k.add('gloss', cone(.45 * s, .9 * s), '#ffc814', [-1.2 * s, 1.15 * s, 0], [0, 0, .9]); k.add('gloss', sph(.72 * s, 30, 20), '#ffc814', [.55 * s, 1.75 * s, 0]); k.add('gloss', sph(1), '#ff7a14', [1.25 * s, 1.65 * s, 0], [0, 0, 0], [.38 * s, .13 * s, .32 * s]); for (const e of [-1, 1]) { k.add('gloss', sph(.12 * s), '#14141c', [1.08 * s, 1.98 * s, e * .34 * s]); k.add('gloss', sph(1), '#f5b400', [-.15 * s, .85 * s, e * .88 * s], [0, 0, .25], [.7 * s, .35 * s, .2 * s]); } const b = k.done(); b.rotation.y = -1.05; g.add(b); return g; },
    cubos(r) { const g = new THREE.Group(), s = r * 1.02; [[0, 0, 0, .25], [1, 0, 0, -.1], [0, 1, 0, .6]].forEach(([a, b, c, q], i) => { const m = new THREE.Mesh(rbox(s, s, s, .07), new THREE.MeshStandardMaterial({ map: tex.letters[i], roughness: .55 })); m.position.set(b ? 0 : (a - .5) * s * 1.15, s * (.5 + b), a ? -.2 : .2); m.rotation.y = q; m.castShadow = m.receiveShadow = true; g.add(m); }); return g; },
    castelo(r) { const k = kit(), s = r / 2.9, c = ['#e8301c', '#0f86d6', '#ffb800', '#2fa03c', '#f0cf98', '#f2701d']; for (const [x, z] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]]) { k.add('soft', cyl(.62 * s, .62 * s, 1.7 * s, 30), c[x > 0 === z > 0 ? 1 : 2], [x * s, .85 * s, z * s]); k.add('soft', cyl(.62 * s, .62 * s, .5 * s, 30), c[4], [x * s, 1.96 * s, z * s]); k.add('gloss', cone(.8 * s, 1.1 * s, 32), c[0], [x * s, 2.76 * s, z * s]); }
      for (const z of [-1.3, 1.3]) k.add('soft', rbox(1.9 * s, .95 * s, .7 * s, .06), c[4], [0, .48 * s, z * s]); for (const x of [-1.5, 1.5]) k.add('soft', rbox(.7 * s, .95 * s, 1.5 * s, .06), c[4], [x * s, .48 * s, 0]); k.add('soft', rbox(1.3 * s, 1.5 * s, 1.3 * s, .07), c[3], [0, .75 * s, 0], [0, .2, 0]); k.add('soft', rbox(1 * s, 1 * s, 1 * s, .07), c[5], [0, 2 * s, 0], [0, .5, 0]); k.add('gloss', cone(.8 * s, 1 * s, 4), c[1], [0, 3 * s, 0], [0, .5 + .785, 0]); k.add('soft', cyl(.5 * s, .5 * s, .74 * s, 24), '#7a4a22', [0, .05, 1.3 * s], [Math.PI / 2, 0, 0]); return k.done(); },
    bolona(r) { const k = kit(), g = new THREE.Group(); gomos(k, r); const b = k.done(); b.rotation.set(.5, 0, .4); b.position.y = r; g.add(b); return g; },
    bola(r) { const k = kit(); gomos(k, r, ['#e8301c', '#ffffff', '#0f86d6', '#ffffff', '#ffb800', '#ffffff']); return k.done(); },
    foguetao(r) { const k = kit(), s = r / 2.2; k.add('gloss', lathe([[0, .7 * s], [.75 * s, .7 * s], [1.05 * s, 1.6 * s], [1.05 * s, 2.6 * s], [.78 * s, 3.5 * s]], 44), '#f7f8fb'); k.add('gloss', lathe([[.78 * s, 3.5 * s], [.45 * s, 4.2 * s], [0, 4.8 * s]], 44), '#e8301c'); k.add('gloss', lathe([[1.0 * s, 1.4 * s], [1.08 * s, 1.6 * s], [1.08 * s, 1.8 * s]], 44), '#0f86d6'); k.add('metal', lathe([[.35 * s, .15 * s], [.7 * s, .15 * s], [.5 * s, .75 * s]], 30), '#c8cedb'); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5; k.add('gloss', slab(shapeOf([[.7 * s, 1.9 * s], [1.5 * s, 1.1 * s], [2 * s, .1 * s], [1.6 * s, .1 * s], [1.1 * s, .75 * s], [.7 * s, .8 * s]]), .08, .05, 3), '#ffb800', [0, 0, 0], [0, a, 0]); } k.add('metal', torus(.42 * s, .09 * s), '#ffcf57', [0, 2.6 * s, 1.0 * s], [-.1, 0, 0]); k.add('gloss', sph(.4 * s), '#58c7f0', [0, 2.6 * s, .93 * s], [0, 0, 0], [1, 1, .3]); return k.done(); },
    xilofone(L) { const k = kit(), cs = ['#8a3fe0', '#0f86d6', '#12b88f', '#2fa03c', '#ffb800', '#f2701d', '#e8301c']; for (const e of [-1, 1]) k.add('soft', rbox(L + .9, .24, .22, .06), '#dba662', [L / 2, .14, e * .45]); cs.forEach((c, i) => { const w = 2.1 - i * .15, x = L * i / 6; k.add('gloss', rbox(L / 7.6, .16, w, .05), c, [x, .38, 0]); for (const e of [-1, 1]) k.add('metal', sph(.055, 10, 8), '#eee', [x, .47, e * w * .38]); }); k.add('soft', cyl(.05, .05, 2.2, 8), '#dba662', [L * .5, .62, .2], [0, .5, 1.5]); k.add('gloss', sph(.17), '#e8301c', [L * .5 + .95, .68, -.32]); return k.done(); },
    lapis(L) { const k = kit(), c = ['#e8301c', '#0f86d6', '#2fa03c'][Math.round(L * 10) % 3]; k.add('soft', cyl(.33, .33, L - .5, 24), c, [L / 2 + .3, .34, 0], [0, 0, Math.PI / 2]); k.add('soft', cyl(.335, .335, L * .62, 24), '#fff3da', [L * .56, .34, 0], [0, 0, Math.PI / 2]); k.add('soft', cyl(.34, .34, L * .5, 24), c, [L * .56, .34, 0], [0, 0, Math.PI / 2]); k.add('soft', cyl(.12, .3, .55, 24), c, [.02, .34, 0], [0, 0, Math.PI / 2]); return k.done(); },
    piao(r) { const k = kit(); k.add('gloss', lathe([[0, -r], [.06, -r * .85], [r * .35, -r * .45], [r * 1.05, .05], [r * .95, .22]], 40), '#e8301c'); k.add('gloss', lathe([[r * .95, .22], [r * .55, .36], [.1, .45]], 40), '#ffb800'); k.add('soft', cyl(.06, .08, .6, 12), '#dba662', [0, .7, 0]); for (let i = 0; i < 6; i++) k.add('gloss', sph(.085, 10, 8), '#ffffff', [Math.cos(i * TAU / 6) * r * .78, .3, Math.sin(i * TAU / 6) * r * .78], [0, 0, 0], [1, .4, 1]); return k.done(); },
    comboio(r) { const k = kit(); k.add('gloss', cyl(.33, .33, .95, 28), '#e8301c', [.15, .62, 0], [0, 0, Math.PI / 2]); k.add('metal', torus(.33, .04), '#ffcf57', [.62, .62, 0], [0, Math.PI / 2, 0]); k.add('gloss', rbox(.5, .85, .8, .06), '#0f86d6', [-.42, .75, 0]); k.add('gloss', rbox(.64, .1, .94, .04), '#ffb800', [-.42, 1.22, 0]); k.add('gloss', lathe([[.1, 0], [.1, .25], [.2, .42], [0, .42]], 20), '#2b2f45', [.35, .9, 0]); k.add('glow', sph(.09), '#fff3b0', [.66, .62, 0]); rodas(k); return k.done(); },
    vagao(r, i) { const k = kit(), c = ['#ffb800', '#2fa03c', '#8a3fe0'][i - 1]; k.add('gloss', rbox(1, .42, .76, .06), c, [0, .48, 0]); for (let j = 0; j < 4; j++) k.add('gloss', sph(.19), ['#e8301c', '#0f86d6', '#ffffff', '#f2701d'][j], [(j % 2 - .5) * .42, .78, (j > 1 ? 1 : -1) * .17]); k.add('soft', cyl(.05, .05, .35, 8), '#dba662', [.62, .35, 0], [0, 0, Math.PI / 2]); rodas(k); return k.done(); },
  });
  function gomos(k, r, cs = ['#e8301c', '#fff8ea', '#ffb800', '#0f86d6', '#fff8ea', '#2fa03c']) { cs.forEach((c, i) => k.add('gloss', new THREE.SphereGeometry(r, 9, 28, i * TAU / 6, TAU / 6), c)); for (const e of [-1, 1]) k.add('gloss', sph(r * .17, 16, 10), '#ffffff', [0, e * r * .95, 0], [0, 0, 0], [1, .4, 1]); }
  function rodas(k) { k.add('soft', rbox(1.05, .12, .5, .03), '#dba662', [0, .24, 0]); for (const x of [-.32, .32]) for (const e of [-1, 1]) { k.add('soft', cyl(.2, .2, .1, 20), '#2b2f45', [x, .2, e * .36], [Math.PI / 2, 0, 0]); k.add('soft', cyl(.08, .08, .12, 12), '#ffcf57', [x, .2, e * .36], [Math.PI / 2, 0, 0]); } }
  function glass(r, col, op) { const k = kit(), h = 2.1, g = new THREE.Group(); k.add('glass', lathe([[0, .06], [r * .74, .06], [r * .78, .12], [r, h], [r * .96, h], [r * .74, .2], [0, .18]], 48), '#fff'); k.add('glaze', torus(r * .98, .022), '#ffffff', [0, h, 0], [Math.PI / 2, 0, 0]); g.add(k.done()); const l = new THREE.Mesh(cyl(r * .9, r * .73, h * .68, 40), new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: op, roughness: .05, clearcoat: 1 })); l.position.y = .2 + h * .34; l.castShadow = op > .7; l.renderOrder = 2; g.add(l); return g; }
  function cutlery(L, type) { // ao longo de +x, com a ponta em x=0
    const k = kit(), col = '#eef1f6', add = (pts, d = .05) => k.add('metal', slab(shapeOf(pts), d, .035, 3), col, [0, .12, 0], [Math.PI / 2, 0, 0]);
    add([[L * .42, -.09], [L * .7, -.11], [L * .97, -.17], [L * 1.03, 0], [L * .97, .17], [L * .7, .11], [L * .42, .09]]);
    if (type === 'garfo') { add([[L * .5, -.08], [L * .3, -.12], [L * .2, -.36], [L * .1, -.38], [L * .1, .38], [L * .2, .36], [L * .3, .12], [L * .5, .08]]); for (const z of [-.3, -.1, .1, .3]) k.add('metal', rbox(L * .24, .07, .09, .03), col, [0, .1, z], [0, 0, -.05]); }
    if (type === 'faca') add([[L * .46, -.1], [L * .2, -.25], [-.1, -.22], [-.36, .02], [-.1, .16], [L * .3, .13], [L * .46, .1]], .02);
    if (type === 'colher') { k.add('metal', lathe([[0, .0], [.3, .05], [.52, .2], [.54, .2], [.33, .0], [0, -.05]], 36), col, [.1, .1, 0], [0, 0, 0], [1.35, 1, .85]); add([[L * .5, -.08], [L * .2, -.07], [L * .2, .07], [L * .5, .08]]); }
    return k.done();
  }
  const ICON = {
    pimenta() { const k = kit(), c = new THREE.CatmullRomCurve3([V(.55, .55, 0), V(.45, .1, 0), V(.1, -.35, 0), V(-.5, -.6, 0)]), g = new THREE.TubeGeometry(c, 40, 1, 20), p = g.attributes.position; for (let i = 0; i <= 40; i++) { const q = c.getPointAt(i / 40), r = .3 * Math.sin(Math.min(1, (i / 40 + .12) * 2.4) * 1.57) * (1 - (i / 40) ** 2.5) + .02; for (let j = 0; j <= 20; j++) { const n = i * 21 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, (p.getZ(n) - q.z) * r); } } g.computeVertexNormals(); k.add('gloss', g, '#e0200f'); k.add('soft', sph(.24), '#3c8a30', [.56, .58, 0], [0, 0, 0], [1, .5, 1]); k.add('soft', cyl(.05, .07, .4, 10), '#3c8a30', [.66, .8, 0], [0, 0, -.5]); return k.done(); },
    bolha() { return new THREE.Mesh(sph(.8, 40, 28), bubbleMat()); },
    azeite() { const k = kit(); k.add('gloss', lathe([[0, -.85], [.42, -.85], [.46, -.78], [.46, .1], [.18, .5], [.16, .82], [0, .82]], 36), '#8f9d14'); k.add('soft', cyl(.17, .17, .22, 20), '#c58b4b', [0, .9, 0]); k.add('soft', cyl(.47, .47, .5, 36), '#fff4d6', [0, -.35, 0]); k.add('gloss', sph(.16), '#5f7016', [0, -.35, .46], [0, 0, .5], [1.2, .85, .3]); return k.done(); },
    fermento() { const k = kit(); k.add('gloss', lathe([[0, -.8], [.55, -.8], [.7, .1], [.7, .18], [0, .18]], 32), '#e8432a'); k.add('soft', sph(.82, 32, 20), '#f1cf93', [0, .25, 0], [0, 0, 0], [1, .75, 1]); k.add('soft', sph(.5, 24, 16), '#f7dca8', [-.15, .6, .1], [0, 0, 0], [1, .6, 1]); k.add('glaze', cone(.28, .32, 3), '#ffffff', [0, -.2, .66], [-.12, Math.PI / 6, 0], [1, 1, .2]); k.add('glaze', rbox(.18, .26, .05, .02), '#ffffff', [0, -.44, .63], [-.12, 0, 0]); return k.done(); },
    ervilhas() { const k = kit(); k.add('gloss', sph(1, 36, 20), '#3f9a30', [0, -.1, -.08], [0, 0, .45], [1, .36, .3]); for (const x of [-.5, 0, .5]) k.add('gloss', sph(.27), '#96d936', [x * .9, x * .42 + .04, .12]); return k.done(); },
  };
  let bm; const bubbleMat = () => bm = bm || new THREE.MeshPhysicalMaterial({ color: '#c9f0ff', transparent: true, opacity: .34, roughness: 0, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 150, iridescenceThicknessMaximum: 500, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });

  /* ---- pista ---- */
  function ribbon(pts, half, y, rep, mat) {
    const n = pts.length, pos = [], uv = [], nor = [], ix = [];
    for (let i = 0; i <= n; i++) { const p = pts[i % n]; for (const e of [-1, 1]) { pos.push((p.x - p.ty * half * e) * U, y, (p.y + p.tx * half * e) * U); uv.push((e + 1) / 2, i / n * rep); nor.push(0, 1, 0); } if (i < n) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ix);
    // face voltada para cima, seja qual for o sentido da pista
    const a = V(pos[0], pos[1], pos[2]), b = V(pos[6], pos[7], pos[8]), c = V(pos[3], pos[4], pos[5]); if (b.sub(a).cross(c.sub(a)).y < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
  }
  function instances(geo, mat, list, cast = true) { const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0); Array.isArray(q.s) ? o.scale.set(...q.s) : o.scale.setScalar(q.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (q.c) m.setColorAt(i, C(q.c)); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; }
  function tableTop(root, w, h) {
    // tampo de madeira com aresta redonda, chão lá em baixo
    const s = new THREE.Shape(), r = 2.4; s.moveTo(r, 0); s.lineTo(w - r, 0); s.absarc(w - r, r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(r, h); s.absarc(r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(0, r); s.absarc(r, r, r, Math.PI, Math.PI * 1.5);
    const wood = tex.wood.clone(); wood.repeat.set(1 / 22, 1 / 11); const wb = tex.woodB.clone(); wb.repeat.set(1 / 22, 1 / 11);
    const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: true, bevelThickness: .25, bevelSize: .25, bevelOffset: -.25, bevelSegments: 6, curveSegments: 16 }), new THREE.MeshPhysicalMaterial({ map: wood, bumpMap: wb, bumpScale: 1.5, roughness: .38, clearcoat: .35, clearcoatRoughness: .25 })); top.rotation.x = Math.PI / 2; top.position.y = -.25; top.receiveShadow = true; root.add(top);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(190, 150), new THREE.MeshStandardMaterial({ map: tex.floor, roughness: .6, color: '#9a8f94' })); fl.rotation.x = -Math.PI / 2; fl.position.set(w / 2, -24, h / 2); root.add(fl);
  }
  function roomFloor(root, d, w, h) {
    const wood = tex.birch.clone(); wood.repeat.set(7, 12); const wb = tex.woodB.clone(); wb.repeat.set(7, 12);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(190, 150), new THREE.MeshPhysicalMaterial({ map: wood, bumpMap: wb, bumpScale: 1.2, roughness: .42, clearcoat: .25, clearcoatRoughness: .3 })); fl.rotation.x = -Math.PI / 2; fl.position.set(w / 2, 0, h / 2); fl.receiveShadow = true; root.add(fl);
    const rw = tex.weave.clone(); rw.repeat.set(40, 26); const rug = new THREE.Mesh(new THREE.BoxGeometry(w * .8, .05, h * .78), new THREE.MeshStandardMaterial({ map: tex.rug, bumpMap: rw, bumpScale: 3, roughness: 1 })); rug.position.set(w / 2, .0, h * .5); rug.receiveShadow = true; root.add(rug);
    // cerca de blocos de madeira
    const R = rnd(17), cs = ['#e8301c', '#ffb800', '#0f86d6', '#2fa03c', '#f2701d', '#8a3fe0', '#f0cf98'], list = [], put = (x, z, ry) => { const c = cs[Math.floor(R() * 7)], t = R(); list.push({ x, y: .55, z, ry: ry + (R() - .5) * .07, c }); if (t > .8) list.push({ x, y: 1.5, z, ry: ry + (R() - .5) * .5, s: [.6, .72, .9], c: cs[Math.floor(R() * 7)] }); };
    for (let x = 1; x < w; x += 2.06) { put(x, .35, 0); put(x, h - .35, 0); } for (let z = 1.7; z < h - 1; z += 2.06) { put(.35, z, Math.PI / 2); put(w - .35, z, Math.PI / 2); }
    root.add(instances(rbox(1.98, 1.1, .8, .09), new THREE.MeshPhysicalMaterial({ roughness: .45, clearcoat: .4, bumpMap: tex.woodB, bumpScale: .6 }), list));
    // carris do comboio
    const o = d.moveis.find(m => m.orbita); if (o) { const q = o.orbita, sl = []; for (const e of [-.3, .3]) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, n = Math.hypot(q.ry * Math.cos(a), q.rx * Math.sin(a)); return V((q.x + q.rx * Math.cos(a)) * U + e * q.ry * Math.cos(a) / n, .1, (q.y + q.ry * Math.sin(a)) * U + e * q.rx * Math.sin(a) / n); }), true); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 120, .05, 6, true), new THREE.MeshStandardMaterial({ color: '#e9edf5', metalness: .8, roughness: .3 })); m.castShadow = m.receiveShadow = true; root.add(m); }
      for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; sl.push({ x: (q.x + q.rx * Math.cos(a)) * U, y: .065, z: (q.y + q.ry * Math.sin(a)) * U, ry: -Math.atan2(q.ry * Math.cos(a), -q.rx * Math.sin(a)) }); } root.add(instances(rbox(.16, .06, .95, .02), new THREE.MeshStandardMaterial({ color: '#d39a55', roughness: .7 }), sl, false)); }
  }
  function load(track) {
    T = track; if (world) { scene.remove(world.root); world.root.traverse(o => o.geometry && o.geometry.dispose()); }
    const d = T.def, root = new THREE.Group(), R = rnd(77), w = d.w * U, h = d.h * U; world = { root, movers: [], ants: [], boxes: [], cars: new Map() }; scene.add(root);
    const toys = d.tema === 'quarto'; if (toys) roomFloor(root, d, w, h); else tableTop(root, w, h);
    if (d.pov) { // sala à volta da mesa
      const room = world.room = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ map: tex.wall }); for (const [x, z, r, l] of [[w / 2, -46, 0, 150], [w / 2, h + 46, Math.PI, 150], [-45, h / 2, Math.PI / 2, 134], [w + 45, h / 2, -Math.PI / 2, 134]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 75), mt); m.position.set(x, 13.5, z); m.rotation.y = r; room.add(m); } room.visible = false; root.add(room);
    }
    const win = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: tex.window, color: '#ffcf8a', transparent: true, opacity: d.tema === 'quarto' ? .07 : .2, blending: THREE.AdditiveBlending, depthWrite: false })); win.rotation.x = -Math.PI / 2; for (const [x, z] of [[17, 14], [46, 25]]) { const q = win.clone(); q.position.set(x, .012, z); root.add(q); }
    // passadeira e cordão
    const road = (toys ? tex.plastic : tex.road).clone(), rw = tex.weave.clone(); rw.repeat.set(6, 6); road.needsUpdate = rw.needsUpdate = true;
    root.add(ribbon(T.pts, T.half, .05, Math.round(T.L / (T.half * 2)), toys ? new THREE.MeshPhysicalMaterial({ map: road, roughness: .62, clearcoat: .12, clearcoatRoughness: .5, envMapIntensity: .6 }) : new THREE.MeshStandardMaterial({ map: road, bumpMap: rw, bumpScale: 1.6, roughness: .86 })));
    for (const e of [-1, 1]) { const c = new THREE.CatmullRomCurve3(T.pts.filter((_, i) => i % 3 === 0).map(p => V((p.x - p.ty * e * T.half) * U, .05, (p.y + p.tx * e * T.half) * U)), true); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 480, .085, 6, true), toys ? new THREE.MeshPhysicalMaterial({ color: '#ff7a1a', roughness: .3, clearcoat: 1 }) : new THREE.MeshStandardMaterial({ color: '#f3dfb8', roughness: .8, bumpMap: tex.noise, bumpScale: 2 })); m.castShadow = m.receiveShadow = true; root.add(m); }
    { const p = T.at(0), m = new THREE.Mesh(new THREE.PlaneGeometry(1, T.half * 2 * U * .9), new THREE.MeshStandardMaterial({ map: tex.check, roughness: .8 })); m.rotation.set(-Math.PI / 2, 0, -p.a); m.position.set(p.x * U, .065, p.y * U); m.receiveShadow = true; root.add(m);
      const k = kit(); for (const e of [-1, 1]) { const q = T.at(0, e * (T.half + 26)); k.add('soft', cyl(.06, .06, 2.1, 10), '#e0b06a', [q.x * U, 1.05, q.y * U]); k.add('gloss', sph(.12), '#e8301c', [q.x * U, 2.14, q.y * U]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.add('soft', rbox(.24, .2, .03, .005), (i + j) % 2 ? '#16192a' : '#fdf8ee', [q.x * U + .18 + i * .24, 1.95 - j * .2, q.y * U + Math.sin(i * 1.1) * .07]); } root.add(k.done()); }
    // drageias nas curvas, migalhas, açúcar
    const cut = (x, y, m = 26) => T.cuts.some(c => { const q = cutPos(c, x, y); return q.d > -120 && q.d < c.len + 120 && Math.abs(q.lane) < c.half + m; }), candy = [], cols = ['#e8301c', '#ffb800', '#0fa3e0', '#58b83f', '#8a3fe0', '#ff6fa3'];
    for (let i = 0; i < T.N; i += 4) { const p = T.pts[i], q = T.pts[(i + 14) % T.N]; if (p.tx * q.tx + p.ty * q.ty > .955) continue; for (const e of [-1, 1]) { const x = p.x - p.ty * e * (T.half + 24), y = p.y + p.tx * e * (T.half + 24); if (cut(x, y) || T.pts.some(o => (o.x - x) ** 2 + (o.y - y) ** 2 < (T.half + 18) ** 2) || candy.some(o => (o.x - x * U) ** 2 + (o.z - y * U) ** 2 < .3)) continue; candy.push({ x: x * U, y: .17, z: y * U, ry: R() * 3, rx: R() * .3 - .15, s: [1, .62, 1], c: cols[candy.length % 6] }); } }
    if (toys) candy.forEach((q, i) => { q.y = .24; q.s = 1; q.rx = 0; });
    root.add(instances(toys ? rbox(.42, .42, .42, .05) : sph(.27, 20, 14), new THREE.MeshPhysicalMaterial({ roughness: .25, clearcoat: 1, clearcoatRoughness: .05 }), candy));
    const crumbs = []; for (let i = 0; i < (toys ? 90 : 340); i++) { const p = T.pts[Math.floor(R() * T.N)], l = (R() * 2 - 1) * T.half * (R() > .6 ? 1.5 : .95); crumbs.push({ x: (p.x - p.ty * l) * U, y: .07, z: (p.y + p.tx * l) * U, rx: R() * 3, ry: R() * 3, s: .5 + R() * 1.3, c: (toys ? ['#ffe14d', '#ff6fa3', '#7ce0ff'] : ['#d79a50', '#e8b56b', '#c07f35'])[i % 3] }); } root.add(instances(new THREE.DodecahedronGeometry(.05), new THREE.MeshStandardMaterial({ roughness: .95 }), crumbs));
    for (const c of T.cuts) {
      if (c.chao === 'berlindes') { const g = [], cs = ['#0f86d6', '#2fa03c', '#e8301c', '#ffb800', '#8a3fe0', '#12b88f']; for (let i = 0; i < 260; i++) { const q = 100 + R() * (c.len - 200), e = R() > .5 ? 1 : -1, l = e * c.half * (R() > .35 ? .8 + R() * .75 : R() * .8), z = .5 + R() * .7; g.push({ x: (c.a[0] + c.ux * q - c.uy * l) * U, y: .13 * z + .03, z: (c.a[1] + c.uy * q + c.ux * l) * U, s: z, c: cs[i % 6] }); } root.add(instances(sph(.13, 14, 10), new THREE.MeshPhysicalMaterial({ roughness: .04, clearcoat: 1, envMapIntensity: 1.6 }), g)); }
      if (c.chao === 'acucar') { const g = []; for (let i = 0; i < 1500; i++) { const q = 90 + R() * (c.len - 180), l = (R() + R() - 1) * c.half * 1.35; g.push({ x: (c.a[0] + c.ux * q - c.uy * l) * U, y: .02 + R() * .05, z: (c.a[1] + c.uy * q + c.ux * l) * U, rx: R() * 3, ry: R() * 3, s: .5 + R() * .9 }); } root.add(instances(new THREE.BoxGeometry(.08, .08, .08), new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .25, clearcoat: 1 }), g, false));
        const k = kit(); for (const [l, q, y, a] of [[1.5, .36, .2, .3], [1.55, .62, .2, 1], [-1.5, .5, .2, .6], [-1.52, .7, .2, .1], [1.52, .49, .2, .7]]) k.add('rough', rbox(.4, .4, .4, .04), '#ffffff', [(c.a[0] + c.ux * c.len * q - c.uy * l * c.half) * U, y, (c.a[1] + c.uy * c.len * q + c.ux * l * c.half) * U], [0, a, 0]); root.add(k.done()); }
      if (c.tapado === 'caixa') { // caixa de cartão aberta nas pontas
        const L = (c.len - T.half * 2) * U - .5, w2 = 2.9, h2 = 1.75, mt = new THREE.MeshStandardMaterial({ map: tex.cartao, roughness: .95, transparent: true, side: THREE.DoubleSide }), g = new THREE.Group(), add = (x, y, z, sx, sy, sz, rz = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mt); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; m.renderOrder = 4; g.add(m); };
        for (const e of [-1, 1]) { add(e * w2 / 2, h2 / 2, 0, .09, h2, L); add(e * (w2 / 2 + .42), h2 * .52, L / 2 + .02, .95, h2 * .92, .06, 0, 0); add(e * (w2 / 2 + .42), h2 * .52, -L / 2 - .02, .95, h2 * .92, .06, 0, 0); } add(0, h2, 0, w2 + .09, .09, L); for (const e of [-1, 1]) add(0, h2 + .24, e * (L / 2 + .3), w2, .06, .8, 0, e * .75);
        g.position.set((c.a[0] + c.b[0]) / 2 * U, 0, (c.a[1] + c.b[1]) / 2 * U); g.rotation.y = -Math.atan2(c.uy, c.ux) + Math.PI / 2; root.add(g); world.nap = { material: mt };
      }
      if (c.tapado === 'guardanapo') { // guardanapo em túnel
        const L = (c.len - T.half * 2) * U + .5, g = new THREE.PlaneGeometry(1, 1, 48, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, b = p.getY(i) * L, f = Math.abs(a); let x, y; if (f < .78) { const q = a / .78 * 1.5; x = Math.sin(q) * 1.5; y = Math.cos(q) * 1.25 + .1; } else { x = Math.sign(a) * (1.5 + (f - .78) * 3.2); y = .17 * (1 - (f - .78) / .22 * .8) + .03; } y += Math.sin(b * 2.3 + x * 1.7) * .045 * (f < .78 ? 1 : .7) + Math.sin(b * 1.1 - x) * .04; x += Math.sin(b * 1.9) * .06; p.setXYZ(i, x, Math.max(.03, y), b); } g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex.napkin, roughness: .95, side: THREE.DoubleSide, bumpMap: rw, bumpScale: 1, transparent: true })); m.castShadow = m.receiveShadow = true; m.position.set((c.a[0] + c.b[0]) / 2 * U, 0, (c.a[1] + c.b[1]) / 2 * U); m.rotation.y = -Math.atan2(c.uy, c.ux) + Math.PI / 2; m.renderOrder = 4; root.add(m); world.nap = m;
      }
    }
    for (const q of T.ramps) { // rampa: cunha de queijo ou livro
      const p = T.at(q.s + q.len / 2), L = q.len * U, hh = q.alt * U, ww = T.half * 2 * U * .86, k = kit(), sh = new THREE.Shape(); sh.moveTo(-L / 2, 0); sh.lineTo(L / 2, hh - .05); sh.lineTo(L / 2, 0); k.add('soft', slab(sh, ww - .08, .04, 2), toys ? '#fff6e0' : '#ffc22e', [0, .05, -(ww - .08) / 2]);
      const an = Math.atan2(hh, L), RR = rnd(14); if (toys) { k.add('gloss', rbox(Math.hypot(L, hh) + .12, .07, ww + .1, .03), '#12b88f', [0, hh / 2 + .1, 0], [0, 0, an]); for (const e of [-1, 1]) k.add('gloss', rbox(Math.hypot(L, hh), .075, .12, .02), '#ffcf57', [0, hh / 2 + .105, e * (ww / 2 - .2)], [0, 0, an]); for (let i = 0; i < 6; i++) k.add('soft', rbox(.02, .012, ww, .004), '#cbbf9f', [L / 2 + .035, .12 + i * hh / 7, 0]); } else for (let i = 0; i < 14; i++) { const u = .12 + RR() * .8; k.add('soft', sph(1, 16, 10), '#e39a12', [-L / 2 + u * L, .09 + u * hh, (RR() - .5) * ww * .9], [0, 0, an], [.08 + RR() * .14, .035, .08 + RR() * .14]); } for (let i = 0; i < 6; i++) k.add('soft', sph(1, 14, 10), '#e39a12', [L / 2 + .035, .15 + RR() * hh * .6, (RR() - .5) * ww * .9], [0, 0, 0], [.02, .07 + RR() * .07, .07 + RR() * .07]);
      for (const e of [-1, 1]) k.add('gloss', rbox(.5, .03, .16, .01), toys ? '#ffffff' : '#e8301c', [0, hh / 2 + (toys ? .17 : .1), e * .35], [0, e * .75, an], 1); const g = k.done(); g.position.set(p.x * U, 0, p.y * U); g.rotation.y = -p.a; root.add(g);
    }
    for (const p of d.pocas) { const m = new THREE.Mesh(slab(blobShape(p.r * U * .86, Math.round(p.x)), .01, .11, 6), new THREE.MeshPhysicalMaterial({ color: { molho: '#c9220f', compota: '#5a1560', tinta: '#1f7cf0', plasticina: '#6fd01f' }[p.t], roughness: .12, clearcoat: 1, clearcoatRoughness: .03 })); m.rotation.x = -Math.PI / 2; m.position.set(p.x * U, .0, p.y * U); m.scale.z = .75; m.receiveShadow = m.castShadow = true; root.add(m); }
    for (const o of d.solidos) { const g = o.x2 !== undefined ? FOOD[o.t](Math.hypot(o.x2 - o.x, o.y2 - o.y) * U) : FOOD[o.t](o.r * U); g.position.set(o.x * U, 0, o.y * U); if (o.x2 !== undefined) g.rotation.y = -Math.atan2(o.y2 - o.y, o.x2 - o.x); else if (o.t === 'azeitona') g.rotation.y = o.x; root.add(g); }
    for (const m of d.moveis) { const g = FOOD[m.t](m.r * U, m.n), p = new THREE.Group(); p.add(g); g.position.y = 0; p.position.y = m.orbita ? .06 : m.r * U * (m.t === 'ovo' ? .92 : 1); root.add(p); world.movers.push({ p, g }); }
    for (let i = 0; i < (d.formigas ? d.formigas.n : 0); i++) { const k = kit(), g = new THREE.Group(); k.add('gloss', sph(.15, 16, 12), '#3a1a22', [-.24, .2, 0], [0, 0, 0], [1.25, .9, .9]); k.add('gloss', sph(.09, 12, 10), '#4d2530', [0, .19, 0]); k.add('gloss', sph(.12, 16, 12), '#3a1a22', [.18, .23, 0]); for (const e of [-1, 1]) { k.add('glaze', sph(.045, 10, 8), '#ffffff', [.26, .28, e * .06]); k.add('gloss', sph(.022, 8, 6), '#111111', [.3, .285, e * .065]); for (const x of [-.1, 0, .1]) k.add('rubber', cyl(.014, .014, .3, 5), '#2a1218', [x * 1.6, .1, e * .13], [e * -.9, 0, x * 2]); } k.add('rough', new THREE.DodecahedronGeometry(.17), '#e0a552', [.1, .46, 0]); g.add(k.done()); root.add(g); world.ants.push(g); }
    const bg = rbox(.78, .78, .78, .14), bmt = new THREE.MeshPhysicalMaterial({ map: tex.q, roughness: .25, clearcoat: 1, emissive: '#ff9a00', emissiveIntensity: .18 }); for (let i = 0; i < d.caixas.length * 3; i++) { const m = new THREE.Mesh(bg, bmt); m.castShadow = true; root.add(m); world.boxes.push(m); }
    world.oils = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(slab(blobShape(.66, 40 + i), .01, .08, 5), new THREE.MeshPhysicalMaterial({ color: '#b3ad12', transparent: true, opacity: .82, roughness: .05, clearcoat: 1 })); m.rotation.x = -Math.PI / 2; m.visible = false; root.add(m); return m; });
    world.peas = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(sph(.19, 18, 12), new THREE.MeshPhysicalMaterial({ color: '#86cf2c', roughness: .3, clearcoat: 1 })); m.castShadow = true; m.visible = false; root.add(m); return m; });
    world.parts = new THREE.InstancedMesh(sph(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: .6, emissive: '#fff', emissiveIntensity: 0 }), 240); world.parts.frustumCulled = false; world.parts.setColorAt(0, C('#fff')); root.add(world.parts);
    world.skids = new THREE.InstancedMesh(new THREE.PlaneGeometry(.24, .11).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#050a18', transparent: true, opacity: .2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 300); world.skids.frustumCulled = false; root.add(world.skids);
    root.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.updateMatrixWorld(); } });
  }

  function label(txt, me) {
    const x = canvasTex(256, 64, g => { g.font = '800 34px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = me ? '#e8301c' : 'rgba(14,20,45,.85)'; g.strokeText(txt, 128, 33); g.fillStyle = '#fff'; g.fillText(txt, 128, 33); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, depthTest: false, transparent: true })); s.scale.set(2.5, .625, 1); s.renderOrder = 9; return s;
  }
  let crew = null;
  function setRace(race) {
    for (const c of world.cars.values()) { world.root.remove(c.g); if (c.l) { world.root.remove(c.l); c.l.material.map.dispose(); c.l.material.dispose(); } } world.cars.clear(); crew = race;
    for (const c of race.cars) { const g = model(c.ch), b = new THREE.Mesh(sph(.98, 36, 24), bubbleMat()); b.visible = false; b.position.y = .4; b.renderOrder = 5; for (const o of g.children.filter(q => q.userData.bolha)) g.remove(o); b.userData.bolha = true; g.add(b); world.root.add(g); const l = race.demo ? null : label(c.nome, c.me); if (l) world.root.add(l); world.cars.set(c, { g, b, l, spin: 0, px: c.x, py: c.y, tilt: 0, pitch: 0 }); }
  }
  const models = {}; const model = ch => models[ch.id] = models[ch.id] || car(ch);

  /* ---- desenho de cada imagem ---- */
  const tmp = new THREE.Object3D(), tc = new THREE.Color(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  function sync(race, dt) {
    t += dt; if (crew !== race) setRace(race);
    for (const [c, m] of world.cars) {
      const u = m.g.userData, fs = c.fall > 0 ? c.fall / .95 : 1, f = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a), drop = c.fall > 0 ? (1 - fs) ** 2 * 22 : 0;
      m.g.position.set(c.x * U, (c.h || 0) * U + .05 - drop, c.y * U); m.tilt += (-c.steer * clamp(f / 300, 0, 1) * .13 - m.tilt) * Math.min(1, dt * 9); const pt = c.pitch || 0; m.pitch += (pt - m.pitch) * Math.min(1, dt * 10);
      m.g.rotation.set(0, -c.a - (c.spin > 0 ? (1 - c.spin / .95) * TAU * 2 : 0), m.pitch + (c.fall > 0 ? -(1 - fs) * 5 : 0), 'YXZ'); m.g.scale.setScalar(1.06 * c.size * (c.size > 1 ? 1 : 1));
      u.body.rotation.x = -m.tilt; u.body.position.y = Math.sin(t * 38 + c.seed) * .006 * (f > 20 ? 1 : .5); u.body.rotation.z = c.boost > 0 ? .09 : 0;
      for (const w of u.wh) { w.s.rotation.z -= f * U * dt / w.r; w.q.rotation.y = w.f ? -c.steer * .42 : 0; }
      m.g.visible = !(c.inv > 0 && c.spin <= 0 && Math.floor(t * 12) % 2); m.b.visible = c.shield > 0 && !(c.shield < 2 && Math.floor(c.shield * 6) % 2); if (m.b.visible) m.b.scale.setScalar(1 + Math.sin(t * 5) * .03);
      if (m.l) { m.l.position.set(c.x * U, (c.h || 0) * U + 1.5 * c.size + .1, c.y * U - .55); m.l.visible = c.fall <= 0 && mode !== 'tras'; }
    }
    race.movers.forEach((m, i) => { const w = world.movers[i]; w.p.position.x = m.x * U; w.p.position.z = m.y * U; if (m.orbita) w.g.rotation.y = -m.a; else if (m.t === 'piao') w.g.rotation.set(Math.sin(t * 5) * .16, t * 16, Math.cos(t * 5) * .16); else if (m.t === 'ovo') { w.g.rotation.set(0, Math.atan2(m.ux, m.uy), 0); w.g.children[0].rotation.x = m.roll; } else { tmp.rotation.set(0, 0, 0); w.g.quaternion.setFromAxisAngle(V(m.uy, 0, -m.ux), m.roll); } });
    race.ants.forEach((a, i) => { const g = world.ants[i]; g.position.set(a.x * U, a.hop * 1.4 + Math.abs(Math.sin(t * 14 + i)) * .03, a.y * U); g.rotation.y = -a.a + Math.sin(t * 20 + i) * .06; g.scale.setScalar(Math.max(.001, a.fade) * 1.15); });
    race.boxes.forEach((b, i) => { const m = world.boxes[i]; m.visible = b.off <= 0; m.position.set(b.x * U, .72 + Math.sin(t * 3 + i) * .1, b.y * U); m.rotation.set(.55, Math.sin(t * 2.2 + i) * .55, Math.sin(t * 1.7 + i) * .08); });
    world.oils.forEach((m, i) => { const o = race.oils[i]; m.visible = !!o; if (o) { m.position.set(o.x * U, .04, o.y * U); const s = Math.min(1, (14 - o.t) * 5, o.t * 4); m.scale.set(s, s, .6); } });
    world.peas.forEach((m, i) => { const p = race.peas[i]; m.visible = !!p; if (p) m.position.set(p.x * U, .3 + Math.abs(Math.sin(p.t * 16)) * .25, p.y * U); });
    for (let i = 0; i < 240; i++) { const p = race.parts[i]; if (p) { tmp.position.set(p.x * U, .18 + (p.up || 0) * U + Math.max(0, .5 - p.t) * .4, p.y * U); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(p.r * U * Math.min(1, p.t * 4)); tmp.updateMatrix(); world.parts.setMatrixAt(i, tmp.matrix); world.parts.setColorAt(i, tc.set(p.col)); } else world.parts.setMatrixAt(i, hidden); } world.parts.instanceMatrix.needsUpdate = world.parts.instanceColor.needsUpdate = true;
    for (let i = 0; i < 300; i++) { const s = race.skids[i]; if (s) { tmp.position.set(s[0] * U, .062, s[1] * U); tmp.rotation.set(0, -s[2], 0); tmp.scale.setScalar(1); tmp.updateMatrix(); world.skids.setMatrixAt(i, tmp.matrix); } else world.skids.setMatrixAt(i, hidden); } world.skids.instanceMatrix.needsUpdate = true;
  }
  let mode = '', head2 = 0, room = null;
  // Escolha do piloto: uma placa giratória com o carro, leve e pronta sem carregar pistas.
  function showroom(dt) {
    t += dt; mode = 'montra';
    if (!room) { const s = new THREE.Scene(), g = new THREE.Group(), l = new THREE.DirectionalLight('#ffe2b8', 3), k = kit(); s.background = C('#e9952c'); s.environment = env; s.environmentIntensity = .6; k.add('gloss', cyl(1.25, 1.35, .22, 72), '#fff6e2', [0, -.11, 0]); k.add('gloss', torus(1.28, .05), '#e8301c', [0, -.02, 0], [Math.PI / 2, 0, 0]); g.add(k.done()); l.position.set(-3, 6, 4); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); l.shadow.normalBias = .02; const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#ffb23e', roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.22; fl.receiveShadow = true; s.fog = new THREE.Fog('#e9952c', 9, 26); s.add(g, l, fl); room = { s, g, car: null }; }
    const c = model(PERSONAGENS.find(p => p.id === save.quem) || PERSONAGENS[0]); if (room.car !== c) { if (room.car) room.g.remove(room.car); room.car = c; }
    room.g.add(c); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0, 'YXZ'); c.scale.setScalar(1.06); c.visible = true; c.userData.body.rotation.set(0, 0, 0); for (const b of c.children) if (b.userData.bolha) b.visible = false;
    room.g.rotation.y = -.6 + t * .6; const land = W > H, ds = land ? 4.3 : 6.2; setFov(36); cam.position.set(0, ds * .4, ds); cam.lookAt(0, .5, 0);
    if (land) cam.setViewOffset(W, H, W * .26, H * .02, W, H); else cam.setViewOffset(W, H, 0, H * .31, W, H); rd.render(room.s, cam);
  }
  const setFov = f => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
  function draw(race, dt, m, me, shake) {
    setFov(m === 'tras' ? (W > H ? 52 : 66) : 36); if (cam.view && cam.view.enabled) cam.clearViewOffset();
    if (world.room) world.room.visible = m === 'tras'; if (m === 'tras' && mode !== m) head2 = me.a;
    sync(race, dt); const snap = m !== mode; mode = m; const land = W > H, asp = W / H, tan = Math.tan(cam.fov * Math.PI / 360); let L, E, k;
    if (m === 'tras') {
      const a = angDiff(me.a, head2) * (snap ? 1 : 1 - Math.exp(-dt * 5)); head2 += a; const c = Math.cos(head2), n = Math.sin(head2), f = me.fall > 0 ? 1.6 : 1, back = (land ? 3.5 : 4.3) * f * (me.size > 1.2 ? 1.25 : 1), x = me.x * U, z = me.y * U, y = (me.h || 0) * U;
      E = V(x - c * back, y * .7 + (land ? 1.75 : 2.3) * f, z - n * back); L = V(x + c * 3.2, y * .5 + .55, z + n * 3.2); k = 1;
    } else {
      const zo = m === 'titulo' ? .62 : 1, hw = (land ? 21 : 12.2) * zo, dist = Math.min(44, hw / (2 * tan * asp)), pitch = (m === 'titulo' ? (land ? 34 : 54) : 57) * Math.PI / 180, sp = Math.hypot(me.vx, me.vy);
      L = V((me.x + me.vx * (land ? .36 : .16)) * U, 0, (me.y + me.vy * (land ? .14 : .32)) * U); E = L.clone().add(V(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist)).multiplyScalar(1); E.y *= 1 + Math.max(0, sp - 330) / 2600; k = 1 - Math.exp(-dt * (m === 'titulo' ? 2 : 5.5));
    }
    if (snap) k = 1; look.lerp(L, k); eye.lerp(E, k); cam.position.copy(eye); if (shake) cam.position.add(V((Math.random() - .5) * shake * .5, 0, (Math.random() - .5) * shake * .5)); cam.lookAt(look);
    // a sombra acompanha a câmara, aos saltinhos de um pixel do mapa para não tremer
    const S = m === 'tras' ? 16 : land ? 15 : 17, fx = m === 'tras' ? Math.cos(head2) * 8 : 0, fz = m === 'tras' ? Math.sin(head2) * 8 : -1.5; if (sun.shadow.camera.right !== S) { Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S }); sun.shadow.camera.updateProjectionMatrix(); }
    const q = S * 2 / sun.shadow.mapSize.x * 4, cx = Math.round((look.x + fx) / q) * q, cz = Math.round((look.z + fz) / q) * q; sun.target.position.set(cx, 0, cz); sun.position.set(cx - 11, 19, cz - 9); sun.target.updateMatrixWorld();
    if (world.nap) { const u = me.me && me.cut !== null && T.cuts[me.cut].tapado; world.nap.material.opacity += ((u ? .28 : 1) - world.nap.material.opacity) * Math.min(1, dt * 9); }
    rd.render(scene, cam);
  }

  /* ---- retratos ---- */
  function shot(obj, px, from, at, fov = 26) {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(fov, 1, .1, 50), l = new THREE.DirectionalLight('#fff3df', 2.6), cv = document.createElement('canvas'); s.environment = env; s.environmentIntensity = .75; l.position.set(3, 5, 4); s.add(obj, l); c.position.set(...from); c.lookAt(...at); cv.width = cv.height = px;
    const os = rd.getSize(new THREE.Vector2()), pr = rd.getPixelRatio(); rd.setPixelRatio(1); rd.setSize(px, px, false); rd.setClearColor(0, 0); rd.render(s, c); cv.getContext('2d').drawImage(rd.domElement, 0, 0); rd.setPixelRatio(pr); rd.setSize(os.x, os.y, false); return cv;
  }
  const shots = {};
  const copy = (src, css) => { const c = document.createElement('canvas'); c.width = c.height = src.width; c.getContext('2d').drawImage(src, 0, 0); c.style.width = c.style.height = css + 'px'; return c; };
  return {
    // passos do arranque: [frase, função]
    boot: canvas => [['A acender a luz…', () => {
      rd = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.02; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFShadowMap;
      scene = new THREE.Scene(); scene.background = C('#3a3138'); cam = new THREE.PerspectiveCamera(36, 1, .3, 190); const pm = new THREE.PMREMGenerator(rd); env = pm.fromScene(new THREE.RoomEnvironment(), .04).texture; scene.environment = env; scene.environmentIntensity = .55;
      sun = new THREE.DirectionalLight('#ffe2b8', 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 60; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(sun, sun.target, new THREE.HemisphereLight('#cfe3ff', '#8a5a3a', .55));
    }], ['A pintar a madeira…', () => makeTex()], ['A polir os carros…', () => makeMats()],
    ...PERSONAGENS.map(p => ['A acordar ' + (p.bicho === 'coelha' || p.bicho === 'gata' ? 'a ' : 'o ') + p.nome + '…', () => { const k = kit(); head(k, p, [0, 0, 0], 1); const g = k.done(); g.rotation.y = -Math.PI / 2 + .35; const y = p.bicho === 'coelha' ? .55 : .15; shots[p.id] = shot(g, 192, [0, .6, p.bicho === 'coelha' ? 8.4 : 6.6], [0, y, 0]); }])],
    load, draw, shot, face: (ch, css) => copy(shots[ch.id], css), icon(k) { if (!shots[k]) { const g = ICON[k](); g.rotation.y = -.25; shots[k] = shot(g, 192, [0, .8, 5], [0, 0, 0]); } return shots[k]; }, icons() { for (const k in ICON) View.icon(k); }, showroom,
    size(w, h, max) { W = w; H = h; rd.setPixelRatio(Math.min(max, devicePixelRatio || 1)); rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    car, _: { get rd() { return rd; }, get world() { return world; }, get scene() { return scene; }, get cam() { return cam; }, get sun() { return sun; }, sync, kit, FOOD, tex, geo: { rbox, cyl, sph, torus, lathe } },
  };
})();
