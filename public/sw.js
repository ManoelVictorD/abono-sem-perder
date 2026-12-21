// Service worker do Abono Sem Perder (baseline A29).
//
// Cacheia SÓ o shell do app e os assets públicos versionados (o nome do
// cache muda a cada versão). NUNCA cacheia conferência salva nem
// resposta de API - não há API, e o armazenamento local é o único
// lugar onde dado do usuário vive. Não há rota autenticada nem dado por
// usuário no Cache Storage: abrir o app em outro aparelho nunca mostra
// dado de ninguém.
//
// Estratégia: cache-first com revalidação em segundo plano para o shell;
// network-only para todo o resto. Atualização: o worker novo assume na
// próxima visita (skipWaiting + clients.claim) - o PWA instalado nunca
// fica preso em build velho.

const CACHE_NAME = 'abono-sem-perder-v1';
// Só caminhos ESTÁVEIS entram no precache: o bundle JS/CSS tem hash no
// nome e muda a cada build - ele é cacheado em runtime (ver o fetch
// abaixo), nunca listado aqui. Listar um caminho que não existe no dist
// faria o install falhar e o worker nunca ativar.
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './frame-buster.js', './observabilidade-ui.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Caminho relativo ao scope do worker: comparação EXATA com o shell.
// (Antes, './'.replace('./','') virava '' e endsWith('') era sempre
// true - qualquer GET same-origin era tratado como shell e o
// cache-first servia shell/regra velha por uma visita. Auditoria 17/12.)
function caminhoRelativo(url) {
  const base = new URL(self.registration.scope).pathname;
  return url.pathname.startsWith(base) ? url.pathname.slice(base.length) : url.pathname.replace(/^\//, '');
}
function ehShell(url) {
  const rel = caminhoRelativo(url);
  return SHELL.some((p) => rel === p.replace('./', ''));
}
function ehAssetVersionado(url) {
  return /^assets\/[^/]+\.(js|css|png|woff2?)$/.test(caminhoRelativo(url));
}
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const shell = ehShell(url);
  const asset = ehAssetVersionado(url);
  if (!shell && !asset) return; // resto: rede direta, nunca cache
  if (asset) {
    // Asset com hash no nome é imutável: cache-first.
    event.respondWith(caches.match(request, { ignoreSearch: true }).then((cached) => cached ?? fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    })));
    return;
  }
  // Shell: network-first - regra corrigida aparece na MESMA visita;
  // o cache é só o reserva offline.
  event.respondWith(fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request, { ignoreSearch: true }).then((cached) => cached ?? caches.match('./index.html'))));
});
