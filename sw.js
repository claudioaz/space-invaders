// Service worker: guarda o jogo no aparelho para ele abrir sem internet.
//
// - Na instalação, baixa todos os arquivos da lista abaixo (precache).
// - Depois, para cada pedido tenta a internet primeiro (assim uma versão
//   nova do jogo chega sozinha) e, se estiver offline, usa o que está guardado.
//
// Se você ADICIONAR ou RENOMEAR um arquivo do jogo, inclua-o na lista FILES.
// Troque o número de CACHE_NAME para limpar caches antigos num lançamento grande.

const CACHE_NAME = "space-invaders-v1";

// Caminhos relativos a este arquivo (funciona em qualquer subpasta, como o GitHub Pages)
const FILES = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/style.css",
    "./js/main.js",
    "./js/config.js",
    "./js/entities/alien.js",
    "./js/entities/barrier.js",
    "./js/entities/player.js",
    "./js/entities/projectile.js",
    "./js/entities/ufo.js",
    "./js/systems/audio.js",
    "./js/systems/collision.js",
    "./js/systems/formation.js",
    "./js/systems/scoring.js",
    "./js/systems/waves.js",
    "./js/ui/controls.js",
    "./js/ui/hud.js",
    "./js/ui/menu.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/icon-maskable-512.png",
    "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            // cache: "reload" ignora o cache HTTP do navegador, para guardar a versão mais nova
            .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" }))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((names) =>
                Promise.all(
                    names
                        .filter((name) => name !== CACHE_NAME)
                        .map((name) => caches.delete(name))
                )
            )
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;

    // Só cuidamos de leituras do próprio jogo
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((response) => {
                // Guarda uma cópia da resposta boa para uso offline
                if (response && response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                }

                return response;
            })
            .catch(() =>
                caches.match(request).then(
                    (cached) =>
                        cached ||
                        // Navegação sem internet e sem cópia exata: abre o jogo
                        (request.mode === "navigate" ? caches.match("./index.html") : undefined)
                )
            )
    );
});
