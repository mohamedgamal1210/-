// ================================================================================
// MULTI-PLATFORM PERSISTENT STORAGE & RECOVERY ENGINE
// Provides bulletproof dual-layer storage: localStorage + IndexedDB fallback
// Works consistently on Desktop, Mobile Web, PWA Standalone, & Android TWA / APK
// ================================================================================

const DB_NAME = 'RawaqAlSunnahDB';
const DB_VERSION = 1;
const STORE_NAME = 'app_sessions';

interface SessionPayload {
  volumeId: number;
  currentTrackId?: string;
  savedAudioTime: number;
  savedPdfPage: number;
  updatedAt?: number;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function getIndexedDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          console.warn('[Storage] IndexedDB open error, falling back to memory/localStorage');
          resolve(null);
        };
      } catch (e) {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

/**
 * Save key-value to IndexedDB in background
 */
export async function idbSet(key: string, val: any): Promise<void> {
  try {
    const db = await getIndexedDB();
    if (!db) return;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(val, key);
  } catch (e) {
    // Non-blocking catch
  }
}

/**
 * Get key-value from IndexedDB
 */
export async function idbGet<T = any>(key: string): Promise<T | null> {
  try {
    const db = await getIndexedDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

/**
 * Saves complete session position to both localStorage and IndexedDB (Case C)
 */
export function persistSessionPosition(payload: SessionPayload): void {
  if (typeof window === 'undefined') return;

  const now = Date.now();
  const serialized = {
    bookId: payload.volumeId,
    trackId: payload.currentTrackId || '',
    pdfPage: payload.savedPdfPage || 1,
    audioTimestamp: payload.savedAudioTime || 0,
    audioTime: payload.savedAudioTime || 0,
    updatedAt: now
  };

  // 1. Synchronous localStorage writes
  try {
    localStorage.setItem('user_last_session', JSON.stringify(serialized));
    localStorage.setItem('last_user_session', JSON.stringify(serialized));
    localStorage.setItem('app_last_volume', String(payload.volumeId));
    localStorage.setItem(`pdf_page_vol_${payload.volumeId}`, String(payload.savedPdfPage || 1));
    localStorage.setItem(`last_page_${payload.volumeId}`, String(payload.savedPdfPage || 1));
    if (payload.currentTrackId) {
      localStorage.setItem(`app_last_hadith_vol_${payload.volumeId}`, payload.currentTrackId);
    }
  } catch (e) {
    console.warn('[Storage] localStorage quota error:', e);
  }

  // 2. Asynchronous IndexedDB write for OS battery-saver recovery
  idbSet('user_last_session', serialized);
  idbSet(`session_vol_${payload.volumeId}`, serialized);
}

/**
 * Retrieves the latest persisted session, checking localStorage first, then falling back to IndexedDB
 */
export async function recoverSessionPosition(volumeId?: number): Promise<SessionPayload | null> {
  if (typeof window === 'undefined') return null;

  // 1. Try localStorage
  try {
    const raw = localStorage.getItem('user_last_session') || localStorage.getItem('last_user_session');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.bookId || parsed.volumeId)) {
        const targetVol = volumeId || Number(parsed.bookId || parsed.volumeId);
        const savedPage = Number(localStorage.getItem(`pdf_page_vol_${targetVol}`) || parsed.pdfPage || 1);
        const trackId = parsed.trackId || localStorage.getItem(`app_last_hadith_vol_${targetVol}`) || '';
        const audioTime = Number(parsed.audioTimestamp ?? parsed.audioTime ?? 0);
        return {
          volumeId: targetVol,
          currentTrackId: trackId,
          savedAudioTime: audioTime,
          savedPdfPage: savedPage,
          updatedAt: parsed.updatedAt
        };
      }
    }
  } catch (e) {}

  // 2. Fallback to IndexedDB (in case OS battery saver wiped localStorage on Android/PWA)
  try {
    const key = volumeId ? `session_vol_${volumeId}` : 'user_last_session';
    const idbData = await idbGet(key);
    if (idbData && (idbData.bookId || idbData.volumeId)) {
      return {
        volumeId: Number(idbData.bookId || idbData.volumeId),
        currentTrackId: idbData.trackId || '',
        savedAudioTime: Number(idbData.audioTimestamp ?? idbData.audioTime ?? 0),
        savedPdfPage: Number(idbData.pdfPage || 1),
        updatedAt: idbData.updatedAt
      };
    }
  } catch (e) {}

  return null;
}
