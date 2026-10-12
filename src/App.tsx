import React, { useState, useEffect, useRef, useCallback } from 'react';
import { YouTubePlayer } from './YouTubePlayer';
import { Play, User, Pause, RotateCcw, RotateCw, Volume2, VolumeX, BookOpen, Search, X, SkipForward, SkipBack, CheckCircle, CheckCircle2, ChevronDown, ChevronUp, Menu, ChevronLeft, Bell, Clock, ShieldCheck, AlertCircle, RefreshCw, MapPin, FileText, Trash2, Repeat, Flame, History, Pin, Bookmark, Sun, Moon, ArrowRight, ArrowLeft, Headphones } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { PdfViewer, resolvePdfSrc } from './PdfViewer';
import { NotesSection } from './components/NotesSection';
import { DownloadControl } from './components/DownloadControl';
import { AudioDownloadControl } from './components/AudioDownloadControl';
import { VolumeDownloadModal } from './components/VolumeDownloadModal';
import { checkLocalFile, getLocalAudioPlaybackUri } from './lib/audioCache';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { motion } from 'motion/react';
import { useAuth } from './contexts/AuthContext';
import AuthScreen from './components/auth/AuthScreen';

import { AccountModal } from './components/auth/AccountModal';
import { DataMigrationModal } from './components/auth/DataMigrationModal';
import { useCloudSync } from './hooks/useCloudSync';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { BackgroundMode } from '@anuradev/capacitor-background-mode';

export interface UserNote {
  id: string;
  bookId: string;
  volumeTitle: string;
  pageNumber: number;
  content: string;
  updatedAt: string;
}

import { loadBookContentAndAudio } from './DynamicFetcher';
import { OLD_fetchAllHadiths, VOLUMES, ZAWAID_VOLUMES, ISHBILI_VOLUMES, MUKHTASAR_VOLUMES, MASANEED_VOLUMES, SIHAH_VOLUMES, Hadith, ThreeBookmarks, BookmarkSlotItem, formatArabicDateTime, getVolumeName, VOLUME_TOTAL_PAGES, getGharibPdfUrl } from './data';
import { getMukhtasarTrackPdfPage, getMukhtasarTrackPageRange, formatMukhtasarPageRange } from './data/hadithAudioCatalog';
import { persistSessionPosition, recoverSessionPosition } from './utils/persistentStorage';
import { MemorizationPlansSection, CyclicalReviewSection, MemorizationPlan, ReviewPlanState } from './Plans';



const ALL_VOLUMES = [...ISHBILI_VOLUMES, ...MUKHTASAR_VOLUMES, ...VOLUMES, ...ZAWAID_VOLUMES, ...MASANEED_VOLUMES, ...SIHAH_VOLUMES];

export const formatPagesToRanges = (pages: number[]): string => {
  if (!pages || pages.length === 0) return '';
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let end = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      if (start === end) {
        ranges.push(`${start}`);
      } else {
        ranges.push(`${start}-${end}`);
      }
      start = sorted[i];
      end = sorted[i];
    }
  }
  if (start === end) {
    ranges.push(`${start}`);
  } else {
    ranges.push(`${start}-${end}`);
  }
  return ranges.join('، ');
};

export const getAssetPath = (bookId: number | string, extension: string): string => {
  const cleanId = String(bookId).trim().replace(/^\/+/, "");
  if (extension === 'pdf') {
    let name = cleanId.replace(/\.pdf$/, "");
    if (name === '1') name = 'first';
    else if (name === '2') name = 'second';
    else if (name === '3') name = 'third';
    else if (name === '4') name = 'fourth';
    else if (name === '5') name = 'fifth';
    else if (name === '6') name = 'sixth';
    else if (name === '11') name = 'gareeb1';
    else if (name === '12') name = 'gareeb2';
    else if (name === '13') name = 'gareeb3';
    else if (name === '14') name = 'gareeb4';
    else if (name === '15') name = 'gareeb5';
    else if (name === '16') name = 'gareeb6';
    else if (['21', '22', '23', '24', '25', '26'].includes(name)) name = `zawaid${parseInt(name) - 20}`;
    else if (name === '31') name = 'ishbili1';
    else if (name === '32') name = 'ishbili2';
    else if (name === '33') name = 'ishbili3';
    else if (name === '34') name = 'ishbili4';
    else if (name === '35') name = 'ishbili5';
    else if (name === '41' || name === 'one') name = 'one';
    else if (name === '42' || name === 'two') name = 'two';
    else if (name === '43' || name === 'three') name = 'three';
    else if (name === '51' || name === 'ahmed') name = 'ahmed';
    else if (name === '52' || name === 'shaybah') name = 'shaybah';
    else if (name === '53' || name === 'ishaq') name = 'ishaq';
    else if (name === '54' || name === 'bazzar') name = 'bazzar';
    else if (name === '55' || name === 'yala') name = 'yala';
    else if (name === '61' || name === 'khuzaymah') name = 'khuzaymah';
    else if (name === '62' || name === 'hibban') name = 'hibban';
    else if (name === '63' || name === 'hakim') name = 'hakim';
    else if (name === '64' || name === 'tabarani') name = 'tabarani';
    else if (name === 'g1' || name === 'g2' || name === 'g3' || name === 'g4' || name === 'g5') name = name;
    
    return `https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/${name}.pdf`;
  }
  return `/${cleanId}.${extension}`; // Returns local path for txt and others
};

export const getZawaidPdfPath = (volId: number | string): string | null => {
  if (!volId) return null;
  const cleanId = String(volId).trim();
  // Ensure we format the ID as zawaidX before passing to getAssetPath
  if (['21', '22', '23', '24', '25', '26'].includes(cleanId)) {
    return getAssetPath(`zawaid${parseInt(cleanId) - 20}`, 'pdf');
  }
  if (cleanId.startsWith('zawaid')) {
    return getAssetPath(cleanId, 'pdf');
  }
  if (['31', '32', '33', '34', '35'].includes(cleanId)) {
    return getAssetPath(`ishbili${parseInt(cleanId) - 30}`, 'pdf');
  }
  if (cleanId === '41' || cleanId === 'one') {
    return getAssetPath('one', 'pdf');
  }
  if (cleanId === '42' || cleanId === 'two') {
    return getAssetPath('two', 'pdf');
  }
  if (cleanId === '43' || cleanId === 'three') {
    return getAssetPath('three', 'pdf');
  }
  if (['51', '52', '53', '54', '55'].includes(cleanId)) {
    const map: Record<string, string> = { '51': 'ahmed', '52': 'shaybah', '53': 'ishaq', '54': 'bazzar', '55': 'yala' };
    return getAssetPath(map[cleanId] || cleanId, 'pdf');
  }
  if (['61', '62', '63', '64'].includes(cleanId)) {
    const map: Record<string, string> = { '61': 'khuzaymah', '62': 'hibban', '63': 'hakim', '64': 'tabarani' };
    return getAssetPath(map[cleanId] || cleanId, 'pdf');
  }
  return null;
};


