/**
 * Quotation Maker Pro v2.1 - Service Worker
 * Offline-first caching strategy
 */

const CACHE_NAME = 'quotation-pro-v2.1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './styles.css',
    './script.js',
    './config.js',
    './manifest.json',
    './README.md'
];

// External CDN resources to cache
const CDN_RESOURCES = [
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    'https://unpkg.com/lucide@latest',
    'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker v2.1');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Caching static assets');
                return cache.addAll([
                    ...STATIC_ASSETS,
                    ...CDN_RESOURCES
                ]);
            })
            .then(() => {
                console.log('[SW] Installation complete, skipping waiting');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[SW] Cache failed during install:', error);
            })
    );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating service worker v2.1');
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME)
                        .map((name) => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('[SW] Activation complete, claiming clients');
                return self.clients.claim();
            })
    );
});

// Fetch event - network first, fallback to cache
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') return;
    
    // Skip chrome-extension and other non-http(s) requests
    if (!event.request.url.startsWith('http')) return;
    
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clone response for caching
                const responseToCache = response.clone();
                
                // Cache successful responses
                if (response.status === 200) {
                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            // Don't cache everything - limit to our domain and CDN
                            const url = new URL(event.request.url);
                            if (
                                url.hostname === self.location.hostname ||
                                url.hostname === 'fonts.googleapis.com' ||
                                url.hostname === 'unpkg.com' ||
                                url.hostname === 'cdnjs.cloudflare.com'
                            ) {
                                cache.put(event.request, responseToCache);
                            }
                        });
                }
                
                return response;
            })
            .catch((error) => {
                console.log('[SW] Fetch failed, trying cache:', event.request.url);
                
                // Try to get from cache
                return caches.match(event.request)
                    .then((cachedResponse) => {
                        if (cachedResponse) {
                            console.log('[SW] Serving from cache:', event.request.url);
                            return cachedResponse;
                        }
                        
                        // If it's a navigation request, serve offline page
                        if (event.request.mode === 'navigate') {
                            console.log('[SW] Serving offline fallback');
                            return caches.match('./index.html');
                        }
                        
                        // No cache available
                        console.log('[SW] No cache available for:', event.request.url);
                        return new Response('Offline - Resource not available', {
                            status: 503,
                            statusText: 'Service Unavailable'
                        });
                    });
            })
    );
});

// Message event - handle cache updates from app
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('[SW] Skip waiting requested');
        return self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        console.log('[SW] Clearing cache requested');
        event.waitUntil(
            caches.delete(CACHE_NAME)
                .then(() => {
                    console.log('[SW] Cache cleared');
                    return self.clients.matchAll().then((clients) => {
                        clients.forEach((client) => {
                            client.postMessage({ type: 'CACHE_CLEARED' });
                        });
                    });
                })
        );
    }
});

// Background sync (if supported)
self.addEventListener('sync', (event) => {
    if (event.tag === 'save-quotation') {
        console.log('[SW] Background sync: save-quotation');
        event.waitUntil(
            // In a real app, this would sync saved quotations to server
            Promise.resolve()
        );
    }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'check-updates') {
        console.log('[SW] Periodic sync: check-updates');
        event.waitUntil(
            // Check for app updates periodically
            Promise.resolve()
        );
    }
});

console.log('[SW] Service Worker v2.1 loaded');
