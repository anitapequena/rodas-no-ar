'use strict';
const TAU = Math.PI * 2;
const PERSONAGENS = [
  { id: 'faisca', nome: 'Faísca', bicho: 'raposa', lema: 'Acelera primeiro, pensa depois.', pelo: '#f0702a', claro: '#fff0dd', carro: '#0fa3e0', risca: '#ffd23f', vel: 1.03, curva: .97, peso: 1 },
  { id: 'salpico', nome: 'Salpico', bicho: 'sapo', lema: 'Adora poças. Todas.', pelo: '#58b83f', claro: '#dff5b8', carro: '#e8301c', risca: '#ffffff', vel: 1, curva: 1.05, peso: .9 },
  { id: 'trufa', nome: 'Trufa', bicho: 'coelha', lema: 'Curvas? É comigo.', pelo: '#f5ecef', claro: '#ff9dba', carro: '#ff8a2a', risca: '#ffb3c7', vel: .99, curva: 1.08, peso: .85 },
  { id: 'pantufa', nome: 'Pantufa', bicho: 'urso', lema: 'Devagar, mas ninguém me empurra.', pelo: '#8f5730', claro: '#e8c39a', carro: '#ffb800', risca: '#c2391f', vel: .98, curva: .98, peso: 1.6 },
  { id: 'gelado', nome: 'Gelado', bicho: 'pinguim', lema: 'Desliza com muito estilo.', pelo: '#25335f', claro: '#ffffff', carro: '#12b88f', risca: '#ffffff', vel: 1.01, curva: 1.02, peso: 1 },
  { id: 'pipoca', nome: 'Pipoca', bicho: 'gata', lema: 'A mesa é minha. O chão também.', pelo: '#555a70', claro: '#ffd9e2', carro: '#ff4f92', risca: '#ffffff', vel: 1.02, curva: 1, peso: .95 },
];
// dur: segundos que dura; som: ficheiro em som/; faz: o que aparece junto ao ícone
const PODERES = {
  pimenta: { nome: 'Foguete picante!', faz: 'Conduz sozinho e passa à frente', dur: 3.4, som: 'foguete', cor: '#ff7a1a' },
  bolha: { nome: 'Bolha de sabão', faz: 'Protege-te de um ataque ou azar', dur: 9, som: 'bolha', cor: '#9be3ff' },
  azeite: { nome: 'Azeite', faz: 'Deixa duas poças escorregadias atrás de ti', dur: 0, som: 'azeite', cor: '#b3ad12' },
  fermento: { nome: 'Fermento', faz: 'Ficas gigante e derrubas quem tocares', dur: 5, som: 'fermento', cor: '#f1cf93' },
  ervilhas: { nome: 'Ervilhas', faz: 'Rolam para a frente e derrubam quem apanharem', dur: 0, som: 'ervilhas', cor: '#8edb4d' },
  mola: { nome: 'Supersalto', faz: 'Voas para a frente por cima de tudo', dur: 0, som: 'mola', cor: '#ffd23f' },
  iman: { nome: 'Íman', faz: 'Puxa-te para a frente, mais depressa', dur: 4, som: 'iman', cor: '#ff5a6a' },
  despertador: { nome: 'Despertador', faz: 'Põe os outros em câmara lenta', dur: 3.5, som: 'despertador', cor: '#8fd3ff' },
  pocao: { nome: 'Poção de encolher', faz: 'Encolhe quem vai à tua frente: ficam lentos', dur: 5, som: 'encolhe', cor: '#b06cf0' },
  troca: { nome: 'Troca de lugar', faz: 'Trocas de lugar com o carro da frente', dur: 0, som: 'troca', cor: '#58e0b0' },
  gasosa: { nome: 'Gasosa', faz: 'Turbo: andas mais depressa', dur: 3.2, som: 'gasosa', cor: '#ffb0d0' },
  nuvem: { nome: 'Nuvem de chuva', faz: 'Chove no carro da frente: abranda e escorrega', dur: 4.5, som: 'nuvem', cor: '#9fc3e8' },
  fantasma: { nome: 'Fantasma', faz: 'Atravessas carros e obstáculos', dur: 5, som: 'fantasma', cor: '#e6ecff' },
  berlindes: { nome: 'Berlindes', faz: 'Andam à tua roda e derrubam quem se chegar', dur: 7, som: 'berlindes', cor: '#5ab0ff' },
  buzina: { nome: 'Buzina gigante', faz: 'Empurra e faz rodopiar quem está perto', dur: 0, som: 'buzina', cor: '#ffcf57' },
  duplo: { nome: 'Dois em um', faz: 'Dois presentes de uma vez', dur: 0, som: 'duplo', cor: '#ff7fb0' },
  tapete: { nome: 'Tapete voador', faz: 'Passas por cima de poças, armadilhas e obstáculos', dur: 5, som: 'fantasma', cor: '#ffd23f' },
  gelo: { nome: 'Cubo de gelo', faz: 'Congela quem vai em primeiro', dur: 2.2, som: 'encolhe', cor: '#aee9ff' },
  patos: { nome: 'Patinhos', faz: 'Deixa três patos atrás de ti: quem pisar, rodopia', dur: 0, som: 'azeite', cor: '#ffd23f' },
  relogio: { nome: 'Tempo extra', faz: 'Mais 5 segundos no relógio', dur: 0, som: 'despertador', cor: '#3fa9f5' },
  confetes: { nome: 'Confetes', faz: 'Uma festa para quem vai em primeiro. Não ajuda nada!', dur: 0, som: 'volta', cor: '#ffd23f' },
  // azares: saem das mesmas caixas, nos níveis normal e avançado
  cola: { nome: 'Azar! Pastilha elástica', faz: 'Ficas colado ao chão: andas devagar', dur: 2.6, som: 'azeite', cor: '#ff6fb5' },
  pneu: { nome: 'Azar! Pneu furado', faz: 'O carro abana e anda mais devagar', dur: 3.5, som: 'queda', cor: '#5b6178' },
  tinta: { nome: 'Azar! Tinta', faz: 'Tapa-te parte do ecrã', dur: 3.5, som: 'encolhe', cor: '#4b2a86' },
  // o que os bichos do Mundo Selvagem fazem a quem se chega perto
  banana: { nome: 'Azar! Casca de banana', faz: 'Os macacos atiram bananas: desvia-te, ou rodopias', dur: 0, som: 'piao', cor: '#ffd23f' },
  cobra: { nome: 'Azar! Dentada de cobra', faz: 'Fura-te um pneu: o carro abana e anda mais devagar', dur: 3.2, som: 'queda', cor: '#8fdc4a' },
  croco: { nome: 'Azar! Dentada de crocodilo', faz: 'Agarra-te o para-choques: ficas lento', dur: 1.8, som: 'choque', cor: '#5a9a4a' },
  rugido: { nome: 'Azar! Rugido de leão', faz: 'Ficas a tremer de susto: andas mais devagar', dur: 1.6, som: 'fantasma', cor: '#f0b44a' },
  banho: { nome: 'Azar! Banho de elefante', faz: 'Esguicham-te água: o carro escorrega', dur: 2.4, som: 'nuvem', cor: '#7fd0f0' },
  tubarao: { nome: 'Azar! Susto de tubarão', faz: 'Dá-te um encontrão: o carro anda à roda', dur: 0, som: 'piao', cor: '#8fb8d8' },
  tonto: { nome: 'Azar! Pião', faz: 'O carro anda à roda', dur: 0, som: 'piao', cor: '#b06cf0' },
};
const BICHADAS = ['cobra', 'banana', 'croco', 'rugido', 'banho', 'tubarao'];