export default function App() {
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  
  const [activeVolume, setActiveVolume] = useState<number>(1);
  const [expandedSection, setExpandedSection] = useState<string | null>('sahihain');
  const [expandedSahihainSub, setExpandedSahihainSub] = useState<string | null>('yahya');
  const [selectedHadithBook, setSelectedHadithBook] = useState<'ishbili' | 'mukhtasar' | 'yahya' | null>(null);
  const [drawerCategory, setDrawerCategory] = useState<'ishbili' | 'mukhtasar' | 'yahya' | 'zawaid' | 'masaneed' | 'sihah'>('yahya');
  const [isNavSectionCollapsed, setIsNavSectionCollapsed] = useState(true);
  const [currentHadith, setCurrentHadith] = useState<Hadith | null>(null);
  const [hadithData, setHadithData] = useState<Hadith[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [savedSession, setSavedSession] = useState<{ bookId?: number | string; pdfPage?: number; trackId?: string; audioTimestamp?: number; audioTime?: number; updatedAt?: number } | null>(() => {
    if (typeof window !== 'undefined') {
      const localData = localStorage.getItem('user_last_session') || localStorage.getItem('last_user_session');
      return localData ? JSON.parse(localData) : null;
    }
    return null;
  });

  const [audioProgress, setAudioProgress] = useState<Record<string, number>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('rawaq_audio_progress');
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return {};
  });

  const [savedHadiths, setSavedHadiths] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('savedHadiths');
      if (saved) try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [reviewHadiths, setReviewHadiths] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_review_hadiths');
      if (saved) try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const saveUserSession = useCallback((updates: { bookId?: number | string; pdfPage?: number; trackId?: string; audioTimestamp?: number }) => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('user_last_session') || localStorage.getItem('last_user_session');
      let session = raw ? JSON.parse(raw) : {};
      
      const timeVal = updates.audioTimestamp !== undefined ? updates.audioTimestamp : (session.audioTimestamp !== undefined ? session.audioTimestamp : (session.audioTime !== undefined ? session.audioTime : 0));
      const targetBookId = updates.bookId !== undefined ? updates.bookId : (session.bookId || activeVolume || 1);

      let targetPdfPage = updates.pdfPage;
      if (targetPdfPage === undefined) {
        if (session.bookId == targetBookId && session.pdfPage) {
          targetPdfPage = session.pdfPage;
        } else {
          const savedForBook = localStorage.getItem(`pdf_page_vol_${targetBookId}`) || localStorage.getItem(`last_page_${targetBookId}`);
          targetPdfPage = savedForBook ? parseInt(savedForBook, 10) : 1;
        }
      }

      const newSession = {
        bookId: targetBookId,
        pdfPage: targetPdfPage || 1,
        trackId: updates.trackId !== undefined ? updates.trackId : (session.bookId == targetBookId ? session.trackId : (currentHadith?.id || '')),
        audioTimestamp: timeVal,
        audioTime: timeVal,
        updatedAt: Date.now()
      };

      localStorage.setItem('user_last_session', JSON.stringify(newSession));
      localStorage.setItem('last_user_session', JSON.stringify(newSession));
      setSavedSession(newSession);

      if (newSession.bookId) localStorage.setItem('app_last_volume', String(newSession.bookId));
      if (newSession.bookId && newSession.pdfPage) {
        localStorage.setItem(`pdf_page_vol_${newSession.bookId}`, String(newSession.pdfPage));
        localStorage.setItem(`last_page_${newSession.bookId}`, String(newSession.pdfPage));
      }
      if (newSession.trackId && newSession.bookId) localStorage.setItem(`app_last_hadith_vol_${newSession.bookId}`, newSession.trackId);

      persistSessionPosition({
        volumeId: Number(newSession.bookId || 1),
        currentTrackId: newSession.trackId,
        savedAudioTime: Number(timeVal),
        savedPdfPage: Number(newSession.pdfPage || 1)
      });
    } catch (e) {
      console.warn('Failed to save user_last_session:', e);
    }
  }, [activeVolume, currentHadith?.id]);

  const saveAudioProgress = useCallback((trackId?: string, videoId?: string, timeInSeconds?: number) => {
    if (!trackId && !videoId) return;
    const time = typeof timeInSeconds === 'number' && !isNaN(timeInSeconds) ? Math.max(0, Math.floor(timeInSeconds)) : 0;

    setAudioProgress(prev => {
      const updated = { ...(prev || {}) };
      if (trackId) updated[trackId] = time;
      if (videoId) updated[videoId] = time;
      try {
        localStorage.setItem('rawaq_audio_progress', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    saveUserSession({
      trackId: trackId,
      audioTimestamp: time
    });
  }, [saveUserSession]);

  const [userNotes, setUserNotes] = useState<UserNote[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rawaq_user_notes');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch(e) {}
      }
    }
    return [];
  });

  const handleNoteChange = useCallback((volId: number, pageNum: number, note: string) => {
    setUserNotes(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      let newState = [...safePrev];
      const existingIndex = newState.findIndex(n => n.bookId === String(volId) && n.pageNumber === pageNum);
      
      if (note && note.trim().length > 0) {
        if (existingIndex >= 0) {
          if (newState[existingIndex].content === note) return prev;
          newState[existingIndex] = { ...newState[existingIndex], content: note, updatedAt: new Date().toISOString() };
        } else {
          newState.push({
            id: `${volId}-${pageNum}-${Date.now()}`,
            bookId: String(volId),
            volumeTitle: getVolumeName(volId) || `المجلد ${volId}`,
            pageNumber: pageNum,
            content: note,
            updatedAt: new Date().toISOString()
          });
        }
      } else {
        if (existingIndex >= 0) {
          newState.splice(existingIndex, 1);
        } else {
          return prev;
        }
      }
      
      localStorage.setItem('rawaq_user_notes', JSON.stringify(newState));
      return newState;
    });
  }, []);

  const [audioBookmark, setAudioBookmark] = useState<{ volId: number, hadithId: string, timestamp: number, title?: string } | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_audio_bookmark');
      if (saved) return JSON.parse(saved);
    }
    return null;
  });

  const [threeBookmarks, setThreeBookmarks] = useState<ThreeBookmarks>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_three_bookmarks');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return {
            hifz: parsed.hifz || null,
            murajaa: parsed.murajaa || null,
            qiraa: parsed.qiraa || null,
          };
        } catch (e) {}
      }
    }
    return { hifz: null, murajaa: null, qiraa: null };
  });

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [deleteConfirmSlotInModal, setDeleteConfirmSlotInModal] = useState<'hifz' | 'murajaa' | 'qiraa' | 'audio' | 'session' | null>(null);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [isLoopingAB, setIsLoopingAB] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hasTodayProgress, setHasTodayProgress] = useState(false);

  const [memorizationPlans, setMemorizationPlans] = useState<MemorizationPlan[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_memorization_plans');
      if (saved) try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });
  const [reviewPlanState, setReviewPlanState] = useState<ReviewPlanState>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_review_plan_state');
      if (saved) try { return JSON.parse(saved); } catch (e) {}
    }
    return { isActive: false, paceType: 'daily_pages', dailyPagesTarget: 10, externalBooks: [], currentPosition: null, cycleNumber: 1, lastReviewDate: null };
  });

  const [memoLogs, setMemoLogs] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const savedLogs = localStorage.getItem('memorization_logs');
      if (savedLogs) try { return JSON.parse(savedLogs); } catch (e) {}
    }
    return [];
  });
  const [showMemoDialog, setShowMemoDialog] = useState(false);
  const [showGlobalProgress, setShowGlobalProgress] = useState(false);
  const [historyAccordion, setHistoryAccordion] = useState<number>(-1);
  const [batchEntryVolId, setBatchEntryVolId] = useState<number | null>(null);
  const [batchFromPage, setBatchFromPage] = useState<number | ''>('');
  const [batchToPage, setBatchToPage] = useState<number | ''>('');
  const [logToDelete, setLogToDelete] = useState<{type: 'single' | 'all', log?: any} | null>(null);

  // Local Notification System State
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_notifications_enabled');
      return saved !== null ? saved === 'true' : true;
    }
    return true;
  });
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [lastVisitTime, setLastVisitTime] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_last_visit_time');
      return saved ? parseInt(saved, 10) : Date.now();
    }
    return Date.now();
  });
  const [lastMemoTime, setLastMemoTime] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_last_memo_time');
      return saved ? parseInt(saved, 10) : Date.now();
    }
    return Date.now();
  });
  const [testNotifMsg, setTestNotifMsg] = useState<string | null>(null);

  useCloudSync(
    { 
      memorizationPlans, 
      reviewPlanState, 
      threeBookmarks, 
      userNotes, 
      memoLogs, 
      savedHadiths, 
      reviewHadiths, 
      audioBookmark,
      audioProgress,
      savedSession
    },
    { 
      setMemorizationPlans, 
      setReviewPlanState, 
      setThreeBookmarks, 
      setUserNotes, 
      setMemoLogs, 
      setSavedHadiths, 
      setReviewHadiths, 
      setAudioBookmark,
      setAudioProgress,
      setSavedSession
    }
  );
  

  // Cloud Sync State
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showDataMigration, setShowDataMigration] = useState(true);
  const [activeVolumeDownload, setActiveVolumeDownload] = useState<{ id: number; name: string; pdfUrl: string } | null>(null);
  const [syncPin, setSyncPin] = useState<string>(() => typeof window !== 'undefined' ? localStorage.getItem('app_sync_pin') || '' : '');
  const [syncAccount, setSyncAccount] = useState<string>(() => typeof window !== 'undefined' ? localStorage.getItem('app_sync_account') || '' : '');
  const [syncTab, setSyncTab] = useState<'pin' | 'account'>('pin');
  const [inputPin, setInputPin] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [syncMsg, setSyncMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);

  const [memoFrom, setMemoFrom] = useState('');
  const [memoTo, setMemoTo] = useState('');

  const [memorizedPages, setMemorizedPages] = useState<Record<number, number[]>>(() => {
    if (typeof window !== 'undefined') {
      const savedMem = localStorage.getItem('memorization_pages');
      if (savedMem) try { return JSON.parse(savedMem); } catch (e) {}
    }
    return {};
  });


  const [bookmarkedHadithId, setBookmarkedHadithId] = useState<string | null>(null);
  
  const [player, setPlayer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const intendedPlayState = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const hasRestoredSession = useRef(false);
  useEffect(() => {
    if (!hasRestoredSession.current) {
      hasRestoredSession.current = true;
      const volToPrep = savedSession?.bookId ? Number(savedSession.bookId) : (typeof window !== 'undefined' ? (Number(localStorage.getItem('app_last_volume')) || 1) : 1);
      setActiveVolume(volToPrep);
      // Preload audio and hadith tracks in background without leaving dashboard
      loadBookContentAndAudio(volToPrep).then(tracks => {
        if (tracks.length > 0) {
          setHadithData(prev => [...prev.filter(h => h.volume !== volToPrep), ...tracks]);
          const targetTrackId = savedSession?.trackId || (typeof window !== 'undefined' ? localStorage.getItem(`app_last_hadith_vol_${volToPrep}`) : null);
          if (targetTrackId) {
            const found = tracks.find(h => h.id === targetTrackId);
            if (found) setCurrentHadith(found);
          }
        }
      });
    }
  }, []);

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isLocalAudioActive, setIsLocalAudioActive] = useState<boolean>(false);
  const isAppActiveRef = useRef(true);

  // Playback Detection & Preparation Hook for Offline Audio (@capacitor/filesystem)
  const prepareAudioForHadith = useCallback(async (hadith: Hadith | null, autoPlay: boolean = false, startTime?: number) => {
    if (!hadith) return false;
    const volId = hadith.volume || activeVolume;
    const tId = hadith.trackId || hadith.id;
    const filePath = `audio_offline/${volId}/track_${tId}.mp3`;

    const fileExists = await checkLocalFile(filePath);

    if (fileExists) {
      try {
        let srcUri = '';
        if (Capacitor.isNativePlatform()) {
          const fileUri = await Filesystem.getUri({ path: filePath, directory: Directory.Data });
          srcUri = Capacitor.convertFileSrc(fileUri.uri);
        } else {
          srcUri = (await getLocalAudioPlaybackUri(filePath)) || '';
        }

        if (srcUri && localAudioRef.current) {
          setIsLocalAudioActive(true);
          if (player && typeof player.pauseVideo === 'function') {
            try { player.pauseVideo(); } catch (e) {}
          }
          if (localAudioRef.current.src !== srcUri) {
            localAudioRef.current.src = srcUri;
          }

          const seekTarget = typeof startTime === 'number' ? startTime : (currentTime > 0 ? currentTime : 0);
          if (seekTarget > 0) {
            localAudioRef.current.currentTime = seekTarget;
          }

          if (autoPlay || intendedPlayState.current) {
            localAudioRef.current.play().catch(() => {});
            setIsPlaying(true);
          }
          return true;
        }
      } catch (e) {
        console.warn('Error activating local audio track:', e);
      }
    }

    // Not local:
    setIsLocalAudioActive(false);
    if (localAudioRef.current) {
      localAudioRef.current.pause();
    }
    return false;
  }, [activeVolume, player, currentTime]);

  useEffect(() => {
    if (currentHadith) {
      prepareAudioForHadith(currentHadith, intendedPlayState.current);
    }
  }, [currentHadith?.id, prepareAudioForHadith]);

  const seekAudio = useCallback((time: number) => {
    setCurrentTime(time);
    if (isLocalAudioActive && localAudioRef.current) {
      localAudioRef.current.currentTime = time;
    }
    if (player && typeof player.seekTo === 'function') {
      try { player.seekTo(time, true); } catch (e) {}
    }
  }, [isLocalAudioActive, player]);

  // Request notifications permission and disable webview optimizations on native Android startup
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      try {
        BackgroundMode.checkNotificationsPermission().then((res: any) => {
          if (res?.notifications !== 'granted') {
            BackgroundMode.requestNotificationsPermission().catch(() => {});
          }
        }).catch(() => {});
        BackgroundMode.disableWebViewOptimizations().catch(() => {});
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const listener = CapApp.addListener('appStateChange', ({ isActive }) => {
        isAppActiveRef.current = isActive;
        if (!isActive && intendedPlayState.current && player) {
          // Keep silent audio playing to anchor the media session
          if (bgAudioRef.current && bgAudioRef.current.paused) {
            bgAudioRef.current.play().catch(() => {});
          }
          // Multiple staged attempts to override YouTube's background pause
          setTimeout(() => {
            if (player && typeof player.playVideo === 'function' && intendedPlayState.current) {
              player.playVideo();
            }
          }, 150);
          setTimeout(() => {
            if (player && typeof player.playVideo === 'function' && intendedPlayState.current) {
              player.playVideo();
            }
          }, 500);
          setTimeout(() => {
            if (player && typeof player.playVideo === 'function' && intendedPlayState.current) {
              player.playVideo();
            }
          }, 1200);
        }
      });
      return () => {
        listener.then(l => l.remove());
      };
    }
  }, [player]);
  

  useEffect(() => {
    if (player) {
      try {
        if (intendedPlayState.current) {
          if (currentTime > 0) {
            player.seekTo(currentTime, true);
          }
          player.playVideo();
        } else {
          // Case B: Session resumption or background prep - seek to saved time and stay strictly paused
          if (currentTime > 0) {
            player.seekTo(currentTime, true);
          }
          player.pauseVideo();
        }
      } catch (e) {}
    }
  }, [currentHadith?.id, player]);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      if (isPlaying && currentHadith) {
        BackgroundMode.enable({
          title: 'رواق السنة',
          text: currentHadith?.title || 'جاري تشغيل المقطع الصوتي...',
          subText: 'تشغيل في الخلفية',
          hidden: false,
          silent: false,
          disableWebViewOptimization: true,
          resume: true,
          allowClose: false,
        }).catch(() => {});
      } else {
        BackgroundMode.disable().catch(() => {});
      }
    }
  }, [isPlaying, currentHadith?.id, currentHadith?.title]);

  const [volume, setVolume] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showAudioSettings, setShowAudioSettings] = useState(false);
  const [isAudioExpanded, setIsAudioExpanded] = useState(false);
  const fabPressTimer = useRef<any>(null);
  const lastSavedTimeRef = useRef<number>(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dynamicVolumePages, setDynamicVolumePages] = useState<Record<number, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('dynamic_volume_pages') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const handler = (e: any) => {
      setDynamicVolumePages(prev => ({ ...prev, [e.detail.volumeId]: e.detail.numPages }));
    };
    window.addEventListener('volumePagesUpdated', handler);
    return () => window.removeEventListener('volumePagesUpdated', handler);
  }, []);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState<string>("0");
  const [playCount, setPlayCount] = useState(0);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isImmersiveMode, setIsImmersiveMode] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'sub_sahihain' | 'sub_zawaid' | 'sub_masaneed' | 'sub_sihah' | 'volume_hub' | 'viewer' | 'notes_index'>('dashboard');
  const [viewerMode, setViewerMode] = useState<'main' | 'gareeb'>('main');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('app_theme');
      if (savedTheme) return savedTheme === 'dark';
      return true; // Default to deep heritage dark theme
    }
    return true;
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('app_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('app_theme', 'light');
      }
    }
  }, [isDarkMode]);

  useEffect(() => {
    const saved = localStorage.getItem('savedHadiths');
    if (saved) setSavedHadiths(JSON.parse(saved));

    const savedMem = localStorage.getItem('memorization_pages');
    if (savedMem) {
      try { setMemorizedPages(JSON.parse(savedMem)); } catch (e) {}
    }

    const savedLogs = localStorage.getItem('memorization_logs');
    if (savedLogs) {
      try { setMemoLogs(JSON.parse(savedLogs)); } catch (e) {}
    }

    const savedReviews = localStorage.getItem('app_review_hadiths');
    if (savedReviews) {
      try { setReviewHadiths(JSON.parse(savedReviews)); } catch (e) {}
    }

    const streakStr = localStorage.getItem('app_streak_data');
    if (streakStr) {
      try {
        const parsed = JSON.parse(streakStr);
        setDailyStreak(parsed.streakCount || 0);
      } catch (e) {}
    }
    
    const loadData = async () => {
      setIsLoading(true);
      const data = await OLD_fetchAllHadiths();
      setHadithData(data);
      
      const bookmark = localStorage.getItem('bookmarkedHadithId');
      if (bookmark && data.length > 0) {
        setBookmarkedHadithId(bookmark);
        const bookmarkedHadith = data.find(h => h.id === bookmark);
        if (bookmarkedHadith) {
          setActiveVolume(bookmarkedHadith.volume);
          setCurrentHadith(bookmarkedHadith);
        }
      }
      setIsLoading(false);
    };
    
    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem('savedHadiths', JSON.stringify(savedHadiths));
  }, [savedHadiths]);

  useEffect(() => {
    localStorage.setItem('app_memorization_plans', JSON.stringify(memorizationPlans));
  }, [memorizationPlans]);

  useEffect(() => {
    localStorage.setItem('app_review_plan_state', JSON.stringify(reviewPlanState));
  }, [reviewPlanState]);

  useEffect(() => {
    if (bookmarkedHadithId) {
      localStorage.setItem('bookmarkedHadithId', bookmarkedHadithId);
    } else {
      if(typeof window !== 'undefined') localStorage.removeItem('bookmarkedHadithId');
    }
  }, [bookmarkedHadithId]);

  useEffect(() => {
    let interval: number;
    if (isPlaying && player) {
      interval = window.setInterval(async () => {
        try {
          const time = await player.getCurrentTime();
          setCurrentTime(time || 0);
          
          if (time && currentHadith) {
            // Case C: Throttle-save every 3 seconds to both localStorage and IndexedDB
            if (Math.abs(time - (lastSavedTimeRef.current || 0)) >= 3) {
              lastSavedTimeRef.current = time;
              saveAudioProgress(currentHadith.id, currentHadith.videoId, time);
              
              const currentPdfPage = typeof window !== 'undefined'
                ? Number(localStorage.getItem(`pdf_page_vol_${currentHadith.volume}`) || 1)
                : 1;

              persistSessionPosition({
                volumeId: currentHadith.volume,
                currentTrackId: currentHadith.id,
                savedAudioTime: Math.floor(time),
                savedPdfPage: currentPdfPage
              });
            }
          }

          if (isLoopingAB && loopB !== null && loopA !== null && time >= loopB) {
            player.seekTo(loopA, true);
          }
        } catch (e) {}
      }, 250);
    }
    return () => clearInterval(interval);
  }, [isPlaying, player, isLoopingAB, loopA, loopB, currentHadith, saveAudioProgress]);

  useEffect(() => {
    // Case C: Persistent save on pagehide and beforeunload
    const handleSaveOnUnload = () => {
      if (activeVolume) {
        const curTime = currentTime || 0;
        const curPage = typeof window !== 'undefined' 
          ? Number(localStorage.getItem(`pdf_page_vol_${activeVolume}`) || 1) 
          : 1;
        const curTrack = currentHadith?.id || (typeof window !== 'undefined' ? localStorage.getItem(`app_last_hadith_vol_${activeVolume}`) : '') || '';

        persistSessionPosition({
          volumeId: activeVolume,
          currentTrackId: curTrack,
          savedAudioTime: Math.floor(curTime),
          savedPdfPage: curPage
        });

        if (currentHadith && curTime > 0) {
          saveAudioProgress(currentHadith.id, currentHadith.videoId, curTime);
        }
      }
    };

    window.addEventListener('beforeunload', handleSaveOnUnload);
    window.addEventListener('pagehide', handleSaveOnUnload);
    return () => {
      window.removeEventListener('beforeunload', handleSaveOnUnload);
      window.removeEventListener('pagehide', handleSaveOnUnload);
    };
  }, [activeVolume, currentHadith, currentTime, saveAudioProgress]);

  useEffect(() => {
    if (player) {
      try {
        player.setPlaybackRate(playbackRate);
      } catch (e) {}
    }
    if (bgAudioRef.current) {
      try {
        bgAudioRef.current.playbackRate = playbackRate;
      } catch (e) {}
    }
  }, [playbackRate, player]);

  const onPlayerReady = (playerInstance: any) => {
    setPlayer(playerInstance);
    setIsPlaying(false);
    try {
      if (typeof playerInstance.pauseVideo === 'function') {
        playerInstance.pauseVideo();
      }
    } catch (e) {}
    const getDuration = async () => {
      try {
        const dur = await playerInstance.getDuration();
        setDuration(dur || 0);
      } catch (e) {}
    };
    getDuration();
    playerInstance.setVolume(volume);
    if (isMuted) playerInstance.mute();

    // Restore saved audio timestamp for the current track
    const savedTime = currentHadith
      ? (audioProgress[currentHadith.id] ?? audioProgress[currentHadith.videoId] ?? (savedSession?.trackId === currentHadith.id ? (savedSession.audioTimestamp ?? savedSession.audioTime ?? 0) : 0))
      : 0;
    if (savedTime > 0) {
      setCurrentTime(savedTime);
      try {
        playerInstance.seekTo(savedTime, true);
      } catch (e) {}
    }
  };

  const onPlayerStateChange = (state: number) => {
    // 1 = playing, 2 = paused, 0 = ended, 3 = buffering
    if (state === 1) {
      setIsPlaying(true); 
      intendedPlayState.current = true;
      
      if (bgAudioRef.current) {
        bgAudioRef.current.play().catch(() => {});
      }
      if (player) {
        const getDuration = async () => {
          try {
            const dur = await player.getDuration();
            setDuration(dur || 0);
          } catch (e) {}
        };
        getDuration();
      }
    } else if (state === 2) {
      // Auto-resume if YouTube paused during background / screen-off without user pausing!
      if (!isAppActiveRef.current && intendedPlayState.current && player) {
        setTimeout(() => {
          if (intendedPlayState.current && player && typeof player.playVideo === 'function') {
            player.playVideo();
          }
        }, 150);
        return;
      }

      setIsPlaying(false);
      intendedPlayState.current = false;

      if (currentHadith && player) {
        // User paused or stopped -> immediately record position
        try {
          player.getCurrentTime().then((t: number) => {
            if (typeof t === 'number') {
              saveAudioProgress(currentHadith.id, currentHadith.videoId, t);
            }
          }).catch(() => {});
        } catch (e) {}
      }
    }
  };

  const onPlayerEnd = () => {
    if (!player) return;
    if (currentHadith) {
      saveAudioProgress(currentHadith.id, currentHadith.videoId, 0);
    }
    if (isLoopingAB && loopA !== null) {
      player.seekTo(loopA, true);
      player.playVideo();
      return;
    }
    if (repeatMode === 'infinite') {
      player.seekTo(0);
      player.playVideo();
    } else {
      const maxPlays = parseInt(repeatMode, 10);
      if (maxPlays > 0 && playCount < maxPlays - 1) {
        setPlayCount(prev => prev + 1);
        player.seekTo(0);
        player.playVideo();
      } else {
        setPlayCount(0);
        playNextHadith();
      }
    }
  };

  const togglePlay = () => {
    if (isLocalAudioActive && localAudioRef.current) {
      if (isPlaying) {
        intendedPlayState.current = false;
        localAudioRef.current.pause();
        setIsPlaying(false);
        if (currentHadith) {
          saveAudioProgress(currentHadith.id, currentHadith.videoId, localAudioRef.current.currentTime);
        }
      } else {
        intendedPlayState.current = true;
        if (currentTime > 0 && Math.abs(localAudioRef.current.currentTime - currentTime) > 2) {
          localAudioRef.current.currentTime = currentTime;
        }
        localAudioRef.current.play().catch(() => {});
        setIsPlaying(true);
        if (bgAudioRef.current) bgAudioRef.current.play().catch(() => {});
      }
      return;
    }

    if (player) {
      if (isPlaying) {
        intendedPlayState.current = false;
        try { player.pauseVideo(); } catch (e) {}
        if (currentHadith) {
          player.getCurrentTime().then((time: number) => {
            if (typeof time === 'number') {
              saveAudioProgress(currentHadith.id, currentHadith.videoId, time);
            }
          }).catch(() => {});
        }
      } else {
        intendedPlayState.current = true;
        // If currentTime > 0 and player might be at 0, seek to currentTime before playing
        if (currentTime > 0) {
          try {
            player.getCurrentTime().then((t: number) => {
              if (typeof t === 'number' && Math.abs(t - currentTime) > 2) {
                player.seekTo(currentTime, true);
              }
            }).catch(() => {
              player.seekTo(currentTime, true);
            });
          } catch (e) {
            try { player.seekTo(currentTime, true); } catch (err) {}
          }
        }
        try { player.playVideo(); } catch (e) {}
        if (bgAudioRef.current) bgAudioRef.current.play().catch(() => {});
      }
    }
  };
  
  const seekForward = async () => {
    if (isLocalAudioActive && localAudioRef.current) {
      const cur = localAudioRef.current.currentTime || 0;
      const newTime = Math.min(cur + 10, duration);
      seekAudio(newTime);
      if (currentHadith) {
        saveAudioProgress(currentHadith.id, currentHadith.videoId, newTime);
      }
      return;
    }
    if (player) {
      const time = await player.getCurrentTime();
      const newTime = Math.min((time || 0) + 10, duration);
      seekAudio(newTime);
      if (currentHadith) {
        saveAudioProgress(currentHadith.id, currentHadith.videoId, newTime);
      }
    }
  };
  
  const seekBackward = async () => {
    if (isLocalAudioActive && localAudioRef.current) {
      const cur = localAudioRef.current.currentTime || 0;
      const newTime = Math.max(cur - 10, 0);
      seekAudio(newTime);
      if (currentHadith) {
        saveAudioProgress(currentHadith.id, currentHadith.videoId, newTime);
      }
      return;
    }
    if (player) {
      const time = await player.getCurrentTime();
      const newTime = Math.max((time || 0) - 10, 0);
      seekAudio(newTime);
      if (currentHadith) {
        saveAudioProgress(currentHadith.id, currentHadith.videoId, newTime);
      }
    }
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 1.75, 2, 0.75];
    const currentIdx = speeds.indexOf(playbackRate);
    const nextRate = speeds[(currentIdx + 1) % speeds.length];
    setPlaybackRate(nextRate);
    if (isLocalAudioActive && localAudioRef.current) {
      localAudioRef.current.playbackRate = nextRate;
    }
    if (player) {
      player.setPlaybackRate(nextRate);
    }
  };

  const cycleRepeat = () => {
    const repeatModes = ["0", "1", "3", "infinite"];
    const currentIdx = repeatModes.indexOf(repeatMode);
    const nextMode = repeatModes[(currentIdx + 1) % repeatModes.length];
    setRepeatMode(nextMode);
    setPlayCount(0);
  };

  const toggleMute = () => {
    if (player) {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseInt(e.target.value, 10);
    setVolume(vol);
    if (player) {
      player.setVolume(vol);
      if (vol > 0 && isMuted) {
        player.unMute();
        setIsMuted(false);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ltrPos = (e.clientX - rect.left) / rect.width;
    const seekTime = ltrPos * duration;
    seekAudio(seekTime);
    if (currentHadith) {
      saveAudioProgress(currentHadith.id, currentHadith.videoId, seekTime);
    }
  };


  const toggleReview = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setReviewHadiths(prev => {
      const newReviews = prev.includes(id) ? prev.filter(hId => hId !== id) : [...prev, id];
      localStorage.setItem('app_review_hadiths', JSON.stringify(newReviews));
      return newReviews;
    });
  };


  const togglePageMemorized = (volId: number, pageNum: number) => {
    setMemorizedPages(prev => {
      const volPages = prev[volId] || [];
      const isMemorized = volPages.includes(pageNum);
      const newVolPages = isMemorized ? volPages.filter(p => p !== pageNum) : [...volPages, pageNum];
      const newState = { ...prev, [volId]: newVolPages };
      localStorage.setItem('memorization_pages', JSON.stringify(newState));
      
      // Auto log if newly memorized
      if (!isMemorized) {
        const newLog = { 
          date: new Date().toISOString(), 
          volId: volId, 
          page: pageNum 
        };
        setMemoLogs(prevLogs => {
          const updatedLogs = [...prevLogs, newLog];
          localStorage.setItem('memorization_logs', JSON.stringify(updatedLogs));
          return updatedLogs;
        });
        
        const nowMs = Date.now();
        localStorage.setItem('app_last_memo_time', nowMs.toString());
        setLastMemoTime(nowMs);
      }
      
      return newState;
    });
  };

  const handleBatchMemorization = () => {
    if (batchEntryVolId === null || batchFromPage === '' || batchToPage === '') return;
    const from = Number(batchFromPage);
    const to = Number(batchToPage);
    if (isNaN(from) || isNaN(to) || from < 1 || to < from) {
      alert("الرجاء إدخال نطاق صفحات صحيح.");
      return;
    }

    setMemorizedPages(prev => {
      const volPages: number[] = prev[batchEntryVolId] || [];
      const newPages = new Set<number>(volPages);
      for (let p = from; p <= to; p++) {
        newPages.add(p);
      }
      const newVolPages = Array.from(newPages).sort((a: number, b: number) => a - b);
      const newState = { ...prev, [batchEntryVolId]: newVolPages };
      localStorage.setItem('memorization_pages', JSON.stringify(newState));
      return newState;
    });

    const newLog = {
      date: new Date().toISOString(),
      volId: batchEntryVolId,
      from,
      to
    };
    setMemoLogs(prevLogs => {
      const updatedLogs = [...prevLogs, newLog];
      localStorage.setItem('memorization_logs', JSON.stringify(updatedLogs));
      return updatedLogs;
    });

    const nowMs = Date.now();
    localStorage.setItem('app_last_memo_time', nowMs.toString());
    setLastMemoTime(nowMs);

    setBatchEntryVolId(null);
    setBatchFromPage('');
    setBatchToPage('');
  };

  const handleSaveMemo = () => {
    if (!memoFrom || !memoTo) return;
    const newLog = { 
      date: new Date().toISOString(), 
      volId: activeVolume, 
      from: parseInt(memoFrom), 
      to: parseInt(memoTo) 
    };
    
    const newLogs = [...memoLogs, newLog];
    setMemoLogs(newLogs);
    localStorage.setItem('memorization_logs', JSON.stringify(newLogs));
    
    const nowMs = Date.now();
    localStorage.setItem('app_last_memo_time', nowMs.toString());
    setLastMemoTime(nowMs);

    setShowMemoDialog(false);
    setMemoFrom('');
    setMemoTo('');
  };

  const lastPushedPayloadRef = useRef<string>('');
  const lastPulledDataRef = useRef<string>('');

  const isDifferent = (a: any, b: any) => JSON.stringify(a) !== JSON.stringify(b);

  // Push local state to cloud API
  const pushToCloud = async (customPin?: string, customAccount?: string, overrideBookmarks?: ThreeBookmarks, retryCount = 0) => {
    return; // Replaced by useCloudSync
  };

  // Pull cloud state to local
  const pullFromCloud = async () => {
    return; // Disabled
    if (!syncPin && !syncAccount) return;

    try {
      const res = await fetch('/api/sync/get', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: syncPin, email: syncAccount })
      });

      const json = await res.json();
      if (json.success && json.data) {
        const dataStr = JSON.stringify(json.data);
        if (lastPulledDataRef.current === dataStr) return;
        lastPulledDataRef.current = dataStr;

        if (json.data.memorizationPlans && isDifferent(memorizationPlans, json.data.memorizationPlans)) {
          setMemorizationPlans(json.data.memorizationPlans);
          localStorage.setItem('app_memorization_plans', JSON.stringify(json.data.memorizationPlans));
        }
        if (json.data.reviewPlanState && isDifferent(reviewPlanState, json.data.reviewPlanState)) {
          setReviewPlanState(json.data.reviewPlanState);
          localStorage.setItem('app_review_plan_state', JSON.stringify(json.data.reviewPlanState));
        }
        if (json.data.threeBookmarks && isDifferent(threeBookmarks, json.data.threeBookmarks)) {
          setThreeBookmarks(json.data.threeBookmarks);
          localStorage.setItem('app_three_bookmarks', JSON.stringify(json.data.threeBookmarks));
        }
        if (json.data.memorizedPages && isDifferent(memorizedPages, json.data.memorizedPages)) {
          setMemorizedPages(json.data.memorizedPages);
          localStorage.setItem('memorization_pages', JSON.stringify(json.data.memorizedPages));
        }
        if (json.data.memoLogs && isDifferent(memoLogs, json.data.memoLogs)) {
          setMemoLogs(json.data.memoLogs);
          localStorage.setItem('memorization_logs', JSON.stringify(json.data.memoLogs));
        }
        if (json.data.savedHadiths && isDifferent(savedHadiths, json.data.savedHadiths)) {
          setSavedHadiths(json.data.savedHadiths);
          localStorage.setItem('savedHadiths', JSON.stringify(json.data.savedHadiths));
        }
        if (json.data.reviewHadiths && isDifferent(reviewHadiths, json.data.reviewHadiths)) {
          setReviewHadiths(json.data.reviewHadiths);
          localStorage.setItem('app_review_hadiths', JSON.stringify(json.data.reviewHadiths));
        }
        if (json.data.audioBookmark !== undefined) {
          if (json.data.audioBookmark && isDifferent(audioBookmark, json.data.audioBookmark)) {
            setAudioBookmark(json.data.audioBookmark);
            localStorage.setItem('app_audio_bookmark', JSON.stringify(json.data.audioBookmark));
          } else if (!json.data.audioBookmark && audioBookmark) {
            setAudioBookmark(null);
            localStorage.removeItem('app_audio_bookmark');
          }
        }
        if (typeof json.data.dailyStreak === 'number' && json.data.dailyStreak !== dailyStreak) {
          setDailyStreak(json.data.dailyStreak);
        }
        if (json.data.userNotes && isDifferent(userNotes, json.data.userNotes)) {
          const notesArr = Array.isArray(json.data.userNotes) ? json.data.userNotes : [];
          setUserNotes(notesArr);
          localStorage.setItem('rawaq_user_notes', JSON.stringify(notesArr));
        }
      }
    } catch (err) {
      console.warn('Sync pull skipped (offline/error):', err);
    }
  };

  // Realtime Polling Interval
  useEffect(() => {
    if (!syncPin && !syncAccount) return;
    pullFromCloud();
    const interval = setInterval(() => {
      pullFromCloud();
    }, 6000);
    return () => clearInterval(interval);
  }, [syncPin, syncAccount]);

  // Dynamic Streak Calculation
  useEffect(() => {
    const validDates = new Set<string>();
    memoLogs.forEach(log => {
      if (log.page !== undefined) {
        if (memorizedPages[log.volId] && memorizedPages[log.volId].includes(log.page)) {
          validDates.add(new Date(log.date).toDateString());
        }
      } else {
        validDates.add(new Date(log.date).toDateString());
      }
    });

    const sortedDates = Array.from(validDates)
      .map(d => new Date(d))
      .sort((a, b) => b.getTime() - a.getTime());

    let current = 0;
    let best = 0;
    let hasToday = false;

    if (sortedDates.length > 0) {
      // best streak
      best = 1;
      let currentRun = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        const diff = Math.round((sortedDates[i-1].getTime() - sortedDates[i].getTime()) / (1000 * 3600 * 24));
        if (diff === 1) {
          currentRun++;
        } else if (diff > 1) {
          currentRun = 1;
        }
        if (currentRun > best) best = currentRun;
      }

      // current streak
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const latestDate = new Date(sortedDates[0]);
      latestDate.setHours(0, 0, 0, 0);

      if (latestDate.getTime() === today.getTime()) {
        hasToday = true;
        current = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i-1].getTime() - sortedDates[i].getTime()) / (1000 * 3600 * 24));
          if (diff === 1) current++;
          else break;
        }
      } else if (latestDate.getTime() === yesterday.getTime()) {
        current = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i-1].getTime() - sortedDates[i].getTime()) / (1000 * 3600 * 24));
          if (diff === 1) current++;
          else break;
        }
      }
    }
    
    setDailyStreak(current);
    setBestStreak(best);
    setHasTodayProgress(hasToday);
  }, [memoLogs, memorizedPages]);

  // Auto-push when memorization or logs change
  useEffect(() => {
    if (syncPin || syncAccount) {
      pushToCloud();
    }
  }, [memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths, audioBookmark, threeBookmarks, userNotes]);

  // Keyboard dismiss for Sync & Notification Modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        
      }
    };
    
    const handleNotesUpdate = () => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('rawaq_user_notes');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              setUserNotes(parsed);
            }
          } catch(e) {}
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('rawaq_notes_updated', handleNotesUpdate);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('rawaq_notes_updated', handleNotesUpdate);
    };
  }, [showAccountModal]);

  // Notification Helper Functions
  const sendNativeNotification = async (title: string, body: string) => {
    // 1. Always trigger in-app visual toast

    // 2. Try native browser / ServiceWorker notification
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            const reg = await navigator.serviceWorker.ready;
            if (reg && reg.showNotification) {
              reg.showNotification(title, {
                body,
                icon: '/icon2.png',
                badge: '/icon2.png',
                dir: 'rtl',
                lang: 'ar',
                tag: 'riwaq-daily-reminder'
              });
              return;
            }
          }
          const notif = new Notification(title, {
            body,
            icon: '/icon2.png',
            badge: '/icon2.png',
            dir: 'rtl',
            lang: 'ar',
            tag: 'riwaq-daily-reminder'
          });
          notif.onclick = () => {
            window.focus();
            notif.close();
          };
        } catch (e) {
          console.warn('Native notification call failed, in-app toast shown:', e);
        }
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setTestNotifMsg('المتصفح الحالي لا يدعم إشعارات النظام المباشرة، ويتم عرض التنبيهات البصرية داخل التطبيق.');
      sendNativeNotification('تنبيهات رواق السنة 🔔', 'تطبيق الإشعارات البصرية داخل المنصة مفعل وجاهز.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        localStorage.setItem('app_notifications_enabled', 'true');
        setNotificationsEnabled(true);
        sendNativeNotification(
          'تم تفعيل إشعارات الورد اليومي 🔔',
          'سيقوم رواق السنة بتذكيرك تلقائياً عند انقطاع الحفظ لمدة تزيد عن 24 ساعة.'
        );
        setTestNotifMsg('تم منح إذن الإشعارات وتفعيل التذكير بنجاح! 🔔');
      } else if (perm === 'denied') {
        setTestNotifMsg('تم رفض إذن الإشعارات في المتصفح. الإشعارات البصرية داخل التطبيق ستظل تعمل.');
        sendNativeNotification('تنبيهات رواق السنة 🔔', 'الإشعارات البصرية داخل المنصة مفعلة بنجاح.');
      }
    } catch (e) {
      console.error(e);
      sendNativeNotification('تنبيهات رواق السنة 🔔', 'تطبيق الإشعارات البصرية داخل المنصة مفعل وجاهز.');
    }
  };

  const handleTestNotification = () => {
    sendNativeNotification(
      'تحديث ورد الحفظ اليومي 📖',
      'اختبار التنبيه: رواق السنة جاهز لتذكيرك بورد الحفظ اليومي عند مرور 24 ساعة.'
    );
    setTestNotifMsg('تم إرسال إشعار التجربة بنجاح!');
  };

  const formatRelativeTimeArabic = (timestamp: number) => {
    if (!timestamp) return 'غير محدد';
    const diffMs = Date.now() - timestamp;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'الآن';
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays === 1) return 'منذ يوم واحد (أكثر من 24 ساعة)';
    return `منذ ${diffDays} أيام`;
  };

  // 24-Hour Inactivity Notification Check Effect
  useEffect(() => {
    const check24HourInactivity = () => {
      const now = Date.now();
      const savedVisit = localStorage.getItem('app_last_visit_time');
      const savedMemo = localStorage.getItem('app_last_memo_time');

      let visitDiffHours = 0;
      if (savedVisit) {
        visitDiffHours = (now - parseInt(savedVisit, 10)) / (1000 * 60 * 60);
      }

      let memoDiffHours = 0;
      if (savedMemo) {
        memoDiffHours = (now - parseInt(savedMemo, 10)) / (1000 * 60 * 60);
      }

      // Check if more than 24 hours passed since last visit or last memo
      const isOver24Hours = (savedVisit && visitDiffHours >= 24) || (savedMemo && memoDiffHours >= 24);

      if (isOver24Hours) {
        const isEnabled = localStorage.getItem('app_notifications_enabled') !== 'false';
        if (isEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          sendNativeNotification(
            'تذكير بورد الحفظ اليومي 📖',
            'لم تقم بفتح التطبيق لإتمام ورد الحفظ اليومي منذ أكثر من 24 ساعة! قال ﷺ: «تعاهدوا هذا القرآن...»'
          );
        }
      }

      // Update last visit timestamp
      localStorage.setItem('app_last_visit_time', now.toString());
      setLastVisitTime(now);
    };

    check24HourInactivity();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        check24HourInactivity();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    const interval = setInterval(check24HourInactivity, 30 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, [player]);

  // Handlers

  const handleSaveBookmark = (customTrack?: Hadith, customTime?: number) => {
    const track = customTrack || currentHadith;
    if (!track) return;
    const time = typeof customTime === 'number' ? customTime : currentTime;
    const bookmark = { 
      volId: track.volume || activeVolume, 
      hadithId: track.id, 
      timestamp: time,
      title: track.title
    };
    setAudioBookmark(bookmark);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_audio_bookmark', JSON.stringify(bookmark));
    }
    saveUserSession({
      bookId: bookmark.volId,
      trackId: bookmark.hadithId,
      audioTimestamp: bookmark.timestamp
    });
    setSyncMsg({ text: 'تم حفظ الفاصل الصوتي 📌', type: 'success' });
  };

  const handleSaveBookmarkSlot = (
    slot: 'hifz' | 'murajaa' | 'qiraa' | 'save' | 'review' | 'read',
    bookId: number,
    pdfPage: number,
    trackId?: string,
    hadithTitle?: string,
    audioTime?: number
  ) => {
    const timeFormatted = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const dateFormatted = formatArabicDateTime(new Date());

    const item: BookmarkSlotItem = {
      bookId,
      bookTitle: getVolumeName(bookId),
      pdfPage,
      page: pdfPage,
      trackId: trackId || '',
      audioTrackId: trackId || '',
      hadithTitle: hadithTitle || '',
      audioTime: audioTime || 0,
      savedAt: timeFormatted,
      updatedAt: dateFormatted
    };

    let slot1: 'hifz' | 'murajaa' | 'qiraa' = 'hifz';
    let slot2: 'save' | 'review' | 'read' = 'save';
    if (slot === 'hifz' || slot === 'save') { slot1 = 'hifz'; slot2 = 'save'; }
    else if (slot === 'murajaa' || slot === 'review') { slot1 = 'murajaa'; slot2 = 'review'; }
    else if (slot === 'qiraa' || slot === 'read') { slot1 = 'qiraa'; slot2 = 'read'; }

    const nextBookmarks = {
      ...threeBookmarks,
      [slot1]: item,
      [slot2]: item
    };

    setThreeBookmarks(nextBookmarks);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_three_bookmarks', JSON.stringify(nextBookmarks));
    }

    pushToCloud(undefined, undefined, nextBookmarks);
  };

  const handleDeleteBookmarkSlot = (slot: 'hifz' | 'murajaa' | 'qiraa' | 'save' | 'review' | 'read') => {
    let slot1: 'hifz' | 'murajaa' | 'qiraa' = 'hifz';
    let slot2: 'save' | 'review' | 'read' = 'save';
    if (slot === 'hifz' || slot === 'save') { slot1 = 'hifz'; slot2 = 'save'; }
    else if (slot === 'murajaa' || slot === 'review') { slot1 = 'murajaa'; slot2 = 'review'; }
    else if (slot === 'qiraa' || slot === 'read') { slot1 = 'qiraa'; slot2 = 'read'; }

    const nextBookmarks = {
      ...threeBookmarks,
      [slot1]: null,
      [slot2]: null
    };

    setThreeBookmarks(nextBookmarks);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_three_bookmarks', JSON.stringify(nextBookmarks));
    }

    pushToCloud(undefined, undefined, nextBookmarks);
  };

  const handleResumeReading = () => {
    setShowResumeModal(true);
  };

  const handleSelectResumeSlot = async (slotItem: BookmarkSlotItem) => {
    setShowResumeModal(false);

    const targetVol = Number(slotItem.bookId || 1);
    const targetPage = Number(slotItem.pdfPage || slotItem.page || 1);
    const targetTrackId = slotItem.trackId || slotItem.audioTrackId;
    const targetAudioTime = Number(slotItem.audioTime || 0);

    intendedPlayState.current = false;
    setIsPlaying(false);

    // 1. Open volume with preserved page and target track (Case B: NEVER jump to track default page)
    const tracks = await openVolume(targetVol, true, targetPage, targetTrackId);

    // 2. Set reader mode
    if (targetVol >= 11 && targetVol <= 16) {
      setViewerMode('gareeb');
    } else {
      setViewerMode('main');
    }

    // 3. Save session & persist to dual storage
    saveUserSession({
      bookId: targetVol,
      pdfPage: targetPage,
      trackId: targetTrackId,
      audioTimestamp: targetAudioTime
    });

    persistSessionPosition({
      volumeId: targetVol,
      currentTrackId: targetTrackId,
      savedAudioTime: targetAudioTime,
      savedPdfPage: targetPage
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('app_last_volume', String(targetVol));
      localStorage.setItem(`pdf_page_vol_${targetVol}`, String(targetPage));
      localStorage.setItem(`last_page_${targetVol}`, String(targetPage));
      if (targetTrackId) {
        localStorage.setItem(`app_last_hadith_vol_${targetVol}`, targetTrackId);
      }
      // Force PDF viewer to exact saved position
      window.dispatchEvent(new CustomEvent('app_jump_to_page', { detail: { page: targetPage } }));
    }

    // 4. Select the track from loaded tracks
    if (targetTrackId && tracks.length > 0) {
      const found = tracks.find(h => h.id === targetTrackId);
      if (found) {
        setCurrentHadith(found);
      }
    }

    // 5. Seek audio to savedAudioTime and stay strictly paused
    setCurrentTime(targetAudioTime);
    if (player) {
      try {
        player.pauseVideo();
        if (targetAudioTime > 0) {
          player.seekTo(targetAudioTime, true);
        }
      } catch (e) {}
    }

    setActiveView('viewer');
  };

  const handleResumeLastSession = async () => {
    let sessionToResume: any = (savedSession && savedSession.bookId) ? savedSession : null;

    if (!sessionToResume) {
      const recovered = await recoverSessionPosition();
      if (recovered && recovered.volumeId) {
        sessionToResume = {
          bookId: recovered.volumeId,
          pdfPage: recovered.savedPdfPage,
          trackId: recovered.currentTrackId,
          audioTimestamp: recovered.savedAudioTime
        };
      }
    }

    if (!sessionToResume && threeBookmarks.hifz) {
      sessionToResume = {
        bookId: threeBookmarks.hifz.bookId,
        pdfPage: threeBookmarks.hifz.pdfPage,
        trackId: threeBookmarks.hifz.trackId || threeBookmarks.hifz.audioTrackId,
        audioTimestamp: threeBookmarks.hifz.audioTime
      };
    }

    if (!sessionToResume || !sessionToResume.bookId) {
      await openVolume(1);
      return;
    }

    await handleSelectResumeSlot({
      bookId: Number(sessionToResume.bookId),
      bookTitle: getVolumeName(Number(sessionToResume.bookId)),
      pdfPage: sessionToResume.pdfPage || 1,
      trackId: sessionToResume.trackId,
      audioTime: sessionToResume.audioTimestamp ?? sessionToResume.audioTime ?? 0
    });
  };

  const handleRemoveBookmark = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setAudioBookmark(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('app_audio_bookmark');
      localStorage.removeItem('bookmarkedHadithId');
    }
    setSyncMsg({ text: 'تم حذف الفاصل الصوتي بنجاح', type: 'info' });
  };

  const handleDeleteSavedSession = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSavedSession(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user_last_session');
      localStorage.removeItem('last_user_session');
      localStorage.removeItem('app_session_position');
    }
    setSyncMsg({ text: 'تم حذف الموضع الأخير بنجاح', type: 'info' });
  };
  
  const handleSetLoopA = () => {
    setLoopA(currentTime);
    if (loopB !== null && currentTime >= loopB) {
      setLoopB(null);
      setIsLoopingAB(false);
    }
  };
  
  const handleSetLoopB = () => {
    if (loopA !== null && currentTime <= loopA) {
      setLoopB(loopA);
      setLoopA(currentTime);
    } else {
      setLoopB(currentTime);
    }
    setIsLoopingAB(true);
    if (player && loopA !== null && currentTime >= (loopB || currentTime)) {
      player.seekTo(loopA, true);
    }
  };

  const toggleLoopAB = () => {
    if (loopA === null && loopB === null) {
      setLoopA(currentTime);
      return;
    }
    if (loopA !== null && loopB === null) {
      handleSetLoopB();
      return;
    }
    const nextState = !isLoopingAB;
    setIsLoopingAB(nextState);
    if (nextState && player && loopA !== null) {
      if (currentTime < loopA || (loopB !== null && currentTime >= loopB)) {
        player.seekTo(loopA, true);
      }
    }
  };
  
  const handleClearLoop = () => {
    setLoopA(null);
    setLoopB(null);
    setIsLoopingAB(false);
  };
  
  const handleGeneratePin = async () => {
    setIsSyncing(true);
    setSyncMsg({ text: 'جاري إنشاء رمز الربط السحابي...', type: 'info' });
    try {
      const payload = { memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths, audioBookmark, userNotes };
      const res = await fetch('/api/sync/generate-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initialData: payload })
      });
      const json = await res.json();
      if (json.success && json.pin) {
        setSyncPin(json.pin);
        localStorage.setItem('app_sync_pin', json.pin);
        setSyncMsg({ text: `تم توليد رمز المزامنة: ${json.pin} بنجاح!`, type: 'success' });
      } else {
        setSyncMsg({ text: 'فشل توليد الرمز. حاول مرة أخرى.', type: 'error' });
      }
    } catch (e) {
      setSyncMsg({ text: 'تعذر الاتصال بالسحابة حالياً.', type: 'error' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnectPin = async () => {
    if (!inputPin.trim() || inputPin.trim().length !== 6) {
      setSyncMsg({ text: 'يرجى إدخال رمز مكون من 6 أرقام', type: 'error' });
      return;
    }
    const cleanPin = inputPin.trim();
    setIsSyncing(true);
    setSyncMsg({ text: 'جاري جلب وربط البيانات مع الرمز...', type: 'info' });
    try {
      const payload = { memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths, audioBookmark, userNotes };
      const res = await fetch('/api/sync/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: cleanPin, data: payload })
      });
      const json = await res.json();
      if (json.success) {
        setSyncPin(cleanPin);
        localStorage.setItem('app_sync_pin', cleanPin);
        if (json.data) {
          if (json.data.memorizedPages) setMemorizedPages(json.data.memorizedPages);
          if (json.data.memoLogs) setMemoLogs(json.data.memoLogs);
          if (json.data.savedHadiths) setSavedHadiths(json.data.savedHadiths);
          if (json.data.reviewHadiths) setReviewHadiths(json.data.reviewHadiths);
          if (json.data.audioBookmark !== undefined) {
            if (json.data.audioBookmark) {
              setAudioBookmark(json.data.audioBookmark);
              localStorage.setItem('app_audio_bookmark', JSON.stringify(json.data.audioBookmark));
            } else {
              setAudioBookmark(null);
              localStorage.removeItem('app_audio_bookmark');
            }
          }
          if (typeof json.data.dailyStreak === 'number') setDailyStreak(json.data.dailyStreak);
          if (json.data.userNotes) {
            setUserNotes(json.data.userNotes);
            localStorage.setItem('rawaq_user_notes', JSON.stringify(json.data.userNotes));
          }
        }
        setSyncMsg({ text: `تم الربط والمزامنة بنجاح 🟢`, type: 'success' });
        setInputPin('');
        // Close modal automatically after 1 second
        setTimeout(() => {
          setShowAccountModal(false);
          setSyncMsg(null);
        }, 1500);
      } else {
        setSyncMsg({ text: json.message || 'الرمز غير صحيح أو غير موجود.', type: 'error' });
      }
    } catch (e) {
      setSyncMsg({ text: 'حدث خطأ أثناء الاتصال.', type: 'error' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAccountSync = async () => {
    if (!inputEmail.trim() || !inputPassword.trim()) {
      setSyncMsg({ text: 'يرجى إدخال البريد الإلكتروني وكلمة المرور', type: 'error' });
      return;
    }
    setIsSyncing(true);
    setSyncMsg({ text: 'جاري تسجيل الدخول ومزامنة الحساب...', type: 'info' });
    try {
      const payload = { memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths, audioBookmark, userNotes };
      const res = await fetch('/api/sync/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inputEmail.trim(), password: inputPassword.trim(), data: payload })
      });
      const json = await res.json();
      if (json.success && json.email) {
        setSyncAccount(json.email);
        localStorage.setItem('app_sync_account', json.email);
        if (json.data) {
          if (json.data.memorizedPages) setMemorizedPages(json.data.memorizedPages);
          if (json.data.memoLogs) setMemoLogs(json.data.memoLogs);
          if (json.data.savedHadiths) setSavedHadiths(json.data.savedHadiths);
          if (json.data.reviewHadiths) setReviewHadiths(json.data.reviewHadiths);
          if (json.data.audioBookmark !== undefined) {
            if (json.data.audioBookmark) {
              setAudioBookmark(json.data.audioBookmark);
              localStorage.setItem('app_audio_bookmark', JSON.stringify(json.data.audioBookmark));
            } else {
              setAudioBookmark(null);
              localStorage.removeItem('app_audio_bookmark');
            }
          }
          if (typeof json.data.dailyStreak === 'number') setDailyStreak(json.data.dailyStreak);
          if (json.data.userNotes) {
            setUserNotes(json.data.userNotes);
            localStorage.setItem('rawaq_user_notes', JSON.stringify(json.data.userNotes));
          }
        }
        setSyncMsg({ text: `تمت المزامنة بنجاح وحفظ الإنجاز على الحساب! 🟢`, type: 'success' });
        setInputEmail('');
        setInputPassword('');
        // Close modal automatically after 1 second
        setTimeout(() => {
          setShowAccountModal(false);
          setSyncMsg(null);
        }, 1500);
      } else {
        setSyncMsg({ text: json.message || 'فشل تسجيل الدخول بالحساب.', type: 'error' });
      }
    } catch (e) {
      setSyncMsg({ text: 'تعذر الاتصال بالسحابة.', type: 'error' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnectSync = () => {
    setSyncPin('');
    setSyncAccount('');
    localStorage.removeItem('app_sync_pin');
    localStorage.removeItem('app_sync_account');
    setSyncMsg({ text: 'تم إلغاء ربط المزامنة السحابية من هذا الجهاز.', type: 'info' });
  };

  const toggleSaved = () => {
    if (!currentHadith) return;
    if (savedHadiths.includes(currentHadith.id)) {
      setSavedHadiths(prev => prev.filter(id => id !== currentHadith.id));
    } else {
      setSavedHadiths(prev => [...prev, currentHadith.id]);
    }
  };

  const toggleBookmark = () => {
    if (!currentHadith) return;
    if (bookmarkedHadithId === currentHadith.id) {
      setBookmarkedHadithId(null);
    } else {
      setBookmarkedHadithId(currentHadith.id);
    }
  };

  const getShortVolumeName = (volId: number) => {
    if (volId >= 61 && volId <= 64) {
      const sihah: Record<number, string> = {
        61: 'صحيح ابن خزيمة',
        62: 'صحيح ابن حبان',
        63: 'مستدرك الحاكم',
        64: 'معاجم الطبراني'
      };
      return sihah[volId] || `الصحاح (${volId - 60})`;
    }
    if (volId >= 51 && volId <= 55) {
      const masaneed: Record<number, string> = {
        51: 'مسند أحمد',
        52: 'ابن أبي شيبة',
        53: 'إسحاق بن راهويه',
        54: 'مسند البزار',
        55: 'مسند أبي يعلى'
      };
      return masaneed[volId] || `المسانيد (${volId - 50})`;
    }
    if (volId >= 41 && volId <= 43) {
      const mukhtasarNames: Record<number, string> = {
        41: 'الجمع بين الصحيحين • المجلد الأول',
        42: 'الجمع بين الصحيحين • المجلد الثاني',
        43: 'الجمع بين الصحيحين • المجلد الثالث'
      };
      return mukhtasarNames[volId] || `الجمع بين الصحيحين (${volId - 40})`;
    }
    if (volId >= 31 && volId <= 35) {
      const ishbiliNames: Record<number, string> = {
        31: 'الجمع للإشبيلي • المجلد الأول',
        32: 'الجمع للإشبيلي • المجلد الثاني',
        33: 'الجمع للإشبيلي • المجلد الثالث',
        34: 'الإشبيلي • مفردات البخاري',
        35: 'الإشبيلي • مفردات مسلم'
      };
      return ishbiliNames[volId] || `الإشبيلي (${volId - 30})`;
    }
    if (volId >= 21 && volId <= 26) {
      const sunan: Record<number, string> = {
        21: 'زوائد سنن أبي داود (1)',
        22: 'زوائد سنن أبي داود (2)',
        23: 'زوائد سنن الترمذي',
        24: 'زوائد سنن النسائي',
        25: 'زوائد سنن ابن ماجه',
        26: 'زوائد سنن الدارمي'
      };
      return sunan[volId] || `زوائد السنن (${volId - 20})`;
    }
    const yahyaNames: Record<number, string> = {
      1: 'الشيخ يحيى • المجلد الأول',
      2: 'الشيخ يحيى • المجلد الثاني',
      3: 'الشيخ يحيى • المجلد الثالث',
      4: 'الشيخ يحيى • المجلد الرابع',
      5: 'الشيخ يحيى • المجلد الخامس',
      6: 'الشيخ يحيى • المجلد السادس'
    };
    return yahyaNames[volId] || `الشيخ يحيى (${((volId - 1) % 6) + 1})`;
  };

  const getVolDisplayLabel = (vol: any) => {
    if (vol.shortName) return vol.shortName;
    if (vol.id >= 41 && vol.id <= 43) {
      const map: Record<number, string> = {
        41: 'المجلد الأول',
        42: 'المجلد الثاني',
        43: 'المجلد الثالث'
      };
      return map[vol.id] || vol.name;
    }
    if (vol.id >= 31 && vol.id <= 35) {
      const map: Record<number, string> = {
        31: 'المتفق عليه (1)',
        32: 'المتفق عليه (2)',
        33: 'المتفق عليه (3)',
        34: 'مفردات البخاري',
        35: 'مفردات مسلم'
      };
      return map[vol.id] || vol.name;
    }
    if (vol.id >= 21 && vol.id <= 26) {
      const map: Record<number, string> = {
        21: 'سنن أبي داود (1)',
        22: 'سنن أبي داود (2)',
        23: 'سنن الترمذي',
        24: 'سنن النسائي',
        25: 'سنن ابن ماجه',
        26: 'سنن الدارمي'
      };
      return map[vol.id] || vol.name;
    }
    return vol.name;
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  
  const volumeHadiths = hadithData.filter(h => 
    h.volume === activeVolume && 
    (h.title.toLowerCase().includes(searchQuery.toLowerCase()) || h.id.includes(searchQuery))
  );

  const isCurrentSaved = currentHadith ? savedHadiths.includes(currentHadith.id) : false;
  const isCurrentBookmarked = currentHadith ? bookmarkedHadithId === currentHadith.id : false;
  
  useEffect(() => {
    setPlayCount(0);
  }, [currentHadith]);

  const toggleImmersiveMode = () => setIsImmersiveMode(!isImmersiveMode);

  const handleJumpToNote = async (volId: number, page: number) => {
    if (activeVolume !== volId) {
      await openVolume(volId);
    } else {
      // If already on the same volume, just switch to viewer and stop audio if needed
      setIsSidebarOpen(false);
    }
    
    // Force the PDF viewer to pick up the requested page
    localStorage.setItem(`pdf_page_vol_${volId}`, page.toString());
    setViewerMode('main');
    setActiveView('viewer');
    
    // Dispatch custom event to tell PdfViewer to navigate to that page if it's already mounted
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('app_jump_to_page', { detail: { page } }));
    }, 100);
  };

  const openVolume = async (
    volId: number, 
    closeDrawer: boolean = true, 
    preservePage?: number, 
    preferredTrackId?: string
  ): Promise<Hadith[]> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const { isDownloaded } = await import('./lib/pdfCache');
      const url = resolvePdfSrc(volId);
      const downloaded = await isDownloaded(url);
      if (!downloaded) {
        alert('الكتاب غير متاح أوفلاين، يرجى الاتصال بالإنترنت أولاً لتحميله');
        return [];
      }
    }

    setActiveVolume(volId);
    
    // Automatically match the category
    if (volId >= 61 && volId <= 64) {
      setDrawerCategory('sihah');
    } else if (volId >= 51 && volId <= 55) {
      setDrawerCategory('masaneed');
    } else if (volId >= 41 && volId <= 43) {
      setDrawerCategory('mukhtasar');
    } else if (volId >= 31 && volId <= 35) {
      setDrawerCategory('ishbili');
    } else if (volId >= 21 && volId <= 26) {
      setDrawerCategory('zawaid');
    } else {
      setDrawerCategory('yahya');
    }
    
    setLoopA(null);
    setLoopB(null);
    setIsLoopingAB(false);
    setCurrentTime(0);
    setIsPlaying(false);
    intendedPlayState.current = false;
    if (player) {
      try {
        player.pauseVideo();
      } catch (e) {}
    }
    
    if (closeDrawer) {
      setIsSidebarOpen(false);
    }

    // 1. إعادة ضبط الصوتيات والنص فوراً لمنع تداخل المجلد السابق
    setCurrentHadith(null);

    // 2. Load explicitly
    const tracks = await loadBookContentAndAudio(volId);
    
    if (tracks.length > 0) {
      setHadithData(prev => {
        return [...prev.filter(h => h.volume !== volId), ...tracks];
      });

      // Smart audio memory per volume
      const savedHadithId = preferredTrackId || (typeof window !== 'undefined' ? localStorage.getItem(`app_last_hadith_vol_${volId}`) : null);
      let targetHadith = null;
      if (savedHadithId) {
        targetHadith = tracks.find(h => h.id === savedHadithId);
      }
      if (!targetHadith) {
        targetHadith = tracks[0];
      }
      setCurrentHadith(targetHadith);

      const targetPageToPersist = preservePage || (typeof window !== 'undefined' ? Number(localStorage.getItem(`pdf_page_vol_${volId}`) || 1) : 1);

      saveUserSession({
        bookId: volId,
        pdfPage: targetPageToPersist,
        trackId: targetHadith?.id
      });
      persistSessionPosition({
        volumeId: volId,
        currentTrackId: targetHadith?.id,
        savedAudioTime: 0,
        savedPdfPage: targetPageToPersist
      });
    } else {
      setCurrentHadith(null);
      saveUserSession({
        bookId: volId,
        pdfPage: preservePage || 1
      });
    }

    // CRITICAL: If preservePage is specified, jump to it without touching audio track defaults
    if (preservePage && preservePage > 0) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`pdf_page_vol_${volId}`, String(preservePage));
        localStorage.setItem(`last_page_${volId}`, String(preservePage));
        window.dispatchEvent(new CustomEvent('app_jump_to_page', { detail: { page: preservePage } }));
      }
    }

    setViewerMode('main');
    setActiveView('viewer');
    return tracks;
  };

  const openMainPdf = () => {
    setViewerMode('main');
    setActiveView('viewer');
    
    // Always select first hadith of volume if none selected so audio player has a track
    if (!currentHadith || currentHadith.volume !== activeVolume) {
      const volHadiths = hadithData.filter(h => h.volume === activeVolume);
      if (volHadiths.length > 0) {
        setCurrentHadith(volHadiths[0]);
              }
    }
    if (player) {
      try {
        player.pauseVideo();
      } catch (e) {}
    }
  };
  
  const openGareebPdf = () => {
    setViewerMode('gareeb');
    setActiveView('viewer');
    
    // Always select first hadith of volume if none selected so audio player has a track
    if (!currentHadith || currentHadith.volume !== activeVolume) {
      const volHadiths = hadithData.filter(h => h.volume === activeVolume);
      if (volHadiths.length > 0) {
        setCurrentHadith(volHadiths[0]);
              }
    }
    if (player) {
      try {
        player.pauseVideo();
      } catch (e) {}
    }
  };

  const selectHadith = async (hadith: Hadith, isExplicitIndexClick: boolean = false) => {
    setCurrentHadith(hadith);
    if (typeof window !== 'undefined' && hadith) {
      localStorage.setItem(`app_last_hadith_vol_${hadith.volume}`, hadith.id);
    }
    setIsSidebarOpen(false);
    setActiveView('viewer');

    const volId = hadith.volume || activeVolume;
    const tId = hadith.trackId || hadith.id;
    const filePath = `audio_offline/${volId}/track_${tId}.mp3`;
    const fileExists = await checkLocalFile(filePath);

    if (isExplicitIndexClick) {
      // =========================================================================
      // Case A: Explicit User Selection from the Audio Index (انتقال لمرة واحدة)
      // 1. Load the selected audio track URL (local offline or online)
      // 2. IMMEDIATELY set the PDF viewer page to track.pdfPage
      // 3. Start playing from second 0 (or start time)
      // 4. Yield page-turning control entirely to the reader's swipe gestures
      // =========================================================================
      const targetPage = hadith.pdfPage || hadith.page || getMukhtasarTrackPdfPage(hadith.volume, hadith.id || hadith.videoId);
      if (targetPage && targetPage > 0) {
        if (typeof window !== 'undefined') {
          localStorage.setItem(`pdf_page_vol_${hadith.volume}`, String(targetPage));
          localStorage.setItem(`last_page_${hadith.volume}`, String(targetPage));
          window.dispatchEvent(new CustomEvent('app_jump_to_page', { detail: { page: targetPage } }));
        }
      }

      setCurrentTime(0);
      setLoopA(null);
      setLoopB(null);
      setIsLoopingAB(false);
      setIsPlaying(true);
      intendedPlayState.current = true;

      if (fileExists && localAudioRef.current) {
        setIsLocalAudioActive(true);
        if (player && typeof player.pauseVideo === 'function') {
          try { player.pauseVideo(); } catch (e) {}
        }
        let srcUri = '';
        if (Capacitor.isNativePlatform()) {
          const fileUri = await Filesystem.getUri({ path: filePath, directory: Directory.Data });
          srcUri = Capacitor.convertFileSrc(fileUri.uri);
        } else {
          srcUri = (await getLocalAudioPlaybackUri(filePath)) || '';
        }
        localAudioRef.current.src = srcUri;
        localAudioRef.current.currentTime = 0;
        localAudioRef.current.play().catch(() => {});
      } else {
        setIsLocalAudioActive(false);
        if (localAudioRef.current) localAudioRef.current.pause();

        if (player) {
          try {
            if (typeof player.loadVideoById === 'function') {
              player.loadVideoById({ videoId: hadith.videoId, startSeconds: 0 });
            } else {
              player.seekTo(0, true);
              player.playVideo();
            }
          } catch (e) {}
        }
      }

      if (bgAudioRef.current) {
        bgAudioRef.current.play().catch(() => {});
      }

      saveUserSession({
        bookId: hadith.volume,
        pdfPage: targetPage || undefined,
        trackId: hadith.id,
        audioTimestamp: 0
      });
      persistSessionPosition({
        volumeId: hadith.volume,
        currentTrackId: hadith.id,
        savedAudioTime: 0,
        savedPdfPage: targetPage || 1
      });
    } else {
      // =========================================================================
      // Case B: Background / Resumption logic without explicit jump
      // =========================================================================
      setIsPlaying(false);
      intendedPlayState.current = false;
      const savedTime = audioProgress[hadith.id] ?? audioProgress[hadith.videoId] ?? (savedSession?.trackId === hadith.id ? (savedSession.audioTimestamp ?? savedSession.audioTime ?? 0) : 0);
      setCurrentTime(savedTime || 0);
      setLoopA(null);
      setLoopB(null);
      setIsLoopingAB(false);

      if (fileExists && localAudioRef.current) {
        setIsLocalAudioActive(true);
        let srcUri = '';
        if (Capacitor.isNativePlatform()) {
          const fileUri = await Filesystem.getUri({ path: filePath, directory: Directory.Data });
          srcUri = Capacitor.convertFileSrc(fileUri.uri);
        } else {
          srcUri = (await getLocalAudioPlaybackUri(filePath)) || '';
        }
        localAudioRef.current.src = srcUri;
        if (savedTime > 0) {
          localAudioRef.current.currentTime = savedTime;
        }
        localAudioRef.current.pause();
      } else {
        setIsLocalAudioActive(false);
        if (player) {
          try {
            player.pauseVideo();
            if (savedTime > 0) {
              player.seekTo(savedTime, true);
            }
          } catch (e) {}
        }
      }

      saveUserSession({
        bookId: hadith.volume,
        trackId: hadith.id,
        audioTimestamp: savedTime || 0
      });
    }
  };
  
  const playNextHadith = () => {
    if (!currentHadith) return;
    const idx = volumeHadiths.findIndex(h => h.id === currentHadith.id);
    if (idx !== -1 && idx < volumeHadiths.length - 1) {
      selectHadith(volumeHadiths[idx + 1], true);
    }
  };

  const playPrevHadith = () => {
    if (!currentHadith) return;
    const idx = volumeHadiths.findIndex(h => h.id === currentHadith.id);
    if (idx !== -1 && idx > 0) {
      selectHadith(volumeHadiths[idx - 1], true);
    }
  };

  // Media Session Helpers and Handlers
  const getMediaSessionInfo = () => {
    const title = currentHadith?.title || 'المتفق عليه';
    let artist = 'الجمع بين الصحيحين';

    if (activeVolume >= 11 && activeVolume <= 16) {
      artist = 'زوائد السنن على الصحيحين';
    } else if (activeVolume >= 21 && activeVolume <= 26) {
      artist = 'زوائد المسانيد على الكتب الستة';
    } else if (activeVolume >= 31 && activeVolume <= 36) {
      artist = 'زوائد الصحاح والمعاجم';
    } else if (selectedHadithBook === 'ishbili' || selectedHadithBook === 'mukhtasar') {
      artist = 'الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي';
    } else if (selectedHadithBook === 'yahya') {
      artist = 'الجمع بين الصحيحين — الشيخ يحيى اليحيى';
    }

    return { title, artist, album: 'منصة رواق السنة' };
  };

  const mediaHandlersRef = useRef({
    play: () => {},
    pause: () => {},
    seekBackward: () => {},
    seekForward: () => {},
    playPrev: () => {},
    playNext: () => {},
  });

  useEffect(() => {
    mediaHandlersRef.current = {
      play: () => {
        if (player) {
          try { player.playVideo(); } catch (e) {}
        }
        setIsPlaying(true);
        if (bgAudioRef.current) {
          bgAudioRef.current.play().catch(() => {});
        }
      },
      pause: () => {
        if (player) {
          try { player.pauseVideo(); } catch (e) {}
        }
        setIsPlaying(false);
        if (bgAudioRef.current) {
          // Keep background audio active to maintain media session
        }
      },
      seekBackward: () => {
        seekBackward();
      },
      seekForward: () => {
        seekForward();
      },
      playPrev: () => {
        playPrevHadith();
      },
      playNext: () => {
        playNextHadith();
      },
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    const { title, artist, album } = getMediaSessionInfo();

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'المتفق عليه',
        artist: artist || 'الجمع بين الصحيحين',
        album: album || 'منصة رواق السنة',
        artwork: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon2-pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon2-pwa.png', sizes: '512x512', type: 'image/png' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => mediaHandlersRef.current.play());
      navigator.mediaSession.setActionHandler('pause', () => mediaHandlersRef.current.pause());
      navigator.mediaSession.setActionHandler('seekbackward', () => mediaHandlersRef.current.seekBackward());
      navigator.mediaSession.setActionHandler('seekforward', () => mediaHandlersRef.current.seekForward());
      navigator.mediaSession.setActionHandler('previoustrack', () => mediaHandlersRef.current.playPrev());
      navigator.mediaSession.setActionHandler('nexttrack', () => mediaHandlersRef.current.playNext());

      try {
        navigator.mediaSession.setActionHandler('seekto', (details) => {
          if (details.seekTime !== undefined && player) {
            try {
              player.seekTo(details.seekTime, true);
              setCurrentTime(details.seekTime);
            } catch (e) {}
          }
        });
      } catch (e) {}
    } catch (err) {
      console.warn('MediaSession metadata configuration error:', err);
    }
  }, [currentHadith, activeVolume, selectedHadithBook]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

      if ('setPositionState' in navigator.mediaSession && duration && duration > 0 && !isNaN(duration)) {
        try {
          const safePos = Math.min(Math.max(0, currentTime || 0), duration);
          navigator.mediaSession.setPositionState({
            duration: duration,
            playbackRate: playbackRate || 1.0,
            position: safePos
          });
        } catch (e) {}
      }
    } catch (err) {
      console.warn('MediaSession state configuration error:', err);
    }
  }, [isPlaying, duration, currentTime, playbackRate]);

  if (authLoading) {
    return <div className="min-h-screen bg-[#0A0A0A] text-emerald-400 flex items-center justify-center font-bold text-xl">جاري التحميل...</div>;
  }
  
  if (!currentUser || !currentUser.emailVerified) {
    return <AuthScreen />;
  }

  return (
    <div className="flex flex-col w-full h-[100dvh] bg-transparent text-slate-800 dark:text-gray-100 overflow-hidden font-sans" dir="rtl">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-80 md:w-96 bg-white dark:bg-[#0F0F0F] border-l border-slate-200 dark:border-white/10 transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div 
          className="flex items-center justify-between px-4 pb-3.5 border-b border-slate-200 dark:border-white/10 shrink-0 bg-white dark:bg-[#141414] shadow-xs"
          style={{
            paddingTop: 'max(0.875rem, calc(env(safe-area-inset-top, 0px) + 0.625rem))'
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-cairo font-bold text-slate-800 dark:text-slate-100 tracking-normal">
                الفهرس الصوتي
              </h2>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-gray-400 transition-colors cursor-pointer"
            title="إغلاق الفهرس"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Section Collapsible Bar */}
        <div 
          onClick={() => setIsNavSectionCollapsed(prev => !prev)}
          className="flex items-center justify-between px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-[#141820] dark:hover:bg-[#1c2430] border-b border-slate-200 dark:border-white/10 cursor-pointer transition-all select-none shrink-0"
          title={isNavSectionCollapsed ? "إظهار خيارات التنقل بين المجلدات والمصنفات" : "طي قسم التنقلات للأعلى لتوسيع قائمة الفهرس"}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-amiri font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
              {drawerCategory === 'ishbili' ? 'الإشبيلي (5)' : drawerCategory === 'mukhtasar' ? 'الإشبيلي (3)' : drawerCategory === 'yahya' ? 'الشيخ يحيى (6)' : 'زوائد السنن (6)'}
            </span>
            <span className="text-slate-400 dark:text-gray-500 text-xs shrink-0">•</span>
            <span className="text-xs font-amiri font-bold text-slate-700 dark:text-slate-300 truncate">
              {getShortVolumeName(activeVolume)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-white/5 border border-slate-200/90 dark:border-white/10 rounded-lg px-2 py-0.5 shadow-2xs">
            <span className="text-[11px] font-amiri font-bold">
              {isNavSectionCollapsed ? 'تغيير المجلد' : 'طي للأعلى'}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isNavSectionCollapsed ? '' : 'rotate-180'}`} />
          </div>
        </div>

        {/* Collapsible Selectors (Category + Volumes) */}
        {!isNavSectionCollapsed && (
          <div className="shrink-0 transition-all duration-300">
            {/* Category Selector Tabs */}
            <div className="p-2.5 bg-slate-50 dark:bg-[#141414] border-b border-slate-200 dark:border-white/10">
              <div className="text-[11px] font-amiri font-bold text-slate-500 dark:text-gray-400 mb-1.5 px-1">المصنّف:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs font-amiri font-bold">
                <button
                  onClick={() => {
                    setDrawerCategory('ishbili');
                    if (activeVolume < 31 || activeVolume > 35) openVolume(31, false);
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-center transition-all cursor-pointer truncate ${
                    drawerCategory === 'ishbili'
                      ? 'bg-[#1c4b38] text-white shadow-sm ring-1 ring-emerald-400/30'
                      : 'bg-slate-200/70 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400'
                  }`}
                >
                  الإشبيلي (5)
                </button>
                <button
                  onClick={() => {
                    setDrawerCategory('mukhtasar');
                    if (activeVolume < 41 || activeVolume > 43) openVolume(41, false);
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-center transition-all cursor-pointer truncate ${
                    drawerCategory === 'mukhtasar'
                      ? 'bg-[#1c4b38] text-white shadow-sm ring-1 ring-emerald-400/30'
                      : 'bg-slate-200/70 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400'
                  }`}
                >
                  الإشبيلي (3)
                </button>
                <button
                  onClick={() => {
                    setDrawerCategory('yahya');
                    if (activeVolume < 1 || activeVolume > 6) openVolume(1, false);
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-center transition-all cursor-pointer truncate ${
                    drawerCategory === 'yahya'
                      ? 'bg-[#1c4b38] text-white shadow-sm ring-1 ring-emerald-400/30'
                      : 'bg-slate-200/70 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400'
                  }`}
                >
                  الشيخ يحيى (6)
                </button>
                <button
                  onClick={() => {
                    setDrawerCategory('zawaid');
                    if (activeVolume < 21 || activeVolume > 26) openVolume(21, false);
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-center transition-all cursor-pointer truncate ${
                    drawerCategory === 'zawaid'
                      ? 'bg-[#1c4b38] text-white shadow-sm ring-1 ring-emerald-400/30'
                      : 'bg-slate-200/70 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400'
                  }`}
                >
                  زوائد السنن (6)
                </button>
              </div>
            </div>

            {/* Filtered Volumes for Selected Category */}
            <div className="flex gap-2 p-3 overflow-x-auto whitespace-nowrap custom-scrollbar border-b border-slate-200 dark:border-white/10 bg-slate-100/60 dark:bg-[#0A0A0A]">
              {(() => {
                const volsToDisplay = 
                  drawerCategory === 'ishbili' ? ISHBILI_VOLUMES :
                  drawerCategory === 'mukhtasar' ? MUKHTASAR_VOLUMES :
                  drawerCategory === 'zawaid' ? ZAWAID_VOLUMES :
                  VOLUMES;

                return volsToDisplay.map(vol => (
                  <button 
                    key={vol.id}
                    onClick={() => {
                      openVolume(vol.id, false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-amiri font-bold transition-all whitespace-nowrap cursor-pointer ${
                      activeVolume === vol.id 
                        ? 'bg-emerald-600 text-white shadow-md ring-1 ring-emerald-300' 
                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-gray-400 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200/80 dark:border-transparent'
                    }`}
                  >
                    {getVolDisplayLabel(vol)}
                  </button>
                ));
              })()}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="p-3 border-b border-slate-200 dark:border-white/5 shrink-0 bg-white dark:bg-[#0F0F0F]">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-gray-500" />
            <input
              type="tel"
              placeholder="ابحث في الأبواب الصوتية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded-lg pr-9 pl-4 py-2 text-sm focus:outline-none focus:border-emerald-500 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 transition-colors font-amiri"
            />
          </div>
        </div>

        {/* Hadith List */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-transparent">
          <div key={activeVolume} className="p-2 space-y-1 pb-[max(1.5rem,calc(env(safe-area-inset-bottom,0px)+1rem))]">
            {isLoading && (
              <div className="text-center p-8 text-gray-500">
                <div className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-sm font-amiri">جاري التحميل...</p>
              </div>
            )}

            {volumeHadiths.map((hadith, index) => {
              const isCurrent = currentHadith?.id === hadith.id;
              const isSaved = savedHadiths.includes(hadith.id);
              const isBookmark = bookmarkedHadithId === hadith.id;
              const isReview = reviewHadiths.includes(hadith.id);
              const volIdForTrack = hadith.volume || activeVolume;
              const range = hadith.pageRangeStr 
                ? { label: hadith.pageRangeStr }
                : (() => {
                    const r = getMukhtasarTrackPageRange(volIdForTrack, hadith.id || hadith.videoId || (index + 1));
                    if (r) {
                      return { label: formatMukhtasarPageRange(r.startPage, r.endPage) };
                    }
                    const single = hadith.pdfPage || hadith.page || getMukhtasarTrackPdfPage(volIdForTrack, hadith.id || hadith.videoId);
                    return single ? { label: `ص ${single}` } : undefined;
                  })();
              
              return (
                <div 
                  key={hadith.id}
                  onClick={() => selectHadith(hadith, true)}
                  className={`flex flex-col p-3 rounded-xl cursor-pointer transition-all border relative group ${
                    isCurrent 
                      ? 'bg-emerald-50/90 dark:bg-emerald-600/15 border-emerald-500/40 shadow-xs ring-1 ring-emerald-500/20' 
                      : 'bg-white dark:bg-white/[0.02] border-slate-200/80 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {/* Top Row: Number, Title, and Action/Playing Indicator */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 ${
                        isCurrent 
                          ? 'bg-emerald-600 text-white shadow-2xs' 
                          : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-gray-400'
                      }`}>
                        {(index + 1).toString().padStart(2, '0')}
                      </span>
                      <h4 className={`font-amiri text-[15px] sm:text-base font-bold leading-snug break-words ${
                        isCurrent 
                          ? 'text-emerald-950 dark:text-emerald-200' 
                          : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {hadith.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Play State Pill */}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform shrink-0 ${
                        isCurrent && isPlaying
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : isCurrent
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-gray-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 group-hover:text-emerald-600'
                      }`}>
                        {isCurrent && isPlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Details Row */}
                  <div className="flex items-center justify-between mt-1 text-[11px] font-amiri text-slate-500 dark:text-gray-400 pr-8">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-md font-semibold text-slate-600 dark:text-gray-300">
                        {getShortVolumeName(hadith.volume || activeVolume)}
                      </span>

                      {range?.label && (
                        <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold whitespace-nowrap" title="صفحات المجلد المقابلة لهذا المقطع الصوتي">
                          {range.label}
                        </span>
                      )}
                      
                      {isCurrent && isPlaying ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                          <Volume2 className="w-3 h-3 animate-pulse" />
                          <span>قيد الاستماع الآن</span>
                        </span>
                      ) : hadith.videoId ? null : (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                          <span>صوت غير متوفر</span>
                        </span>
                      )}

                      {/* Offline Audio Download Control */}
                      <AudioDownloadControl 
                        volumeId={volIdForTrack} 
                        track={hadith} 
                        variant="list" 
                        onStatusChange={(downloaded) => {
                          if (currentHadith?.id === hadith.id) {
                            if (downloaded) {
                              prepareAudioForHadith(hadith, isPlaying);
                            } else {
                              setIsLocalAudioActive(false);
                            }
                          }
                        }}
                      />
                    </div>

                    {isSaved && (
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full font-bold shrink-0">
                        ✓ تم الحفظ
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      
      {activeView === 'dashboard' && (
        <div className="flex-1 overflow-y-auto bg-[#f8faf9] dark:bg-gradient-to-b dark:from-[#0D131A] dark:via-[#0F172A] dark:to-[#0A0E14] relative z-10 w-full h-full flex flex-col items-center p-6 pt-[max(5rem,calc(env(safe-area-inset-top,0px)+4rem))] pb-32 text-slate-800 dark:text-slate-100 transition-colors duration-300">

          {/* Top Log/History Badge */}
          <motion.button
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setShowGlobalProgress(true)}
            className="absolute top-[max(1rem,calc(env(safe-area-inset-top,0px)+0.75rem))] left-[max(1rem,env(safe-area-inset-left,0px))] sm:left-[max(1.5rem,env(safe-area-inset-left,0px))] bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 p-2 sm:px-3.5 sm:py-2 rounded-full inline-flex items-center justify-center gap-2 shadow-sm dark:shadow-lg transition-all"
            title="الخطط والسجل"
          >
            <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden sm:inline text-xs sm:text-[13px] font-kufi font-medium text-slate-700 dark:text-[#E2E8F0] hover:text-slate-900 dark:hover:text-white leading-none">
              الخطط والسجل
            </span>
          </motion.button>

          {/* Top Right Badges: Theme Switch + Sync Badge */}
          <div className="absolute top-[max(1rem,calc(env(safe-area-inset-top,0px)+0.75rem))] right-[max(1rem,env(safe-area-inset-right,0px))] sm:right-[max(1.5rem,env(safe-area-inset-right,0px))] flex items-center gap-2">
            
            {/* Desktop View: Separate Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <motion.button 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleResumeReading}
                className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40 p-2 sm:p-2.5 rounded-full inline-flex items-center justify-center shadow-sm dark:shadow-lg transition-all text-emerald-600 dark:text-emerald-400 cursor-pointer"
                title="من حيث توقفت / الفواصل"
              >
                <Bookmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              </motion.button>
              <motion.button 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-amber-500/40 p-2 sm:p-2.5 rounded-full inline-flex items-center justify-center shadow-sm dark:shadow-lg transition-all text-amber-600 dark:text-amber-400 cursor-pointer"
                title={isDarkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.button>
              <motion.button 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setShowAccountModal(true)}
                className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40 p-2 sm:px-3.5 sm:py-2 rounded-full inline-flex items-center justify-center gap-2 shadow-sm dark:shadow-lg transition-all cursor-pointer"
                title="الحساب"
              >
                <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="hidden sm:inline text-xs sm:text-[13px] font-kufi font-medium text-slate-700 dark:text-[#E2E8F0] hover:text-slate-900 dark:hover:text-white leading-none">
                  {userProfile?.name || 'حسابي'}
                </span>
              </motion.button>
            </div>

            {/* Mobile View: Unified Dropdown */}
            <div className="md:hidden relative" dir="rtl">
              <details className="group">
                <summary className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40 p-2.5 rounded-full inline-flex items-center justify-center gap-1.5 shadow-sm dark:shadow-lg transition-all text-slate-700 dark:text-slate-200 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <Menu className="w-4 h-4" />
                  <ChevronDown className="w-3 h-3 opacity-70 group-open:rotate-180 transition-transform" />
                </summary>
                
                {/* Dropdown Menu */}
                <div className="absolute top-full left-auto right-0 mt-2 w-48 bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl p-1.5 flex flex-col gap-1 z-50">
                  <button 
                    onClick={(e) => { e.currentTarget.closest('details').removeAttribute('open'); handleResumeReading(); }}
                    className="flex items-center gap-2.5 px-3 py-2.5 w-full text-right rounded-lg hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <Bookmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-kufi font-medium">الفواصل والمتابعة</span>
                  </button>
                  <button 
                    onClick={(e) => { e.currentTarget.closest('details').removeAttribute('open'); setShowAccountModal(true); }}
                    className="flex items-center gap-2.5 px-3 py-2.5 w-full text-right rounded-lg hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-kufi font-medium">الحساب الشخصي</span>
                  </button>
                  <div className="h-px bg-slate-100 dark:bg-white/5 my-0.5 mx-2"></div>
                  <button 
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className="flex items-center gap-2.5 px-3 py-2.5 w-full text-right rounded-lg hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-amber-500" />}
                    <span className="text-sm font-kufi font-medium">{isDarkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}</span>
                  </button>
                </div>
              </details>
            </div>

          </div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center text-center max-w-4xl w-full"
          >
            <div className="mb-6 relative">
              <div className="absolute -inset-6 bg-emerald-500/10 blur-3xl rounded-full"></div>
              <img src="/icon1.png" alt="رواق السنة" className="w-32 h-32 sm:w-44 sm:h-44 object-contain relative z-10 drop-shadow-xl hidden dark:block" />
              <img src="/icon.png" alt="رواق السنة" className="w-32 h-32 sm:w-44 sm:h-44 object-contain relative z-10 drop-shadow-xl block dark:hidden" />
            </div>
            
            <div className="flex items-center justify-center gap-4 w-full mb-3">
              <svg className="w-8 h-8 text-amber-500/30 hidden md:block" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 0 C60 20, 80 40, 100 50 C80 60, 60 80, 50 100 C40 80, 20 60, 0 50 C20 40, 40 20, 50 0 Z"/>
                <circle cx="50" cy="50" r="10" className="fill-[#f8faf9] dark:fill-[#0D131A]" />
                <circle cx="50" cy="50" r="5" />
              </svg>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl text-[#b8860b] dark:text-[#D4AF37] font-bold tracking-normal drop-shadow-sm dark:drop-shadow-[0_2px_10px_rgba(212,175,55,0.15)]" style={{ fontFamily: "'Aref Ruqaa', serif", lineHeight: '1.4' }}>
                مرحبا بكم في رواق السنة
              </h1>

              <svg className="w-8 h-8 text-amber-500/30 hidden md:block" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 0 C60 20, 80 40, 100 50 C80 60, 60 80, 50 100 C40 80, 20 60, 0 50 C20 40, 40 20, 50 0 Z"/>
                <circle cx="50" cy="50" r="10" className="fill-[#f8faf9] dark:fill-[#0D131A]" />
                <circle cx="50" cy="50" r="5" />
              </svg>
            </div>
            
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-[#E2E8F0] mb-5 max-w-xl font-kufi font-medium tracking-wide">
              منصة الحفظ والمراجعة
            </p>

            {/* Decorative Separator */}
            <div className="w-full max-w-md mx-auto mb-6 flex items-center justify-center gap-3 opacity-60">
              <div className="h-px bg-gradient-to-r from-transparent to-amber-500/40 flex-1"></div>
              <div className="w-2 h-2 rounded-full bg-amber-500 rotate-45"></div>
              <div className="w-2.5 h-2.5 rounded-full border border-amber-500 rotate-45"></div>
              <div className="w-2 h-2 rounded-full bg-amber-500 rotate-45"></div>
              <div className="h-px bg-gradient-to-l from-transparent to-amber-500/40 flex-1"></div>
            </div>

            {/* 4-Card Premium Grid */}
            <div className="w-full max-w-4xl mx-auto pb-12 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5" dir="rtl">
              
              {/* Card 1: الجمع بين الصحيحين */}
              <div
                onClick={() => {
                  setActiveView('sub_sahihain');
                  setSelectedHadithBook(null);
                }}
                className="group flex items-center justify-between bg-white dark:bg-[#16202C] hover:bg-slate-50 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md text-right"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-[#1c4b38] dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg sm:text-xl font-kufi font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors">
                      الجمع بين الصحيحين
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-amiri mt-1">
                      الإمام الإشبيلي والشيخ يحيى اليحيى
                    </p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>

              {/* Card 2: زوائد السنن */}
              <div
                onClick={() => setActiveView('sub_zawaid')}
                className="group flex items-center justify-between bg-white dark:bg-[#16202C] hover:bg-slate-50 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md text-right"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-[#1c4b38] dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg sm:text-xl font-kufi font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors">
                      زوائد السنن
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-amiri mt-1">
                      زوائد السنن الستة
                    </p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>

              {/* Card 3: زوائد المسانيد */}
              <div
                onClick={() => setActiveView('sub_masaneed')}
                className="group flex items-center justify-between bg-white dark:bg-[#16202C] hover:bg-slate-50 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md text-right"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-[#1c4b38] dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg sm:text-xl font-kufi font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors">
                      زوائد المسانيد
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-amiri mt-1">
                      المسانيد الخمسة
                    </p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>

              {/* Card 4: زوائد الصحاح والمعاجم */}
              <div
                onClick={() => setActiveView('sub_sihah')}
                className="group flex items-center justify-between bg-white dark:bg-[#16202C] hover:bg-slate-50 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md text-right"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-[#1c4b38] dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg sm:text-xl font-kufi font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors">
                      زوائد الصحاح والمعاجم
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-amiri mt-1">
                      المعاجم والصحاح (4 مصنفات)
                    </p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#1c4b38] dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Level 2: Sub Sahihain */}
      {activeView === 'sub_sahihain' && (() => {
        // Calculate stats for Ishbili Original (31-35)
        const ishbiliTotalPages = [31, 32, 33, 34, 35].reduce((acc, id) => acc + ((dynamicVolumePages[id] || VOLUME_TOTAL_PAGES[id] || 0)), 0);
        const ishbiliMemorizedPages = [31, 32, 33, 34, 35].reduce((acc, id) => acc + ((memorizedPages[id] || []).length), 0);
        const ishbiliPercent = ishbiliTotalPages > 0 ? Math.min(100, Math.round((ishbiliMemorizedPages / ishbiliTotalPages) * 100)) : 0;

        // Calculate stats for Mukhtasar Al-Ishbili (41-43)
        const mukhtasarTotalPages = [41, 42, 43].reduce((acc, id) => acc + ((dynamicVolumePages[id] || VOLUME_TOTAL_PAGES[id] || 0)), 0);
        const mukhtasarMemorizedPages = [41, 42, 43].reduce((acc, id) => acc + ((memorizedPages[id] || []).length), 0);
        const mukhtasarPercent = mukhtasarTotalPages > 0 ? Math.min(100, Math.round((mukhtasarMemorizedPages / mukhtasarTotalPages) * 100)) : 0;

        // Calculate stats for Sheikh Yahya Al-Yahya (1-6)
        const yahyaTotalPages = [1, 2, 3, 4, 5, 6].reduce((acc, id) => acc + ((dynamicVolumePages[id] || VOLUME_TOTAL_PAGES[id] || 0)), 0);
        const yahyaMemorizedPages = [1, 2, 3, 4, 5, 6].reduce((acc, id) => acc + ((memorizedPages[id] || []).length), 0);
        const yahyaPercent = yahyaTotalPages > 0 ? Math.min(100, Math.round((yahyaMemorizedPages / yahyaTotalPages) * 100)) : 0;

        return (
          <div className="flex-1 overflow-y-auto bg-[#f8faf9] dark:bg-[#0b1320] relative z-10 w-full h-full flex flex-col px-4 sm:px-6 md:px-10 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+1rem))] pb-32 text-slate-800 dark:text-slate-100 transition-colors duration-300" dir="rtl">
            <div className="max-w-6xl mx-auto w-full">
              
              {/* Top Navigation Bar with Back Button and Tabs */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-3 mb-6 sm:mb-8 w-full">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      if (selectedHadithBook) {
                        setSelectedHadithBook(null);
                      } else {
                        setActiveView('dashboard');
                      }
                    }}
                    className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
                    title="رجوع"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl text-slate-800 dark:text-slate-100 font-kufi font-bold leading-tight">
                      {selectedHadithBook ? (
                        selectedHadithBook === 'ishbili' ? 'الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي' :
                        selectedHadithBook === 'mukhtasar' ? 'الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي' :
                        'الجمع بين الصحيحين — الشيخ يحيى اليحيى'
                      ) : 'الجمع بين الصحيحين'}
                    </h2>
                  </div>
                </div>

                <div className="w-full md:w-auto mx-auto max-w-md px-1 md:max-w-none md:mx-0 md:px-0">
                  {selectedHadithBook && (
                    <div className="grid grid-cols-3 md:flex md:items-center gap-1 bg-white dark:bg-[#152238] p-1 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm w-full">
                      <button
                        onClick={() => setSelectedHadithBook('ishbili')}
                        className={`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer ${
                          selectedHadithBook === 'ishbili'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        الإشبيلي (5)
                      </button>
                      <button
                        onClick={() => setSelectedHadithBook('mukhtasar')}
                        className={`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer ${
                          selectedHadithBook === 'mukhtasar'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        الإشبيلي (3)
                      </button>
                      <button
                        onClick={() => setSelectedHadithBook('yahya')}
                        className={`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer ${
                          selectedHadithBook === 'yahya'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        الشيخ يحيى (6)
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* LEVEL 1: 3 Master Cards */}
              {!selectedHadithBook ? (
                <div className="space-y-8 animate-in fade-in duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    {/* Card 1: الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي */}
                    <div
                      onClick={() => setSelectedHadithBook('ishbili')}
                      className="group relative flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-2xl p-4 cursor-pointer shadow-sm hover:shadow-md hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                    >
                      <div>
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#1c4b38] group-hover:text-white">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 leading-snug mb-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                              الجمع بين الصحيحين — الإشبيلي
                            </h3>
                            <p className="text-[11px] sm:text-xs font-amiri text-slate-500 dark:text-slate-400 mb-1.5 line-clamp-1">
                              بترتيب المتفق عليه والمفردات
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-amiri font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/10">
                                5 مجلدات
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-2">
                        <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                          <span>نسبة الحفظ</span>
                          <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{ishbiliPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${ishbiliPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card 2: الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي */}
                    <div
                      onClick={() => setSelectedHadithBook('mukhtasar')}
                      className="group relative flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-2xl p-4 cursor-pointer shadow-sm hover:shadow-md hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                    >
                      <div>
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#1c4b38] group-hover:text-white">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 leading-snug mb-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                              الجمع بين الصحيحين — الإشبيلي
                            </h3>
                            <p className="text-[11px] sm:text-xs font-amiri text-slate-500 dark:text-slate-400 mb-1.5 line-clamp-1">
                              بترتيب المؤلف
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-amiri font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/10">
                                3 مجلدات
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-2">
                        <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                          <span>نسبة الحفظ</span>
                          <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{mukhtasarPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${mukhtasarPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card 3: الجمع بين الصحيحين — الشيخ يحيى اليحيى */}
                    <div
                      onClick={() => setSelectedHadithBook('yahya')}
                      className="group relative flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-2xl p-4 cursor-pointer shadow-sm hover:shadow-md hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                    >
                      <div>
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#1c4b38] group-hover:text-white">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 leading-snug mb-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                              الجمع بين الصحيحين — الشيخ يحيى اليحيى
                            </h3>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-amiri font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/10">
                                6 مجلدات
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-2">
                        <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                          <span>نسبة الحفظ</span>
                          <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{yahyaPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${yahyaPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* LEVEL 2: Volumes of Selected Master Book */
                <div className="space-y-6 animate-in fade-in duration-300">
                  {/* Grid of Volumes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(() => {
                      const volsToRender = 
                        selectedHadithBook === 'ishbili' ? ISHBILI_VOLUMES :
                        selectedHadithBook === 'mukhtasar' ? MUKHTASAR_VOLUMES :
                        VOLUMES;

                      return volsToRender.map((vol, idx) => {
                        const volMemorized = memorizedPages[vol.id] || [];
                        const estimatedTotalPages = (dynamicVolumePages[vol.id] || VOLUME_TOTAL_PAGES[vol.id] || 100);
                        const progressPercent = Math.min(100, Math.round((volMemorized.length / estimatedTotalPages) * 100));

                        return (
                          <div
                            key={vol.id}
                            onClick={() => openVolume(vol.id)}
                            className="group flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-3xl p-4 cursor-pointer shadow-sm hover:shadow-lg hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-4">
                                <div className="w-11 h-11 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center group-hover:bg-[#1c4b38] group-hover:text-white transition-colors">
                                  <BookOpen className="w-5 h-5" />
                                </div>
                                <div className="flex items-center gap-2">
                                  <DownloadControl 
                                    url={resolvePdfSrc(vol.id)} 
                                    onOpenVolumeOptions={() => setActiveVolumeDownload({ id: vol.id, name: vol.name, pdfUrl: resolvePdfSrc(vol.id) })}
                                  />
                                  <span className="text-xs font-amiri font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full">
                                    المجلد {idx + 1}
                                  </span>
                                </div>
                              </div>

                              <h4 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 mb-2 line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                                {vol.name}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-4">
                                تم حفظ {volMemorized.length} من أصل {estimatedTotalPages} صفحة
                              </p>
                            </div>

                            <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-auto">
                              <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                                <span>نسبة الإنجاز</span>
                                <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{progressPercent}%</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                                  style={{ width: `${progressPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

            </div>
          </div>
        );
      })()}

      {/* Level 2: Sub Zawaid */}
      {activeView === 'sub_zawaid' && (
        <div className="flex-1 overflow-y-auto bg-[#f8faf9] dark:bg-[#0b1320] relative z-10 w-full h-full flex flex-col px-4 sm:px-6 md:px-10 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+1rem))] pb-32 text-slate-800 dark:text-slate-100 transition-colors duration-300" dir="rtl">
          <div className="max-w-6xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveView('dashboard')}
                  className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
                  title="رجوع"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl text-slate-900 dark:text-white font-kufi font-bold leading-tight">
                    زوائد السنن
                  </h2>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {ZAWAID_VOLUMES.map((vol, idx) => {
                const volMemorized = memorizedPages[vol.id] || [];
                const estimatedTotalPages = (dynamicVolumePages[vol.id] || VOLUME_TOTAL_PAGES[vol.id] || 100);
                const progressPercent = Math.min(100, Math.round((volMemorized.length / estimatedTotalPages) * 100));
                return (
                  <div
                    key={vol.id}
                    onClick={() => openVolume(vol.id)}
                    className="group flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-3xl p-4 cursor-pointer shadow-sm hover:shadow-lg hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center group-hover:bg-[#1c4b38] group-hover:text-white transition-colors">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-2">
                          <DownloadControl 
                            url={resolvePdfSrc(vol.id)} 
                            onOpenVolumeOptions={() => setActiveVolumeDownload({ id: vol.id, name: vol.name, pdfUrl: resolvePdfSrc(vol.id) })}
                          />
                          <span className="text-xs font-amiri font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full">
                            المجلد {idx + 1}
                          </span>
                        </div>
                      </div>

                      <h4 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 mb-2 line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                        {vol.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-4">
                        تم حفظ {volMemorized.length} من أصل {estimatedTotalPages} صفحة
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-auto">
                      <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                        <span>نسبة الإنجاز</span>
                        <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Level 2: Sub Masaneed */}
      {activeView === 'sub_masaneed' && (
        <div className="flex-1 overflow-y-auto bg-[#f8faf9] dark:bg-[#0b1320] relative z-10 w-full h-full flex flex-col px-4 sm:px-6 md:px-10 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+1rem))] pb-32 text-slate-800 dark:text-slate-100 transition-colors duration-300" dir="rtl">
          <div className="max-w-6xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveView('dashboard')}
                  className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
                  title="رجوع"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl text-slate-900 dark:text-white font-kufi font-bold leading-tight">
                    زوائد المسانيد
                  </h2>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {MASANEED_VOLUMES.map((vol) => {
                const volMemorized = memorizedPages[vol.id] || [];
                const estimatedTotalPages = (dynamicVolumePages[vol.id] || VOLUME_TOTAL_PAGES[vol.id] || 100);
                const progressPercent = Math.min(100, Math.round((volMemorized.length / estimatedTotalPages) * 100));
                const lastPage = typeof window !== 'undefined' ? (localStorage.getItem(`pdf_page_vol_${vol.id}`) || localStorage.getItem(`last_page_${vol.id}`) || '1') : '1';
                return (
                  <div
                    key={vol.id}
                    onClick={() => openVolume(vol.id)}
                    className="group flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-3xl p-4 cursor-pointer shadow-sm hover:shadow-lg hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center group-hover:bg-[#1c4b38] group-hover:text-white transition-colors">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-2">
                          <DownloadControl 
                            url={resolvePdfSrc(vol.id)} 
                            onOpenVolumeOptions={() => setActiveVolumeDownload({ id: vol.id, name: vol.name, pdfUrl: resolvePdfSrc(vol.id) })}
                          />
                        </div>
                      </div>

                      <h4 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 mb-2 line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                        {vol.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-4">
                        آخر موضع: صفحة {lastPage} • تم حفظ {volMemorized.length} صفحة
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-auto">
                      <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                        <span>نسبة الإنجاز</span>
                        <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Level 2: Sub Sihah */}
      {activeView === 'sub_sihah' && (
        <div className="flex-1 overflow-y-auto bg-[#f8faf9] dark:bg-[#0b1320] relative z-10 w-full h-full flex flex-col px-4 sm:px-6 md:px-10 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+1rem))] pb-32 text-slate-800 dark:text-slate-100 transition-colors duration-300" dir="rtl">
          <div className="max-w-6xl mx-auto w-full">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveView('dashboard')}
                  className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
                  title="رجوع"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl text-slate-900 dark:text-white font-kufi font-bold leading-tight">
                    زوائد الصحاح والمعاجم
                  </h2>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
              {SIHAH_VOLUMES.map((vol) => {
                const volMemorized = memorizedPages[vol.id] || [];
                const estimatedTotalPages = (dynamicVolumePages[vol.id] || VOLUME_TOTAL_PAGES[vol.id] || 100);
                const progressPercent = Math.min(100, Math.round((volMemorized.length / estimatedTotalPages) * 100));
                const lastPage = typeof window !== 'undefined' ? (localStorage.getItem(`pdf_page_vol_${vol.id}`) || localStorage.getItem(`last_page_${vol.id}`) || '1') : '1';
                return (
                  <div
                    key={vol.id}
                    onClick={() => openVolume(vol.id)}
                    className="group flex flex-col justify-between bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-3xl p-4 cursor-pointer shadow-sm hover:shadow-lg hover:border-[#1c4b38]/50 dark:hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1 active:scale-[0.99] overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-xl bg-[#1c4b38]/10 dark:bg-emerald-500/10 text-[#1c4b38] dark:text-emerald-400 flex items-center justify-center group-hover:bg-[#1c4b38] group-hover:text-white transition-colors">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-2">
                          <DownloadControl 
                            url={resolvePdfSrc(vol.id)} 
                            onOpenVolumeOptions={() => setActiveVolumeDownload({ id: vol.id, name: vol.name, pdfUrl: resolvePdfSrc(vol.id) })}
                          />
                        </div>
                      </div>

                      <h4 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400 mb-2 line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 group-active:text-[#0f2e21] transition-colors">
                        {vol.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-4">
                        آخر موضع: صفحة {lastPage} • تم حفظ {volMemorized.length} صفحة
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-auto">
                      <div className="flex justify-between items-center text-xs font-amiri font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                        <span>نسبة الإنجاز</span>
                        <span className="text-[#1c4b38] dark:text-emerald-400 font-bold">{progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1c4b38] dark:bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeView === 'volume_hub' && (
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#0D131A] via-[#0F172A] to-[#0A0E14] relative z-10 w-full h-full flex flex-col px-6 pt-[max(1.5rem,calc(env(safe-area-inset-top,0px)+1.5rem))] pb-32">
          <div className="flex items-center gap-3 mb-8">
            <button 
              onClick={() => setActiveView('dashboard')}
              className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
              title="رجوع"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex flex-col items-center justify-center flex-1 max-w-4xl mx-auto w-full">
            <h2 className="text-2xl md:text-3xl text-amber-400 font-kufi font-bold mb-10 text-center">
              {ALL_VOLUMES.find(v => v.id === activeVolume)?.name}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                onClick={openMainPdf}
                className="group flex flex-col items-center justify-center bg-[#16202C] hover:bg-[#1E293B] border border-white/[0.08] hover:border-emerald-500/40 rounded-2xl p-8 cursor-pointer transition-all duration-300 shadow-xl hover:shadow-[0_14px_30px_-4px_rgba(0,0,0,0.5),0_0_20px_rgba(16,185,129,0.12)] hover:-translate-y-1 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <BookOpen className="w-12 h-12 text-emerald-400 mb-4 relative z-10 group-hover:scale-105 transition-transform duration-300" />
                <h3 className="text-emerald-400 group-hover:text-emerald-300 text-xl font-kufi font-bold text-center z-10 transition-colors">قسم الحفظ والقراءة</h3>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                onClick={openGareebPdf}
                className="group flex flex-col items-center justify-center bg-[#16202C] hover:bg-[#1E293B] border border-white/[0.08] hover:border-amber-500/40 rounded-2xl p-8 cursor-pointer transition-all duration-300 shadow-xl hover:shadow-[0_14px_30px_-4px_rgba(0,0,0,0.5),0_0_20px_rgba(212,175,55,0.12)] hover:-translate-y-1 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <BookOpen className="w-12 h-12 text-amber-400 mb-4 relative z-10 group-hover:scale-105 transition-transform duration-300" />
                <h3 className="text-amber-400 group-hover:text-amber-300 text-xl font-kufi font-bold text-center z-10 transition-colors">غريب الألفاظ</h3>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* Main Area: PDF Viewer filling all remaining space */}
      {activeView === "viewer" && (() => {
        const gharibDirectUrl = viewerMode === 'gareeb' ? getGharibPdfUrl(activeVolume) : null;
        const currentVolId = viewerMode === 'main' ? activeVolume : (activeVolume <= 6 ? activeVolume + 10 : activeVolume);
        const zawaidPath = gharibDirectUrl || getZawaidPdfPath(currentVolId);
        return (
          <div key={`pdf-container-${currentVolId}-${viewerMode}`} className="flex-1 flex overflow-hidden relative">
            <PdfViewer 
              volumeId={currentVolId} 
              pdfUrl={zawaidPath || undefined}
              currentHadith={currentHadith}
              onOpenSidebar={() => setIsSidebarOpen(true)}
              isSaved={isCurrentSaved}
              toggleSaved={toggleSaved}
              isBookmarked={isCurrentBookmarked}
              toggleBookmark={toggleBookmark}
              isImmersiveMode={isImmersiveMode}
              toggleImmersiveMode={toggleImmersiveMode}
              setImmersiveMode={setIsImmersiveMode}
              onHome={() => setActiveView("dashboard")}
              onLogMemo={() => setShowMemoDialog(true)}
              onShowGlobalProgress={() => setShowGlobalProgress(true)}
              onOpenSyncModal={() => setShowAccountModal(true)}
              memoLogs={memoLogs}
              memorizedPages={memorizedPages[currentVolId] || []}
              togglePageMemorized={(page) => togglePageMemorized(currentVolId, page)}
              onPageChange={(page) => saveUserSession({ bookId: currentVolId, pdfPage: page })}
              threeBookmarks={threeBookmarks}
              userNotes={userNotes}
              onNoteChange={handleNoteChange}
              onSaveBookmarkSlot={handleSaveBookmarkSlot}
              onDeleteBookmarkSlot={handleDeleteBookmarkSlot}
              currentAudioTime={currentTime}
              audioBookmark={audioBookmark}
              onDeleteAudioBookmark={handleRemoveBookmark}
              onSaveAudioBookmark={handleSaveBookmark}
              onJumpToAudioBookmark={async (volId, hadithId, timestamp) => {
                await handleSelectResumeSlot({
                  bookId: volId,
                  bookTitle: getVolumeName(volId),
                  pdfPage: 1,
                  trackId: hadithId,
                  audioTime: timestamp
                });
              }}
            />
          </div>
        );
      })()}

      
      {/* Expandable/Collapsible Audio Player */}
      {activeView === "viewer" && currentHadith?.videoId && (
        <>
          {/* 1. Collapsed Mode: Unified Mini Floating Capsule */}
          {!isAudioExpanded && (
            <div 
              className={`fixed bottom-4 end-4 z-40 flex items-center gap-1 md:gap-2 p-0.5 md:p-1.5 h-8 md:h-auto rounded-full shadow-2xl backdrop-blur-md transition-transform active:scale-95 border select-none [touch-action:manipulation]
                bg-slate-100/95 border-slate-300 text-slate-800 
                dark:bg-slate-900/95 dark:border-slate-700 dark:text-white ${
                isImmersiveMode ? "opacity-90 hover:opacity-100" : "opacity-100"
              }`}
              dir="ltr"
            >
              {/* زر التوسيع وعداد الوقت */}
              <button 
                onClick={() => setIsAudioExpanded(true)} 
                className="flex items-center gap-0.5 md:gap-1 ps-2 pe-0.5 md:ps-2 md:pe-1 text-[10.5px] md:text-xs font-mono font-medium tracking-tighter md:tracking-tight hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                title="توسيع المشغل الصوتي"
              >
                <span>{formatTime(currentTime)}</span>
                <ChevronUp className="w-3 h-3 md:w-3.5 md:h-3.5 opacity-70" />
              </button>

              {/* Pin indicator in collapsed capsule */}
              {audioBookmark?.hadithId === currentHadith?.id && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    seekAudio(audioBookmark.timestamp);
                  }}
                  className="p-1 text-amber-500 hover:text-amber-600 transition-colors cursor-pointer"
                  title={`القفز للفاصل الصوتي: ${formatTime(audioBookmark.timestamp)}`}
                >
                  <Pin className="w-3 h-3 md:w-3.5 md:h-3.5 fill-current" />
                </button>
              )}

              {/* زر التشغيل/الإيقاف الأخضر المدمج داخل نفس الكبسولة */}
              <button 
                onClick={togglePlay}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setIsAudioExpanded(true);
                }}
                className="w-7 h-7 md:w-10 md:h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md shrink-0 transition-all active:scale-95 cursor-pointer"
                title={isPlaying ? "إيقاف مؤقت (انقر بزر الفأرة الأيمن للتوسيع)" : "تشغيل (انقر بزر الفأرة الأيمن للتوسيع)"}
              >
                {isPlaying ? <Pause className="w-3 h-3 md:w-4 md:h-4 fill-current" /> : <Play className="w-3 h-3 md:w-4 md:h-4 fill-current ml-0.5" />}
              </button>
            </div>
          )}

          {/* 2. Expanded Mode: Compact Full Floating Dock with Adaptive Styling & Timeline Markers */}
          {isAudioExpanded && (
            <div 
              className="fixed bottom-4 inset-x-3 z-40 max-w-lg mx-auto bg-slate-100/95 border-slate-300 text-slate-800 dark:bg-slate-900/95 dark:border-slate-700 dark:text-white backdrop-blur-md rounded-2xl shadow-2xl border p-3 flex flex-col gap-1.5 transition-all duration-200 select-none animate-in fade-in slide-in-from-bottom-3"
            >
              {/* Row 1: Header (Collapse ⌄ + Index + Title + Pin 📌 + Timers) */}
              <div className="flex items-center justify-between gap-2 w-full" dir="rtl">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  {/* Collapse button ⌄ */}
                  <button 
                    onClick={() => setIsAudioExpanded(false)}
                    className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                    title="طي المشغل (⌄)"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {/* Open Index / Sidebar button */}
                  <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-1 rounded-lg bg-slate-200/80 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-emerald-600 dark:text-emerald-400 transition-colors cursor-pointer shrink-0"
                    title="فتح الفهرس"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>

                  {/* Title */}
                  <div 
                    className="truncate text-xs sm:text-sm font-amiri font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors"
                    onClick={() => setIsSidebarOpen(true)}
                    title={currentHadith?.title}
                  >
                    {currentHadith?.title}
                  </div>
                </div>

                {/* Audio Bookmark (📌 Pin) & Timers */}
                <div className="flex items-center gap-2 shrink-0">
                  {audioBookmark?.hadithId === currentHadith?.id ? (
                    <div className="flex items-center gap-1.5 bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/40 dark:border-emerald-500/50 px-2 py-1 rounded-lg text-xs font-mono text-emerald-800 dark:text-emerald-200 shadow-xs">
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          seekAudio(audioBookmark.timestamp);
                        }}
                        className="hover:underline flex items-center gap-1 cursor-pointer font-bold"
                        title="القفز للموضع المحفوظ"
                      >
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{formatTime(audioBookmark.timestamp)}</span>
                      </button>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleRemoveBookmark(e);
                        }}
                        className="p-0.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                        title="حذف الفاصل الصوتي"
                        aria-label="حذف الفاصل الصوتي"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      {audioBookmark && (
                        <div className="hidden sm:flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded text-[10px] text-amber-700 dark:text-amber-300">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const bHadith = hadithData.find(h => h.id === audioBookmark.hadithId);
                              if (bHadith) {
                                selectHadith(bHadith, true);
                                setTimeout(() => {
                                  seekAudio(audioBookmark.timestamp);
                                }, 300);
                              }
                            }}
                            className="hover:underline flex items-center gap-1 cursor-pointer"
                            title={`الانتقال للفاصل الصوتي المحفوظ (${formatTime(audioBookmark.timestamp)})`}
                          >
                            <Pin className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                            <span>فاصل: {formatTime(audioBookmark.timestamp)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleRemoveBookmark(e);
                            }}
                            className="p-0.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                            title="حذف الفاصل الصوتي المحفوظ"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      )}
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveBookmark();
                        }}
                        className="p-1 text-slate-500 hover:text-amber-500 dark:text-slate-400 dark:hover:text-amber-400 transition-colors cursor-pointer"
                        title="تثبيت فاصل صوتي هنا (📌)"
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Offline Audio Download Control in Dock */}
                  {currentHadith && (
                    <AudioDownloadControl 
                      volumeId={currentHadith.volume || activeVolume} 
                      track={currentHadith} 
                      variant="dock" 
                      onStatusChange={(downloaded) => {
                        if (downloaded) {
                          prepareAudioForHadith(currentHadith, isPlaying);
                        } else {
                          setIsLocalAudioActive(false);
                        }
                      }}
                    />
                  )}

                  <span className="text-[10px] sm:text-[11px] font-mono text-slate-600 dark:text-slate-400 font-medium" dir="ltr">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
              </div>

              {/* Row 2: Seek Bar with Timeline Visual Markers (📌 Pin & A-B Loop Badges & Range) */}
              <div className="w-full relative flex items-center py-2 group select-none" dir="ltr">
                {/* Visual A-B Loop Shaded Range */}
                {loopA !== null && loopB !== null && duration > 0 && (
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 h-2.5 bg-emerald-500/30 border-y border-emerald-400/40 pointer-events-none rounded-sm z-0"
                    style={{
                      left: `${Math.max(0, Math.min(100, (Math.min(loopA, loopB) / duration) * 100))}%`,
                      width: `${Math.max(0, Math.min(100, (Math.abs(loopB - loopA) / duration) * 100))}%`
                    }}
                    title={`نطاق التكرار A-B: ${formatTime(Math.min(loopA, loopB))} - ${formatTime(Math.max(loopA, loopB))}`}
                  />
                )}

                {/* Point A Letter Badge */}
                {loopA !== null && duration > 0 && (
                  <div 
                    className="absolute -top-1.5 -translate-x-1/2 w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center shadow-sm border border-white/40 pointer-events-none z-20 select-none"
                    style={{ left: `${Math.max(0, Math.min(100, (loopA / duration) * 100))}%` }}
                    title={`نقطة البداية A: ${formatTime(loopA)}`}
                  >
                    A
                  </div>
                )}

                {/* Point B Letter Badge */}
                {loopB !== null && duration > 0 && (
                  <div 
                    className="absolute -top-1.5 -translate-x-1/2 w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center shadow-sm border border-white/40 pointer-events-none z-20 select-none"
                    style={{ left: `${Math.max(0, Math.min(100, (loopB / duration) * 100))}%` }}
                    title={`نقطة النهاية B: ${formatTime(loopB)}`}
                  >
                    B
                  </div>
                )}

                {/* Orange Pin Marker (📌) */}
                {audioBookmark?.hadithId === currentHadith?.id && duration > 0 && (
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white dark:border-slate-800 shadow-md pointer-events-none z-30"
                    style={{
                      left: `${Math.max(0, Math.min(100, (audioBookmark.timestamp / duration) * 100))}%`
                    }}
                    title={`الفاصل الصوتي المثبت (📌): ${formatTime(audioBookmark.timestamp)}`}
                  />
                )}

                <input 
                  type="range" 
                  min={0} 
                  max={duration || 100} 
                  step={0.5}
                  value={currentTime} 
                  onChange={(e) => {
                    const newTime = parseFloat(e.target.value);
                    seekAudio(newTime);
                    if (currentHadith) {
                      saveAudioProgress(currentHadith.id, currentHadith.videoId, newTime);
                    }
                  }}
                  className="w-full h-1.5 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:h-2 transition-all relative z-10"
                  style={{
                    background: `linear-gradient(to right, #10b981 ${progress}%, ${isDarkMode ? '#334155' : '#cbd5e1'} ${progress}%)`
                  }}
                />
              </div>

              {/* Row 3: Playback Controls + Capsules */}
              <div className="flex items-center justify-between gap-1.5 pt-0.5" dir="ltr">
                {/* Playback Controls (Prev | -10s | Play/Pause | +10s | Next) */}
                <div className="flex items-center gap-1">
                  <button 
                    onClick={playPrevHadith}
                    className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    title="الباب السابق"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={seekBackward}
                    className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    title="تأخير 10 ثوانٍ (-10ث)"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={togglePlay}
                    className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                    title={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                  </button>

                  <button 
                    onClick={seekForward}
                    className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    title="تقديم 10 ثوانٍ (+10ث)"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={playNextHadith}
                    className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    title="الباب التالي"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Right side: Capsules [ 1x • 🔁 ] and [ A ] [ B ] [ 🔁 ] */}
                <div className="flex items-center gap-1.5">
                  {/* Speed & Repeat Capsule */}
                  <div className="flex items-center bg-slate-200/80 dark:bg-white/10 border border-slate-300 dark:border-white/10 rounded-lg p-0.5 text-xs">
                    <button 
                      onClick={cycleSpeed}
                      className="px-2 py-0.5 hover:bg-slate-300 dark:hover:bg-white/15 rounded text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 transition-colors cursor-pointer"
                      title={`سرعة التشغيل: ${playbackRate}x (انقر للتغيير)`}
                    >
                      {playbackRate}x
                    </button>
                    <span className="text-slate-400 dark:text-slate-500 text-[10px] select-none">•</span>
                    <button 
                      onClick={cycleRepeat}
                      className={`px-1.5 py-0.5 hover:bg-slate-300 dark:hover:bg-white/15 rounded text-[11px] transition-colors cursor-pointer flex items-center gap-0.5 ${
                        repeatMode !== "0" ? "text-emerald-700 dark:text-emerald-400 font-bold" : "text-slate-600 dark:text-slate-400"
                      }`}
                      title={`التكرار: ${repeatMode === "0" ? "بدون تكرار" : repeatMode === "infinite" ? "تكرار لا نهائي" : `تكرار ${repeatMode} مرات`}`}
                    >
                      <Repeat className="w-3 h-3" />
                      {repeatMode !== "0" && (
                        <span className="text-[10px] font-mono">{repeatMode === "infinite" ? "∞" : repeatMode}</span>
                      )}
                    </button>
                  </div>

                  {/* AB Repeat Capsule */}
                  <div className="flex items-center bg-slate-200/80 dark:bg-white/10 border border-slate-300 dark:border-white/10 rounded-lg p-0.5 text-xs">
                    <button 
                      onClick={handleSetLoopA}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        loopA !== null ? "bg-emerald-600 text-white font-bold" : "text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-white/15"
                      }`}
                      title={loopA !== null ? `بداية A: ${formatTime(loopA)}` : "تحديد نقطة البداية A"}
                    >
                      A
                    </button>
                    <button 
                      onClick={handleSetLoopB}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        loopB !== null ? "bg-emerald-600 text-white font-bold" : "text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-white/15"
                      }`}
                      title={loopB !== null ? `نهاية B: ${formatTime(loopB)}` : "تحديد نقطة النهاية B"}
                    >
                      B
                    </button>
                    <button 
                      onClick={toggleLoopAB}
                      className={`px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer flex items-center gap-0.5 ${
                        isLoopingAB ? "bg-emerald-600 text-white font-bold shadow-sm" : "text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-white/15"
                      }`}
                      title={isLoopingAB ? "إيقاف تكرار A-B" : "تفعيل تكرار A-B"}
                    >
                      <Repeat className="w-2.5 h-2.5" />
                    </button>
                    {(loopA !== null || loopB !== null) && (
                      <button 
                        onClick={handleClearLoop}
                        className="px-1 py-0.5 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 text-[10px] transition-colors cursor-pointer"
                        title="مسح نقاط التكرار"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Missing Audio Banner */}
      {activeView === "viewer" && currentHadith && !currentHadith.videoId && (
        <div className="absolute bottom-0 left-0 right-0 bg-amber-50 dark:bg-amber-950/90 backdrop-blur-xl border-t border-amber-200 dark:border-amber-500/30 p-3 sm:p-4 shrink-0 z-20 shadow-[0_-8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.5)] flex items-center justify-between text-amber-900 dark:text-amber-200 text-xs sm:text-sm max-w-7xl mx-auto rounded-t-xl" dir="rtl">
          <div className="flex items-center gap-2">
            <span className="text-base">🔇</span>
            <span>التسجيل الصوتي غير متوفر لهذا الباب ({currentHadith.title}) في الوقت الحالي</span>
          </div>
          <button onClick={playNextHadith} className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-lg text-xs transition-colors flex items-center gap-1">
            <span>الباب التالي</span>
            <span>←</span>
          </button>
        </div>
      )}

      {/* Background Audio Keep-Alive for Mobile PWA Lock Screen & Background Playback */}
      <audio
        ref={bgAudioRef}
        loop
        playsInline
        preload="auto"
        src="data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"
        style={{ display: 'none' }}
      />

      {/* Local Offline Audio Player for Capacitor Native & Cached Storage */}
      <audio
        ref={localAudioRef}
        playsInline
        preload="auto"
        onTimeUpdate={() => {
          if (!isLocalAudioActive || !localAudioRef.current) return;
          const time = localAudioRef.current.currentTime;
          setCurrentTime(time);

          if (isLoopingAB && loopB !== null && loopA !== null && time >= loopB) {
            localAudioRef.current.currentTime = loopA;
          }

          if (time && currentHadith) {
            if (Math.abs(time - (lastSavedTimeRef.current || 0)) >= 3) {
              lastSavedTimeRef.current = time;
              saveAudioProgress(currentHadith.id, currentHadith.videoId, time);
              
              const currentPdfPage = typeof window !== 'undefined'
                ? Number(localStorage.getItem(`pdf_page_vol_${currentHadith.volume}`) || 1)
                : 1;

              persistSessionPosition({
                volumeId: currentHadith.volume,
                currentTrackId: currentHadith.id,
                savedAudioTime: Math.floor(time),
                savedPdfPage: currentPdfPage
              });
            }
          }
        }}
        onLoadedMetadata={() => {
          if (localAudioRef.current) {
            setDuration(localAudioRef.current.duration || 0);
          }
        }}
        onEnded={() => {
          onPlayerEnd();
        }}
        onPlay={() => {
          setIsPlaying(true);
          intendedPlayState.current = true;
          if (bgAudioRef.current) bgAudioRef.current.play().catch(() => {});
        }}
        onPause={() => {
          if (!intendedPlayState.current) {
            setIsPlaying(false);
          }
        }}
        style={{ display: 'none' }}
      />

      {/* Hidden YouTube Player (Rendered offscreen to prevent browser background throttling) */}
      <div 
        id="yt-global-wrapper"
        style={{ 
          position: 'fixed', 
          top: -9999, 
          left: -9999, 
          width: '1px', 
          height: '1px', 
          opacity: 0.001, 
          pointerEvents: 'none', 
          zIndex: -9999 
        }}
        aria-hidden="true"
      >
        <YouTubePlayer
          videoId={currentHadith?.videoId || ''}
          initialTime={
            currentHadith
              ? (audioProgress[currentHadith.id] ?? audioProgress[currentHadith.videoId] ?? (savedSession?.trackId === currentHadith.id ? (savedSession.audioTimestamp ?? savedSession.audioTime ?? 0) : 0))
              : 0
          }
          autoPlayOnLoad={false}
          onReady={onPlayerReady}
          onStateChange={onPlayerStateChange}
          onEnd={onPlayerEnd}
        />
      </div>

{showMemoDialog && (() => {
        const volId = viewerMode === 'main' ? activeVolume : activeVolume + 10;
        const volPages = memorizedPages[volId] || [];
        
        // Convert array of pages to ranges
        const sortedPages = [...volPages].sort((a, b) => a - b);
        let ranges = [];
        if (sortedPages.length > 0) {
          let start = sortedPages[0];
          let end = sortedPages[0];
          for (let i = 1; i < sortedPages.length; i++) {
            if (sortedPages[i] === end + 1) {
              end = sortedPages[i];
            } else {
              ranges.push(start === end ? start.toString() : `${start}-${end}`);
              start = sortedPages[i];
              end = sortedPages[i];
            }
          }
          ranges.push(start === end ? start.toString() : `${start}-${end}`);
        }
        
        const totalMemorized = sortedPages.length;
        const estimatedTotalPages = (dynamicVolumePages[volId] || VOLUME_TOTAL_PAGES[volId] || 100) ;
        const progressPercent = Math.min(100, Math.round((totalMemorized / estimatedTotalPages) * 100));
        
        const todayStr = new Date().toDateString();
        const todayLogs = memoLogs.filter(l => l.volId === volId && new Date(l.date).toDateString() === todayStr);
        
        return (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <div className="bg-[#f8faf9] dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-[fadeIn_0.2s_ease-out] flex flex-col max-h-[80vh]">
              <div className="bg-slate-100 dark:bg-[#121A24] p-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between shrink-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] flex items-center gap-2">
                  <span className="text-emerald-500 dark:text-emerald-400">⭐</span> ملخص إنجاز المجلد
                </h3>
                <button onClick={() => setShowMemoDialog(false)} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-[#f8faf9] dark:bg-[#16202C]">
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-slate-700 dark:text-slate-300 mb-2 font-medium">
                    <span>نسبة الحفظ الكلية</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-[#0B1017] rounded-full overflow-hidden border border-slate-300/40 dark:border-white/[0.05]">
                    <div className="h-full bg-gradient-to-l from-emerald-400 to-emerald-600 transition-all duration-1000 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-left">{totalMemorized} من {estimatedTotalPages} صفحة</p>
                </div>
                
                <div className="mb-6">
                  <h4 className="text-emerald-700 dark:text-emerald-400 font-bold mb-2.5 text-sm border-b border-slate-200 dark:border-white/[0.08] pb-2">نطاق الصفحات المحفوظة</h4>
                  {ranges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {ranges.map((r, i) => (
                        <span key={i} className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-lg text-sm font-mono dir-ltr inline-block">
                          {r}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">لم يتم حفظ أي صفحات في هذا المجلد بعد.</p>
                  )}
                </div>
                
                <div>
                  <h4 className="text-emerald-700 dark:text-emerald-400 font-bold mb-2.5 text-sm border-b border-slate-200 dark:border-white/[0.08] pb-2">سجل نشاطك اليوم</h4>
                  {todayLogs.length > 0 ? (
                    <ul className="space-y-2">
                      {todayLogs.map((log, i) => {
                        let pageText = '';
                        if (log.page !== undefined) {
                          pageText = `الصفحة ${log.page}`;
                        } else if (log.from !== undefined && log.to !== undefined) {
                          pageText = `الصفحات من ${log.from} إلى ${log.to}`;
                        } else {
                          pageText = 'صفحة غير معروفة';
                        }
                        return (
                          <li key={i} className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 bg-white dark:bg-[#121A24] p-2.5 rounded-xl border border-slate-200 dark:border-white/[0.05]">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>تم حفظ {pageText}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 mr-auto">{new Date(log.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">لم تقم بحفظ أي صفحات جديدة اليوم.</p>
                  )}
                </div>
              </div>
              <div className="p-4 border-t border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#121A24] shrink-0">
                <button 
                  onClick={() => setShowMemoDialog(false)}
                  className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-800 dark:text-[#F8FAFC] font-bold rounded-xl transition-all border border-slate-300 dark:border-white/[0.08]"
                >
                  إغلاق النافذة
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {logToDelete && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
          <div className="bg-[#f8faf9] dark:bg-[#16202C] border border-red-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center animate-[fadeIn_0.2s_ease-out]">
            <div className="w-16 h-16 bg-red-500/10 text-red-500 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC] mb-2">تأكيد الحذف</h3>
            <p className="text-slate-700 dark:text-slate-300 mb-6 text-sm">
              {logToDelete.type === 'all' 
                ? 'هل أنت متأكد من حذف كل سجل النشاط؟ لا يمكن التراجع عن هذا الإجراء.'
                : 'هل تريد حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setLogToDelete(null)}
                className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 rounded-xl transition-colors font-bold border border-slate-300 dark:border-white/[0.08]"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  if (logToDelete.type === 'all') {
                    setMemoLogs([]);
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem('memorization_logs');
                    }
                  } else if (logToDelete.type === 'single' && logToDelete.log) {
                    setMemoLogs(prev => {
                      const updated = prev.filter(l => !(l.volId === logToDelete.log.volId && l.date === logToDelete.log.date && l.page === logToDelete.log.page && l.from === logToDelete.log.from && l.to === logToDelete.log.to));
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('memorization_logs', JSON.stringify(updated));
                      }
                      return updated;
                    });
                  }
                  setLogToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-600 dark:text-red-400 border border-red-500/30 hover:border-red-500/50 rounded-xl transition-colors font-bold"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}

      {showGlobalProgress && (() => {
        // Prepare volume stats
        const volumesStats = ALL_VOLUMES.map(vol => vol.id).map(volId => {
          const volPages = memorizedPages[volId] || [];
          const sortedPages = [...volPages].sort((a, b) => a - b);
          const totalMemorized = sortedPages.length;
          const estimatedTotalPages = (dynamicVolumePages[volId] || VOLUME_TOTAL_PAGES[volId] || 100) ;
          const progressPercent = Math.min(100, Math.round((totalMemorized / estimatedTotalPages) * 100));
          return { volId, name: ALL_VOLUMES.find(v => v.id === volId)?.name || '', totalMemorized, estimatedTotalPages, progressPercent, sortedPages };
        });
        
        // Prepare timeline
        const allLogs = [...memoLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        // Prepare chart data (Last 7 days)
        const chartData = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const dateStr = d.toLocaleDateString('ar-EG', { weekday: 'short' });
          
          // count logs on this day
          const dayLogs = allLogs.filter(log => {
             const logDate = new Date(log.date);
             return logDate.getDate() === d.getDate() && logDate.getMonth() === d.getMonth() && logDate.getFullYear() === d.getFullYear();
          });
          
          // count pages saved on this day
          let pagesCount = 0;
          dayLogs.forEach(log => {
            if (log.type === 'page' || log.page !== undefined) {
               pagesCount += 1;
            } else if (log.type === 'audio' || (log.from !== undefined && log.to !== undefined)) {
               // Let's approximate audio memorization as 1 unit
               pagesCount += 1; 
            }
          });
          
          chartData.push({
            name: dateStr,
            الإنجاز: pagesCount
          });
        }
        
        const recentLogsForList = allLogs.slice(0, 50);
        
        return (
          <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-2 sm:p-4 backdrop-blur-sm" dir="rtl">
            <div className="bg-[#f8faf9] dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl animate-[fadeIn_0.3s_ease-out] flex flex-col max-h-[90vh]">
              
              <div className="bg-slate-100 dark:bg-[#121A24] p-4 sm:p-5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent"></div>
                <h3 className="text-xl md:text-2xl font-kufi font-bold text-slate-900 dark:text-[#F8FAFC] flex items-center gap-3 relative z-10">
                  <FileText className="w-6 h-6 text-amber-600 dark:text-amber-400" /> الخطط والسجل
                </h3>
                <div className="flex items-center gap-3 relative z-10">
                  <button onClick={() => setShowGlobalProgress(false)} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-200 dark:bg-white/[0.05] hover:bg-slate-300 dark:hover:bg-white/[0.1] p-2 rounded-xl transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-4 md:p-6 overflow-y-auto custom-scrollbar flex-1 bg-[#f8faf9] dark:bg-gradient-to-b dark:from-[#0D131A] dark:to-[#0A0E14]">
                
                <MemorizationPlansSection 
                  plans={memorizationPlans} 
                  setPlans={setMemorizationPlans} 
                  memorizedPages={memorizedPages}
                  memoLogs={memoLogs}
                  threeBookmarks={threeBookmarks}
                  onOpenVolume={(volId, pageNum) => {
                    setShowGlobalProgress(false);
                    if (pageNum !== undefined) {
                      localStorage.setItem(`pdf_page_vol_${volId}`, String(pageNum));
                    }
                    openVolume(volId);
                  }}
                />

                <CyclicalReviewSection 
                  reviewState={reviewPlanState}
                  setReviewState={setReviewPlanState}
                  memorizationPlans={memorizationPlans}
                  memorizedPages={memorizedPages}
                  memoLogs={memoLogs}
                  threeBookmarks={threeBookmarks}
                  onOpenVolume={(volId, pageNum) => {
                    setShowGlobalProgress(false);
                    if (pageNum !== undefined) {
                      localStorage.setItem(`pdf_page_vol_${volId}`, String(pageNum));
                    }
                    openVolume(volId);
                  }}
                />

                <div className="space-y-3 mb-8">
                  {[
                    {
                      id: 0,
                      title: "الجمع بين الصحيحين - الإمام عبد الحق الإشبيلي",
                      vols: volumesStats.filter(s => ISHBILI_VOLUMES.some(v => v.id === s.volId))
                    },
                    {
                      id: 1,
                      title: "مختصر الجمع بين الصحيحين - الإمام عبد الحق الإشبيلي",
                      vols: volumesStats.filter(s => MUKHTASAR_VOLUMES.some(v => v.id === s.volId))
                    },
                    {
                      id: 2,
                      title: "الجمع بين الصحيحين - الشيخ يحيى اليحيى",
                      vols: volumesStats.filter(s => VOLUMES.some(v => v.id === s.volId))
                    },
                    {
                      id: 3,
                      title: "زوائد السنن",
                      vols: volumesStats.filter(s => ZAWAID_VOLUMES.some(v => v.id === s.volId))
                    },
                    {
                      id: 4,
                      title: "زوائد المسانيد",
                      vols: volumesStats.filter(s => MASANEED_VOLUMES.some(v => v.id === s.volId))
                    },
                    {
                      id: 5,
                      title: "زوائد الصحاح والمعاجم",
                      vols: volumesStats.filter(s => SIHAH_VOLUMES.some(v => v.id === s.volId))
                    }
                  ].map(group => {
                    const savedVolsCount = group.vols.filter(v => v.totalMemorized > 0 && v.totalMemorized >= v.estimatedTotalPages).length;
                    const totalVolsCount = group.vols.length;
                    const isOpen = historyAccordion === group.id;

                    return (
                      <div key={group.id} className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden transition-all duration-300">
                        <button 
                          onClick={() => setHistoryAccordion(isOpen ? -1 : group.id)}
                          className={`w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-right transition-colors ${isOpen ? 'bg-slate-100 dark:bg-[#1E293B]' : 'hover:bg-slate-50 dark:hover:bg-[#1E293B]'}`}
                        >
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 flex-wrap sm:flex-nowrap">
                            <span className="font-kufi font-bold text-slate-800 dark:text-[#E2E8F0] text-xs sm:text-sm md:text-base leading-snug">{group.title}</span>
                            <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1 text-[10px] sm:text-xs bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full text-center font-medium">
                              <span className="font-mono font-bold leading-none" dir="ltr">{savedVolsCount}/{totalVolsCount}</span>
                              <span className="leading-none">مجلدات</span>
                            </span>
                          </div>
                          <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50 dark:bg-[#0D131A]">
                                {group.vols.map(stat => (
                                  <div key={stat.volId} className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl p-4 hover:border-emerald-500/40 transition-colors flex flex-col relative overflow-hidden group">
                                    <h5 className="font-kufi font-bold text-slate-800 dark:text-[#E2E8F0] mb-3 text-center text-sm sm:text-base tracking-wide">{stat.name}</h5>
                                    
                                    <div className="mb-4">
                                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5 font-medium">
                                        <span>نسبة الحفظ</span>
                                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{stat.progressPercent}%</span>
                                      </div>
                                      <div className="w-full h-1.5 bg-slate-200 dark:bg-[#0B1017] rounded-full overflow-hidden border border-slate-300/40 dark:border-white/[0.05]">
                                        <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000 rounded-full" style={{ width: `${stat.progressPercent}%` }}></div>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 text-center">{stat.totalMemorized} من {stat.estimatedTotalPages} صفحة</p>
                                    </div>
                                    
                                    <div className="flex-1 min-h-[50px] mb-4">
                                      {stat.sortedPages.length > 0 ? (
                                         <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed max-h-16 overflow-y-auto custom-scrollbar">
                                           الصفحات: {formatPagesToRanges(stat.sortedPages)}
                                         </p>
                                      ) : (
                                         <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center italic mt-2">لم يتم حفظ أي صفحات</p>
                                      )}
                                    </div>

                                    {batchEntryVolId === stat.volId ? (
                                      <div className="bg-slate-100 dark:bg-[#121A24] border border-emerald-500/20 p-2.5 rounded-lg mb-3 flex flex-col gap-2 animate-[fadeIn_0.2s_ease-out]">
                                        <div className="flex items-center gap-2">
                                          <input 
                                            type="number" min={1} placeholder="من ص"
                                            value={batchFromPage} onChange={e => setBatchFromPage(e.target.value === '' ? '' : parseInt(e.target.value))}
                                            className="w-1/2 bg-white dark:bg-[#0B1017] border border-emerald-500/30 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white text-center outline-none focus:border-emerald-500"
                                          />
                                          <input 
                                            type="number" min={1} placeholder="إلى ص"
                                            value={batchToPage} onChange={e => setBatchToPage(e.target.value === '' ? '' : parseInt(e.target.value))}
                                            className="w-1/2 bg-white dark:bg-[#0B1017] border border-emerald-500/30 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white text-center outline-none focus:border-emerald-500"
                                          />
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <button 
                                            onClick={handleBatchMemorization}
                                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold py-1.5 rounded-lg transition-colors"
                                          >
                                            حفظ الدفعة
                                          </button>
                                          <button 
                                            onClick={() => setBatchEntryVolId(null)}
                                            className="px-2 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] rounded-lg transition-colors"
                                          >
                                            إلغاء
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => setBatchEntryVolId(stat.volId)}
                                        className="mb-3 w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        تسجيل حفظ دفعة يدوياً
                                      </button>
                                    )}
                                    
                                    <button
                                      onClick={() => {
                                        openVolume(stat.volId);
                                        setShowGlobalProgress(false);
                                      }}
                                      className="mt-auto w-full py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/10 dark:hover:bg-emerald-600/20 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100"
                                    >
                                      انتقال للمجلد <span className="rotate-180">➔</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
                
                <NotesSection 
                  isOpen={historyAccordion === 998} 
                  onToggle={() => setHistoryAccordion(historyAccordion === 998 ? -1 : 998)}
                  onJumpToNote={(volId, pageNum) => {
                    setShowGlobalProgress(false);
                    handleJumpToNote(volId, pageNum);
                  }}
                />

                <div className="mb-8">
                  <div className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden transition-all duration-300">
                    <button 
                      onClick={() => setHistoryAccordion(historyAccordion === 999 ? -1 : 999)}
                      className={`w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-right transition-colors ${historyAccordion === 999 ? 'bg-slate-100 dark:bg-[#1E293B]' : 'hover:bg-slate-50 dark:hover:bg-[#1E293B]'}`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <History className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="font-kufi font-bold text-slate-800 dark:text-[#E2E8F0] text-sm sm:text-base">النشاط الأخير</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {recentLogsForList.length > 0 && (
                          <span className="shrink-0 text-[10px] sm:text-xs bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-1 rounded-full font-medium">
                            {recentLogsForList.length} سجلات
                          </span>
                        )}
                        <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${historyAccordion === 999 ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    
                    <AnimatePresence>
                      {historyAccordion === 999 && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 bg-slate-50 dark:bg-[#0D131A] flex flex-col gap-3">
                            <div className="flex justify-end mb-2">
                              {recentLogsForList.length > 0 && (
                                <button
                                  onClick={() => {
                                    setLogToDelete({ type: 'all' });
                                  }}
                                  className="text-xs flex items-center gap-1.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-500/20 transition-all font-medium cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>مسح كل السجلات</span>
                                </button>
                              )}
                            </div>
                            
                            {recentLogsForList.length > 0 ? (
                              <ul className="space-y-3">
                                {recentLogsForList.map((log, i) => {
                                  const date = new Date(log.date);
                                  const today = new Date();
                                  const isToday = date.toDateString() === today.toDateString();
                                  const dateStr = isToday ? 'اليوم' : date.toLocaleDateString('ar-EG', { month: 'long', day: 'numeric' });
                                  const timeStr = date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
                                  const volName = volumesStats.find(v => v.volId === log.volId)?.name || `المجلد ${log.volId}`;
                                  
                                  let pageText = '';
                                  if (log.page !== undefined) {
                                    pageText = `الصفحة ${log.page}`;
                                  } else if (log.from !== undefined && log.to !== undefined) {
                                    pageText = `الصفحات من ${log.from} إلى ${log.to}`;
                                  } else {
                                    pageText = 'صفحة غير معروفة';
                                  }
                                  
                                  return (
                                    <li key={i} className="flex items-start gap-3 p-3 bg-white dark:bg-[#16202C] rounded-xl border border-slate-200 dark:border-white/[0.08] shadow-sm">
                                      <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 flex-shrink-0"></div>
                                      <div className="flex-1">
                                        <p className="text-sm text-slate-800 dark:text-slate-200">
                                          تم تعليم <span className="text-emerald-600 dark:text-emerald-400 font-bold">{pageText}</span> كمحفوظة في <span className="text-amber-700 dark:text-amber-300 font-bold">{volName}</span>
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                          {dateStr} - {timeStr}
                                        </p>
                                      </div>
                                      <button
                                        onClick={() => {
                                          setLogToDelete({ type: 'single', log });
                                        }}
                                        className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="حذف هذا السجل"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : (
                              <div className="text-center py-6 bg-white dark:bg-[#16202C] rounded-xl border border-slate-200 dark:border-white/[0.08]">
                                <p className="text-slate-500 dark:text-slate-400 mb-1">لا يوجد نشاط مسجل بعد</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500">سجل إنجازك اليومي وسيظهر هنا</p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <AccountModal isOpen={showAccountModal} onClose={() => setShowAccountModal(false)} />
      {showDataMigration && <DataMigrationModal onComplete={() => setShowDataMigration(false)} />}

      {/* Resume Modal for 3 Bookmarks */}
      {showResumeModal && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm dir-rtl animate-in fade-in duration-200"
          onClick={() => { setShowResumeModal(false); setDeleteConfirmSlotInModal(null); }}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-[#f8faf9] dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl flex flex-col relative text-slate-900 dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-white/[0.08] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <Bookmark className="w-5 h-5 fill-emerald-500/20" />
                </div>
                <div>
                  <h3 className="text-lg font-kufi font-bold text-slate-900 dark:text-[#F8FAFC]">اختر الفاصل للمتابعة</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri">استئناف القراءة والحفظ من الفواصل</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowResumeModal(false); setDeleteConfirmSlotInModal(null); }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Delete confirmation banner in modal */}
            {deleteConfirmSlotInModal && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 dark:bg-red-500/20 border border-red-500/30 text-xs sm:text-sm text-red-700 dark:text-red-200 flex items-center justify-between">
                <span>
                  {deleteConfirmSlotInModal === 'audio'
                    ? 'هل تريد بالفعّل حذف الفاصل الصوتي المثبت (📌)؟'
                    : deleteConfirmSlotInModal === 'session'
                    ? 'هل تريد بالفعّل حذف الموضع الأخير المستأنف؟'
                    : `هل تريد بالفعّل حذف فاصل (${deleteConfirmSlotInModal === 'hifz' ? 'الحفظ 🟢' : deleteConfirmSlotInModal === 'murajaa' ? 'المراجعة 🔵' : 'القراءة 🟠'})؟`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (deleteConfirmSlotInModal === 'audio') {
                        handleRemoveBookmark();
                      } else if (deleteConfirmSlotInModal === 'session') {
                        handleDeleteSavedSession();
                      } else {
                        handleDeleteBookmarkSlot(deleteConfirmSlotInModal);
                      }
                      setDeleteConfirmSlotInModal(null);
                    }}
                    className="px-2.5 py-1 bg-red-600 text-white rounded-lg font-bold hover:bg-red-500 transition-colors text-xs cursor-pointer"
                  >
                    حذف
                  </button>
                  <button
                    onClick={() => setDeleteConfirmSlotInModal(null)}
                    className="px-2.5 py-1 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-gray-300 rounded-lg hover:bg-slate-300 dark:hover:bg-white/20 transition-colors text-xs cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}

            {/* 3 Slots */}
            <div className="space-y-3">

              {/* Slot 0: Last Position */}
              {savedSession && savedSession.bookId && (
                <div 
                  onClick={() => handleSelectResumeSlot({
                    bookId: Number(savedSession.bookId),
                    bookTitle: getVolumeName(Number(savedSession.bookId)),
                    pdfPage: savedSession.pdfPage || 1,
                    trackId: savedSession.trackId,
                    audioTime: savedSession.audioTimestamp ?? savedSession.audioTime ?? 0,
                    updatedAt: savedSession.updatedAt ? new Date(savedSession.updatedAt).toLocaleDateString('ar-EG') : 'جلسة حديثة'
                  })}
                  className="group cursor-pointer p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/20 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/30 transition-all duration-200 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1 rounded-lg bg-emerald-600 text-white shadow-xs">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <span className="font-amiri font-bold text-emerald-800 dark:text-emerald-300 text-base sm:text-lg">الموضع الأخير</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-amiri font-bold bg-emerald-200 dark:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 px-2.5 py-0.5 rounded-full">
                        الصفحة {savedSession.pdfPage || 1}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmSlotInModal('session');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="حذف الموضع الأخير"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pr-7 font-amiri">
                    <div className="font-bold text-sm">{getVolumeName(Number(savedSession.bookId))}</div>
                    {savedSession.trackId && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        المقطع الصوتي: {savedSession.trackId}
                        {typeof savedSession.audioTimestamp === 'number' && savedSession.audioTimestamp > 0 && (
                          <span className="mr-2 font-mono text-emerald-700 dark:text-emerald-300">({formatTime(savedSession.audioTimestamp)})</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-2 text-left text-xs font-amiri font-bold text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 flex items-center justify-end gap-1">
                    <span>انقر للاستئناف</span>
                    <span className="text-base">←</span>
                  </div>
                </div>
              )}

              {/* Slot: Audio Bookmark 📌 */}
              {audioBookmark ? (
                <div 
                  onClick={() => {
                    handleSelectResumeSlot({
                      bookId: Number(audioBookmark.volId),
                      bookTitle: getVolumeName(Number(audioBookmark.volId)),
                      pdfPage: 1,
                      trackId: audioBookmark.hadithId,
                      audioTime: audioBookmark.timestamp,
                      updatedAt: 'فاصل صوتي مثبت'
                    });
                  }}
                  className="group cursor-pointer p-4 rounded-2xl border border-amber-500/40 bg-amber-50/50 dark:bg-[#1A1813] hover:bg-amber-50 dark:hover:bg-[#252016] hover:border-amber-500/70 transition-all duration-200 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1 rounded-lg bg-amber-500 text-white shadow-xs">
                        <Pin className="w-4 h-4 fill-white" />
                      </div>
                      <span className="font-amiri font-bold text-amber-800 dark:text-amber-300 text-base sm:text-lg">الفاصل الصوتي المثبت 📌</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-amber-100 dark:bg-amber-500/20 border border-amber-500/30 text-amber-800 dark:text-amber-200 px-2.5 py-0.5 rounded-full">
                        {formatTime(audioBookmark.timestamp)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmSlotInModal('audio');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="حذف الفاصل الصوتي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pr-7 font-amiri">
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">{getVolumeName(Number(audioBookmark.volId))}</div>
                    {audioBookmark.title && (
                      <div className="text-xs text-amber-700 dark:text-amber-300 truncate">
                        الحديث / المقطع: {audioBookmark.title}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-2.5 text-left text-xs font-amiri font-bold text-amber-700 dark:text-amber-400 group-hover:text-amber-800 dark:group-hover:text-amber-300 flex items-center justify-end gap-1">
                    <span>انقر للاستماع من موضع الفاصل</span>
                    <span className="text-base">←</span>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/[0.05] bg-slate-100/60 dark:bg-[#121A24]/60 opacity-60 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Pin className="w-4 h-4 text-slate-400 dark:text-slate-600" />
                    <div>
                      <span className="font-amiri font-bold text-slate-500 dark:text-slate-400 text-sm">الفاصل الصوتي المثبت 📌</span>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-amiri mt-0.5">يمكنك تثبيته من أيقونة الدبوس 📌 في مشغل الصوت</p>
                    </div>
                  </div>
                  <span className="text-xs font-amiri text-slate-500 bg-slate-200 dark:bg-white/[0.05] px-2 py-0.5 rounded-full">فارغ</span>
                </div>
              )}

              {/* Slot 1: Hifz 🟢 */}
              {threeBookmarks.hifz ? (
                <div 
                  onClick={() => handleSelectResumeSlot(threeBookmarks.hifz!)}
                  className="group cursor-pointer p-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-[#121A24] hover:bg-emerald-50 dark:hover:bg-[#1E293B] hover:border-emerald-500/60 transition-all duration-200 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-5 h-5 fill-emerald-500 text-emerald-500 dark:fill-emerald-400 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                      <span className="font-amiri font-bold text-emerald-700 dark:text-emerald-300 text-base sm:text-lg">فاصل الحفظ 🟢</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-amiri font-bold bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200 px-2.5 py-0.5 rounded-full">
                        الصفحة {threeBookmarks.hifz.pdfPage}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmSlotInModal('hifz');
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                        title="حذف الفاصل"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pr-7 font-amiri">
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">{threeBookmarks.hifz.bookTitle}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">تاريخ الحفظ: {threeBookmarks.hifz.updatedAt}</div>
                    {threeBookmarks.hifz.hadithTitle && (
                      <div className="text-xs text-emerald-700 dark:text-emerald-300/90 truncate">الموضع الصوتي: {threeBookmarks.hifz.hadithTitle}</div>
                    )}
                  </div>
                  
                  <div className="mt-2.5 text-left text-xs font-amiri font-bold text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 flex items-center justify-end gap-1">
                    <span>انقر للاستئناف والبدء</span>
                    <span className="text-base">←</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.05] bg-slate-100/60 dark:bg-[#121A24]/60 opacity-60 flex items-center justify-between cursor-not-allowed">
                  <div className="flex items-center gap-2.5">
                    <Bookmark className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                    <div>
                      <span className="font-amiri font-bold text-slate-500 dark:text-slate-400 text-base">فاصل الحفظ 🟢</span>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-amiri mt-0.5">لا يوجد حفظ</p>
                    </div>
                  </div>
                  <span className="text-xs font-amiri text-slate-500 bg-slate-200 dark:bg-white/[0.05] px-2.5 py-1 rounded-full">فارغ</span>
                </div>
              )}

              {/* Slot 2: Murajaa 🔵 */}
              {threeBookmarks.murajaa ? (
                <div 
                  onClick={() => handleSelectResumeSlot(threeBookmarks.murajaa!)}
                  className="group cursor-pointer p-4 rounded-2xl border border-sky-500/30 bg-sky-50/40 dark:bg-[#121A24] hover:bg-sky-50 dark:hover:bg-[#1E293B] hover:border-sky-500/60 transition-all duration-200 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-5 h-5 fill-sky-500 text-sky-500 dark:fill-sky-400 dark:text-sky-400 group-hover:scale-110 transition-transform" />
                      <span className="font-amiri font-bold text-sky-700 dark:text-sky-300 text-base sm:text-lg">فاصل المراجعة 🔵</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-amiri font-bold bg-sky-100 dark:bg-sky-500/20 border border-sky-500/30 text-sky-700 dark:text-sky-200 px-2.5 py-0.5 rounded-full">
                        الصفحة {threeBookmarks.murajaa.pdfPage}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmSlotInModal('murajaa');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="حذف الفاصل"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pr-7 font-amiri">
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">{threeBookmarks.murajaa.bookTitle}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">تاريخ الحفظ: {threeBookmarks.murajaa.updatedAt}</div>
                    {threeBookmarks.murajaa.hadithTitle && (
                      <div className="text-xs text-sky-700 dark:text-sky-300/90 truncate">الموضع الصوتي: {threeBookmarks.murajaa.hadithTitle}</div>
                    )}
                  </div>

                  <div className="mt-2.5 text-left text-xs font-amiri font-bold text-sky-600 dark:text-sky-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 flex items-center justify-end gap-1">
                    <span>انقر للاستئناف والبدء</span>
                    <span className="text-base">←</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.05] bg-slate-100/60 dark:bg-[#121A24]/60 opacity-60 flex items-center justify-between cursor-not-allowed">
                  <div className="flex items-center gap-2.5">
                    <Bookmark className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                    <div>
                      <span className="font-amiri font-bold text-slate-500 dark:text-slate-400 text-base">فاصل المراجعة 🔵</span>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-amiri mt-0.5">لا يوجد مراجعة</p>
                    </div>
                  </div>
                  <span className="text-xs font-amiri text-slate-500 bg-slate-200 dark:bg-white/[0.05] px-2.5 py-1 rounded-full">فارغ</span>
                </div>
              )}

              {/* Slot 3: Qiraa 🟠 */}
              {threeBookmarks.qiraa ? (
                <div 
                  onClick={() => handleSelectResumeSlot(threeBookmarks.qiraa!)}
                  className="group cursor-pointer p-4 rounded-2xl border border-orange-500/30 bg-orange-50/40 dark:bg-[#121A24] hover:bg-orange-50 dark:hover:bg-[#1E293B] hover:border-orange-500/60 transition-all duration-200 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-5 h-5 fill-orange-500 text-orange-500 dark:fill-orange-400 dark:text-orange-400 group-hover:scale-110 transition-transform" />
                      <span className="font-amiri font-bold text-orange-700 dark:text-orange-300 text-base sm:text-lg">فاصل القراءة 🟠</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-amiri font-bold bg-orange-100 dark:bg-orange-500/20 border border-orange-500/30 text-orange-700 dark:text-orange-200 px-2.5 py-0.5 rounded-full">
                        الصفحة {threeBookmarks.qiraa.pdfPage}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmSlotInModal('qiraa');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="حذف الفاصل"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pr-7 font-amiri">
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">{threeBookmarks.qiraa.bookTitle}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">تاريخ الحفظ: {threeBookmarks.qiraa.updatedAt}</div>
                    {threeBookmarks.qiraa.hadithTitle && (
                      <div className="text-xs text-orange-700 dark:text-orange-300/90 truncate">الموضع الصوتي: {threeBookmarks.qiraa.hadithTitle}</div>
                    )}
                  </div>

                  <div className="mt-2.5 text-left text-xs font-amiri font-bold text-orange-600 dark:text-orange-400 group-hover:text-orange-700 dark:group-hover:text-orange-300 flex items-center justify-end gap-1">
                    <span>انقر للاستئناف والبدء</span>
                    <span className="text-base">←</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.05] bg-slate-100/60 dark:bg-[#121A24]/60 opacity-60 flex items-center justify-between cursor-not-allowed">
                  <div className="flex items-center gap-2.5">
                    <Bookmark className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                    <div>
                      <span className="font-amiri font-bold text-slate-500 dark:text-slate-400 text-base">فاصل القراءة 🟠</span>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-amiri mt-0.5">لا يوجد قراءة</p>
                    </div>
                  </div>
                  <span className="text-xs font-amiri text-slate-500 bg-slate-200 dark:bg-white/[0.05] px-2.5 py-1 rounded-full">فارغ</span>
                </div>
              )}

            </div>

          </motion.div>
        </div>
      )}


      {/* Volume Download Options Modal (PDF or Full Audio Index) */}
      {activeVolumeDownload && (
        <VolumeDownloadModal
          volumeId={activeVolumeDownload.id}
          volumeName={activeVolumeDownload.name}
          pdfUrl={activeVolumeDownload.pdfUrl}
          isOpen={!!activeVolumeDownload}
          onClose={() => setActiveVolumeDownload(null)}
        />
      )}

    </div>
  );
}
