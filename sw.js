// Service Worker for Quran Karim V2 PWA - Isolated V2 Cache, Offline Tarteel AI & Sunni Tafsir Edition
const CACHE_NAME = 'quran-karim-v2-cache-v20261128_v2_r3';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './quran_v2_192.png',
  './quran_v2_512.png',
  './quran_v2.ico',
  './surahs_data.js',
  './quran_all_pages.js',
  './tafsir_multilingual.js',
  './word_by_word_data.js',
  './tafsir_data.js',
  './tafsir_data_offline.js',
  './quran_kurdish_tafsir.js',
  './pdf.min.js',
  './pdf.worker.min.js',
  './i18n.js?v=20261128_v2_r3',
  './quran_voice_ai_engine.js?v=20261128_v2_r3',
  './quran_offline_whisper_worker.js?v=20261128_v2_r3',
  './tafsir_nami_audio_data.js?v=20261128_v2_r3',
  './app.js?v=20261128_v2_r3',
  './app_ultimate_extensions.js?v=20261128_v2_r3',
  './dalail_chapters_data.js',
  './burda_chapters_data.js',
  './dalail_burda_tajweed_data.js',
  './authentic_duas_azkar_data.js',
  './asmaa_allah_data.js',
  './hujra_lessons_data.js?v=20261128_v2_r3',
  './hujra_lessons_engine.js?v=20261128_v2_r3',
  './app_v4_master_overhaul.js?v=20261128_v2_r3',
  './murajaa_features_engine.js?v=20261128_v2_r3',
  './pwa_installer.js?v=20261128_v2_r3',
  './UthmanicHafs1Ver18.woff2',
  './uthmanic_hafs.woff2',
  './quran_font.woff2',
  './amiri_quran.woff2',
  './scheherazade_new.woff2',
  './noto_kufi_arabic.ttf',
  './kurdish_harmattan.ttf'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // Fault-tolerant per-asset precaching so a single transient glitch never aborts the whole batch
      await Promise.allSettled(
        PRECACHE_ASSETS.map(asset => cache.add(asset))
      );
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          // Only delete older V2 caches; preserve V1 caches ('quran-karim-cache-*') and 'transformers-cache'
          if (cache.startsWith('quran-karim-v2-cache-') && cache !== CACHE_NAME) {
            console.log('[SW V2] Purging old V2 cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = event.request.url;
  // Let HuggingFace Hub ONNX weights use Transformers.js native 'transformers-cache' directly
  if (url.includes('huggingface.co/')) return;

  // Cache-on-network-success for app files & jsDelivr Transformers/ONNX WASM runtime so Airplane Mode works 100%
  const isCacheableRuntime =
    url.startsWith(self.location.origin) ||
    url.includes('cdn.jsdelivr.net/npm/@xenova/transformers') ||
    url.includes('cdn.jsdelivr.net/npm/@huggingface/transformers');

  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        if (isCacheableRuntime && networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request, { ignoreSearch: false }).then(res => {
          return res || caches.match(event.request, { ignoreSearch: true });
        });
      })
  );
});
