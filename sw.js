// ==========================================
// NASYID NUSANTARA — SERVICE WORKER (PWA)
// Cache-first with network fallback strategy
// ==========================================

const CACHE_NAME = 'nasyid-nusantara-v1';

const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/app.js',
    '/data.js',
    '/logo.png',
    '/manifest.json',
    '/images/favicon.ico',
    // Rakernas gallery (pre-cache core images)
    '/images/rakernas/rakernas001.webp',
    '/images/rakernas/rakernas002.webp',
    '/images/rakernas/rakernas003.webp',
    '/images/rakernas/rakernas004.webp',
    '/images/rakernas/rakernas005.webp',
    '/images/rakernas/rakernas007.webp',
    '/images/rakernas/rakernas008.webp',
    '/images/rakernas/rakernas009.webp',
    '/images/rakernas/rakernas010.webp',
    '/images/rakernas/rakernas011.webp',
    '/images/rakernas/rakerans013.webp',
    '/images/rakernas/rakernas0012.webp',
    // Other images
    '/images/GNJ1.webp',
    '/images/GNJ2.webp',
    '/images/GNJ3.webp',
];

// ── Install: pre-cache static assets ──────
self.addEventListener('install', event => {
    console.log('[SW] Installing…');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// ── Activate: delete old caches ───────────
self.addEventListener('activate', event => {
    console.log('[SW] Activating…');
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => {
                        console.log('[SW] Deleting old cache:', key);
                        return caches.delete(key);
                    })
            ))
            .then(() => self.clients.claim())
    );
});

// ── Fetch: cache-first, network fallback ──
self.addEventListener('fetch', event => {
    // Skip non-GET and cross-origin Firebase/Google requests
    if (event.request.method !== 'GET') return;
    if (event.request.url.includes('firebasejs') ||
        event.request.url.includes('googleapis') ||
        event.request.url.includes('gstatic') ||
        event.request.url.includes('tailwindcss') ||
        event.request.url.includes('fonts.')) return;

    event.respondWith(
        caches.match(event.request)
            .then(cached => {
                if (cached) return cached;

                return fetch(event.request)
                    .then(response => {
                        // Only cache valid responses
                        if (!response || response.status !== 200 || response.type === 'opaque') {
                            return response;
                        }
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                        return response;
                    })
                    .catch(() => {
                        // Offline fallback: return cached index.html for navigation
                        if (event.request.mode === 'navigate') {
                            return caches.match('/index.html');
                        }
                    });
            })
    );
});
