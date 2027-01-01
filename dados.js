'use strict';
const TAU = Math.PI * 2;
const PERSONAGENS = [
  { id: 'faisca', nome: 'Faísca', bicho: 'raposa', lema: 'Acelera primeiro, pensa depois.', pelo: '#f0702a', claro: '#fff0dd', carro: '#0fa3e0', risca: '#ffd23f', vel: 1.03, curva: .97, peso: 1 },
  { id: 'salpico', nome: 'Salpico', bicho: 'sapo', lema: 'Adora poças. Todas.', pelo: '#58b83f', claro: '#dff5b8', carro: '#e8301c', risca: '#ffffff', vel: 1, curva: 1.05, peso: .9 },
  { id: 'trufa', nome: 'Trufa', bicho: 'coelha', lema: 'Curvas? É comigo.', pelo: '#f5ecef', claro: '#ff9dba', carro: '#8a3fe0', risca: '#ffb3c7', vel: .99, curva: 1.08, peso: .85 },
  { id: 'pantufa', nome: 'Pantufa', bicho: 'urso', lema: 'Devagar, mas ninguém me empurra.', pelo: '#8f5730', claro: '#e8c39a', carro: '#ffb800', risca: '#c2391f', vel: .98, curva: .98, peso: 1.6 },
  { id: 'gelado', nome: 'Gelado', bicho: 'pinguim', lema: 'Desliza com muito estilo.', pelo: '#25335f', claro: '#ffffff', carro: '#12b88f', risca: '#ffffff', vel: 1.01, curva: 1.02, peso: 1 },
  { id: 'pipoca', nome: 'Pipoca', bicho: 'gata', lema: 'A mesa é minha. O chão também.', pelo: '#555a70', claro: '#ffd9e2', carro: '#ff4f92', risca: '#ffffff', vel: 1.02, curva: 1, peso: .95 },
];
// dur: segundos que dura; som: ficheiro em som/; faz: o que aparece junto ao ícone
const PODERES = {
  pimenta: { nome: 'Foguete picante!', faz: 'Vai sozinho!', dur: 3.4, som: 'foguete', cor: '#ff7a1a' },
  bolha: { nome: 'Bolha de sabão', faz: 'Estás protegido', dur: 9, som: 'bolha', cor: '#9be3ff' },
  azeite: { nome: 'Azeite', faz: 'Armadilha lá atrás', dur: 0, som: 'azeite', cor: '#b3ad12' },
  fermento: { nome: 'Fermento', faz: 'Estás gigante', dur: 5, som: 'fermento', cor: '#f1cf93' },
  ervilhas: { nome: 'Ervilhas', faz: 'Lá vão elas', dur: 0, som: 'ervilhas', cor: '#8edb4d' },
  mola: { nome: 'Supersalto', faz: 'Pelo ar!', dur: 0, som: 'mola', cor: '#ffd23f' },
  iman: { nome: 'Íman', faz: 'Puxa-te para a frente', dur: 4, som: 'iman', cor: '#ff5a6a' },
  despertador: { nome: 'Despertador', faz: 'Os outros vão devagar', dur: 3.5, som: 'despertador', cor: '#8fd3ff' },
  pocao: { nome: 'Poção de encolher', faz: 'Encolheste quem vai à frente', dur: 5, som: 'encolhe', cor: '#b06cf0' },
  troca: { nome: 'Troca de lugar', faz: 'Trocaste com o da frente', dur: 0, som: 'troca', cor: '#58e0b0' },
  gasosa: { nome: 'Gasosa', faz: 'Turbo com bolhinhas', dur: 3.2, som: 'gasosa', cor: '#ffb0d0' },
  nuvem: { nome: 'Nuvem de chuva', faz: 'Está a chover no da frente', dur: 4.5, som: 'nuvem', cor: '#9fc3e8' },
  fantasma: { nome: 'Fantasma', faz: 'Passas por tudo', dur: 5, som: 'fantasma', cor: '#e6ecff' },
  berlindes: { nome: 'Berlindes', faz: 'Ninguém se chega a ti', dur: 7, som: 'berlindes', cor: '#5ab0ff' },
  buzina: { nome: 'Buzina gigante', faz: 'Tudo para longe!', dur: 0, som: 'buzina', cor: '#ffcf57' },
  duplo: { nome: 'Dois em um', faz: 'Vieram dois presentes', dur: 0, som: 'duplo', cor: '#ff7fb0' },
};
