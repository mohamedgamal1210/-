import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

try {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version || '4.10.38'}/build/pdf.worker.min.mjs`;
} catch (e) {
  console.warn('Could not set PDF workerSrc:', e);
}
import { ZoomIn, ZoomOut, ChevronRight, ChevronLeft, Bookmark, BookmarkCheck, ExternalLink, RefreshCw, BookOpen, Menu, CheckCircle, Loader2, Maximize, Minimize, Home, Bell, FileText, Trash2, X, ArrowRight, Pin, MapPin } from 'lucide-react';
import { Hadith, getFinalPdfUrl, ThreeBookmarks, getGharibPdfUrl, getGharibTitle } from './data';
import { getPDFSource } from './lib/pdfCache';

interface PdfViewerProps {
  volumeId: number;
  pdfUrl?: string;
  currentHadith?: Hadith | null;
  onOpenSidebar?: () => void;
  isSaved?: boolean;
  toggleSaved?: () => void;
  isBookmarked?: boolean;
  toggleBookmark?: () => void;
  isImmersiveMode?: boolean;
  toggleImmersiveMode?: () => void;
  setImmersiveMode?: (state: boolean) => void;
  onHome?: () => void;
  onBack?: () => void;
  onLogMemo?: () => void;
  memoLogs?: any[];
  memorizedPages?: number[];
  togglePageMemorized?: (page: number) => void;
  onShowGlobalProgress?: () => void;
  onOpenSyncModal?: () => void;
  onOpenNotificationModal?: () => void;
  onPageChange?: (page: number) => void;
  threeBookmarks?: ThreeBookmarks;
  userNotes?: { bookId: string; pageNumber: number; content: string }[];
  onNoteChange?: (volId: number, pageNum: number, note: string) => void;
  onSaveBookmarkSlot?: (slot: 'hifz' | 'murajaa' | 'qiraa', bookId: number, pdfPage: number, trackId?: string, hadithTitle?: string, audioTime?: number) => void;
  onDeleteBookmarkSlot?: (slot: 'hifz' | 'murajaa' | 'qiraa') => void;
  currentAudioTime?: number;
  audioBookmark?: { volId: number; hadithId: string; timestamp: number; title?: string } | null;
  onDeleteAudioBookmark?: () => void;
  onSaveAudioBookmark?: () => void;
  onJumpToAudioBookmark?: (volId: number, hadithId: string, timestamp: number) => void;
}

const resolvePdfSrc = (bookId: number | string) => {
  if (!bookId) return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/first.pdf';
  const cleanId = String(bookId || "").trim().replace(/^\/+/, "");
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
};

export { resolvePdfSrc };

const isMainVolume = (id: number) => id <= 6 || (id >= 21 && id <= 26) || (id >= 31 && id <= 35) || (id >= 41 && id <= 43) || (id >= 51 && id <= 55) || (id >= 61 && id <= 64);
const getVolumeName = (volumeId: number) => {
  if (volumeId >= 61 && volumeId <= 64) {
    const names = [
      'زوائد صحيح ابن خزيمة',
      'زوائد صحيح ابن حبان',
      'زوائد مستدرك الحاكم',
      'زوائد معاجم الطبراني'
    ];
    return names[volumeId - 61] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 51 && volumeId <= 55) {
    const names = [
      'زوائد مسند الإمام أحمد',
      'زوائد مسند ابن أبي شيبة',
      'زوائد مسند إسحاق بن راهويه',
      'زوائد مسند البزار',
      'زوائد مسند أبي يعلى'
    ];
    return names[volumeId - 51] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 41 && volumeId <= 43) {
    const names = [
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الأول',
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثاني',
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثالث'
    ];
    return names[volumeId - 41] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 31 && volumeId <= 35) {
    const names = [
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الأول',
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الثاني',
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الثالث',
      'الإمام عبد الحق الإشبيلي - مفردات البخاري',
      'الإمام عبد الحق الإشبيلي - مفردات مسلم'
    ];
    return names[volumeId - 31];
  }
  if (volumeId >= 21 && volumeId <= 26) {
    return ['زوائد سنن أبي داود - الجزء الأول', 'زوائد سنن أبي داود - الجزء الثاني', 'زوائد سنن الترمذي', 'زوائد سنن النسائي', 'زوائد سنن ابن ماجه', 'زوائد سنن الدارمي'][volumeId - 21];
  }
  if (volumeId >= 11 && volumeId <= 16) {
    return `غريب الألفاظ - المجلد ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][volumeId - 11]}`;
  }
  return `مجموعة الشيخ يحيى اليحيى - المجلد ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][(volumeId - 1) % 6] || 'الأول'}`;
};

const VOLUME_TOTAL_PAGES: Record<number, number> = {
  // يحيى اليحيى
  1: 188,
  2: 191,
  3: 209,
  4: 174,
  5: 174,
  6: 212,
  // زوائد السنن
  21: 284,
  22: 277,
  23: 227,
  24: 52,
  25: 73,
  26: 20,
  // الإشبيلي
  31: 262,
  32: 268,
  33: 266,
  34: 236,
  35: 338,
  // مختصر الإشبيلي
  41: 391,
  42: 381,
  43: 388,
  // زوائد المسانيد
  51: 300,
  52: 300,
  53: 300,
  54: 300,
  55: 300,
  // زوائد الصحاح والمعاجم
  61: 300,
  62: 300,
  63: 300,
  64: 300,
};

export const PdfViewer: React.FC<PdfViewerProps> = ({ 
  volumeId, 
  pdfUrl: customPdfUrl,
  currentHadith, 
  onOpenSidebar,
  isSaved,
  toggleSaved,
  isBookmarked,
  toggleBookmark,
  isImmersiveMode,
  toggleImmersiveMode,
  setImmersiveMode,
  onHome,
  onBack,
  onLogMemo,
  memoLogs = [],
  memorizedPages = [],
  togglePageMemorized,
  onShowGlobalProgress,
  onOpenSyncModal,
  onOpenNotificationModal,
  onPageChange,
  threeBookmarks,
  userNotes,
  onNoteChange,
  onSaveBookmarkSlot,
  onDeleteBookmarkSlot,
  currentAudioTime,
  audioBookmark,
  onDeleteAudioBookmark,
  onSaveAudioBookmark,
  onJumpToAudioBookmark
}) => {
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);
  const [showNotesPopover, setShowNotesPopover] = useState(false);
  const [deleteConfirmSlot, setDeleteConfirmSlot] = useState<'hifz' | 'murajaa' | 'qiraa' | 'audio' | null>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [lastScrollTop, setLastScrollTop] = useState(0);
  const [pageNumber, setPageNumber] = useState<number>(() => {
    if (typeof window !== 'undefined' && volumeId) {
      const savedPage = localStorage.getItem(`pdf_page_vol_${volumeId}`) || localStorage.getItem(`last_page_${volumeId}`);
      if (savedPage) {
        const parsed = parseInt(savedPage, 10);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
    return 1;
  });

  // In-Reader Gharib Floating Overlay State
  const gharibPdfUrl = getGharibPdfUrl(volumeId);
  const gharibTitle = getGharibTitle(volumeId);
  const [showGharibModal, setShowGharibModal] = useState(false);
  const [gharibNumPages, setGharibNumPages] = useState<number | null>(null);
  const [gharibPage, setGharibPage] = useState<number>(() => {
    if (typeof window !== 'undefined' && volumeId) {
      const saved = localStorage.getItem(`gharib_page_vol_${volumeId}`);
      if (saved) {
        const p = parseInt(saved, 10);
        if (!isNaN(p) && p > 0) return p;
      }
    }
    return 1;
  });
  const [gharibInputPage, setGharibInputPage] = useState<string>(() => {
    if (typeof window !== 'undefined' && volumeId) {
      const saved = localStorage.getItem(`gharib_page_vol_${volumeId}`);
      if (saved) return saved;
    }
    return '1';
  });
  const [gharibScaleMode, setGharibScaleMode] = useState<'fit-width' | 'manual'>('fit-width');
  const [gharibScale, setGharibScale] = useState<number>(1.1);
  const gharibContainerRef = useRef<HTMLDivElement>(null);
  const [gharibContainerWidth, setGharibContainerWidth] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && volumeId) {
      const saved = localStorage.getItem(`gharib_page_vol_${volumeId}`);
      const p = saved ? parseInt(saved, 10) : 1;
      const validP = !isNaN(p) && p > 0 ? p : 1;
      setGharibPage(validP);
      setGharibInputPage(validP.toString());
    }
  }, [volumeId]);

  useEffect(() => {
    if (!showGharibModal || !gharibContainerRef.current) return;
    const updateWidth = () => {
      if (gharibContainerRef.current) {
        setGharibContainerWidth(gharibContainerRef.current.clientWidth);
      }
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(gharibContainerRef.current);
    return () => ro.disconnect();
  }, [showGharibModal]);

  const changeGharibPage = (delta: number) => {
    setGharibPage(prev => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (gharibNumPages && next > gharibNumPages) return gharibNumPages;
      setGharibInputPage(next.toString());
      if (typeof window !== 'undefined' && volumeId) {
        localStorage.setItem(`gharib_page_vol_${volumeId}`, next.toString());
      }
      return next;
    });
  };

  const handleGharibPageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(gharibInputPage, 10);
    if (!isNaN(parsed) && parsed >= 1 && (!gharibNumPages || parsed <= gharibNumPages)) {
      setGharibPage(parsed);
      if (typeof window !== 'undefined' && volumeId) {
        localStorage.setItem(`gharib_page_vol_${volumeId}`, parsed.toString());
      }
    } else {
      setGharibInputPage(gharibPage.toString());
    }
  };

  useEffect(() => {
    // Jump to hadith page if specifically selecting a hadith
    if (currentHadith?.page && volumeId <= 4) {
      setPageNumber(currentHadith.page);
    }
  }, [currentHadith]);
  const [pageNote, setPageNote] = useState<string>('');
  const noteDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const latestNoteRef = useRef<string>('');
  const [inputPage, setInputPage] = useState<string>(() => {
    if (typeof window !== 'undefined' && volumeId) {
      const savedPage = localStorage.getItem(`pdf_page_vol_${volumeId}`) || localStorage.getItem(`last_page_${volumeId}`);
      if (savedPage) return savedPage;
    }
    return '1';
  });
  const [reviewPages, setReviewPages] = useState<number[]>([]);
  const activeVolumeIdRef = useRef<number>(volumeId);
  
  const [scaleMode, setScaleMode] = useState<'fit-width' | 'fit-page' | 'manual'>('fit-width');
  const [manualScale, setManualScale] = useState<number>(1.2);
  const [cssScale, setCssScale] = useState<number>(1);
  const [cssOrigin, setCssOrigin] = useState<string>('50% 50%');
  const pinchState = useRef({ initialDist: 0, currentCssScale: 1 });
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [containerHeight, setContainerHeight] = useState<number>(0);
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let isPinching = false;
    let initialScale = manualScale;
    let singleTouchStartX: number | null = null;
    let singleTouchStartY: number | null = null;
    let isSingleTouch = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        isSingleTouch = false;
        isPinching = true;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchState.current.initialDist = Math.hypot(dx, dy);
        pinchState.current.currentCssScale = 1;

        const rect = el.getBoundingClientRect();
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const ox = ((cx - rect.left + el.scrollLeft) / el.scrollWidth) * 100;
        const oy = ((cy - rect.top + el.scrollTop) / el.scrollHeight) * 100;
        setCssOrigin(`${ox}% ${oy}%`);
      } else if (e.touches.length === 1) {
        isSingleTouch = true;
        singleTouchStartX = e.touches[0].clientX;
        singleTouchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && isPinching) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        
        let scaleFactor = dist / pinchState.current.initialDist;
        if (scaleFactor < 0.2) scaleFactor = 0.2;
        if (scaleFactor > 5) scaleFactor = 5;
        
        pinchState.current.currentCssScale = scaleFactor;
        setCssScale(scaleFactor);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isPinching && e.touches.length < 2) {
        isPinching = false;
        isSingleTouch = false;
        if (pinchState.current.currentCssScale !== 1) {
          let newScale = initialScale * pinchState.current.currentCssScale;
          newScale = Math.max(0.5, Math.min(newScale, 5.0));
          
          setScaleMode('manual');
          setManualScale(newScale);
          
          pinchState.current.currentCssScale = 1;
          setCssScale(1);
        }
      } else if (isSingleTouch && e.changedTouches.length === 1 && singleTouchStartX !== null && singleTouchStartY !== null) {
        const singleTouchEndX = e.changedTouches[0].clientX;
        const singleTouchEndY = e.changedTouches[0].clientY;
        
        const diffX = singleTouchStartX - singleTouchEndX;
        const diffY = singleTouchStartY - singleTouchEndY;
        
        // Ensure threshold > 50px
        if (Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX > 50) {
            changePage(-1); // Swipe left -> prev
          } else if (diffX < -50) {
            changePage(1); // Swipe right -> next
          }
        }
        
        isSingleTouch = false;
        singleTouchStartX = null;
        singleTouchStartY = null;
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd);
    el.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [manualScale]);

  const rawUrl = customPdfUrl || resolvePdfSrc(volumeId);
  const [pdfUrl, setPdfUrl] = useState<string>(rawUrl);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    getPDFSource(rawUrl).then((src) => {
      if (active) {
        setPdfUrl(src);
        if (src.startsWith('blob:')) {
          objectUrl = src;
        }
      } else if (src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
    });
    return () => { 
      active = false; 
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [rawUrl]);

  const onNoteChangeRef = useRef(onNoteChange);
  useEffect(() => {
    onNoteChangeRef.current = onNoteChange;
  }, [onNoteChange]);

  useEffect(() => {
    if (typeof window !== 'undefined' && volumeId && pageNumber) {
      let n = '';
      if (userNotes && Array.isArray(userNotes)) {
        const noteObj = userNotes.find(item => item && item.bookId === String(volumeId) && item.pageNumber === pageNumber);
        if (noteObj) n = noteObj.content;
      } else {
        const savedArr = localStorage.getItem('rawaq_user_notes');
        if (savedArr) {
          try {
            const arr = JSON.parse(savedArr);
            if (Array.isArray(arr)) {
              const noteObj = arr.find((item: any) => item && item.bookId === String(volumeId) && item.pageNumber === pageNumber);
              if (noteObj) n = noteObj.content;
            }
          } catch(e) {}
        }
      }
      setPageNote(prev => (prev !== n ? n : prev));
      latestNoteRef.current = n;
    } else {
      setPageNote(prev => (prev !== '' ? '' : prev));
      latestNoteRef.current = '';
    }
  }, [volumeId, pageNumber, userNotes]);

  useEffect(() => {
    return () => {
      if (noteDebounceRef.current) {
        clearTimeout(noteDebounceRef.current);
        noteDebounceRef.current = null;
        if (onNoteChangeRef.current && typeof window !== 'undefined' && volumeId && pageNumber) {
          onNoteChangeRef.current(volumeId, pageNumber, latestNoteRef.current);
        }
      }
    };
  }, [volumeId, pageNumber]);

  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setPageNote(val);
    latestNoteRef.current = val;
    
    if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current);
    
    noteDebounceRef.current = setTimeout(() => {
      noteDebounceRef.current = null;
      if (typeof window !== 'undefined' && volumeId && pageNumber) {
        if (onNoteChange) {
          onNoteChange(volumeId, pageNumber, val);
        } else {
          if (val) {
            localStorage.setItem(`pdf_note_vol_${volumeId}_page_${pageNumber}`, val);
          } else {
            localStorage.removeItem(`pdf_note_vol_${volumeId}_page_${pageNumber}`);
          }
        }
      }
    }, 1000);
  };

  // Restore saved position & bookmarks per volume
  useEffect(() => {
    if (typeof window !== 'undefined' && volumeId) {
      activeVolumeIdRef.current = volumeId;
      localStorage.setItem('app_last_volume', volumeId.toString());
      
      let targetPage = 1;
      const savedPage = localStorage.getItem(`pdf_page_vol_${volumeId}`) || localStorage.getItem(`last_page_${volumeId}`);
      if (savedPage) {
        const p = parseInt(savedPage, 10);
        if (p > 0) targetPage = p;
      }

      setPageNumber(targetPage);
      setInputPage(targetPage.toString());

      const savedReviews = localStorage.getItem(`pdf_review_vol_${volumeId}`);
      if (savedReviews) {
        try {
          setReviewPages(JSON.parse(savedReviews));
        } catch {
          setReviewPages([]);
        }
      } else {
        setReviewPages([]);
      }
    }
  }, [volumeId]);

  const onPageChangeRef = useRef(onPageChange);
  useEffect(() => {
    onPageChangeRef.current = onPageChange;
  }, [onPageChange]);

  // Save current page and last volume on page change
  useEffect(() => {
    if (activeVolumeIdRef.current !== volumeId) {
      return;
    }
    if (typeof window !== 'undefined' && volumeId && pageNumber > 0) {
      localStorage.setItem(`pdf_page_vol_${volumeId}`, pageNumber.toString());
      localStorage.setItem(`last_page_${volumeId}`, pageNumber.toString());
      localStorage.setItem('app_last_volume', volumeId.toString());

      try {
        const rawSession = localStorage.getItem('user_last_session') || localStorage.getItem('last_user_session');
        const session = rawSession ? JSON.parse(rawSession) : {};
        const updatedSession = {
          ...session,
          bookId: volumeId,
          pdfPage: pageNumber
        };
        localStorage.setItem('user_last_session', JSON.stringify(updatedSession));
        localStorage.setItem('last_user_session', JSON.stringify(updatedSession));
      } catch (e) {}

      if (onPageChangeRef.current) {
        onPageChangeRef.current(pageNumber);
      }
    }
  }, [volumeId, pageNumber]);

  // Scroll to top on page change
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [pageNumber]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.page) {
        const targetPage = Number(customEvent.detail.page);
        if (targetPage >= 1 && targetPage <= (numPages || 9999)) {
          setPageNumber(targetPage);
          savePage(targetPage);
          if (containerRef.current) {
            containerRef.current.scrollTop = 0;
          }
        }
      }
    };
    window.addEventListener('app_jump_to_page', handleJump);
    return () => window.removeEventListener('app_jump_to_page', handleJump);
  }, [numPages]);

  

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (Math.abs(scrollTop - lastScrollTop) > 20) {
      if (scrollTop > lastScrollTop && scrollTop > 50) {
        if (setImmersiveMode && !isImmersiveMode) setImmersiveMode(true);
      } else if (scrollTop < lastScrollTop) {
        if (setImmersiveMode && isImmersiveMode) setImmersiveMode(false);
      }
      setLastScrollTop(scrollTop);
    }
  };

  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    try {
      const stored = localStorage.getItem('dynamic_volume_pages');
      const parsed = stored ? JSON.parse(stored) : {};
      parsed[volumeId] = numPages;
      localStorage.setItem('dynamic_volume_pages', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('volumePagesUpdated', { detail: { volumeId, numPages } }));
      }
    } catch (e) {
      console.error('Failed to save dynamic page count', e);
    }

    let targetPage = 1;
    if (typeof window !== 'undefined' && volumeId) {
      const savedPage = localStorage.getItem(`pdf_page_vol_${volumeId}`) || localStorage.getItem(`last_page_${volumeId}`);
      if (savedPage) {
        const p = parseInt(savedPage, 10);
        if (p > 0) targetPage = p;
      }
    }

    if (targetPage > 0 && targetPage <= numPages) {
      setPageNumber(targetPage);
      setInputPage(targetPage.toString());
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
    }
  };

  const changePage = useCallback((offset: number) => {
    setPageNumber((prev) => {
      const maxPages = numPages || 9999;
      const target = prev + offset;
      return Math.min(Math.max(1, target), maxPages);
    });
  }, [numPages]);

  const changePageRef = useRef(changePage);
  useEffect(() => {
    changePageRef.current = changePage;
  }, [changePage]);

  // Keep input page synchronized with current page number
  useEffect(() => {
    setInputPage(pageNumber.toString());
  }, [pageNumber]);

  // Ensure keyboard focus is captured when viewer loads
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus();
    }
  }, []);

  // Keyboard navigation for desktop / computer
  // Arabic book reading flow requested:
  // Left arrow (السهم الأيسر / ArrowLeft) -> Next page (+1)
  // Right arrow (السهم الأيمن / ArrowRight) -> Previous page (-1)
  // Up and Down arrows are strictly excluded from changing pages.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.getAttribute('role') === 'textbox' ||
          (target.tagName === 'INPUT' && target.id !== 'pdf-page-input'))
      ) {
        return;
      }

      const isLeftArrow =
        e.key === 'ArrowLeft' ||
        e.key === 'Left' ||
        e.code === 'ArrowLeft' ||
        e.keyCode === 37;

      const isRightArrow =
        e.key === 'ArrowRight' ||
        e.key === 'Right' ||
        e.code === 'ArrowRight' ||
        e.keyCode === 39;

      if (isLeftArrow) {
        e.preventDefault();
        e.stopPropagation();
        changePageRef.current(1);
      } else if (isRightArrow) {
        e.preventDefault();
        e.stopPropagation();
        changePageRef.current(-1);
      }
    };

    // Attach listeners in capture mode to both window and document
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    document.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, []);

  const savePage = (page: number) => {
    if (typeof window !== 'undefined' && volumeId) {
      localStorage.setItem(`pdf_page_vol_${volumeId}`, page.toString());
      localStorage.setItem(`last_page_${volumeId}`, page.toString());
      localStorage.setItem('app_last_volume', volumeId.toString());
    }
    setInputPage(page.toString());
  };

  const handlePageSubmit = (e: React.SyntheticEvent) => {
    if (e && 'preventDefault' in e && e.type !== 'blur') {
      e.preventDefault();
    }
    const page = parseInt(inputPage, 10);
    if (!isNaN(page) && page >= 1 && page <= (numPages || 9999)) {
      setPageNumber(page);
      savePage(page);
    } else {
      setInputPage(pageNumber.toString());
    }
  };

  const toggleReview = () => {
    setReviewPages((prev) => {
      const isReview = prev.includes(pageNumber);
      const newReviews = isReview ? prev.filter((p) => p !== pageNumber) : [...prev, pageNumber];
      if (typeof window !== 'undefined') {
        localStorage.setItem(`pdf_review_vol_${volumeId}`, JSON.stringify(newReviews));
      }
      return newReviews;
    });
  };

  // Adjust width based on container resize for responsive PDF
  const onResize = useCallback((entries: ResizeObserverEntry[]) => {
    const [entry] = entries;
    if (entry) {
      setContainerWidth(entry.contentRect.width);
      setContainerHeight(entry.contentRect.height);
    }
  }, []);

  useEffect(() => {
    const resizeObserver = new ResizeObserver(onResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, [onResize]);

  const fullPdfLink = resolvePdfSrc(volumeId) + '#page=' + pageNumber;

  return (
    <div className="flex flex-col h-full w-full bg-slate-100 text-gray-900 relative overflow-hidden">
      
      {/* Top Header & Toolbar Wrapper with Native Safe Area Support */}
      <div 
        className={`w-full shrink-0 z-20 bg-white dark:bg-[#1A222D] border-b border-slate-200 dark:border-white/10 shadow-xs transition-all duration-300 ease-in-out select-none ${
          isImmersiveMode 
            ? "-translate-y-full opacity-0 pointer-events-none absolute top-0 left-0 right-0" 
            : "relative translate-y-0 opacity-100"
        }`}
        style={{
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
        }}
      >
        {/* Top Header Row */}
        <header className="flex items-center justify-between px-2 sm:px-3 min-h-[48px] sm:min-h-[52px] py-1.5 w-full select-none flex-nowrap gap-1">
          {/* Left side: Menu, Home, Logo, & Volume Title */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink">
            <button
              onClick={onOpenSidebar}
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-xl transition-colors shrink-0 text-emerald-700 dark:text-emerald-400 border border-slate-200/80 dark:border-white/10 cursor-pointer shadow-2xs"
              title="القائمة"
            >
              <Menu className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {onBack && (
              <button
                onClick={(e) => { e.stopPropagation(); onBack(); }}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-xl transition-colors shrink-0 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200/80 dark:border-white/10 cursor-pointer shadow-2xs"
                title="رجوع لشاشة المجلدات"
              >
                <ArrowRight className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>
            )}

            <button
              onClick={(e) => { e.stopPropagation(); if (onHome) onHome(); }}
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-xl transition-colors shrink-0 text-emerald-700 dark:text-emerald-400 border border-slate-200/80 dark:border-white/10 cursor-pointer shadow-2xs"
              title="الرئيسية"
            >
              <Home className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            <div 
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-white dark:bg-white/10 border border-slate-200/80 dark:border-white/10 rounded-xl shadow-2xs shrink-0 p-1"
              title="رواق السنة"
            >
              <img 
                src="/icon.png" 
                alt="رواق السنة" 
                className="w-full h-full object-contain" 
              />
            </div>
            
            <h2 className="text-xs sm:text-sm md:text-base text-slate-900 dark:text-slate-100 font-bold truncate shrink font-amiri max-w-[110px] xs:max-w-[160px] sm:max-w-[240px] md:max-w-none leading-none py-1" title={getVolumeName(volumeId)}>
              {getVolumeName(volumeId)}
            </h2>
          </div>

          {/* Right side: Action Tools & Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 flex-nowrap">
            {/* Gharib In-Reader Modal Trigger */}
            {gharibPdfUrl && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowGharibModal(true);
                }}
                title="غريب الألفاظ المخصص لهذا المجلد"
                className="flex items-center gap-1 text-[11px] sm:text-xs px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border transition-all bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 shadow-xs font-bold cursor-pointer shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="font-bold font-amiri text-xs sm:text-sm">الغريب</span>
              </button>
            )}

            {/* Notes Popover Trigger */}
            <button
              onClick={() => setShowNotesPopover(true)}
              title="فوائد وملاحظات"
              className={`flex items-center gap-1 text-xs p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border transition-all shadow-xs shrink-0 cursor-pointer ${
                pageNote.trim().length > 0 
                  ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-400 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/30' 
                  : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              <div className="relative shrink-0">
                <FileText className="w-3.5 h-3.5" />
                {pageNote.trim().length > 0 && (
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-amber-400 rounded-full shadow-[0_0_4px_rgba(251,191,36,0.8)] animate-pulse"></span>
                )}
              </div>
              <span className="hidden md:inline font-bold font-amiri text-xs sm:text-sm">الفوائد</span>
            </button>

            {/* 3-Bookmarks Toolbar Trigger */}
            <button
              onClick={() => setShowBookmarkModal(true)}
              title="الفواصل (حفظ - مراجعة - قراءة)"
              className="flex items-center gap-1 text-xs p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border transition-all bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 shadow-xs shrink-0 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-400/30 shrink-0" />
              <span className="hidden md:inline font-bold font-amiri text-xs sm:text-sm">الفواصل</span>
            </button>

            {/* Daily Reminder Trigger */}
            {onOpenNotificationModal && (
              <button
                onClick={onOpenNotificationModal}
                title="التنبيهات والتذكير اليومي"
                className="hidden sm:flex items-center gap-1 text-xs p-1.5 sm:px-2 sm:py-1.5 rounded-lg border transition-all bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-400 shrink-0 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline font-bold font-amiri text-xs sm:text-sm">التنبيهات</span>
              </button>
            )}

            {/* Desktop Zoom Controls */}
            <div className="hidden lg:flex items-center bg-slate-100 dark:bg-black/40 rounded-lg border border-slate-200 dark:border-white/5 overflow-hidden text-xs shrink-0">
              <button 
                onClick={() => setScaleMode('fit-width')} 
                title="ملاءمة العرض" 
                className={`p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer ${scaleMode === 'fit-width' ? 'text-emerald-700 dark:text-emerald-400 bg-slate-200/80 dark:bg-white/10' : 'text-slate-600 dark:text-gray-400'}`}
              >
                <Maximize className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setScaleMode('fit-page')} 
                title="ملاءمة الصفحة" 
                className={`p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer ${scaleMode === 'fit-page' ? 'text-emerald-700 dark:text-emerald-400 bg-slate-200/80 dark:bg-white/10' : 'text-slate-600 dark:text-gray-400'}`}
              >
                <Minimize className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-slate-300 dark:bg-white/10 mx-1"></div>
              <button onClick={() => { setScaleMode('manual'); setManualScale(s => Math.max(0.5, s - 0.1)); }} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono px-1.5 text-slate-700 dark:text-gray-300 w-11 text-center">
                {scaleMode === 'fit-width' ? 'عرض' : scaleMode === 'fit-page' ? 'صفحة' : `${Math.round(manualScale * 100)}%`}
              </span>
              <button onClick={() => { setScaleMode('manual'); setManualScale(s => Math.min(3.0, s + 0.1)); }} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Page-level Memorization Controls */}
            {isMainVolume(volumeId) && togglePageMemorized && (
              <button
                onClick={() => togglePageMemorized(pageNumber)}
                title={memorizedPages.includes(pageNumber) ? 'إلغاء الحفظ' : 'تم حفظ هذه الصفحة'}
                className={`flex items-center gap-1 text-xs p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border transition-all shrink-0 cursor-pointer ${
                  memorizedPages.includes(pageNumber)
                    ? 'bg-emerald-600 text-white shadow-inner border-emerald-700'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-white/10'
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline font-amiri font-bold">{memorizedPages.includes(pageNumber) ? 'محفوظ' : 'حفظ'}</span>
              </button>
            )}

            {/* Pagination Controls */}
            <div className="flex items-center bg-slate-100 dark:bg-black/50 rounded-lg border border-slate-200 dark:border-white/10 overflow-hidden shrink-0">
              <button
                onClick={() => changePage(-1)}
                disabled={pageNumber <= 1}
                className="p-1 sm:p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-30 transition-colors text-emerald-700 dark:text-emerald-400 cursor-pointer"
                title="الصفحة السابقة"
              >
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <form onSubmit={handlePageSubmit} className="flex items-center dir-ltr">
                <input
                  id="pdf-page-input"
                  type="number"
                  value={inputPage}
                  onChange={(e) => setInputPage(e.target.value)}
                  onBlur={handlePageSubmit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                    } else if (e.key === 'ArrowLeft' || e.key === 'Left' || e.keyCode === 37) {
                      e.preventDefault();
                      e.currentTarget.blur();
                      changePage(1);
                    } else if (e.key === 'ArrowRight' || e.key === 'Right' || e.keyCode === 39) {
                      e.preventDefault();
                      e.currentTarget.blur();
                      changePage(-1);
                    }
                  }}
                  className="w-7 sm:w-11 text-center bg-transparent py-0.5 text-xs sm:text-sm font-semibold focus:outline-none focus:bg-slate-200 dark:focus:bg-white/10 rounded text-slate-800 dark:text-emerald-300 font-mono"
                />
              </form>
              <button
                onClick={() => changePage(1)}
                disabled={numPages ? pageNumber >= numPages : false}
                className="p-1 sm:p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-30 transition-colors text-emerald-700 dark:text-emerald-400 cursor-pointer"
                title="الصفحة التالية"
              >
                <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Compact Progress Bar (Under the header in natural DOM flow - NEVER OVERLAPS) */}
        {isMainVolume(volumeId) && (
          <div className="w-full bg-slate-50 dark:bg-[#141414] border-t border-slate-200/60 dark:border-white/5 transition-colors">
            {(() => {
              const totalMemorized = memorizedPages.length;
              const estimatedTotalPages = numPages || VOLUME_TOTAL_PAGES[volumeId] || 100;
              const progressPercent = Math.min(100, Math.round((totalMemorized / estimatedTotalPages) * 100));
              
              return (
                <div>
                  <div className="flex items-center justify-between px-3 py-0.5 text-[10px] sm:text-xs text-slate-600 dark:text-gray-400">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 font-amiri text-[11px] sm:text-xs">مؤشر الإنجاز والحفظ</span>
                    <div className="flex items-center gap-2 font-mono">
                      <span>{totalMemorized} من {estimatedTotalPages} صفحة</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/15 px-1.5 py-0.5 rounded">{progressPercent}%</span>
                    </div>
                  </div>
                  <div className="w-full h-1 bg-slate-200 dark:bg-white/5">
                    <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-500 transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Main PDF Display Body - Full Width Zero Margin Container */}
      <div 
        ref={containerRef}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={(e) => {
          const target = e.target as HTMLElement | null;
          if (
            target &&
            (target.tagName === 'TEXTAREA' ||
              target.isContentEditable ||
              target.getAttribute('role') === 'textbox' ||
              (target.tagName === 'INPUT' && target.id !== 'pdf-page-input'))
          ) {
            return;
          }
          const isLeft =
            e.key === 'ArrowLeft' ||
            e.key === 'Left' ||
            e.code === 'ArrowLeft' ||
            e.keyCode === 37;
          const isRight =
            e.key === 'ArrowRight' ||
            e.key === 'Right' ||
            e.code === 'ArrowRight' ||
            e.keyCode === 39;

          if (isLeft) {
            e.preventDefault();
            e.stopPropagation();
            changePage(1);
          } else if (isRight) {
            e.preventDefault();
            e.stopPropagation();
            changePage(-1);
          }
        }}
        className="flex-1 overflow-auto bg-white dark:bg-gray-900 text-center transition-all duration-300 w-full h-full p-0 m-0 focus:outline-none outline-none select-none"
        onClick={(e) => {
          containerRef.current?.focus();
          if (toggleImmersiveMode) toggleImmersiveMode();
        }}
        dir="ltr"
      >
        <div className="w-full min-h-full m-0 p-0 overflow-visible bg-white dark:bg-gray-900 border-0">
          <div 
            key={`pdf-viewer-clean-${volumeId}`}
            className="w-full min-h-full m-0 p-0 bg-white dark:bg-gray-900 border-0 shadow-none relative"
          >
                    <div 
              className={`w-full min-h-full flex justify-center bg-white dark:bg-gray-900`}
              key={`pdf-direct-frame-${volumeId}`} 
              style={{
                transform: cssScale !== 1 ? `scale(${cssScale})` : undefined,
                transformOrigin: cssScale !== 1 ? cssOrigin : undefined,
                transition: cssScale === 1 ? 'transform 0.1s ease-out' : 'none',
              }}
            >
              <Document
                file={pdfUrl}
                onLoadSuccess={handleDocumentLoadSuccess}
                loading={
                  <div className="flex flex-col items-center justify-center text-emerald-500 p-12 text-center h-[500px]">
                    <Loader2 className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-bold">جاري تحميل المستند...</p>
                  </div>
                }
                error={
                  <div className="flex flex-col items-center justify-center text-red-500 p-12 text-center h-[500px]">
                    <BookOpen className="w-12 h-12 mb-4 opacity-50" />
                    <p className="font-bold mb-2">تعذر تحميل المستند</p>
                    <p className="text-sm text-gray-600 mb-4">قد يكون الملف غير موجود أو تالف.</p>
                  </div>
                }
              >
                <Page
                  pageNumber={pageNumber}
                  width={scaleMode === 'fit-width' ? (containerWidth > 0 ? containerWidth : undefined) : undefined}
                  height={scaleMode === 'fit-page' ? (containerHeight > 0 ? containerHeight : undefined) : undefined}
                  scale={scaleMode === 'manual' ? manualScale : undefined}
                  className="bg-white shadow-none border-0"
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                />
              </Document>
            </div>

        </div>
        </div>

        {/* Notes Popover */}
        {showNotesPopover && createPortal(
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm dir-rtl" 
            onClick={() => setShowNotesPopover(false)}
          >
            <div 
              className="bg-white dark:bg-gray-900 border border-emerald-500/30 rounded-2xl p-5 sm:p-6 max-w-lg w-full text-right shadow-2xl relative animate-in fade-in zoom-in-95 duration-200" 
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-white/10 mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300">فوائد وملاحظات (صفحة {pageNumber})</h3>
                </div>
                <div className="flex items-center gap-2">
                  {pageNote.trim().length > 0 && (
                    <button
                      onClick={() => {
                        setPageNote('');
                        latestNoteRef.current = '';
                        if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current);
                        if (onNoteChange) {
                          onNoteChange(volumeId, pageNumber, '');
                        } else {
                          localStorage.removeItem(`pdf_note_vol_${volumeId}_page_${pageNumber}`);
                        }
                      }}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-lg border border-red-200 dark:border-red-900/40 transition-colors"
                      title="مسح الفائدة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>مسح</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotesPopover(false)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                    title="إغلاق"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <textarea
                className="w-full p-4 rounded-xl border border-gray-300 dark:border-white/10 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50 dark:bg-black/40 text-gray-800 dark:text-emerald-50 resize-y min-h-[200px] custom-scrollbar text-base placeholder-gray-400 dark:placeholder-emerald-100/30"
                placeholder="اكتب فوائدك وملاحظاتك الخاصة بهذه الصفحة هنا... (يتم الحفظ تلقائياً)"
                value={pageNote}
                onChange={handleNoteChange}
                autoFocus
              />
              <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-left">
                يتم حفظ ملاحظاتك تلقائياً
              </div>
            </div>
          </div>,
          document.body
        )}

      </div>

      {/* 3-Bookmark System Modal */}
      {showBookmarkModal && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm dir-rtl">
          <div className="bg-gradient-to-b from-gray-900 via-emerald-950/40 to-gray-900 border border-emerald-500/30 rounded-2xl flex flex-col max-w-lg w-full max-h-[85vh] text-right shadow-2xl text-white relative animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
            <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar w-full flex-1">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-white/10 mb-2 sm:mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400 fill-amber-400/30" />
                <h3 className="text-base sm:text-lg font-bold text-emerald-300">الفواصل</h3>
              </div>
              <button 
                onClick={() => { setShowBookmarkModal(false); setDeleteConfirmSlot(null); }}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[11px] sm:text-sm text-gray-300 mb-2 sm:mb-4 leading-relaxed">
              اختر الفاصل المطلوب لحفظ موضعك الحالي (<span className="font-bold text-amber-300">الصفحة {pageNumber}</span> - {getVolumeName(volumeId)}):
            </p>

            {/* Delete Confirmation message */}
            {deleteConfirmSlot && (
              <div className="mb-2 sm:mb-4 p-2 sm:p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-[11px] sm:text-sm text-red-200 flex items-center justify-between gap-2">
                <span>
                  {deleteConfirmSlot === 'audio' 
                    ? 'هل تريد بالتأكيد حذف الفاصل الصوتي المثبت (📌)؟' 
                    : `هل تريد بالحذف الفعلي لفاصل (${deleteConfirmSlot === 'hifz' ? 'الحفظ 🟢' : deleteConfirmSlot === 'murajaa' ? 'المراجعة 🔵' : 'القراءة 🟠'})؟`}
                </span>
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (deleteConfirmSlot === 'audio') {
                        if (onDeleteAudioBookmark) onDeleteAudioBookmark();
                      } else if (onDeleteBookmarkSlot) {
                        onDeleteBookmarkSlot(deleteConfirmSlot);
                      }
                      setDeleteConfirmSlot(null);
                    }}
                    className="px-2.5 py-1 bg-red-600 text-white rounded font-bold hover:bg-red-500 transition-colors text-xs cursor-pointer"
                  >
                    حذف
                  </button>
                  <button
                    onClick={() => setDeleteConfirmSlot(null)}
                    className="px-2.5 py-1 bg-white/10 text-gray-300 rounded hover:bg-white/20 transition-colors text-xs cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}

            {/* Bookmarks Slots */}
            <div className="space-y-2 sm:space-y-3">
              {/* Slot: Audio Bookmark 📌 */}
              <div className="p-2.5 sm:p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-col gap-1.5 sm:gap-2 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Pin className={`w-4 h-4 sm:w-5 sm:h-5 ${audioBookmark ? 'fill-amber-500 text-amber-500' : 'text-amber-400'}`} />
                    <span className="font-bold text-amber-300 text-[13px] sm:text-base">الفاصل الصوتي المثبت 📌</span>
                  </div>
                  {audioBookmark && onDeleteAudioBookmark && (
                    <button
                      onClick={() => setDeleteConfirmSlot('audio')}
                      className="p-1 sm:p-1.5 text-amber-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors cursor-pointer"
                      title="حذف الفاصل الصوتي"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
                {audioBookmark ? (
                  <div className="text-[11px] sm:text-xs text-amber-200/90 space-y-0.5 sm:space-y-1 bg-black/30 p-2 sm:p-2.5 rounded-lg border border-amber-500/20">
                    <div className="flex items-center justify-between font-semibold">
                      <span>{getVolumeName(audioBookmark.volId)}</span>
                      <span className="bg-amber-500/30 px-1.5 sm:px-2 py-0.5 rounded text-amber-100 font-mono">
                        {Math.floor(audioBookmark.timestamp / 60)}:{(Math.floor(audioBookmark.timestamp % 60)).toString().padStart(2, '0')}
                      </span>
                    </div>
                    {audioBookmark.title && (
                      <div className="text-[9px] sm:text-[11px] text-amber-200/80 truncate">
                        الحديث / المقطع: {audioBookmark.title}
                      </div>
                    )}
                    {onJumpToAudioBookmark && (
                      <button
                        onClick={() => {
                          onJumpToAudioBookmark(audioBookmark.volId, audioBookmark.hadithId, audioBookmark.timestamp);
                          setShowBookmarkModal(false);
                        }}
                        className="mt-1 text-[10px] sm:text-[11px] text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>القفز للموضع الصوتي واستئنافه</span>
                        <span>←</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] sm:text-xs text-amber-300/60 italic">
                    لا يوجد فاصل صوتي مثبت حالياً
                  </div>
                )}
                {currentHadith && onSaveAudioBookmark && (
                  <button
                    onClick={() => {
                      onSaveAudioBookmark();
                      setShowBookmarkModal(false);
                    }}
                    className="mt-1 w-full py-1.5 px-3 bg-amber-600/80 hover:bg-amber-500 text-white rounded-lg text-[11px] sm:text-xs font-bold transition-all shadow flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                    <span>{audioBookmark ? 'تحديث الفاصل بموضع الصوت الحالي' : 'تثبيت موضع الصوت الحالي كفاصل (📌)'}</span>
                  </button>
                )}
              </div>

              {/* Slot 1: Hifz 🟢 */}
              <div className="p-2.5 sm:p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 flex flex-col gap-1.5 sm:gap-2 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Bookmark className={`w-4 h-4 sm:w-5 sm:h-5 ${threeBookmarks?.hifz ? 'fill-emerald-500 text-emerald-500' : 'text-emerald-400'}`} />
                    <span className="font-bold text-emerald-300 text-[13px] sm:text-base">فاصل الحفظ 🟢</span>
                  </div>
                  {threeBookmarks?.hifz && onDeleteBookmarkSlot && (
                    <button
                      onClick={() => setDeleteConfirmSlot('hifz')}
                      className="p-1 sm:p-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/20 rounded-lg transition-colors"
                      title="حذف الفاصل"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
                {threeBookmarks?.hifz ? (
                  <div className="text-[11px] sm:text-xs text-emerald-200/90 space-y-0.5 sm:space-y-1 bg-black/30 p-2 sm:p-2.5 rounded-lg border border-emerald-500/20">
                    <div className="flex items-center justify-between font-semibold">
                      <span>{threeBookmarks.hifz.bookTitle}</span>
                      <span className="bg-emerald-500/30 px-1.5 sm:px-2 py-0.5 rounded text-emerald-100">الصفحة {threeBookmarks.hifz.pdfPage}</span>
                    </div>
                    <div className="text-[9px] sm:text-[11px] text-emerald-300/70">
                      تاريخ الحفظ: {threeBookmarks.hifz.updatedAt}
                    </div>
                    {threeBookmarks.hifz.hadithTitle && (
                      <div className="text-[9px] sm:text-[11px] text-emerald-200/80 truncate">
                        الموضع الصوتي: {threeBookmarks.hifz.hadithTitle}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] sm:text-xs text-emerald-300/60 italic">
                    غير محدد حالياً
                  </div>
                )}
                <button
                  onClick={() => {
                    if (onSaveBookmarkSlot) {
                      onSaveBookmarkSlot('hifz', volumeId, pageNumber, currentHadith?.id, currentHadith?.title, currentAudioTime);
                    }
                    setShowBookmarkModal(false);
                  }}
                  className="mt-1 w-full py-1.5 px-3 bg-emerald-600/80 hover:bg-emerald-500 text-white rounded-lg text-[11px] sm:text-xs font-bold transition-all shadow flex items-center justify-center gap-1"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>{threeBookmarks?.hifz ? 'تحديث بصفحتك الحالية' : 'حفظ الصفحة الحالية في هذا الفاصل'}</span>
                </button>
              </div>

              {/* Slot 2: Murajaa 🔵 */}
              <div className="p-2.5 sm:p-3.5 rounded-xl border border-sky-500/40 bg-sky-500/10 flex flex-col gap-1.5 sm:gap-2 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Bookmark className={`w-4 h-4 sm:w-5 sm:h-5 ${threeBookmarks?.murajaa ? 'fill-sky-500 text-sky-500' : 'text-sky-400'}`} />
                    <span className="font-bold text-sky-300 text-[13px] sm:text-base">فاصل المراجعة 🔵</span>
                  </div>
                  {threeBookmarks?.murajaa && onDeleteBookmarkSlot && (
                    <button
                      onClick={() => setDeleteConfirmSlot('murajaa')}
                      className="p-1 sm:p-1.5 text-sky-400 hover:text-sky-300 hover:bg-sky-500/20 rounded-lg transition-colors"
                      title="حذف الفاصل"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
                {threeBookmarks?.murajaa ? (
                  <div className="text-[11px] sm:text-xs text-sky-200/90 space-y-0.5 sm:space-y-1 bg-black/30 p-2 sm:p-2.5 rounded-lg border border-sky-500/20">
                    <div className="flex items-center justify-between font-semibold">
                      <span>{threeBookmarks.murajaa.bookTitle}</span>
                      <span className="bg-sky-500/30 px-1.5 sm:px-2 py-0.5 rounded text-sky-100">الصفحة {threeBookmarks.murajaa.pdfPage}</span>
                    </div>
                    <div className="text-[9px] sm:text-[11px] text-sky-300/70">
                      تاريخ الحفظ: {threeBookmarks.murajaa.updatedAt}
                    </div>
                    {threeBookmarks.murajaa.hadithTitle && (
                      <div className="text-[9px] sm:text-[11px] text-sky-200/80 truncate">
                        الموضع الصوتي: {threeBookmarks.murajaa.hadithTitle}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] sm:text-xs text-sky-300/60 italic">
                    غير محدد حالياً
                  </div>
                )}
                <button
                  onClick={() => {
                    if (onSaveBookmarkSlot) {
                      onSaveBookmarkSlot('murajaa', volumeId, pageNumber, currentHadith?.id, currentHadith?.title, currentAudioTime);
                    }
                    setShowBookmarkModal(false);
                  }}
                  className="mt-1 w-full py-1.5 px-3 bg-sky-600/80 hover:bg-sky-500 text-white rounded-lg text-[11px] sm:text-xs font-bold transition-all shadow flex items-center justify-center gap-1"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>{threeBookmarks?.murajaa ? 'تحديث بصفحتك الحالية' : 'حفظ الصفحة الحالية في هذا الفاصل'}</span>
                </button>
              </div>

              {/* Slot 3: Qiraa 🟠 */}
              <div className="p-2.5 sm:p-3.5 rounded-xl border border-orange-500/40 bg-orange-500/10 flex flex-col gap-1.5 sm:gap-2 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Bookmark className={`w-4 h-4 sm:w-5 sm:h-5 ${threeBookmarks?.qiraa ? 'fill-orange-500 text-orange-500' : 'text-orange-400'}`} />
                    <span className="font-bold text-orange-300 text-[13px] sm:text-base">فاصل القراءة 🟠</span>
                  </div>
                  {threeBookmarks?.qiraa && onDeleteBookmarkSlot && (
                    <button
                      onClick={() => setDeleteConfirmSlot('qiraa')}
                      className="p-1 sm:p-1.5 text-orange-400 hover:text-orange-300 hover:bg-orange-500/20 rounded-lg transition-colors"
                      title="حذف الفاصل"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
                {threeBookmarks?.qiraa ? (
                  <div className="text-[11px] sm:text-xs text-orange-200/90 space-y-0.5 sm:space-y-1 bg-black/30 p-2 sm:p-2.5 rounded-lg border border-orange-500/20">
                    <div className="flex items-center justify-between font-semibold">
                      <span>{threeBookmarks.qiraa.bookTitle}</span>
                      <span className="bg-orange-500/30 px-1.5 sm:px-2 py-0.5 rounded text-orange-100">الصفحة {threeBookmarks.qiraa.pdfPage}</span>
                    </div>
                    <div className="text-[9px] sm:text-[11px] text-orange-300/70">
                      تاريخ الحفظ: {threeBookmarks.qiraa.updatedAt}
                    </div>
                    {threeBookmarks.qiraa.hadithTitle && (
                      <div className="text-[9px] sm:text-[11px] text-orange-200/80 truncate">
                        الموضع الصوتي: {threeBookmarks.qiraa.hadithTitle}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] sm:text-xs text-orange-300/60 italic">
                    غير محدد حالياً
                  </div>
                )}

                <button
                  onClick={() => {
                    if (onSaveBookmarkSlot) {
                      onSaveBookmarkSlot('qiraa', volumeId, pageNumber, currentHadith?.id, currentHadith?.title, currentAudioTime);
                    }
                    setShowBookmarkModal(false);
                  }}
                  className="mt-0.5 sm:mt-1 w-full py-1 sm:py-1.5 px-2 sm:px-3 bg-orange-600/80 hover:bg-orange-500 text-white rounded-lg text-[11px] sm:text-xs font-bold transition-all shadow flex items-center justify-center gap-1"
                >
                  <Bookmark className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                  <span>{threeBookmarks?.qiraa ? 'تحديث بصفحتك الحالية' : 'حفظ الصفحة الحالية في هذا الفاصل'}</span>
                </button>
              </div>
            </div>

            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Floating In-Reader Gharib Overlay Modal */}
      {showGharibModal && gharibPdfUrl && createPortal(
        <div 
          className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          dir="rtl"
          onClick={() => setShowGharibModal(false)}
        >
          <div 
            className="bg-[#121820] border border-amber-500/40 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_30px_rgba(212,175,55,0.15)] flex flex-col w-full max-w-5xl h-[92vh] max-h-[95vh] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Gharib Header */}
            <div className="flex items-center justify-between px-3 sm:px-5 py-3 bg-[#18222E] border-b border-white/10 shrink-0 select-none">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-amber-300 font-amiri truncate">
                    {gharibTitle}
                  </h3>
                  <span className="text-[10px] sm:text-xs text-slate-400 font-amiri hidden sm:inline">
                    نافذة عائمة لمطالعة الغريب دون مغادرة موضع القراءة الحالي
                  </span>
                </div>
              </div>

              {/* Header Controls & Close */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {/* Pagination Controls */}
                <div className="flex items-center bg-black/50 rounded-lg border border-white/10 overflow-hidden shrink-0 select-none">
                  <button
                    onClick={() => changeGharibPage(-1)}
                    disabled={gharibPage <= 1}
                    className="p-1 sm:p-1.5 hover:bg-white/10 disabled:opacity-30 transition-colors text-amber-400 cursor-pointer"
                    title="الصفحة السابقة"
                  >
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <form onSubmit={handleGharibPageSubmit} className="flex items-center dir-ltr">
                    <input
                      type="number"
                      value={gharibInputPage}
                      onChange={(e) => setGharibInputPage(e.target.value)}
                      onBlur={handleGharibPageSubmit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-7 sm:w-11 text-center bg-transparent py-0.5 text-xs sm:text-sm font-semibold focus:outline-none focus:bg-white/10 rounded text-amber-300 font-mono"
                    />
                  </form>
                  <button
                    onClick={() => changeGharibPage(1)}
                    disabled={gharibNumPages ? gharibPage >= gharibNumPages : false}
                    className="p-1 sm:p-1.5 hover:bg-white/10 disabled:opacity-30 transition-colors text-amber-400 cursor-pointer"
                    title="الصفحة التالية"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                {/* Zoom Controls */}
                <div className="hidden sm:flex items-center bg-black/50 rounded-xl border border-white/10 overflow-hidden text-xs">
                  <button
                    onClick={() => { setGharibScaleMode('manual'); setGharibScale(s => Math.max(0.6, s - 0.1)); }}
                    className="p-2 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                    title="تصغير"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setGharibScaleMode('fit-width')}
                    className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${gharibScaleMode === 'fit-width' ? 'text-amber-300 bg-white/15' : 'text-gray-400 hover:text-white'}`}
                    title="ملاءمة العرض"
                  >
                    عرض
                  </button>
                  <button
                    onClick={() => { setGharibScaleMode('manual'); setGharibScale(s => Math.min(2.5, s + 0.1)); }}
                    className="p-2 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                    title="تكبير"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setShowGharibModal(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="إغلاق نافذة الغريب (✕)"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden md:inline text-xs font-bold font-amiri">إغلاق</span>
                </button>
              </div>
            </div>

            {/* Gharib PDF Document Body */}
            <div 
              ref={gharibContainerRef}
              className="flex-1 overflow-auto bg-gray-900/90 flex justify-center p-2 sm:p-4 relative"
              dir="ltr"
            >
              <div className="w-full flex justify-center min-h-[300px]">
                <Document
                  file={gharibPdfUrl}
                  onLoadSuccess={({ numPages }) => {
                    setGharibNumPages(numPages);
                    if (gharibPage > numPages) {
                      setGharibPage(numPages);
                      setGharibInputPage(numPages.toString());
                    }
                  }}
                  loading={
                    <div className="flex flex-col items-center justify-center text-amber-400 p-12 text-center my-auto">
                      <Loader2 className="w-10 h-10 mb-3 animate-spin text-amber-400" />
                      <p className="font-bold text-sm font-amiri">جاري تحميل غريب الألفاظ...</p>
                    </div>
                  }
                  error={
                    <div className="flex flex-col items-center justify-center text-red-400 p-12 text-center my-auto">
                      <BookOpen className="w-10 h-10 mb-3 opacity-50 text-red-400" />
                      <p className="font-bold text-sm mb-1 font-amiri">تعذر تحميل ملف الغريب</p>
                      <p className="text-xs text-gray-400 font-amiri">يرجى التأكد من الاتصال بالإنترنت</p>
                    </div>
                  }
                >
                  <Page
                    pageNumber={gharibPage}
                    width={gharibScaleMode === 'fit-width' ? (gharibContainerWidth > 32 ? gharibContainerWidth - 32 : undefined) : undefined}
                    scale={gharibScaleMode === 'manual' ? gharibScale : undefined}
                    className="bg-white rounded-lg shadow-xl overflow-hidden"
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                </Document>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
