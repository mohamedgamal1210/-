import { useEffect, useRef, Dispatch, SetStateAction } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

export function useCloudSync(
  localData: {
    memorizationPlans: any;
    reviewPlanState: any;
    threeBookmarks: any;
    userNotes: any;
    memoLogs: any;
    savedHadiths: any;
    reviewHadiths: any;
    audioBookmark: any;
    audioProgress?: Record<string, number>;
    savedSession?: any;
  },
  setters: {
    setMemorizationPlans: (d: any) => void;
    setReviewPlanState: (d: any) => void;
    setThreeBookmarks: (d: any) => void;
    setUserNotes: (d: any) => void;
    setMemoLogs: (d: any) => void;
    setSavedHadiths: (d: any) => void;
    setReviewHadiths: (d: any) => void;
    setAudioBookmark: (d: any) => void;
    setAudioProgress?: Dispatch<SetStateAction<Record<string, number>>>;
    setSavedSession?: Dispatch<SetStateAction<any>>;
  }
) {
  const { currentUser } = useAuth();
  const isInitialLoad = useRef(true);
  const isIncomingUpdate = useRef(false);

  // 1. Listen for changes from Firestore
  useEffect(() => {
    if (!currentUser) return;

    const docRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data().appData;
          if (!data) return;

          // Prevent our own writes from triggering local state updates and loops
          isIncomingUpdate.current = true;
          
          if (data.hifzPlans) {
            setters.setMemorizationPlans(data.hifzPlans);
            localStorage.setItem('app_memorization_plans', JSON.stringify(data.hifzPlans));
          }
          if (data.murajaaPlan) {
            setters.setReviewPlanState(data.murajaaPlan);
            localStorage.setItem('app_review_plan_state', JSON.stringify(data.murajaaPlan));
          }
          if (data.bookmarks) {
            setters.setThreeBookmarks(data.bookmarks);
            localStorage.setItem('app_three_bookmarks', JSON.stringify(data.bookmarks));
          }
          if (data.notes) {
            setters.setUserNotes(data.notes);
            localStorage.setItem('rawaq_user_notes', JSON.stringify(data.notes));
          }
          if (data.hifzHistory) {
            setters.setMemoLogs(data.hifzHistory);
            localStorage.setItem('memorization_logs', JSON.stringify(data.hifzHistory));
          }
          if (data.savedHadiths) {
            setters.setSavedHadiths(data.savedHadiths);
            localStorage.setItem('savedHadiths', JSON.stringify(data.savedHadiths));
          }
          if (data.reviewHadiths) {
            setters.setReviewHadiths(data.reviewHadiths);
            localStorage.setItem('app_review_hadiths', JSON.stringify(data.reviewHadiths));
          }
          if (data.audioBookmark !== undefined) {
            if (data.audioBookmark) {
              setters.setAudioBookmark(data.audioBookmark);
              localStorage.setItem('app_audio_bookmark', JSON.stringify(data.audioBookmark));
            } else {
              setters.setAudioBookmark(null);
              localStorage.removeItem('app_audio_bookmark');
            }
          }
          if (data.audioProgress && setters.setAudioProgress) {
            setters.setAudioProgress((prev: any) => {
              const merged = { ...(prev || {}), ...data.audioProgress };
              try {
                localStorage.setItem('rawaq_audio_progress', JSON.stringify(merged));
              } catch(e) {}
              return merged;
            });
          }
          if (data.savedSession && setters.setSavedSession) {
            setters.setSavedSession((prev: any) => {
              const prevTime = prev?.updatedAt || 0;
              const newTime = data.savedSession?.updatedAt || 0;
              if (newTime >= prevTime || !prev || !prev.bookId) {
                try {
                  localStorage.setItem('user_last_session', JSON.stringify(data.savedSession));
                  localStorage.setItem('last_user_session', JSON.stringify(data.savedSession));
                  if (data.savedSession.bookId) {
                    localStorage.setItem('app_last_volume', String(data.savedSession.bookId));
                    if (data.savedSession.pdfPage) {
                      localStorage.setItem(`pdf_page_vol_${data.savedSession.bookId}`, String(data.savedSession.pdfPage));
                      localStorage.setItem(`last_page_${data.savedSession.bookId}`, String(data.savedSession.pdfPage));
                    }
                    if (data.savedSession.trackId) {
                      localStorage.setItem(`app_last_hadith_vol_${data.savedSession.bookId}`, data.savedSession.trackId);
                    }
                  }
                } catch(e) {}
                return data.savedSession;
              }
              return prev;
            });
          }
          
          setTimeout(() => {
            isIncomingUpdate.current = false;
          }, 1000);
        }
      },
      (error) => {
        // Gracefully handle offline or transient connection status
        console.warn('Firestore cloud sync listener notice:', error?.message || error);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // 2. Sync local changes to Firestore
  useEffect(() => {
    if (!currentUser) return;
    
    // Skip the first render
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    // Skip if the change was triggered by an incoming cloud update
    if (isIncomingUpdate.current) {
      return;
    }

    const syncTimeout = setTimeout(async () => {
      try {
        const docRef = doc(db, 'users', currentUser.uid);
        await setDoc(
          docRef,
          {
            appData: {
              hifzPlans: localData.memorizationPlans,
              murajaaPlan: localData.reviewPlanState,
              bookmarks: localData.threeBookmarks,
              notes: localData.userNotes,
              hifzHistory: localData.memoLogs,
              savedHadiths: localData.savedHadiths,
              reviewHadiths: localData.reviewHadiths,
              audioBookmark: localData.audioBookmark,
              audioProgress: localData.audioProgress || {},
              savedSession: localData.savedSession || null
            }
          },
          { merge: true }
        );
      } catch (err) {
        console.warn('Sync to cloud delayed (working in offline mode):', err);
      }
    }, 1500); // 1.5 seconds debounce

    return () => clearTimeout(syncTimeout);
  }, [
    currentUser,
    localData.memorizationPlans,
    localData.reviewPlanState,
    localData.threeBookmarks,
    localData.userNotes,
    localData.memoLogs,
    localData.savedHadiths,
    localData.reviewHadiths,
    localData.audioBookmark,
    localData.audioProgress,
    localData.savedSession
  ]);
}
