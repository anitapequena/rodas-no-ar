importScripts('version.js');
const PREFIX = 'rodas-no-ar-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'version.js', 'lingua.js', 'audio.js', 'dados.js', 'turma.js', 'carros.js', 'track.js', 'niveis.js', 'pistas.js', 'mundos.js', 'pecas.js', 'mundos-pecas.js', 'escola-pecas.js', 'oficina.js', 'gracas.js', 'fantasia.js', 'fantasia-pecas.js', 'verao.js', 'verao-pecas.js', 'natal.js', 'natal-pecas.js', 'capitais.js', 'capitais-pecas.js', 'tempo.js', 'tempo-pecas.js', 'selvagem.js', 'selvagem-pecas.js', 'corpo.js', 'corpo-pecas.js', 'globo.js', 'globo-pecas.js', 'assombrado.js', 'cena.js', 'lib/peerjs.js', 'rede.js', 'multi.js', 'game.js',
  'lib/three.js', 'lib/rubik-latin-wght-normal.woff2', 'lib/rubik-latin-wght-italic.woff2',
  ...['splash', 'splash-deitado', 'mesa', 'quarto', 'sala', 'recreio', 'biblioteca', 'ginasio', 'artes', 'escritorio', 'banho', 'cozinha', 'relva', 'horta', 'parque', 'areia', 'piscina', 'terminal', 'bagagem', 'placa', 'noite', 'nuvens', 'cemiterio', 'assombrado', 'castelo', 'backrooms', 'aboboral', 'laboratorio', 'lua', 'marte', 'asteroides', 'estacao', 'aneis', 'doces', 'criaturas', 'bosque', 'dragoes', 'arcoiris', 'praia', 'fundo', 'zoo', 'recife', 'feirav', 'aldeia', 'fabrica', 'lago', 'noitenatal', 'treno', 'paris', 'londres', 'toquio', 'lisboa', 'roma', 'anos', 'cavaleiros', 'futuro', 'dinos', 'egito', 'selvatropical', 'savanaafricana', 'domomarinho', 'grutamorcegos', 'terracangurus', 'boca', 'estomago', 'coracao', 'cerebro', 'intestino', 'portugal', 'estadosunidos', 'brasil', 'china', 'india'].map(n => 'img/' + n + '.jpg'),
  ...['corrida', 'quarto', 'ondas', 'feira', 'voo', 'susto', 'orbita', 'assombro', 'valsa', 'recreio', 'fadas', 'verao', 'natal', 'paris', 'londres', 'toquio', 'lisboa', 'roma', 'anos', 'torneio', 'futuro', 'selva', 'deserto', 'amazonia', 'savana', 'mergulho', 'gruta', 'outback', 'gulosa', 'digestao', 'batimento', 'ideias', 'tripas', 'guitarradas', 'estrada66', 'carnaval', 'muralha', 'especiaria', 'menu', 'motor', 'derrapa', 'choque', 'loica', 'foguete', 'mola', 'iman', 'despertador', 'encolhe', 'troca', 'gasosa', 'nuvem', 'fantasma', 'berlindes', 'buzina', 'duplo', 'bolha', 'azeite', 'fermento', 'ervilhas', 'piao', 'queda', 'salto', 'aterra', 'pum', 'clique', 'apanha', 'volta', 'conta', 'ja', 'vitoria', 'fim'].map(n => 'som/' + n + '.mp3'),
  'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))
));
// A versão nova só entra quando a jogadora carrega em "Atualizar agora".
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === 'navigate' && await c.match('index.html')) ||
    fetch(e.request)));
});
