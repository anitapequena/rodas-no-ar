'use strict';
// Ferramentas para desenhar cenários: bonecos, animais, casas, árvores, texturas e vistas. Junta-se a PECAS, de pecas.js.
const OFICINA = (() => {
  const TAU2 = Math.PI * 2, H = Math.PI / 2, R = (s = 7) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  /* ---- objetos ---- */
  // Um desenho "o" tem peças curtas: s esfera, c cilindro, k cone, b caixa, t argola, l torno, f forma recortada.
  // o.em(x, y, z, tamanho, rotação) devolve outro desenho colocado nesse sítio. liga() une dois pontos.
  function ferramentas(K) {
    const { at, sph, cyl, rbox, lathe, cone, torus, slab, lumpy } = K, V = (...p) => new THREE.Vector3(...p), E = (r = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));
    const lados = f => { f(-1); f(1); }, n = r => r > .7 ? 22 : r > .3 ? 16 : r > .12 ? 12 : 8;
    function desenho(a, mt = null) {
      const q0 = mt && new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(mt)), k0 = mt ? mt.getMaxScaleOnAxis() : 1;
      const add = (m, g, c, p = [0, 0, 0], r = [0, 0, 0], e = 1) => { if (!mt) return a(m, g, c, p, r, e); const P = V(...p).applyMatrix4(mt), u = new THREE.Euler().setFromQuaternion(q0.clone().multiply(E(r))); a(m, g, c, [P.x, P.y, P.z], [u.x, u.y, u.z], Array.isArray(e) ? e.map(v => v * k0) : e * k0); };
      const o = {
        add, lados,
        s: (r, c, p, e = 1, rot, m = 'soft') => add(m, sph(r, n(r), Math.round(n(r) * .7)), c, p, rot, e),
        c: (rt, rb, h, c, p, rot, m = 'soft', q = n(Math.max(rt, rb))) => add(m, cyl(rt, rb, h, q), c, p, rot),
        k: (r, h, c, p, rot, m = 'soft', q = n(r)) => add(m, cone(r, h, q), c, p, rot),
        b: (x, y, z, c, p, rot, m = 'soft') => add(m, x < .3 || y < .3 || z < .3 ? new THREE.BoxGeometry(x, y, z) : rbox(x, y, z, Math.min(x, y, z) * .12), c, p, rot),
        t: (r, q, c, p, rot, m = 'gloss', arc) => add(m, new THREE.TorusGeometry(r, q, 8, r > .5 ? 30 : 18, arc), c, p, rot),
        l: (pts, c, p, m = 'soft', q = 26, rot) => add(m, lathe(pts.reduce((a, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return a + x * v - u * y; }, 0) < 0 ? [...pts].reverse() : pts, q), c, p, rot),
        f: (pts, d, c, p, rot, m = 'soft') => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); add(m, slab(s, d, Math.min(.04, d * .2), 1), c, p, rot); },
        pedra: (r, c, p, e = 1, q = 1) => add('rough', lumpy(sph(r, 14, 10), r * .22, 3, q), c, p, [0, q * 2, 0], e),
        liga(p, q, r1, r2, c, m = 'soft') { const A = V(...p), B = V(...q), d = B.clone().sub(A), l = d.length(), u = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); add(m, cyl(r2, r1, l, n(Math.max(r1, r2))), c, A.add(B).multiplyScalar(.5).toArray(), [u.x, u.y, u.z]); },
        fio(ps, r, c, m = 'soft', fim = r) { for (let i = 0; i < ps.length - 1; i++) { const u = r + (fim - r) * i / (ps.length - 1), v = r + (fim - r) * (i + 1) / (ps.length - 1); o.liga(ps[i], ps[i + 1], u, v, c, m); if (i) o.s(u * 1.02, c, ps[i], 1, undefined, m); } },
        em: (x, y, z, s = 1, ry = 0, rx = 0, rz = 0) => { const m = new THREE.Matrix4().compose(V(x, y, z), E([rx, ry, rz]), V(s, s, s)); return desenho(a, mt ? mt.clone().multiply(m) : m); },
      };
      return o;
    }
    const faz = (r, base, f, ry = 0) => at(r, base, a => f(desenho(a)), ry);
    // olhos virados para +z
    const olhos = (o, x, y, z, r, c = '#1b1830') => lados(e => { o.s(r, '#ffffff', [e * x, y, z], [1, 1.15, .6], [0, 0, 0], 'glaze'); o.s(r * .62, c, [e * x, y - r * .05, z + r * .42], [1, 1.15, .6], [0, 0, 0], 'gloss'); o.s(r * .22, '#ffffff', [e * (x - r * .1), y + r * .25, z + r * .78], 1, undefined, 'glow'); });
    // boneco de pé, virado para +z, com cerca de 2,6 de altura
    function boneco(o, q = {}) {
      const { pele = '#ffd9bd', cabelo = '#6a3f22', roupa = '#e8301c', saia, pernas = '#33406a', sap = '#3a2418', manga = roupa, bracos = [.5, .5], careca, comprido, barba, orelhas, olho = '#2a2340', cinto, capa, boca = true } = q;
      if (saia) o.l([[0, .18], [.62, .2], [.56, .5], [.3, 1.25], [0, 1.3]], saia === true ? roupa : saia, [0, 0, 0]); lados(e => { if (!saia) o.c(.17, .15, .62, pernas, [e * .2, .42, 0]); o.s(.2, sap, [e * .2, .13, .07], [1, .7, 1.4]); });
      o.s(.42, roupa, [0, 1.05, 0], [1, 1.05, .8]); if (cinto) o.t(.39, .05, cinto, [0, .85, 0], [H, 0, 0]);
      lados((e) => { const t = bracos[e < 0 ? 0 : 1], h = [e * (.36 + Math.sin(t) * .55), 1.28 - Math.cos(t) * .55, .08]; o.liga([e * .34, 1.28, 0], h, .14, .11, manga); o.s(.14, pele, [h[0] + e * Math.sin(t) * .1, h[1] - Math.cos(t) * .1, h[2]]); });
      o.s(.5, pele, [0, 1.9, 0], [1, .96, .95]); olhos(o, .19, 1.93, .4, .11, olho); lados(e => o.s(.07, '#ff9aa8', [e * .32, 1.77, .36], [1, .6, .5])); o.s(.055, pele, [0, 1.83, .49]);
      if (boca) o.t(.1, .018, '#a03a4a', [0, 1.74, .44], [.15, 0, Math.PI], 'gloss', Math.PI);
      if (!careca) { o.s(.55, cabelo, [0, 2.03, -.09], [1, .92, .95]); for (let i = -2; i <= 2; i++) o.s(.17, cabelo, [i * .17, 2.24 - Math.abs(i) * .05, .34 - Math.abs(i) * .05], [1, .7, .6]); } if (comprido) { o.s(.46, cabelo, [0, 1.5, -.24], [1.05, 1.5, .5]); }
      if (barba) { o.s(.36, barba, [0, 1.6, .24], [1.15, 1.1, .7]); lados(e => o.s(.13, barba, [e * .13, 1.77, .46], [1.3, .7, .7], [0, 0, e * -.3])); }
      if (orelhas) lados(e => o.k(.13, .5, pele, [e * .58, 2, 0], [0, 0, e * -1.2], 'soft', 8)); if (capa) o.f([[-.35, 0], [.35, 0], [.7, -1.15], [-.7, -1.15]], .06, capa, [0, 1.42, -.42], [.16, 0, 0]);
      return o.em(0, 2.35, 0);
    }
    // animal de quatro patas, virado para +x. Devolve o desenho da cabeça, também virada para +x
    function bicho(o, q) {
      const { c, c2 = c, alto = .9, comp = 1, larg = .62, corpo = .62, pesc = [.55, .7], cab = .42, foc = [.3, .24], pe = c2, perna = .15, cauda = [.5, .07], crina, orelha = 'ponta', cOr = c, olho = '#2a1a20', mat = 'soft' } = q, y = alto + corpo * .8;
      o.s(corpo, c, [0, y, 0], [comp / corpo, .95, larg / corpo], undefined, mat); for (const x of [-1, 1]) lados(e => { o.c(perna * 1.1, perna, alto + .2, c, [x * comp * .58, alto * .55, e * larg * .55], undefined, mat); o.c(perna * 1.08, perna * 1.15, alto * .22, pe, [x * comp * .58, alto * .11, e * larg * .55], undefined, mat); });
      const P = [comp * .68, y + corpo * .25, 0], Q = [P[0] + pesc[0], P[1] + pesc[1], 0]; o.liga(P, Q, corpo * .52, cab * .66, c, mat); const h = o.em(...Q);
      h.s(cab, c, [0, 0, 0], [1.05, 1, .92], undefined, mat); h.s(foc[1], c2, [cab * .7 + foc[0] * .5, -cab * .25, 0], [foc[0] / foc[1] + .4, .85, 1], undefined, mat); lados(e => { h.s(.035, '#3a2030', [cab * .7 + foc[0] * 1.15, -cab * .12, e * foc[1] * .45]); h.s(cab * .24, '#ffffff', [cab * .62, cab * .3, e * cab * .58], 1, undefined, 'glaze'); h.s(cab * .17, olho, [cab * .76, cab * .3, e * cab * .64], 1, undefined, 'gloss'); if (orelha === 'ponta') h.k(cab * .26, cab * .75, cOr, [-cab * .2, cab * 1.05, e * cab * .5], [e * .3, 0, .15]); if (orelha === 'redonda') h.s(cab * .36, cOr, [-cab * .25, cab * .85, e * cab * .7], [.5, 1, 1]); if (orelha === 'caida') h.s(cab * .4, cOr, [-cab * .2, cab * .1, e * cab * .95], [.7, 1.3, .35]); });
      if (crina) { const cs = [].concat(crina); for (let i = 0; i < 6; i++) { const u = i / 5; o.s(cab * .42, cs[i % cs.length], [P[0] + (Q[0] - P[0]) * u - cab * .75, P[1] + (Q[1] - P[1]) * u + cab * (.3 + u * .55), 0], [1, 1.15, .7]); } for (let i = 0; i < 5; i++) o.s(.2 - i * .015, cs[i % cs.length], [-comp * .98 - i * .12, y + .3 - i * .22, 0], [.8, 1.2, .8]); } else if (cauda) { o.fio([[-comp * .9, y + .15, 0], [-comp * .9 - cauda[0] * .6, y + .1, 0], [-comp * .9 - cauda[0], y - .25, 0]], cauda[1], c, mat); o.s(cauda[1] * 1.7, c2, [-comp * .9 - cauda[0], y - .32, 0], [1, 1.4, 1]); }
      return h;
    }
    // casa virada para +z: corpo, telhado de duas águas, porta e janelas
    function casa(o, q = {}) {
      const { w = 2.4, h = 1.7, d = 1.9, c = '#fff3dd', tel = '#d8553a', th = 1.1, porta = '#7a4a2a', jan = '#ffd97a', aro = '#ffffff', andares = 1, chamine, beiral = .25 } = q;
      o.b(w, h, d, c, [0, h / 2, 0]); o.add('soft', (() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - beiral, 0); s.lineTo(0, th); s.lineTo(w / 2 + beiral, 0); s.lineTo(-w / 2 - beiral, 0); return slab(s, d + beiral * 1.4, .03, 1); })(), tel, [0, h - .02, -(d / 2 + beiral * .7)]);
      o.b(w * .24, h / andares * .58, .08, porta, [0, h / andares * .29, d / 2 + .03]); o.s(.035, '#ffcf57', [w * .07, h / andares * .28, d / 2 + .1]);
      for (let a = 0; a < andares; a++) for (const x of a ? [-.32, 0, .32] : [-.32, .32]) { const y = h / andares * (a + .58), s = Math.min(w * .18, h / andares * .36); o.b(s * 1.3, s * 1.35, .06, aro, [x * w, y, d / 2 + .02]); o.b(s, s * 1.05, .06, jan, [x * w, y, d / 2 + .05], undefined, 'glow'); o.b(s * .1, s * 1.05, .07, aro, [x * w, y, d / 2 + .06]); }
      if (chamine) { o.b(.36, 1, .36, chamine, [w * .28, h + th * .75, -d * .15]); } return o;
    }
    const copa = (o, c, y, r, c2 = c) => { for (const [x, a, z, k] of [[0, .25, 0, 1], [-.72, -.1, .2, .72], [.74, -.05, .1, .74], [.1, -.15, .7, .7], [-.1, -.1, -.7, .7], [.1, .75, 0, .72]]) o.add('rough', lumpy(sph(r * k, 14, 10), r * .1, 4, a * 9), k > .73 ? c : c2, [x * r, y + a * r, z * r]); };
    const arvore = (o, c = '#5aa63f', c2 = '#79c257', tr = '#8a5a34', h = 1.6) => { o.c(.15, .24, h, tr, [0, h / 2, 0], undefined, 'rough'); copa(o, c, h + .55, .85, c2); };
    const pinheiro = (o, c = '#2f8a55', neve, h = 3) => { o.c(.18, .24, .6, '#7a4a2a', [0, .3, 0]); for (let i = 0; i < 4; i++) { const r = 1.15 - i * .25, y = .85 + i * .62; o.k(r, 1, c, [0, y, 0], [0, i, 0], 'rough', 12); if (neve) { o.k(r * .72, .42, neve, [0, y + .33, 0], [0, i, 0], 'rough', 12); for (let j = 0; j < 6; j++) o.s(.13, neve, [Math.cos(j * 1.05 + i) * r * .92, y - .42, Math.sin(j * 1.05 + i) * r * .92], [1, .6, 1]); } } return o.em(0, 3.35, 0); };
    const palma = (o, c = '#4caf50', t = '#b98a54', h = 2.6) => { const p = [[0, 0, 0], [.12, h * .35, 0], [.34, h * .7, 0], [.66, h, 0]]; o.fio(p, .24, t, 'rough', .15); for (let i = 0; i < 8; i++) { const a = i * TAU2 / 8, f = [0, .5, 1, 1.45].map((d, j) => [.66 + Math.cos(a) * d, h + [0, .38, .3, -.15][j], Math.sin(a) * d]); for (let j = 0; j < 3; j++) { const A = f[j], B = f[j + 1]; const D = o.em((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, 1, -a, 0, Math.atan2(B[1] - A[1], .5)); D.s(.34, j % 2 ? c : '#63c466', [0, 0, 0], [1, .16, .75 - j * .15]); } } for (const e of [0, 2.1, 4.2]) o.s(.17, '#7a4a2a', [.66 + Math.cos(e) * .2, h - .08, Math.sin(e) * .2]); };
    const nuvem = (o, c = '#ffffff', x = 0, y = 0, z = 0, k = 1) => { for (const [a, b, d, r] of [[0, .9, 0, 1.15], [-1.1, .6, .2, .8], [1.1, .65, -.1, .85], [.4, .5, .9, .75], [-.4, .5, -.95, .75]]) o.s(r * k, c, [x + a * k, y + b * k, z + d * k], 1, undefined, 'rough'); };
    const coroa = (o, c = '#ffcf3a', r = .4) => { o.t(r, .07, c, [0, .05, 0], [H, 0, 0], 'metal'); for (let i = 0; i < 6; i++) { const a = i * TAU2 / 6; o.k(.11, .32, c, [Math.cos(a) * r, .22, Math.sin(a) * r], undefined, 'metal', 6); o.s(.05, '#ff4f7a', [Math.cos(a) * r, .4, Math.sin(a) * r], 1, undefined, 'gloss'); } };
    const roda = (o, x, y, z, r, c = '#8a5a34', raios = 8, m = 'soft') => { o.t(r, r * .13, c, [x, y, z], undefined, m); o.s(r * .2, c, [x, y, z]); for (let i = 0; i < raios / 2; i++) o.b(r * 1.9, r * .1, r * .1, c, [x, y, z], [0, 0, i * Math.PI / (raios / 2)], m); };
    const torre = (o, x, z, r, h, c, t, m = 'soft', j = '#ffd97a') => { o.c(r, r * 1.08, h, c, [x, h / 2, z], undefined, m); o.c(r * 1.16, r * 1.08, .22, c, [x, h, z], undefined, m); if (t) o.k(r * 1.35, r * 2.3, t, [x, h + r * 1.2, z], undefined, 'gloss'); for (const y of [.4, .72]) o.b(r * .34, r * .6, .1, j, [x, h * y, z + r * 1.02], undefined, 'glow'); };
    const ameias = (o, x, z, r, h, c, n2 = 8) => { for (let i = 0; i < n2; i++) { const a = i * TAU2 / n2; o.b(r * .42, .3, r * .42, c, [x + Math.cos(a) * r * 1.02, h + .2, z + Math.sin(a) * r * 1.02], [0, -a, 0]); } };
    // arco por cima da pista, atravessado em z; l é a distância do centro a cada pé
    const portal = (r, f, l = 2.9) => faz(r, l, o => f(o, l));
    return { K, faz, olhos, boneco, bicho, casa, copa, arvore, pinheiro, palma, nuvem, coroa, roda, torre, ameias, portal, lados };
  }

  /* ---- texturas e vistas ---- */
  function pintura(lazy, cv, wall) {
    const dot = (g, r, w, h, n, cs, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[i % cs.length]; const q = a + r() * (b - a); g.fillRect(r() * w, r() * h, q, q); } };
    const bolas = (g, r, w, h, n, cs, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[i % cs.length]; const q = a + r() * (b - a), x = r() * w, y = r() * h; for (const X of [x, x - w, x + w]) for (const Y of [y, y - h, y + h]) if (X > -b && X < w + b && Y > -b && Y < h + b) { g.beginPath(); g.arc(X, Y, q, 0, TAU2); g.fill(); } } };
    const T = (n, c, w, h, f) => lazy(n, () => cv(w, h, g => { g.fillStyle = c; g.fillRect(0, 0, w, h); f(g, R(n.length * 37 + 3), w, h); }, { rep: [1, 1] }));
    const lados = (g, w, h, c, l, x) => { g.fillStyle = c; g.fillRect(x, 0, l, h); g.fillRect(w - l - x, 0, l, h); };
    const setas = (g, w, h, c, q = 40) => { g.fillStyle = c; for (const y of [0, 256]) { g.beginPath(); g.moveTo(w / 2 - q, y + 150); g.lineTo(w / 2, y + 150 - q * 1.3); g.lineTo(w / 2 + q, y + 150); g.lineTo(w / 2 + q, y + 176); g.lineTo(w / 2, y + 176 - q * 1.3); g.lineTo(w / 2 - q, y + 176); g.fill(); } };
    // estrada: fundo, manchas, riscas dos lados e setas
    const estrada = (n, c, pintas, risca, seta, f) => T(n, c, 512, 512, (g, r, w, h) => { dot(g, r, w, h, 7000, pintas, 2, 6); if (f) f(g, r, w, h); lados(g, w, h, risca, 12, 22); if (seta) setas(g, w, h, seta, 38); });
    const blocos = (g, r, w, h, bw, bh, cor, rr = 8, desfaz = true) => { for (let y = 0, k = 0; y < h; y += bh, k++) for (let x = -bw; x < w; x += bw) { g.fillStyle = cor(r, x, k); g.beginPath(); g.roundRect(x + (desfaz ? k % 2 * bw / 2 : 0) + 2, y + 2, bw - 4, bh - 4, rr); g.fill(); } };
    const ceu = (g, w, y, ...cs) => { const q = g.createLinearGradient(0, 0, 0, y); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, 1024); };
    const estrelas = (g, r, w, h, n) => { for (let i = 0; i < n; i++) { g.fillStyle = ['#ffffff', '#cfe3ff', '#fff0c9'][i % 3]; const q = 1 + r() * 3; g.beginPath(); g.arc(r() * w, r() * h, q * .8, 0, TAU2); g.fill(); } };
    const monte = (g, w, y, c, a, n, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= w; x += 16) g.lineTo(x, y - a * (.6 + .4 * Math.sin(x / w * TAU2 * n + f)) * (.7 + .3 * Math.sin(x / w * TAU2 * (n + 3) + f * 2))); g.lineTo(w, 1024); g.fill(); };
    const sol = (g, x, y, q, c, halo = 2.6) => { const k = g.createRadialGradient(x, y, q * .8, x, y, q * halo); k.addColorStop(0, c + 'aa'); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(x - q * halo, y - q * halo, q * 2 * halo, q * 2 * halo); g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, TAU2); g.fill(); };
    const nuvens = (g, r, w, c, n, y0, y1, s = 1) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const x = (i + r() * .7) * w / n, y = y0 + r() * (y1 - y0), k = (.6 + r() * .7) * s; for (const [a, b, q] of [[0, 0, 46], [-52, 14, 32], [54, 12, 36], [-96, 24, 20], [98, 24, 22]]) { g.beginPath(); g.arc(x + a * k, y + b * k, q * k, 0, TAU2); g.fill(); } } };
    const pol = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const ret = (g, c, x, y, w, h, q = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); };
    const bola = (g, c, x, y, a, b = a, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU2); g.fill(); };
    const castelo = (g, x, y, s, c, t, l) => { ret(g, c, x - 150 * s, y - 170 * s, 300 * s, 180 * s); for (const [a, w, h] of [[-170, 70, 290], [-60, 60, 350], [40, 80, 260], [120, 60, 320]]) { ret(g, c, x + a * s, y - h * s, w * s, h * s + 10); pol(g, t, [x + (a - 12) * s, y - h * s], [x + (a + w / 2) * s, y - (h + 110) * s], [x + (a + w + 12) * s, y - h * s]); } for (const [a, h] of [[-145, 240], [-38, 300], [70, 210], [142, 270], [-90, 100], [10, 110], [70, 90]]) ret(g, l, x + a * s, y - h * s, 17 * s, 30 * s, 8 * s); };
    const abetos = (g, r, w, y, c, n, a, neve) => { for (let i = 0; i < n; i++) { const x = (i + r()) * w / n, h = a * (.7 + r() * .6), b = y + r() * 14; for (let k = 0; k < 3; k++) { const t = b - h + k * h * .24, q = h * (.2 + k * .1); pol(g, c, [x, t], [x + q, t + h * .42], [x - q, t + h * .42]); if (neve) pol(g, neve, [x, t], [x + q * .42, t + h * .18], [x - q * .42, t + h * .18]); } } };
    const predios = (g, r, w, y, cs, n, a, b, j) => { for (let i = 0; i < n; i++) { const x = i * w / n, l = w / n * (.8 + r() * .35), h = a + r() * (b - a); ret(g, cs[i % cs.length], x, y - h, l, h + 60); if (j) for (let u = x + 9; u < x + l - 14; u += 22) for (let v = y - h + 14; v < y - 14; v += 28) if (r() > .35) ret(g, j, u, v, 10, 14); } };
    const P = (n, f) => lazy('p_' + n, () => wall('#000000', '', k => f(k.g, k.w, k.h, R(n.length * 11 + 2))));
    return { T, P, dot, bolas, lados, setas, estrada, blocos, ceu, estrelas, monte, sol, nuvens, pol, ret, bola, castelo, abetos, predios };
  }

  // Junta um circuito novo aos cenários: temas, poças, bonecos que andam, texturas, objetos e o que mais houver à volta.
  PECAS.TUNEIS = {}; // coberturas dos atalhos: textura e cor
  function junta({ temas, pocas = {}, anda = [], tuneis = {}, texturas, objetos, cenario }) {
    Object.assign(PECAS.temas, temas); Object.assign(PECAS.POCAS, pocas); Object.assign(PECAS.TUNEIS, tuneis); anda.forEach(a => PECAS.ANDA.add(a));
    const tx = PECAS.texturas, ob = PECAS.objetos, ce = PECAS.cenario;
    PECAS.texturas = (lazy, cv, wall) => { tx(lazy, cv, wall); texturas(pintura(lazy, cv, wall)); };
    PECAS.objetos = K => { const b = ob(K); return { nada: () => new THREE.Group(), ...b, ...objetos(ferramentas(K), b) }; };
    if (cenario) PECAS.cenario = (th, c) => { ce(th, c); cenario(th, c, lugares(c)); };
  }
  // sítios livres para espalhar enfeites e para dar a volta à mesa
  function lugares({ T, w, h, U, cutPos }) {
    const r = R(91), livre = (x, y, m) => !T.pts.some((o, i) => i % 3 === 0 && (o.x - x) ** 2 + (o.y - y) ** 2 < (T.half + m) ** 2) && !T.cuts.some(c => { const q = cutPos(c, x, y); return q.d > -40 && q.d < c.len + 40 && Math.abs(q.lane) < c.half + m; }) && !T.solids.some(o => Math.hypot(o.x - x, o.y - y) < o.r + m * .4);
    return { r, H, TAU2, livre,
      espalha: (n, m, f) => { const l = []; for (let i = 0; i < n * 3 && l.length < n; i++) { const x = 60 + r() * (w / U - 120), y = 60 + r() * (h / U - 120); if (livre(x, y, m)) l.push(f(x * U, y * U, l.length)); } return l; },
      volta: (d, f, o = .4) => { let i = 0; for (let x = d / 2; x < w; x += d, i++) { f(x, o, 0, i); f(x, h - o, 0, i); } for (let z = d / 2 + o; z < h - o; z += d, i++) { f(o, z, H, i); f(w - o, z, H, i); } } };
  }
  return { junta, H, TAU2, R };
})();
