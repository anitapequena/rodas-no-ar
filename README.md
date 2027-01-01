# Rodas no Ar

Corridas de carrinhos em 3D, vistas de cima ou de trás do carro, para jogar no telemóvel, também offline. Jogo original: nome, personagens, pistas, modelos, sons e música próprios.

- `track.js`: pistas e circuitos. Cada circuito tem 5 pistas; junta-se uma com a sua definição em `CIRCUITOS`. Onde a linha se cruza nasce uma ponte sozinha. O cenário de cada tema está em `TEMAS`, em `cena.js`.
- `rede.js`: liga dois aparelhos da mesma rede por um código. Usa o PeerJS (`lib/peerjs.js`, licença MIT) para se encontrarem. `multi.js`: a sala (até 4 pessoas) e o circuito de 5 pistas em conjunto.
- `pistas.js`: as pistas da Casa, da Escola, do Jardim e do Aeroporto. `pecas.js` e `escola-pecas.js`: os cenários e objetos delas. `assombrado.js`: o cenário do nível secreto.
- `niveis.js`: a dificuldade. As pistas estão escritas no nível normal; aqui faz-se a versão fácil (menos obstáculos) e a avançada (curvas, saltos e obstáculos a mais). Os comandos são iguais em todas.
- `oficina.js`: ferramentas para desenhar bonecos, animais, casas, texturas e vistas. Cada circuito novo tem dois ficheiros, `<circuito>.js` (pistas) e `<circuito>-pecas.js` (cenários): `fantasia`, `verao`, `natal`, `capitais`, `tempo`.
- `mundos.js` e `mundos-pecas.js`: o mesmo para o Halloween e o Espaço; `zonas` são os loops, as paredes de lado e os parafusos. `turma.js`: personagens novas. `carros.js`: o carro de cada personagem.
- `cena.js`: tudo o que se vê em 3D. `game.js`: condução, adversários, poderes e ecrãs. `dados.js`: personagens.
- `audio.js` e `som/`: música e efeitos, gerados por `ferramentas/som.py`.
- `sw.js`: modo offline e atualizações.

Para publicar uma versão nova, muda `VERSION` em `version.js`. Ficheiros novos entram também na lista `FILES` de `sw.js`.

Para experimentar no computador: `npx http-server .`

Usa three.js (MIT), o tipo de letra Rubik (OFL) e amostras do FluidR3 GM de Frank Wen (MIT) nos instrumentos.
