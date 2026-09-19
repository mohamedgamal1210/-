import { initializeApp, getApps, getApp } from 'firebase/app';
import 'firebase/auth';
import { getAuth, initializeAuth, browserLocalPersistence, browserPopupRedirectResolver, browserSessionPersistence, indexedDBLocalPersistence } from 'firebase/auth';
import 'firebase/firestore';
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  setLogLevel
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC5_glFYI4e8wWfLPALfpiz-abk5HrlRIk",
  authDomain: "rewaq-alsunnah.firebaseapp.com",
  projectId: "rewaq-alsunnah",
  storageBucket: "rewaq-alsunnah.firebasestorage.app",
  messagingSenderId: "794642240626",
  appId: "1:794642240626:web:1b51a45a35ac36d7a49eeb",
  measurementId: "G-BE2ZK3G5MG"
};

// Suppress internal Firestore connection retry logs and warnings completely
setLogLevel('silent');

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function initAuth() {
  try {
    return getAuth(app);
  } catch (err: any) {
    console.warn('getAuth failed, attempting fallback initializeAuth:', err);
    try {
      return initializeAuth(app, {
        popupRedirectResolver: browserPopupRedirectResolver,
        persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]
      });
    } catch {
      return getAuth(app);
    }
  }
}

export const auth = initAuth();

// Configure Firestore with auto-detect long-polling and multi-tab persistent cache
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

