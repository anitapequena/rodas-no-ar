'use strict';
// O nível secreto, "Castelo assombrado": cores, castelo por fora e por dentro, esqueleto gigante e monstro de fogo.
(() => {
  const TAU2 = Math.PI * 2, H = Math.PI / 2, calmo = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(PECAS.temas, {
    assombrado: { chao: 'solo', rep: 11, tinta: '#7a3fc4', cerca: 'grade', luz: { sol: ['#d9c4ff', 2.2], env: .36, amb: .75, fundo: '#2a1150' }, road: 'calcada', corRoad: '#c79bff', borda: '#ff8a1f', doces: ['#ff8a1f', '#b06cf0', '#ffcf3a'], forma: 'bola', migalhas: ['#a06ae0', '#ff8a1f'], nMig: 120, rampa: { corpo: '#4a2a7a', topo: '#ff8a1f', risca: '#2b1a3c' }, ponte: '#7a4a2a', pilar: 'caixotes', guarda: '#ff8a1f', deco: 'relva', corRelva: ['#6a3ab0', '#8a52d0', '#5a2f9a'], seixo: ['#8a5ac0', '#a87ae0', '#6a3f9f'] },
  });
  PECAS.ANDA.add('bolafogo');

  const texturas = PECAS.texturas;
  PECAS.texturas = (lazy, cv, wall) => {
    texturas(lazy, cv, wall); const T = (n, w, h, f) => lazy(n, () => cv(w, h, g => f(g, w, h), { rep: [1, 1] }));
    let s = 5; const r = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    T('paredeRubra', 512, 512, (g, w, h) => { g.fillStyle = '#5f0f18'; g.fillRect(0, 0, w, h); for (let y = 0, k = 0; y < h; y += 64, k++) for (let x = -64; x < w; x += 128) { g.fillStyle = `hsl(${354 + r() * 8} ${66 + r() * 10}% ${33 + r() * 9}%)`; g.beginPath(); g.roundRect(x + (k % 2) * 64 + 3, y + 3, 122, 58, 7); g.fill(); } });
    T('soalho', 512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(${24 + r() * 8} 52% ${34 + r() * 11}%)`; g.fillRect(i * 64, 0, 64, h); g.strokeStyle = 'rgba(50,22,8,.28)'; g.lineWidth = 2; for (let j = 0; j < 4; j++) { const x = i * 64 + 10 + j * 14; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 7, h * .3, x - 7, h * .6, x, h); g.stroke(); } g.fillStyle = '#2b1208'; g.fillRect(i * 64, 0, 4, h); g.fillRect(i * 64, (i * 197) % h, 64, 5); } });
  };

  const objs = PECAS.objetos;
  PECAS.objetos = K => {
    const base = objs(K), { at, two, sph, cyl, rbox, cone, torus } = K, S = 'soft', G = 'gloss', N = 'rough', W = 'glow', vazio = () => new THREE.Group();
    const osso = (a, p, q, r, c = '#f4efdf') => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), d = B.clone().sub(A), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); a(S, cyl(r, r, l, 10), c, A.clone().add(B).multiplyScalar(.5).toArray(), [e.x, e.y, e.z]); for (const v of [p, q]) a(S, sph(r * 1.7, 12, 8), c, v); };
    return { ...base,
      muroCastelo: vazio,
      // esqueleto gigante, de braços no ar, a sair do chão
      esqueletao: r => at(r, 2.3, a => {
        a(N, sph(1, 28, 14), '#6a35b0', [0, 0, 0], [0, 0, 0], [2.3, .55, 1.9]);
        for (let i = 0; i < 6; i++) a(S, cyl(.26, .3, .3, 12), '#f4efdf', [0, .7 + i * .48, 0]);
        a(S, sph(.62, 18, 12), '#f4efdf', [0, .72, 0], [0, 0, 0], [1.25, .6, .8]);
        for (let i = 0; i < 4; i++) a(S, torus(.95 - Math.abs(i - 1.4) * .13, .1, Math.PI * 1.75), '#f4efdf', [0, 1.55 + i * .42, .1], [H, 0, H + .39], [1.15, .8, 1]);
        two(e => { osso(a, [0, 3.25, 0], [e * 1.35, 3.2, 0], .14); osso(a, [e * 1.35, 3.2, 0], [e * 2.15, 2.5, .5], .15); osso(a, [e * 2.15, 2.5, .5], [e * 2.25, 3.9, 1], .13); for (let i = 0; i < 4; i++) osso(a, [e * 2.25, 3.95, 1], [e * 2.25 + (i - 1.5) * .28, 4.6 - Math.abs(i - 1.5) * .1, 1.2], .07); });
        a(S, sph(.98, 30, 22), '#fbf7ea', [0, 4.55, .1], [0, 0, 0], [1, .95, 1]); a(S, rbox(1.05, .6, .9, .18), '#fbf7ea', [0, 3.82, .42]);
        two(e => { a('rubber', sph(.27, 16, 12), '#1b1024', [e * .38, 4.55, .88], [0, 0, 0], [1, 1.15, .6]); a(W, sph(.1, 10, 8), '#ff8a1f', [e * .38, 4.55, 1.04]); }); a('rubber', cone(.12, .24, 3), '#1b1024', [0, 4.18, 1.02]); for (let i = 0; i < 6; i++) a('rubber', rbox(.035, .34, .05, .01), '#1b1024', [-.4 + i * .16, 3.78, .88]);
      }, .35),
      // bola de fogo que o monstro atira
      bolafogo: r => at(r, 1, a => { a(W, sph(.72, 18, 14), '#ff5a14'); a(W, sph(.5, 14, 10), '#ffb31f', [.22, .18, .22]); a(W, sph(.28, 12, 8), '#fff0a0', [.42, .36, .42]); for (let i = 0; i < 11; i++) { const u = i * 2.4, v = .35 + i * .24, d = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)], e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d))); a(W, cone(.24, .62, 7), i % 2 ? '#ff7a1a' : '#ffcf2e', d.map(q => q * .86), [e.x, e.y, e.z]); } }),
      // monstro de fogo: redondo, de chifres e cara zangada; olha para +z
      monstrofogo: r => at(r, 1.55, a => {
        for (let i = 0; i < 16; i++) { const q = i * TAU2 / 16, l = i % 2; a(W, cone(.36, l ? 1.5 : 1.05, 7), l ? '#ff7a1a' : '#ffc22e', [Math.cos(q) * 1.18, .56 + l * .22, Math.sin(q) * 1.18], [Math.sin(q) * .3, 0, -Math.cos(q) * .3]); }
        a(G, sph(1.25, 36, 26), '#e0261a', [0, 1.45, 0], [0, 0, 0], [1.05, 1, 1]); a(G, sph(.95, 28, 20), '#ff7a1a', [0, 1.15, .42], [0, 0, 0], [1, .85, .9]);
        for (let i = 0; i < 9; i++) { const q = -2.2 + i * .55; a(W, cone(.24, .95 - Math.abs(i - 4) * .09, 7), i % 2 ? '#ffcf2e' : '#ff8a1a', [Math.sin(q) * .72, 2.5 - Math.abs(i - 4) * .07, Math.cos(q) * -.35 - .1], [0, 0, -Math.sin(q) * .45]); }
        two(e => { a(G, cone(.3, .95, 14), '#ffd23f', [e * .88, 2.62, .15], [.1, 0, e * -.5]); a(G, cone(.17, .6, 12), '#fff0b0', [e * 1.15, 3.1, .18], [.1, 0, e * -.1]);
          a(W, sph(.3, 18, 12), '#fff3a8', [e * .46, 1.75, 1.02], [0, 0, 0], [1, .85, .6]); a('rubber', sph(.13, 12, 8), '#1b0a0a', [e * .4, 1.72, 1.2]); a('rubber', rbox(.72, .17, .2, .06), '#5f0a0a', [e * .48, 2.06, 1.1], [0, 0, e * .5]);
          a(G, sph(.34, 18, 14), '#e0261a', [e * 1.45, 1.25, .45], [0, 0, 0], [1, 1, 1]); for (let i = 0; i < 3; i++) a(G, cone(.09, .3, 8), '#ffd23f', [e * 1.45 + (i - 1) * .18, 1.32, .8], [H, 0, 0]); });
        a('rubber', sph(.55, 22, 14), '#3a0508', [0, 1.02, 1.05], [0, 0, 0], [1.15, .55, .5]); a(W, sph(.3, 14, 10), '#ffb31f', [0, .96, 1.22], [0, 0, 0], [1.3, .5, .5]); for (let i = 0; i < 4; i++) a(S, cone(.1, .26, 4), '#fff8e0', [-.36 + i * .24, 1.2, 1.28], [Math.PI, 0, 0]);
      }),
    };
  };

  PECAS.assombrado = (T, { root, U, H2, tex, world, instances, rbox, cyl, sph, torus, cone, strip, upTo, rep, FOOD }) => {
    const c = T.castelo, X = c.x * U, Z = c.y * U, W = c.w * U, D = c.h * U, AND = c.alt * U, TETO = 10.6, E = .36, PORTA = 3.35, M = o => new THREE.MeshStandardMaterial(o), B = (k, o = {}) => new THREE.MeshBasicMaterial({ color: k, ...o });
    const rept = (t, x, y) => { const m = tex[t].clone(); m.needsUpdate = true; m.repeat.set(x, y); return m; };
    // paredes: uma folha cinzenta por fora e uma vermelha por dentro, abertas nas duas portas. As coordenadas da textura seguem a parede
    const folha = () => ({ p: [], n: [], u: [], x: [] }), cinza = folha(), rubra = folha(), ombreira = folha();
    const quad = (f, a, b, d, e, n, u0, u1, v0, v1) => { const k = f.p.length / 3; for (const q of [a, b, d, e]) { f.p.push(...q); f.n.push(...n); } f.u.push(u0, v0, u1, v0, u1, v1, u0, v1); f.x.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const lados = [['s', 1, Z + D, 1, X, X + W], ['n', 1, Z, -1, X, X + W], ['e', 0, X + W, 1, Z, Z + D], ['o', 0, X, -1, Z, Z + D]];
    const pt = (hor, o, k, y) => hor ? [o, y, k] : [k, y, o];
    for (const [lado, hor, k, s, a, b] of lados) {
      const P = T.castelo.portas.filter(p => p.lado === lado).map(p => [(p.m - p.l) * U, (p.m + p.l) * U]).sort((u, v) => u[0] - v[0]), troco = (i, j, y0, y1) => { if (j - i < .01) return; for (const [f, d, n] of [[cinza, E / 2, s], [rubra, -E / 2, -s]]) { const inv = hor ? n < 0 : n > 0, [u, v] = inv ? [j, i] : [i, j], N = hor ? [0, 0, n] : [n, 0, 0]; quad(f, pt(hor, u, k + s * d, y0), pt(hor, v, k + s * d, y0), pt(hor, v, k + s * d, y1), pt(hor, u, k + s * d, y1), N, u / 2.6, v / 2.6, y0 / 2.6, y1 / 2.6); } };
      let i = a; for (const [u, v] of P) { troco(i, u, 0, TETO); troco(u, v, PORTA, TETO); i = v; for (const o of [u, v]) quad(ombreira, pt(hor, o, k - E / 2, 0), pt(hor, o, k + E / 2, 0), pt(hor, o, k + E / 2, PORTA), pt(hor, o, k - E / 2, PORTA), hor ? [1, 0, 0] : [0, 0, 1], 0, .2, 0, 1.3); quad(ombreira, pt(hor, u, k - E / 2, PORTA), pt(hor, v, k - E / 2, PORTA), pt(hor, v, k + E / 2, PORTA), pt(hor, u, k + E / 2, PORTA), [0, -1, 0], 0, 2, 0, .2); } troco(i, b, 0, TETO);
    }
    const poe = (f, mat) => { const g = new THREE.BufferGeometry(); for (const [n, v, k] of [['position', f.p, 3], ['normal', f.n, 3], ['uv', f.u, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); g.setIndex(f.x); const m = new THREE.Mesh(g, mat); root.add(m); return m; };
    const pedra = rept('pedraParede', 1, 1), cz = M({ map: pedra, color: '#c9c6cf', roughness: .92 }); poe(cinza, cz); poe(rubra, M({ map: rept('paredeRubra', 1, 1), roughness: .9, side: THREE.DoubleSide, emissive: '#5a0d12', emissiveIntensity: .35 })); poe(ombreira, M({ color: '#6a6672', roughness: .9, side: THREE.DoubleSide }));
    // portas em arco de pedra, com uma abóbora de cada lado do lintel
    const liso = M({ color: '#8d8a95', roughness: .9 }), dente = []; for (const p of c.portas) { const hor = p.lado === 'n' || p.lado === 's', s = p.lado === 's' || p.lado === 'e' ? 1 : -1, k = { n: Z, s: Z + D, o: X, e: X + W }[p.lado] + s * .3, m = p.m * U, l = p.l * U; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, q = pt(hor, m - Math.cos(a) * (l + .25), k, i === 0 || i === 12 ? PORTA - .3 : PORTA - .3 + Math.sin(a) * 1.1); dente.push({ x: q[0], y: q[1], z: q[2], ry: hor ? 0 : H }); } for (const o of [-1, 1]) for (let y = .35; y < PORTA - .5; y += .68) { const q = pt(hor, m + o * (l + .25), k, y); dente.push({ x: q[0], y: q[1], z: q[2], ry: hor ? 0 : H }); } }
    root.add(instances(rbox(.62, .62, .55, .07), liso, dente, false));
    // telhado em pirâmide, ameias e torres nos cantos
    const cone4 = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4), telha = M({ color: '#5c5966', roughness: .85, flatShading: true }), tel = new THREE.Mesh(cone4, telha); tel.scale.set(W + 1.6, 9, D + 1.6); tel.position.set(X + W / 2, TETO + 4.5 + .1, Z + D / 2); root.add(tel);
    const am = []; for (const [, hor, k, s, a, b] of lados) for (let o = a + .8; o < b; o += 1.7) { const q = pt(hor, o, k + s * .25, TETO + .45); am.push({ x: q[0], y: q[1], z: q[2], ry: hor ? 0 : H }); } root.add(instances(rbox(.95, .95, .7, .05), liso, am, false));
    const torre = [], topo = [], anel = [], bico = []; for (const x of [X - 1, X + W + 1]) for (const z of [Z - 1, Z + D + 1]) { torre.push({ x, y: 6.6, z }); anel.push({ x, y: 13.1, z }); topo.push({ x, y: 15.3, z }); bico.push({ x, y: 17.6, z }); }
    const mt = M({ map: rept('pedraParede', 5, 5), color: '#b9b6c0', roughness: .92 }); root.add(instances(cyl(1.05, 1.2, 13.2, 20), mt, torre, false), instances(cyl(1.4, 1.1, .7, 20), liso, anel, false), instances(cone(1.6, 4, 20), telha, topo, false), instances(sph(.17, 10, 8), B('#ffb02e'), bico, false));
    // janelas acesas do lado de fora
    const jan = []; for (const [lado, hor, k, s, a, b] of lados) for (let o = a + 3.2; o < b - 2; o += 4.1) for (const y of [2.1, 6.1]) { if (c.portas.some(p => p.lado === lado && Math.abs(p.m * U - o) < p.l * U + 1.2) && y < 4.9) continue; const q = pt(hor, o, k + s * (E / 2 + .02), y); jan.push({ x: q[0], y: q[1], z: q[2], ry: hor ? 0 : H }); }
    root.add(instances(rbox(1.15, 1.75, .1, .04), liso, jan, false), instances(rbox(.85, 1.45, .16, .2), B('#ff9a2e'), jan, false), instances(rbox(.07, 1.45, .2, .01), liso, jan, false));
    // soalho: rés do chão inteiro e, em cima, três bocados com buracos onde a pista sobe e desce
    const mad = (x0, z0, x1, z1, y, g = 0) => { const w = x1 - x0, d = z1 - z0, m = rept('soalho', w / 5, d / 5), q = new THREE.Mesh(g ? new THREE.BoxGeometry(w, g, d) : new THREE.PlaneGeometry(w, d).rotateX(-H), M({ map: m, roughness: .7 })); q.position.set((x0 + x1) / 2, y - g / 2, (z0 + z1) / 2); q.receiveShadow = true; root.add(q); };
    mad(X + E / 2, Z + E / 2, X + W - E / 2, Z + D - E / 2, .03); const e = E / 2, x1 = X + W - e, z1 = Z + D - e, zA = (c.y + 300) * U, xB = 1880 * U, xA = 2340 * U, zC = 1800 * U;
    mad(X + e, zA, xA, z1, AND - .03, .26); mad(X + e, Z + e, xB, zA, AND - .03, .26); mad(xA, zC, x1, z1, AND - .03, .26);
    // corrimões nas bordas do andar de cima, menos onde passa a pista
    const pau = [], bal = [], livre = (x, z) => !T.pts.some((p, i) => i % 2 === 0 && p.e > 90 && Math.hypot(p.x * U - x, p.y * U - z) < H2 * U + .25); for (const [ax, az, bx, bz] of [[xB, Z + .5, xB, zA], [xB, zA, xA, zA], [xA, zA, xA, zC], [xA, zC, x1, zC]]) { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .5); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (!livre(x, z)) continue; pau.push({ x, y: AND + .9, z, ry: Math.abs(bx - ax) > .01 ? 0 : H }); bal.push({ x, y: AND + .44, z }); } }
    root.add(instances(rbox(l05(), .12, .16, .03), M({ color: '#4a2412', roughness: .6 }), pau, false), instances(cyl(.05, .07, .9, 8), M({ color: '#6b3a1c', roughness: .6 }), bal, false)); function l05() { return .54; }
    // dentro do castelo a própria pista é de madeira, mais clara, para se distinguir do soalho
    const gm = M({ map: rept('soalho', 1, 1), color: '#ffd9a8', roughness: .65, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), i0 = Math.round(T.castelo.s0 / T.step), i1 = Math.round(T.castelo.s1 / T.step), pist = strip(T.pts, i0, i1, p => [-H2 + 4, upTo(p) + .012], p => [H2 - 4, upTo(p) + .012], rep, gm); pist.receiveShadow = true; root.add(pist);
    // teto escuro com traves
    const te = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(H), M({ color: '#4a0d14', roughness: .95, emissive: '#2a060a', emissiveIntensity: .6 })); te.position.set(X + W / 2, TETO - .02, Z + D / 2); root.add(te); const tr = []; for (let z = Z + 2; z < Z + D; z += 3.4) tr.push({ x: X + W / 2, y: TETO - .2, z }); root.add(instances(rbox(W - .4, .36, .36, .04), M({ color: '#3a1a0e', roughness: .8 }), tr, false));
    const tb = []; for (let z = zA + 1; z < z1; z += 2.4) tb.push({ x: (X + xA) / 2, y: AND - .36, z }); root.add(instances(rbox(xA - X - .4, .16, .24, .03), M({ color: '#4a2412', roughness: .8 }), tb, false));
    // luzes laranja que acendem e apagam, em dois grupos desencontrados, nos dois andares
    const grupos = [[], []], halos = [[], []], braco = []; for (const [lado, hor, k, s, a, b] of lados) { let n = 0; for (let o = a + 1.6; o < b - 1; o += 2.9, n++) for (const y of [2.35, AND + 2.5]) { if (c.portas.some(p => p.lado === lado && Math.abs(p.m * U - o) < p.l * U + .6) && y < 4) continue; const q = pt(hor, o, k - s * (E / 2 + .22), y), h = pt(hor, o, k - s * (E / 2 + .1), y), g = (n + (y > 4)) % 2; grupos[g].push({ x: q[0], y: q[1], z: q[2] }); halos[g].push({ x: h[0], y: h[1], z: h[2], ry: hor ? (s > 0 ? Math.PI : 0) : (s > 0 ? -H : H) }); braco.push({ x: h[0], y: y - .24, z: h[2] }); } }
    for (let i = i0 + 14, n = 0; i < i1 - 10; i += 22, n++) { const p = T.pts[i % T.N]; if (p.e > 3 || p.x * U > xA - .4 || p.y * U < zA + .4) continue; grupos[n % 2].push({ x: p.x * U, y: AND - .5, z: p.y * U }); }
    for (let i = 0; i < 12; i++) grupos[i % 2].push({ x: X + W * (.14 + (i % 4) * .24), y: TETO - .55, z: Z + D * (.18 + Math.floor(i / 4) * .32) });
    const lamp = [0, 1].map(g => { const m = B('#ff8a1f'), h = B('#ff7a1a', { map: tex.clarao, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); root.add(instances(sph(.17, 12, 10), m, grupos[g], false), instances(new THREE.PlaneGeometry(2.7, 2.7), h, halos[g], false)); return { m, h }; }); root.add(instances(cyl(.1, .05, .22, 8), M({ color: '#3a1a0e' }), braco, false));
    const apag = new THREE.Color('#5a2408'), aceso = new THREE.Color('#ffab3a');
    // estandartes e quadros nas paredes
    const ban = []; for (const [lado, hor, k, s, a, b] of lados) { let n = 0; for (let o = a + 3.05; o < b - 1.5; o += 2.9, n++) for (const y of [2, AND + 2.1]) { if (c.portas.some(p => p.lado === lado && Math.abs(p.m * U - o) < p.l * U + .8) && y < 4) continue; if ((n + (y > 4)) % 2) continue; const q = pt(hor, o, k - s * (E / 2 + .04), y); ban.push({ x: q[0], y: q[1], z: q[2], ry: hor ? 0 : H, c: ['#6d3ab8', '#2b1a3c'][(n >> 1) % 2] }); } } root.add(instances(rbox(.95, 1.5, .06, .01), M({ roughness: .9 }), ban, false)); const olh = ban.flatMap(b => [-.18, .18].map(d => ({ x: b.x + (b.ry ? 0 : d), y: b.y + .18, z: b.z + (b.ry ? d : 0) }))); root.add(instances(sph(.085, 8, 6), B('#ffcf2e'), olh, false));
    // monstro de fogo no andar de cima: vira-se para quem joga, respira e abana os braços de chamas
    const [mx, my, mr] = c.monstro, mo = FOOD.monstrofogo(mr * U), base = new THREE.Mesh(cyl(mr * U * 1.02, mr * U * 1.1, .14, 40), M({ color: '#2b1208', roughness: .9 })), brasa = new THREE.Mesh(new THREE.PlaneGeometry(mr * U * 4.4, mr * U * 4.4).rotateX(-H), B('#ff6a1a', { map: tex.clarao, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    mo.position.set(mx * U, AND + .1, my * U); base.position.set(mx * U, AND + .05, my * U); brasa.position.set(mx * U, AND + .07, my * U); root.add(mo, base, brasa); let olha = 0;
    world.anima = [(t, race) => {
      const v = calmo ? [.75, .75] : [0, 1].map(g => .5 + .5 * Math.sin(t * 7 + g * Math.PI)); lamp.forEach((l, g) => { l.m.color.copy(apag).lerp(aceso, v[g]); l.h.opacity = .15 + v[g] * .75; });
      const me = race.cars.find(q => q.me) || race.cars[0], a = Math.atan2(me.x - mx, me.y - my); olha += (((a - olha + Math.PI) % TAU2 + TAU2) % TAU2 - Math.PI) * .08; mo.rotation.y = olha; const k = Math.sin(t * 3.2); mo.scale.set(1 + k * .03, 1 - k * .04, 1 + k * .03); mo.rotation.z = Math.sin(t * 2.1) * .04; brasa.material.opacity = .65 + k * .2;
    }];
  };
})();
