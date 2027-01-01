'use strict';
// Mais personagens. Cada bicho diz como é a cabeça (o nariz aponta para +x) e o que leva no carro.
// "corpo" é a carroçaria de outro carro que esta personagem usa, com as cores dela.
PERSONAGENS.push(
  { id: 'lanterna', nome: 'Lanterna', bicho: 'abobora', lema: 'Buuu! Assustei-te?', corpo: 'pantufa', pelo: '#ff8a1f', claro: '#ffe27a', carro: '#5b2f9c', risca: '#ff8a1f', vel: .99, curva: 1, peso: 1.35 },
  { id: 'ossinhos', nome: 'Ossinhos', bicho: 'esqueleto', lema: 'Estou só pele e osso. Sem a pele.', corpo: 'trufa', pelo: '#f7f3e6', claro: '#ffffff', carro: '#23283f', risca: '#7dff9a', vel: 1.03, curva: 1.03, peso: .85 },
  { id: 'puf', nome: 'Puf', bicho: 'coco', lema: 'Cheira-te a vitória?', corpo: 'gelado', pelo: '#8a5230', claro: '#a8693f', carro: '#8fd6f2', risca: '#ffffff', vel: .99, curva: 1.04, peso: 1.1 },
  { id: 'maluca', nome: 'Banana Maluca', bicho: 'banana', lema: 'Uuuh ah ah, sai da frente!', corpo: 'faisca', pelo: '#ffd92e', claro: '#fff6cf', carro: '#2fa03c', risca: '#ffe14d', vel: 1.03, curva: 1.01, peso: .9 },
  { id: 'bigodes', nome: 'Bigodes', bicho: 'gato', lema: 'Ronrono a duzentos à hora.', corpo: 'salpico', pelo: '#f2a04a', claro: '#fff0dd', carro: '#0f86d6', risca: '#ffffff', vel: 1.01, curva: 1.05, peso: .95 },
  { id: 'bolota', nome: 'Bolota', bicho: 'cao', lema: 'Persigo tudo o que tenha rodas.', corpo: 'pipoca', pelo: '#d9a866', claro: '#fff3df', carro: '#e8301c', risca: '#ffe14d', vel: 1.02, curva: 1, peso: 1.05 },
  { id: 'neve', nome: 'Neve', bicho: 'raposa', lema: 'Fria nas curvas.', corpo: 'faisca', pelo: '#f4f8ff', claro: '#ffffff', carro: '#7c5cf0', risca: '#bfe6ff', vel: 1.02, curva: 1.04, peso: .9 },
  { id: 'zuum', nome: 'Zuum', bicho: 'foguetao', lema: 'Três, dois, um… já fui!', corpo: 'gelado', pelo: '#e9eef6', claro: '#8fd6f2', carro: '#e9eef6', risca: '#e8301c', vel: 1.04, curva: .96, peso: 1 },
  { id: 'bambu', nome: 'Bambu', bicho: 'panda', lema: 'Primeiro o lanche. Depois ganho.', corpo: 'pantufa', pelo: '#ffffff', claro: '#23283f', carro: '#3fa45a', risca: '#d8ff9a', vel: .98, curva: 1, peso: 1.5 },
  { id: 'estrelinha', nome: 'Estrelinha', bicho: 'unicornio', lema: 'Deixo brilhantes por onde passo.', corpo: 'trufa', pelo: '#ffffff', claro: '#ffd0e6', carro: '#ff8fc4', risca: '#8fe3ff', vel: 1, curva: 1.07, peso: .9 },
  { id: 'paginas', nome: 'Páginas', bicho: 'livro', lema: 'Esta corrida dava um livro.', corpo: 'salpico', pelo: '#2f6fd0', claro: '#fff8e6', carro: '#c2391f', risca: '#ffcf57', vel: 1.01, curva: 1.03, peso: 1 },
  { id: 'sustos', nome: 'Apanha-Sustos', bicho: 'cacador', lema: 'Fantasmas? Cabem todos no frasco.', corpo: 'pantufa', pelo: '#c9960c', claro: '#23262f', carro: '#1f8f86', risca: '#23262f', vel: 1.01, curva: 1.01, peso: 1.15 },
  { id: 'cometa', nome: 'Cometa', bicho: 'astronauta', lema: 'Dei um salto e ainda não aterrei.', corpo: 'gelado', pelo: '#f6f8fc', claro: '#e8b083', carro: '#ff6a3d', risca: '#ffffff', vel: 1.02, curva: 1.02, peso: .95 },
);
const TURMA = (() => {
  const H = Math.PI / 2, T2 = Math.PI * 2;
  // so: a cabeça não leva a bola de base; olhos: a própria cabeça trata dos olhos
  const cabecas = ({ sph, cyl, rbox, lathe, cone, torus }) => ({
    cacador: { so: true, olhos: true, f(a, c, two) { // touca de aviador com os óculos levantados e máscara de piloto de caça com o tubo só de um lado
      const P = '#1c1e26', tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.16, -.42, .12], [1.3, -.66, .4], [1.08, -.82, .84], [.56, -.9, 1.12], [-.1, -1.02, 1.1]].map(v => new THREE.Vector3(...v))), 40, .115, 12);
      a('soft', sph(1.06, 32, 22), c.pelo, [-.1, .1, 0], [0, 0, 0], [1, 1.04, 1.02]); a('soft', lathe([[.72, -.55], [1.02, -.72], [1.1, -1.02], [.98, -1.2], [.6, -1.16]], 36), c.pelo, [-.06, 0, 0]);
      a('rubber', torus(.74, .1), c.pelo, [.58, .1, 0], [0, H, 0], [1, 1.08, 1]); a('soft', sph(.74, 28, 20), '#e3a878', [.48, .08, 0], [0, 0, 0], [.72, 1.02, .96]);
      two(e => { a('glaze', sph(.2, 18, 14), '#ffffff', [.94, .3, e * .27], [0, -e * .25, 0], [.5, 1.15, .95]); a('gloss', sph(.12, 14, 10), '#15151f', [1.03, .29, e * .26], [0, 0, 0], [.45, 1.15, .9]); a('glow', sph(.04, 8, 6), '#ffffff', [1.08, .36, e * .26 + .03]); a('soft', rbox(.07, .07, .3, .03), '#4a2a1a', [.95, .6, e * .28], [e * .15, 0, 0]);
        a('rubber', cyl(.37, .4, .26, 28), '#5a3320', [.55, 1.02, e * .38], [0, 0, -.61]); a('metal', cyl(.33, .33, .3, 28), '#d9a441', [.56, 1.035, e * .38], [0, 0, -.61]); a('glaze', sph(.28, 20, 14), '#5fc6ea', [.63, 1.135, e * .38], [0, 0, -.61], [1, .45, 1]); a('glow', sph(.055, 10, 8), '#ffffff', [.66, 1.28, e * .38 + .1]); });
      a('metal', rbox(.1, .1, .2, .03), '#d9a441', [.62, 1.13, 0], [0, 0, -.61]); a('rubber', torus(1.1, .075), '#5a3320', [-.1, .12, 0], [H, .96, 0]);
      a('rubber', sph(.46, 24, 18), P, [.86, -.28, 0], [0, 0, -.2], [.95, .86, .86]); a('rubber', cyl(.2, .27, .26, 24), '#3a3e4b', [1.2, -.36, .04], [0, 0, -H - .2]); a('metal', cyl(.14, .14, .28, 20), '#8a93a5', [1.22, -.36, .04], [0, 0, -H - .2]);
      a('rubber', tubo, '#3a3e4b'); for (let i = 1; i < 15; i++) { const t = i / 15, v = tubo.parameters.path.getPointAt(t), d = tubo.parameters.path.getTangentAt(t), m = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)); a('rubber', torus(.12, .028), P, [v.x, v.y, v.z], [m.x, m.y, m.z]); }
      two(e => { a('rubber', rbox(.62, .11, .05, .02), '#3a3e4b', [.66, -.2, e * .6], [0, e * .75, .25]); a('metal', rbox(.12, .16, .07, .02), '#8a93a5', [.84, -.24, e * .47], [0, e * .9, .25]); });
    } },
    astronauta: { so: true, olhos: true, f(a, c, two) { // capacete branco, cara à vista e a viseira dourada levantada
      a('gloss', sph(1.16, 36, 26), c.pelo, [-.12, .14, 0], [0, 0, 0], [1, 1, 1.02]); a('metal', lathe([[.7, -.9], [.9, -.96], [.9, -1.12], [.68, -1.16]], 36), '#aeb9cb', [-.06, 0, 0]);
      a('rubber', torus(.78, .1), '#3a4a80', [.62, .06, 0], [0, H, 0], [1.06, .92, 1]); a('soft', sph(.8, 30, 22), c.claro, [.5, .06, 0], [0, 0, 0], [.78, .9, 1.02]);
      a('soft', sph(.55, 20, 14), '#6b3a22', [.66, .56, .05], [0, 0, -.35], [.8, .32, 1]); a('metal', sph(.86, 32, 18), '#ffc23a', [.42, .72, 0], [0, 0, .25], [.9, .42, 1.12]);
      two(e => { a('glaze', sph(.2, 18, 14), '#ffffff', [1.03, .14, e * .3], [0, -e * .3, 0], [.5, 1.15, .95]); a('gloss', sph(.125, 14, 10), '#15151f', [1.12, .14, e * .29], [0, 0, 0], [.45, 1.15, .9]); a('glow', sph(.04, 8, 6), '#ffffff', [1.17, .21, e * .29 + .03]); a('soft', sph(.11), '#f58a72', [1.0, -.14, e * .46], [0, 0, 0], [.4, .7, 1]);
        a('gloss', cyl(.34, .34, .2, 28), '#ff6a3d', [-.12, .14, e * 1.16], [H, 0, 0]); a('metal', cyl(.2, .2, .26, 20), '#dfe6ee', [-.12, .14, e * 1.17], [H, 0, 0]); });
      a('soft', sph(.085), '#d9976a', [1.13, -.04, 0]); a('rubber', torus(.16, .035, Math.PI), '#7a2f22', [1.09, -.16, 0], [Math.PI, H, 0]);
      a('metal', cyl(.028, .028, .5, 8), '#dfe6ee', [-.3, 1.42, .68], [.25, 0, 0]); a('glow', sph(.09, 12, 10), '#ff5a4a', [-.3, 1.67, .745]);
    } },
    livro: { so: true, olhos: true, f(a, c, two) { // um livro em pé, com a capa virada para a frente
      a('soft', rbox(.72, 2.1, 1.7, .05), c.claro, [0, .3, .03]); two(e => a('soft', rbox(.13, 2.35, 1.9, .05), c.pelo, [e * .42, .3, 0])); a('soft', rbox(.95, 2.35, .16, .07), c.pelo, [0, .3, -.93]); for (const y of [-.5, 1.1]) a('soft', rbox(.98, .12, .18, .03), c.risca, [0, y, -.94]);
      for (let i = 0; i < 5; i++) a('soft', rbox(.68, 2.12, .012, .004), '#d9cba8', [-.24 + i * .12 - (i - 2) * .12, .3, .885 + (i % 2) * .004], [0, 0, 0], [.02, 1, 1]);
      for (const y of [-.78, 1.38]) a('soft', rbox(.03, .07, 1.55, .01), c.risca, [.5, y, 0]); for (const z of [-.76, .76]) a('soft', rbox(.03, 2.16, .07, .01), c.risca, [.5, .3, z]);
      two(e => { a('glaze', sph(.27, 18, 14), '#ffffff', [.52, .55, e * .34], [0, 0, 0], [.6, 1.1, .95]); a('gloss', sph(.17, 14, 10), '#15151f', [.66, .55, e * .33], [0, 0, 0], [.5, 1.1, .9]); a('glow', sph(.055, 8, 6), '#ffffff', [.75, .63, e * .29]); a('metal', torus(.33, .045), c.risca, [.66, .55, e * .36], [0, H, 0]); a('soft', sph(.12), '#ff9f8a', [.5, .12, e * .55], [0, 0, 0], [.4, .7, 1]); });
      a('metal', cyl(.035, .035, .12, 6), c.risca, [.68, .58, 0], [H, 0, 0]); a('rubber', torus(.22, .05, Math.PI), '#15151f', [.51, .08, 0], [Math.PI, H, 0]); a('soft', rbox(.04, .9, .26, .01), '#e8301c', [.05, 1.65, .45], [0, 0, -.35]);
    } },
    abobora: { so: true, olhos: true, f(a, c, two) {
      for (let i = 0; i < 10; i++) { const q = i * T2 / 10; a('gloss', sph(1, 20, 14), i % 2 ? c.pelo : '#f27a10', [Math.cos(q) * .46, -.05, Math.sin(q) * .46], [0, -q, 0], [.66, .9, .44]); }
      a('soft', cyl(.13, .22, .5, 10), '#4f7a2c', [0, 1, 0], [0, 0, .3]); a('soft', sph(1, 12, 8), '#5fa03c', [-.35, .9, .25], [0, .6, .2], [.36, .05, .2]);
      two(e => a('glow', cone(.24, .36, 3), c.claro, [1.03, .22, e * .4], [0, e * -.35, 0], [.35, 1, 1.1])); a('glow', cone(.11, .18, 3), c.claro, [1.12, -.06, 0], [0, 0, 0], [.35, 1, 1]);
      for (let i = -2; i <= 2; i++) a('glow', rbox(.12, .2 - Math.abs(i) * .02, .17, .02), c.claro, [1.1 - Math.abs(i) * .05, -.42 + Math.abs(i) * .07 + (i % 2 ? .05 : 0), i * .19], [0, i * -.16, 0]);
    } },
    esqueleto: { so: true, olhos: true, f(a, c, two) {
      a('soft', sph(1, 28, 20), c.pelo, [0, .16, 0], [0, 0, 0], [.95, .86, .92]); a('soft', rbox(.85, .5, .95, .2), c.pelo, [.34, -.55, 0]);
      two(e => { a('rubber', sph(.3, 20, 14), '#1b1c24', [.74, .14, e * .36], [0, e * -.3, 0], [.6, 1.05, .9]); a('glow', sph(.11, 12, 8), c.risca, [.93, .16, e * .36]); }); a('rubber', cone(.11, .24, 3), '#1b1c24', [.92, -.18, 0], [0, 0, 0], [.5, 1, 1]);
      for (let i = -2; i <= 2; i++) a('rubber', rbox(.06, .26, .035, .01), '#1b1c24', [.77, -.56, i * .17]); a('rubber', rbox(.06, .035, .8, .01), '#1b1c24', [.77, -.56, 0]);
    } },
    coco: { so: true, f(a, c) {
      a('gloss', sph(1, 30, 18), c.pelo, [0, -.45, 0], [0, 0, 0], [1.12, .5, 1.12]); a('gloss', sph(1, 30, 18), c.pelo, [0, .05, 0], [0, 0, 0], [.92, .46, .92]); a('gloss', sph(1, 28, 16), c.claro, [-.03, .5, 0], [0, 0, 0], [.66, .4, .66]); a('gloss', sph(1, 22, 14), c.claro, [-.02, .84, 0], [0, 0, .2], [.38, .34, .38]); a('gloss', cone(.2, .5, 16), c.claro, [.06, 1.18, 0], [0, 0, -.45]);
      a('rubber', torus(.3, .05, Math.PI), '#3a1d10', [.93, -.16, 0], [Math.PI, H, 0]); for (const e of [-1, 1]) a('soft', sph(.13), '#ff9f8a', [.9, -.14, e * .55], [0, 0, 0], [.5, .7, 1]);
    } },
    banana: { so: true, olhos: true, f(a, c, two) {
      const g = lathe([[0, -1.62], [.12, -1.6], [.3, -1.36], [.52, -.85], [.62, -.1], [.6, .5], [.46, 1.1], [.24, 1.5], [.13, 1.62], [.12, 1.9], [0, 1.92]], 20), q = g.attributes.position, cor = (m, y0, y1, col) => { const n = g.clone(), v = n.attributes.position; n.setIndex([...g.index.array].reduce((o, x, i, l) => { if (i % 3 === 0) { const y = (q.getY(l[i]) + q.getY(l[i + 1]) + q.getY(l[i + 2])) / 3; if (y >= y0 && y < y1) o.push(l[i], l[i + 1], l[i + 2]); } return o; }, [])); for (let i = 0; i < v.count; i++) { const y = v.getY(i); v.setX(i, v.getX(i) + .42 - .34 * y * y); } n.computeVertexNormals(); a(m, n, col, [-.35, .1, 0]); };
      cor('gloss', -1.58, 1.55, c.pelo); cor('soft', -3, -1.4, '#6f5a1e'); cor('soft', 1.55, 3, '#8a8a2c');
      a('glaze', sph(.34, 18, 14), '#ffffff', [.5, .62, -.32]); a('glaze', sph(.25, 18, 14), '#ffffff', [.56, .5, .33]); a('gloss', sph(.15, 12, 8), '#15151f', [.78, .72, -.36]); a('gloss', sph(.1, 12, 8), '#15151f', [.77, .42, .38]);
      a('rubber', sph(.26, 16, 10), '#7a1f2c', [.55, -.02, 0], [0, 0, 0], [.5, .8, 1.2]); a('gloss', sph(.19, 14, 10), '#ff5a7a', [.74, -.2, .08], [0, 0, -.5], [1.1, .4, .8]); two(e => a('gloss', cyl(.07, .05, .75, 8), c.pelo, [.05, .1, e * .7], [e * 1.9, 0, 0]));
    } },
    gato: { f(a, c, two) { a('soft', sph(.42), c.claro, [.72, -.28, 0], [0, 0, 0], [1, .8, 1.3]); a('gloss', sph(.1), '#ff7f9f', [1.1, -.12, 0]); for (const z of [-.28, 0, .28]) a('soft', sph(.3, 14, 8), '#c9702a', [.2, .84 - Math.abs(z) * .25, z], [0, 0, -.25], [1.3, .18, .22]); two(e => { a('soft', cone(.42, .8, 4), c.pelo, [-.05, .95, e * .6], [e * .3, .78, 0], [.7, 1, 1]); a('soft', cone(.25, .5, 4), '#ffb3c0', [.07, .95, e * .6], [e * .3, .78, 0], [.6, 1, 1]); a('soft', sph(.24, 12, 8), '#c9702a', [.1, .05, e * .88], [0, 0, 0], [1, .22, .3]); for (const q of [-.12, 0, .12]) a('glow', cyl(.02, .02, .9, 5), '#ffffff', [.85, -.25 + q, e * .72], [1.4 + q, e * .5, 0]); }); } },
    cao: { f(a, c, two) { a('soft', sph(.5), c.claro, [.68, -.28, 0], [0, 0, 0], [1.1, .8, 1]); a('gloss', sph(.19), '#2b1a14', [1.2, -.08, 0], [0, 0, 0], [.8, .8, 1.2]); a('gloss', sph(.2, 14, 10), '#ff6f86', [1, -.62, .08], [0, 0, -.9], [1.2, .3, .8]); a('soft', sph(.45, 16, 12), '#8f5a2c', [.52, .32, .45], [0, 0, 0], [.75, .95, .85]); two(e => a('soft', sph(1, 18, 12), '#8f5a2c', [-.1, .12, e * .98], [e * .22, 0, .12], [.36, .78, .2])); } },
    foguetao: { so: true, olhos: true, f(a, c, two) {
      a('gloss', lathe([[0, -.85], [.62, -.8], [.86, -.3], [.84, .5], [.6, 1.15], [.3, 1.6], [0, 1.85]], 36), c.pelo); a('gloss', lathe([[.66, 1.02], [.3, 1.62], [0, 1.9]], 36), c.risca, [0, .02, 0], [0, 0, 0], 1.03); a('metal', lathe([[.35, -.8], [.55, -1.15], [.42, -1.15], [0, -.85]], 24), '#b9c2cf');
      a('metal', torus(.5, .08), '#cfd6e2', [.72, .16, 0], [0, H, 0]); a('glaze', sph(.48, 24, 16), c.claro, [.66, .16, 0], [0, 0, 0], [.4, 1, 1]); two(e => { a('gloss', sph(.15, 14, 10), '#15151f', [.86, .2, e * .19], [0, 0, 0], [.5, 1.2, .9]); a('glow', sph(.05, 8, 6), '#ffffff', [.93, .28, e * .17]); a('gloss', rbox(.7, .8, .1, .04), c.risca, [-.25, -.62, e * .8], [e * .35, 0, 0]); }); a('rubber', torus(.13, .03, Math.PI), '#15151f', [.87, .0, 0], [Math.PI, H, 0]);
    } },
    panda: { f(a, c, two) { a('soft', sph(.42), '#ffffff', [.72, -.28, 0], [0, 0, 0], [1, .8, 1.1]); a('gloss', sph(.15), c.claro, [1.12, -.14, 0], [0, 0, 0], [.8, .8, 1.3]); two(e => { a('soft', sph(.38), c.claro, [-.08, .78, e * .74], [0, 0, 0], [.6, 1, 1]); a('soft', sph(.38, 18, 12), c.claro, [.6, .14, e * .45], [e * .5, 0, 0], [.62, 1.15, .85]); }); } },
    unicornio: { f(a, c, two) { a('soft', sph(.52), c.claro, [.68, -.3, 0], [0, 0, 0], [1, .78, .95]); two(e => { a('gloss', sph(.06, 10, 8), '#d97fa8', [1.16, -.24, e * .18]); a('soft', cone(.24, .6, 14), c.pelo, [-.1, 1, e * .5], [e * .3, 0, .1]); }); for (let i = 0; i < 6; i++) a('gloss', cyl(.17 - i * .025, .195 - i * .025, .19, 16), i % 2 ? '#fff0b0' : '#ffcf3a', [.5 + i * .07, .98 + i * .16, 0], [0, 0, -.42]); ['#ff7ab8', '#ffcf5e', '#7fe0c0', '#8fb8ff', '#c79bff'].forEach((m, i) => a('soft', sph(.34, 14, 10), m, [-.1 - i * .24, .92 - i * .32, 0], [0, 0, .4], [1, .75, .9])); } },
  });
  // enfeites do carro de cada um, na escala do carro
  const extras = ({ k, sph, cyl, rbox, lathe, cone, torus }) => ({
    sustos() { // rede de apanhar fantasmas e um frasco com um lá dentro
      k.add('soft', cyl(.018, .018, .66, 8), '#8a5a2e', [-.42, .62, .2], [-.3, 0, .2]); k.add('metal', torus(.17, .018), '#ffcf57', [-.53, 1.14, .08], [H - .25, 0, 0]); k.add('soft', cone(.16, .38, 14), '#dff7ff', [-.53, .97, .08], [Math.PI, 0, 0], [1, 1, .9]);
      k.add('gloss', cyl(.1, .1, .22, 20), '#9ff0c4', [-.46, .48, -.15]); k.add('metal', cyl(.105, .105, .05, 20), '#c98a3a', [-.46, .61, -.15]); k.add('glow', sph(.066, 12, 10), '#ffffff', [-.39, .49, -.15], [0, 0, 0], [.7, 1.15, .9]); for (const e of [-1, 1]) k.add('rubber', sph(.014, 8, 6), '#15151f', [-.342, .505, -.15 + e * .025]); },
    cometa() { // mochila de ar com duas botijas, tubos e uma estrela
      k.add('gloss', rbox(.16, .34, .34, .05), '#f6f8fc', [-.47, .56, 0]); for (const e of [-1, 1]) { k.add('metal', cyl(.065, .065, .3, 18), '#c9d3e2', [-.58, .56, e * .09]); k.add('gloss', sph(.065, 14, 10), '#ff6a3d', [-.58, .71, e * .09]); k.add('rubber', torus(.1, .018, Math.PI), '#3a4a80', [-.36, .68, e * .12]); }
      k.add('glow', cone(.05, .1, 4), '#ffd23f', [-.47, .78, 0]); },
    paginas() { for (const e of [-1, 1]) { k.add('soft', cyl(.028, .028, .4, 6), '#ffcf3a', [-.45, .5, e * .1], [0, 0, .3]); k.add('soft', cone(.028, .07, 6), '#f0cf98', [-.52, .72, e * .1], [0, 0, .3]); k.add('soft', cyl(.03, .03, .05, 6), '#ff7fa0', [-.385, .29, e * .1], [0, 0, .3]); } k.add('soft', rbox(.18, .05, .22, .01), '#2f8f5a', [-.42, .44, 0], [0, .2, 0]); },
    lanterna() { k.add('soft', cyl(.02, .03, .14, 8), '#4f7a2c', [.34, .47, 0], [0, 0, .3]); for (const e of [-1, 1]) { k.add('gloss', sph(.13, 16, 12), '#ff8a1f', [-.48, .46, e * .14], [0, 0, 0], [1, .85, 1]); k.add('soft', cyl(.015, .02, .08, 6), '#4f7a2c', [-.48, .58, e * .14]); } },
    ossinhos() { for (const e of [-1, 1]) { k.add('soft', cyl(.022, .022, .62, 8), '#f7f3e6', [.1, .34, e * .24], [0, 0, H]); for (const x of [-.22, .42]) for (const d of [-.022, .022]) k.add('soft', sph(.036, 10, 8), '#f7f3e6', [x, .34 + d, e * .24]); } },
    puf() { k.add('soft', cyl(.13, .13, .2, 24), '#ffffff', [-.44, .46, 0], [H, 0, 0]); k.add('soft', cyl(.045, .045, .205, 14), '#c99a63', [-.44, .46, 0], [H, 0, 0]); k.add('soft', rbox(.02, .22, .18, .008), '#ffffff', [-.57, .36, 0], [0, 0, -.12]); },
    maluca() { for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.add('gloss', sph(.045, 10, 8), '#ffd92e', [-.5 + i * .05, .5 + i * .05 - i * i * .012, e * (.07 + i * .03)], [0, 0, 0], [1.5, .8, .8]); },
    bigodes() { for (let i = 0; i < 7; i++) k.add('soft', sph(.055, 12, 8), i % 2 ? '#c9702a' : '#f2a04a', [-.56 - Math.sin(i * .42) * .1, .36 + i * .075, 0]); },
    bolota() { k.add('soft', cyl(.03, .03, .2, 8), '#f7f3e6', [.34, .37, 0], [H, 0, 0]); for (const e of [-1, 1]) for (const d of [-.03, .03]) k.add('soft', sph(.042, 10, 8), '#f7f3e6', [.34 + d, .37, e * .11]); },
    neve() { for (let i = 0; i < 4; i++) k.add('soft', sph(.13 - Math.abs(i - 1.4) * .022, 14, 10), i > 2 ? '#bfe6ff' : '#ffffff', [-.56 - i * .05, .38 + i * .1, 0]); },
    zuum() { for (const e of [-1, 1]) { k.add('gloss', cyl(.085, .1, .46, 20), '#e9eef6', [-.34, .36, e * .25], [0, 0, H]); k.add('gloss', cone(.085, .17, 20), '#e8301c', [-.03, .36, e * .25], [0, 0, -H]); k.add('metal', cyl(.1, .06, .08, 18), '#8f9aae', [-.6, .36, e * .25], [0, 0, H]); k.add('gloss', rbox(.2, .16, .025, .01), '#e8301c', [-.48, .47, e * .25], [0, 0, .35]); } },
    bambu() { for (const e of [-1, 0, 1]) { k.add('soft', cyl(.03, .03, .42, 10), '#8fc653', [-.47, .52, e * .09], [0, 0, e * .1 + .15]); for (const y of [.42, .55, .68]) k.add('soft', torus(.031, .009), '#5f9a35', [-.47 - (y - .52) * .15, y, e * .09], [H, 0, 0]); } },
    estrelinha() { ['#ff7ab8', '#ffcf5e', '#7fe0c0', '#8fb8ff', '#c79bff'].forEach((m, i) => k.add('gloss', torus(.19 - i * .028, .015, Math.PI), m, [-.48, .37, 0], [0, H, 0])); },
  });
  return { cabecas, extras };
})();
