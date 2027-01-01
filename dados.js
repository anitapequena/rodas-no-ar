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
const PODERES = { pimenta: { nome: 'Pimenta turbo' }, bolha: { nome: 'Bolha de sabão' }, azeite: { nome: 'Azeite' }, fermento: { nome: 'Fermento' }, ervilhas: { nome: 'Ervilhas' } };
