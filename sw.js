/* =============================================================
 * SEP GROUP — SERVICE WORKER
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario. Modificarlo anula la garantía de funcionamiento.
 * -------------------------------------------------------------
 * v4 (07/08) — RENDIMIENTO
 *   Antes: network-first para TODO. Cada visita volvía a bajar por red las
 *   imágenes, el CSS y el JS; la caché solo servía de respaldo sin conexión.
 *   Con 9,4 MB de imágenes eso era el grueso de la lentitud.
 *
 *   Ahora hay dos estrategias, según lo que se pida:
 *   · NAVEGACIÓN (abrir la app) → network-first. Se sigue trayendo siempre el
 *     index.html más reciente, así que un despliegue nuevo se ve al instante.
 *   · ESTÁTICOS (img/, css/, js/, styles.css, app.js, manifest y las
 *     librerías de CDN) → cache-first con revalidación en segundo plano: se
 *     pintan al momento desde la caché y, en paralelo, se baja la copia nueva
 *     para la próxima vez. Nunca dejan la pantalla esperando.
 *
 *   version.js NUNCA se cachea: es el que dispara la recarga automática cuando
 *   subes APP_VERSION, y servirlo viejo dejaría la app clavada en una versión
 *   antigua. Tampoco se cachea nada que lleve query string.
 * ============================================================ */
const SEP_CACHE = 'sep-group-v97';

const SHELL = [
  './', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './css/capa-0-avisos.css', './css/capa-1-micro.css', './css/capa-4-transicion.css',
  './css/capa-5-esqueletos.css', './css/capa-7-ripple.css', './css/tema-oscuro.css',
  './css/capa-11-insights.css',
  './js/capa-4-transicion.js', './js/capa-5-esqueletos.js', './js/capa-7-ripple.js',
  './js/tema-oscuro.js', './js/capa-11-insights.js',
  './js/contador.js',
  './css/nivel.css', './js/nivel.js', './js/nivel-perfil.js',
  './css/exportar.css', './js/exportar.js',
  './css/programas-auditoria.css', './js/programas-auditoria.js',
  './css/ofertas.css', './js/ofertas.js',   /* Fase 4 · Entrega 1 (03/09/2026) */
  './css/procesos.css',                    /* Fase 4 · Entrega 5 (03/09/2026) */
  './js/nivel-docs.js', './js/nivel-oper.js', './js/nivel-ligera.js',                    /* Fase 4 · Entrega 6 (04/09/2026) */
  './css/temporada.css', './js/temporada.js', './js/temporadas-cfg.js',   /* Fase 5.1 · A (07/10/2026) */
  './css/verif.css', './js/verif.js', './img/verificacion.webp',         /* Fase 5.2 · A (07/10/2026) */
  './css/visas.css', './js/visas.js', './js/excel-lista.js', './img/visas.webp',                /* Fase 5.2 · B (08/10/2026) */
  './css/seguimiento.css', './js/seguimiento.js', './img/seguimiento.webp', /* Fase 5.4 · A (08/10/2026) */
  './css/estadisticas.css', './js/estadisticas.js', './img/estadisticas.webp', /* Fase 5.4 · C (08/10/2026) */
  './css/recursos.css', './js/recursos.js', './img/recursos.svg',       /* Ajustes Fase 5 (09/10/2026) */
  './css/avion.css', './js/avion.js', './css/ancho.css',                /* 10/10/2026 — avión y ancho */
  './css/rueda.css', './js/rueda.js',                                   /* 10/10/2026 — rueda iOS única */
  './css/agencias.css', './js/agencias.js', './img/agencias.svg',       /* Fase 6.2 (16/10/2026) — subagencias */
  './css/mis-bots.css', './js/mis-bots.js',   /* Fase 7 · H2 (07/12/2026) — Mis Bots */
  './css/multi.css', './js/multi.js', './css/operacion.css',   /* Fase 7 · H3 (07/12/2026) — operación A */
  './css/registro-qr.css', './js/registro-qr.js',   /* Fase 7 · H4 (08/12/2026) — QR de registro */
  './css/planes.css', './js/planes.js', './js/servicios.js', './js/upgrades.js', './js/promociones.js',   /* Fase 7 · H5 (08/12/2026) — planes */
  './css/novedades.css', './js/novedades.js', './img/novedades.svg',   /* Fase 7 · H6 (08/12/2026) — Novedades SEP */
  './css/ayuda.css', './js/ayuda.js', './img/ayuda.svg',   /* Fase 7 · H7 (09/12/2026) — Centro de ayuda */
  './css/asesor.css', './js/asesor.js', './img/asesor.svg',   /* Fase 7 · H8 (09/12/2026) — Asesor SEP 24/7 */
  './css/financia.css', './js/financia.js', './img/financia.svg',   /* Fase 7 · H9 (09/12/2026) — Financiamiento */
  './css/devol.css', './js/devol.js', './img/devol.svg',   /* Fase 7 · H10 (09/12/2026) — Devoluciones */
  './css/embajadores.css', './js/embajadores.js', './img/embaj.svg',   /* Fase 7 · H11 (09/12/2026) — Embajadores SEP */
  './img/servicios.svg', './img/promociones.svg',
  './js/archivo-visor.js',                 /* Fase 6.10 (17/10/2026) — archivos privados dentro de la app */
  './img/sep_logo.png'
];

/* Lo que se sirve desde la caché primero */
const ESTATICO = /\.(?:css|js|png|jpe?g|webp|gif|svg|ico|woff2?)$/i;
const CDN = /^https:\/\/(?:cdn\.jsdelivr\.net|www\.gstatic\.com|cdnjs\.cloudflare\.com)\//;   // 6.10: pdf.js del visor

self.addEventListener('install', (e) => {
  self.skipWaiting();
  /* 22/10/2026 — cache:'reload': la copia nueva sale de la red, nunca de la
     caché HTTP del navegador (GitHub Pages la guarda ~10 min). */
  e.waitUntil(caches.open(SEP_CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SEP_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // El API, Firebase y Google: nunca se tocan.
  if (/script\.google\.com|firebaseio\.com|googleapis\.com/.test(req.url)) return;

  // El vigía de versión y cualquier cosa con query string: siempre por red.
  if (url.search || /version\.js$/.test(url.pathname)) return;

  const mismaCasa = url.origin === self.location.origin;

  /* ---- 1. Estáticos: caché primero, y se revalida por detrás ------------ */
  if ((mismaCasa && ESTATICO.test(url.pathname)) || CDN.test(req.url)) {
    e.respondWith(
      caches.match(req).then((guardado) => {
        /* 22/10/2026 — revalida con la red (ETag/304): sin esto, la caché HTTP
           del navegador podía devolver el archivo viejo justo tras publicar. */
        const red = fetch(mismaCasa ? new Request(req, { cache: 'no-cache' }) : req).then((resp) => {
          if (resp && resp.ok) {
            const copia = resp.clone();
            caches.open(SEP_CACHE).then((c) => c.put(req, copia)).catch(() => {});
          }
          return resp;
        }).catch(() => guardado);
        return guardado || red;
      })
    );
    return;
  }

  /* ---- 2. Todo lo demás (navegación incluida): red primero -------------- */
  e.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.ok && mismaCasa) {
          const copia = resp.clone();
          caches.open(SEP_CACHE).then((c) => c.put(req, copia)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
