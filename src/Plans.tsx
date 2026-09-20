import React, { useState, useMemo, useEffect } from 'react';
import { BookOpen, Calendar, ChevronDown, Plus, Settings, Target, Info, Flame, ChevronLeft, ChevronRight, CheckCircle2, Trash2, X, RefreshCw, Edit2 } from 'lucide-react';
import { ISHBILI_VOLUMES, MUKHTASAR_VOLUMES, VOLUMES, ZAWAID_VOLUMES, MASANEED_VOLUMES, SIHAH_VOLUMES, VOLUME_TOTAL_PAGES } from './data';
import { motion, AnimatePresence } from 'framer-motion';

const ALL_VOLUMES = [...ISHBILI_VOLUMES, ...MUKHTASAR_VOLUMES, ...VOLUMES, ...ZAWAID_VOLUMES, ...MASANEED_VOLUMES, ...SIHAH_VOLUMES];

// --- Interfaces ---

export interface MemorizationPlan {
  id: string;
  volId: number;
  dailyPagesTarget: number;
  totalPages: number; // Important for completion tracking
  startDate: string;
  status: 'active' | 'completed';
}

export interface ExternalBook {
  id: string;
  title: string;
  totalPages: number;
}

export interface ReviewPlanState {
  isActive: boolean;
  paceType: 'daily_pages' | 'cycle_days';
  dailyPagesTarget: number; // The actual target used (can be user-set or auto-calculated)
  cycleDaysTarget?: number;
  externalBooks: ExternalBook[];
  currentPosition: {
    sourceId: string;
    pageNumber: number;
  } | null;
  cycleNumber: number;
  lastReviewDate: string | null;
  todayPagesReviewed?: number;
}

interface Range {
  sourceId: string;
  title: string;
  startPage: number;
  endPage: number;
  isExternal: boolean;
}

interface FlatPage {
  sourceId: string;
  title: string;
  pageNumber: number;
  isExternal: boolean;
}

// --- Helper Functions ---

// Build the flattened pool of pages for the cyclical review
export const buildReviewPool = (
  memorizedPages: Record<number, number[]>,
  memorizationPlans: MemorizationPlan[],
  externalBooks: ExternalBook[],
  memoLogs: any[] = []
): FlatPage[] => {
  const pool: FlatPage[] = [];

  const todayStr = new Date().toDateString();
  const todayLogs = memoLogs.filter(log => new Date(log.date).toDateString() === todayStr);

  const getTodayPagesForVol = (volId: number) => {
    const pages = new Set<number>();
    todayLogs.filter(log => log.volId === volId).forEach(log => {
      if (log.page !== undefined) pages.add(log.page);
      if (log.from !== undefined && log.to !== undefined) {
        for (let i = log.from; i <= log.to; i++) pages.add(i);
      }
      if (log.pages && Array.isArray(log.pages)) {
        log.pages.forEach((p: number) => pages.add(p));
      }
    });
    return pages;
  };

  // 1. Internal Books
  ALL_VOLUMES.forEach(vol => {
    const todayPages = getTodayPagesForVol(vol.id);
    
    // Is it fully completed?
    const plan = memorizationPlans.find(p => p.volId === vol.id);
    if (plan && plan.status === 'completed') {
      // Add all pages up to totalPages
      for (let i = 1; i <= plan.totalPages; i++) {
        if (!todayPages.has(i)) {
          pool.push({ sourceId: `internal_${vol.id}`, title: vol.name, pageNumber: i, isExternal: false });
        }
      }
    } else {
      // Add memorized pages (if any)
      const pages = memorizedPages[vol.id];
      if (pages && pages.length > 0) {
        // Remove duplicates and sort ascending
        const uniquePages = Array.from(new Set(pages));
        const sorted = uniquePages.sort((a, b) => a - b);
        sorted.forEach(page => {
          if (!todayPages.has(page)) {
            pool.push({ sourceId: `internal_${vol.id}`, title: vol.name, pageNumber: page, isExternal: false });
          }
        });
      }
    }
  });

  // 2. External Books
  externalBooks.forEach(ext => {
    for (let i = 1; i <= ext.totalPages; i++) {
      pool.push({ sourceId: `external_${ext.id}`, title: ext.title, pageNumber: i, isExternal: true });
    }
  });

  return pool;
};

// Group flat pages into continuous ranges for display
export const groupFlatPages = (pages: FlatPage[]): Range[] => {
  if (pages.length === 0) return [];
  const ranges: Range[] = [];
  let currentRange: Range = {
    sourceId: pages[0].sourceId,
    title: pages[0].title,
    startPage: pages[0].pageNumber,
    endPage: pages[0].pageNumber,
    isExternal: pages[0].isExternal
  };

  for (let i = 1; i < pages.length; i++) {
    const p = pages[i];
    if (p.sourceId === currentRange.sourceId && p.pageNumber === currentRange.endPage + 1) {
      currentRange.endPage = p.pageNumber;
    } else {
      ranges.push(currentRange);
      currentRange = {
        sourceId: p.sourceId,
        title: p.title,
        startPage: p.pageNumber,
        endPage: p.pageNumber,
        isExternal: p.isExternal
      };
    }
  }
  ranges.push(currentRange);
  return ranges;
};

// --- Components ---

export const MemorizationPlansSection = ({
  plans,
  setPlans,
  memorizedPages,
  memoLogs,
  threeBookmarks,
  onOpenVolume
}: {
  plans: MemorizationPlan[],
  setPlans: React.Dispatch<React.SetStateAction<MemorizationPlan[]>>,
  memorizedPages: Record<number, number[]>,
  memoLogs: any[],
  threeBookmarks?: any,
  onOpenVolume: (volId: number, pageNum?: number) => void
}) => {
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [newPlanVolId, setNewPlanVolId] = useState<number>(0);
  const [newPlanTotalPages, setNewPlanTotalPages] = useState<number>(0);
  const [newPlanDailyPages, setNewPlanDailyPages] = useState<number>(5);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editDailyPages, setEditDailyPages] = useState<number>(5);
  const [deleteConfirmPlanId, setDeleteConfirmPlanId] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activePlans = plans.filter(p => p.status === 'active');
  const completedPlans = plans.filter(p => p.status === 'completed');

  // Auto-sync stored plan page numbers with accurate VOLUME_TOTAL_PAGES
  useEffect(() => {
    setPlans(prev => {
      let changed = false;
      const updated = prev.map(p => {
        const correctTotal = VOLUME_TOTAL_PAGES[p.volId];
        if (correctTotal && p.totalPages !== correctTotal) {
          changed = true;
          return { ...p, totalPages: correctTotal };
        }
        return p;
      });
      return changed ? updated : prev;
    });
  }, [setPlans]);

  // All volumes available with status indicator
  const availableIshbili = ISHBILI_VOLUMES;
  const availableMukhtasar = MUKHTASAR_VOLUMES;
  const availableYahya = VOLUMES;
  const availableZawaid = ZAWAID_VOLUMES;
  const availableMasaneed = MASANEED_VOLUMES;
  const availableSihah = SIHAH_VOLUMES;

  const handleCreatePlan = () => {
    if (newPlanVolId === 0 || newPlanTotalPages <= 0 || newPlanDailyPages <= 0) return;
    
    // If a plan already exists for this volume, update its daily target and ensure active
    const existingIndex = plans.findIndex(p => p.volId === newPlanVolId);
    if (existingIndex >= 0) {
      setPlans(prev => {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          dailyPagesTarget: newPlanDailyPages,
          totalPages: newPlanTotalPages,
          status: 'active'
        };
        return next;
      });
    } else {
      const newPlan: MemorizationPlan = {
        id: Date.now().toString(),
        volId: newPlanVolId,
        dailyPagesTarget: newPlanDailyPages,
        totalPages: newPlanTotalPages,
        startDate: new Date().toISOString(),
        status: 'active'
      };
      setPlans(prev => [...prev, newPlan]);
    }
    
    setShowCreatePlan(false);
    setNewPlanVolId(0);
    setNewPlanTotalPages(0);
    setNewPlanDailyPages(5);
  };

  // Check completions dynamically
  useEffect(() => {
    let changed = false;
    const updatedPlans = plans.map(p => {
      if (p.status === 'active') {
        const memCount = memorizedPages[p.volId]?.length || 0;
        if (memCount >= p.totalPages) {
          changed = true;
          return { ...p, status: 'completed' as const };
        }
      }
      return p;
    });
    if (changed) setPlans(updatedPlans);
  }, [memorizedPages, plans, setPlans]);

  return (
    <div className="bg-amber-50/40 dark:bg-[#18181B] rounded-2xl border border-amber-500/20 p-4 mb-6 shadow-sm dark:shadow-lg relative z-20">
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-xl font-bold font-kufi text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <Target className="w-5 h-5 text-amber-600 dark:text-amber-500" />
          خطط الحفظ النشطة
        </h3>
        <button
          onClick={() => setShowCreatePlan(true)}
          className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-lg border border-amber-500/30 flex items-center gap-1.5 text-sm transition-colors font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          إنشاء خطة
        </button>
      </div>

      {showCreatePlan && (
        <div className="bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 p-4 rounded-xl mb-4 relative z-10 shadow-sm dark:shadow-none">
          <h4 className="font-bold text-slate-900 dark:text-white mb-3">إعداد خطة حفظ جديدة</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-gray-400 mb-1">الكتاب / المجلد</label>
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full bg-slate-50 dark:bg-[#18181B] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-slate-800 dark:text-white text-sm focus:border-amber-500 focus:outline-none flex justify-between items-center text-right shadow-sm cursor-pointer"
                >
                  <span className="truncate text-right">
                    {newPlanVolId === 0 ? "اختر الكتاب..." : ALL_VOLUMES.find(v => v.id === newPlanVolId)?.name}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 dark:text-gray-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white dark:bg-[#18181B] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl max-h-[400px] overflow-y-auto p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNewPlanVolId(0);
                        setNewPlanTotalPages(0);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-right px-4 py-4 text-slate-700 dark:text-white text-base sm:text-lg hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg mb-2 transition-colors cursor-pointer"
                    >
                      اختر الكتاب...
                    </button>
                    
                    {availableIshbili.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">الجمع بين الصحيحين (الإشبيلي)</div>
                        {availableIshbili.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    
                    {availableMukhtasar.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">مختصر الجمع بين الصحيحين (الإشبيلي)</div>
                        {availableMukhtasar.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate font-bold">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    
                    {availableYahya.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">الجمع بين الصحيحين (الشيخ يحيى اليحيى)</div>
                        {availableYahya.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    
                    {availableZawaid.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">زوائد السنن</div>
                        {availableZawaid.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {availableMasaneed.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">زوائد المسانيد</div>
                        {availableMasaneed.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {availableSihah.length > 0 && (
                      <div className="mb-3">
                        <div className="px-4 py-2.5 text-slate-600 dark:text-gray-400 font-bold text-xs sm:text-sm bg-slate-100 dark:bg-black/40 rounded-lg mb-1.5">زوائد الصحاح والمعاجم</div>
                        {availableSihah.map(v => {
                          const pages = VOLUME_TOTAL_PAGES[v.id] || 0;
                          const isCurrent = plans.some(p => p.volId === v.id && p.status === 'active');
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setNewPlanVolId(v.id);
                                setNewPlanTotalPages(pages);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-right px-4 py-3 text-slate-800 dark:text-white text-sm sm:text-base hover:bg-amber-50 dark:hover:bg-white/5 rounded-lg mb-1 transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span className="truncate">{v.name}</span>
                              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold shrink-0 mr-2">
                                {pages} صفحة {isCurrent && '(خطة نشطة)'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-gray-400 mb-1">إجمالي صفحات الكتاب</label>
              <input 
                type="text" 
                readOnly
                disabled
                value={newPlanVolId > 0 && newPlanTotalPages > 0 ? `${newPlanTotalPages} صفحة` : ''} 
                placeholder={newPlanVolId === 0 ? "اختر كتاباً أولاً" : ""}
                className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-slate-500 dark:text-gray-400 text-sm focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed cursor-not-allowed select-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-gray-400 mb-1">الورد اليومي (صفحات)</label>
              <input 
                type="number" 
                min={1}
                value={newPlanDailyPages || ''} 
                onChange={(e) => setNewPlanDailyPages(parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button 
              onClick={() => setShowCreatePlan(false)}
              className="px-4 py-1.5 rounded-lg text-sm text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button 
              onClick={handleCreatePlan}
              disabled={newPlanVolId === 0 || newPlanTotalPages <= 0 || newPlanDailyPages <= 0}
              className="px-4 py-1.5 rounded-lg text-sm bg-amber-500/20 text-amber-700 dark:text-amber-400 hover:bg-amber-500/30 border border-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold cursor-pointer"
            >
              تأكيد وبدء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3 relative z-10">
        {activePlans.length === 0 && !showCreatePlan && (
          <p className="text-slate-500 dark:text-gray-500 text-sm text-center py-4">لا توجد خطط حفظ نشطة حالياً.</p>
        )}
        
        {activePlans.map(plan => {
          const vol = ALL_VOLUMES.find(v => v.id === plan.volId);
          if (!vol) return null;
          
          const memCount = memorizedPages[plan.volId]?.length || 0;
          const pagesLeft = Math.max(0, plan.totalPages - memCount);
          const daysLeft = Math.ceil(pagesLeft / plan.dailyPagesTarget);
          
          const expectedFinishDate = new Date();
          expectedFinishDate.setDate(expectedFinishDate.getDate() + daysLeft);
          
          const maxSavedPage = memorizedPages[plan.volId] ? Math.max(0, ...memorizedPages[plan.volId]) : 0;
          const todayStart = maxSavedPage + 1;
          const todayEnd = Math.min(plan.totalPages, todayStart + plan.dailyPagesTarget - 1);
          
          // Check if there is a log for today
          const todayStr = new Date().toDateString();
          const todayLogs = memoLogs.filter(log => log.volId === plan.volId && new Date(log.date).toDateString() === todayStr);
          const todayMemorized = todayLogs.reduce((acc, log) => {
            if (log.page !== undefined) return acc + 1;
            if (log.from !== undefined && log.to !== undefined) return acc + (log.to - log.from + 1);
            if (log.pages && Array.isArray(log.pages)) return acc + log.pages.length;
            return acc;
          }, 0);
          const hasLoggedToday = todayMemorized > 0;
          const isCompletedToday = todayMemorized >= plan.dailyPagesTarget;

          return (
            <div key={plan.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center relative shadow-sm dark:shadow-none">
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h4 className="font-bold text-emerald-700 dark:text-emerald-400 leading-tight pt-1">{vol.name}</h4>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditingPlanId(plan.id); setEditDailyPages(plan.dailyPagesTarget); setDeleteConfirmPlanId(null); }} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer" title="تعديل خطة الحفظ"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => { setDeleteConfirmPlanId(plan.id); setEditingPlanId(null); }} className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer" title="حذف خطة الحفظ"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <div className="text-xs font-mono text-emerald-700 dark:text-emerald-500/70 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-md flex items-center gap-1.5 whitespace-nowrap border border-emerald-500/20">
                      <span dir="ltr">{memCount} / {plan.totalPages}</span>
                      <span>ص</span>
                    </div>
                  </div>
                </div>
                
                {deleteConfirmPlanId === plan.id && (
                  <div className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-red-700 dark:text-red-300 text-xs leading-relaxed">هل أنت متأكد من حذف هذه الخطة؟ لن يتم مسح إنجازك المحفوظ.</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => { setPlans(prev => prev.filter(p => p.id !== plan.id)); setDeleteConfirmPlanId(null); }} className="px-3 py-1.5 bg-red-600 text-white rounded font-bold hover:bg-red-500 text-xs transition-colors cursor-pointer">حذف نهائي</button>
                      <button onClick={() => setDeleteConfirmPlanId(null)} className="px-3 py-1.5 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-gray-300 rounded hover:bg-slate-300 dark:hover:bg-white/20 text-xs transition-colors cursor-pointer">إلغاء</button>
                    </div>
                  </div>
                )}
                
                {editingPlanId === plan.id && (
                  <div className="mb-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/30 text-sm">
                    <div className="flex items-center gap-3">
                      <label className="text-slate-700 dark:text-gray-300 whitespace-nowrap text-xs font-bold">الهدف اليومي الجديد:</label>
                      <input 
                        type="number" min={1} 
                        value={editDailyPages} onChange={e => setEditDailyPages(parseInt(e.target.value) || 1)}
                        className="w-20 bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded px-2 py-1.5 text-slate-900 dark:text-white text-sm outline-none focus:border-emerald-500"
                      />
                      <div className="mr-auto flex items-center gap-2">
                        <button onClick={() => { setPlans(prev => prev.map(p => p.id === plan.id ? { ...p, dailyPagesTarget: editDailyPages } : p)); setEditingPlanId(null); }} className="px-3 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-500 text-xs transition-colors cursor-pointer">حفظ</button>
                        <button onClick={() => setEditingPlanId(null)} className="px-3 py-1.5 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-gray-300 rounded hover:bg-slate-300 dark:hover:bg-white/20 text-xs transition-colors cursor-pointer">إلغاء</button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="w-full bg-slate-200 dark:bg-black/50 rounded-full h-2 mb-3 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, (memCount / plan.totalPages) * 100)}%` }}
                  ></div>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-transparent px-2.5 py-1 rounded-md flex items-center gap-1.5 text-slate-700 dark:text-gray-300">
                    <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
                    <span>الختم المتوقع: <strong className="text-slate-900 dark:text-white">{expectedFinishDate.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></span>
                  </div>
                  <div className="bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-transparent px-2.5 py-1 rounded-md flex items-center gap-1.5 text-slate-700 dark:text-gray-300">
                    <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                    <span>الهدف: <strong className="text-slate-900 dark:text-white">{plan.dailyPagesTarget}</strong> ص/يوم</span>
                  </div>
                </div>
              </div>
              
              <div className="w-full sm:w-auto bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/5 p-3 rounded-lg shrink-0 text-center flex flex-col items-center justify-center">
                <span className="text-xs text-slate-500 dark:text-gray-400 mb-1">حصة اليوم</span>
                {isCompletedToday ? (
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-sm bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم الإنجاز</span>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => onOpenVolume(plan.volId, todayStart)}
                      className="text-amber-700 dark:text-amber-400 font-bold hover:text-amber-600 dark:hover:text-amber-300 hover:underline text-sm transition-colors cursor-pointer"
                    >
                      ص {todayStart} - {todayEnd}
                    </button>
                    {hasLoggedToday ? (
                      <span className="text-[10px] text-amber-600 dark:text-amber-500 mt-1">متبقي {plan.dailyPagesTarget - todayMemorized} ص اليوم</span>
                    ) : (
                      <span className="text-[10px] text-slate-500 dark:text-gray-400 mt-1">لم تنجز شيئاً اليوم</span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {completedPlans.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 relative z-10">
          <p className="text-xs text-slate-600 dark:text-gray-500 mb-2 font-bold">الخطط المكتملة (جاهزة للمراجعة الدورية):</p>
          <div className="flex flex-wrap gap-2">
            {completedPlans.map(plan => {
              const vol = ALL_VOLUMES.find(v => v.id === plan.volId);
              return (
                <div key={plan.id} className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-md text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{vol?.name} ({plan.totalPages} ص)</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};


export const CyclicalReviewSection = ({
  reviewState,
  setReviewState,
  memorizationPlans,
  memorizedPages,
  memoLogs,
  threeBookmarks,
  onOpenVolume
}: {
  reviewState: ReviewPlanState,
  setReviewState: React.Dispatch<React.SetStateAction<ReviewPlanState>>,
  memorizationPlans: MemorizationPlan[],
  memorizedPages: Record<number, number[]>,
  memoLogs: any[],
  threeBookmarks?: any,
  onOpenVolume: (volId: number, pageNum?: number) => void
}) => {
  const [showSettings, setShowSettings] = useState(!reviewState.isActive);
  const [showExtraReview, setShowExtraReview] = useState(false);
  const [actualReviewed, setActualReviewed] = useState<number | ''>('');
  
  // Settings Form State
  const [paceType, setPaceType] = useState<'daily_pages'|'cycle_days'>(reviewState.paceType || 'daily_pages');
  const [dailyPages, setDailyPages] = useState<number>(reviewState.dailyPagesTarget || 10);
  const [cycleDays, setCycleDays] = useState<number>(reviewState.cycleDaysTarget || 30);
  
  const [newExtTitle, setNewExtTitle] = useState('');
  const [newExtPages, setNewExtPages] = useState<number | ''>('');

  const pool = useMemo(() => buildReviewPool(memorizedPages, memorizationPlans, reviewState.externalBooks || [], memoLogs), [memorizedPages, memorizationPlans, reviewState.externalBooks, memoLogs]);
  const totalPoolPages = pool.length;

  const currentDailyQuota = useMemo(() => {
    if (reviewState.paceType === 'cycle_days' && reviewState.cycleDaysTarget && reviewState.cycleDaysTarget > 0) {
      return Math.ceil(totalPoolPages / reviewState.cycleDaysTarget);
    }
    return reviewState.dailyPagesTarget || 10;
  }, [totalPoolPages, reviewState]);

  // Determine current index in pool
  const currentIndex = useMemo(() => {
    if (!reviewState.currentPosition) return 0;
    const idx = pool.findIndex(p => p.sourceId === reviewState.currentPosition!.sourceId && p.pageNumber === reviewState.currentPosition!.pageNumber);
    return idx === -1 ? 0 : idx;
  }, [pool, reviewState.currentPosition]);

  // Get quota pages ranges
  const quotaPages = useMemo(() => {
    if (totalPoolPages === 0) return [];
    
    const todayStr = new Date().toDateString();
    const isToday = reviewState.lastReviewDate && new Date(reviewState.lastReviewDate).toDateString() === todayStr;
    const todayPages = isToday ? (reviewState.todayPagesReviewed || 0) : 0;
    const remainingQuota = showExtraReview ? currentDailyQuota : Math.max(0, currentDailyQuota - todayPages);
    
    if (remainingQuota === 0) return [];
    
    const pages = [];
    const maxQuota = Math.min(remainingQuota, totalPoolPages);
    for (let i = 0; i < maxQuota; i++) {
      pages.push(pool[(currentIndex + i) % totalPoolPages]);
    }
    return groupFlatPages(pages);
  }, [pool, currentIndex, currentDailyQuota, totalPoolPages, showExtraReview, reviewState.lastReviewDate, reviewState.todayPagesReviewed]);

  const handleSaveSettings = () => {
    setReviewState(prev => ({
      ...prev,
      isActive: true,
      paceType,
      dailyPagesTarget: dailyPages,
      cycleDaysTarget: cycleDays
    }));
    setShowSettings(false);
  };

  const handleAddExternal = () => {
    if (!newExtTitle.trim() || !newExtPages || newExtPages <= 0) return;
    setReviewState(prev => ({
      ...prev,
      externalBooks: [...(prev.externalBooks || []), {
        id: Date.now().toString(),
        title: newExtTitle.trim(),
        totalPages: newExtPages
      }]
    }));
    setNewExtTitle('');
    setNewExtPages('');
  };

  const handleDeleteExternal = (id: string) => {
    setReviewState(prev => ({
      ...prev,
      externalBooks: (prev.externalBooks || []).filter(b => b.id !== id)
    }));
  };

  const handleLogReview = () => {
    let pagesDone = typeof actualReviewed === 'number' ? actualReviewed : currentDailyQuota;
    pagesDone = Math.min(pagesDone, totalPoolPages);
    if (pagesDone <= 0 || totalPoolPages === 0) return;

    const newIndex = (currentIndex + pagesDone) % totalPoolPages;
    const cyclesAdded = Math.floor((currentIndex + pagesDone) / totalPoolPages);
    
    setReviewState(prev => {
      const isToday = prev.lastReviewDate && new Date(prev.lastReviewDate).toDateString() === new Date().toDateString();
      const currentTodayPages = isToday ? (prev.todayPagesReviewed || 0) : 0;
      return {
        ...prev,
        currentPosition: {
          sourceId: pool[newIndex].sourceId,
          pageNumber: pool[newIndex].pageNumber
        },
        cycleNumber: (prev.cycleNumber || 1) + cyclesAdded,
        lastReviewDate: new Date().toISOString(),
        todayPagesReviewed: currentTodayPages + pagesDone
      };
    });
    
    setActualReviewed('');
    setShowExtraReview(false);
  };

  const todayStr = new Date().toDateString();
  const todayPages = reviewState.lastReviewDate && new Date(reviewState.lastReviewDate).toDateString() === todayStr ? (reviewState.todayPagesReviewed || 0) : 0;
  const hasReviewedToday = todayPages >= currentDailyQuota;

  return (
    <div className="bg-teal-50/40 dark:bg-[#18181B] rounded-2xl border border-teal-500/20 p-4 mb-6 shadow-sm dark:shadow-lg relative overflow-hidden mt-6">
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-xl font-bold font-kufi text-teal-700 dark:text-teal-400 flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-teal-600 dark:text-teal-500" />
          خطة المراجعة الدورية
        </h3>
        {reviewState.isActive && (
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="bg-slate-200/80 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white px-2 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}
      </div>

      {showSettings ? (
        <div className="bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 p-4 rounded-xl mb-4 relative z-10 shadow-sm dark:shadow-none">
          <h4 className="font-bold text-slate-900 dark:text-white mb-4 border-b border-slate-200 dark:border-white/5 pb-2">إعدادات الدورة ومحتوى المراجعة</h4>
          
          <div className="space-y-4 mb-6">
            <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-200 dark:border-white/5">
              <label className="flex items-center gap-2 text-slate-800 dark:text-white font-bold mb-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="paceType" 
                  checked={paceType === 'daily_pages'} 
                  onChange={() => setPaceType('daily_pages')}
                  className="accent-teal-500"
                />
                تحديد بالصفحات اليومية
              </label>
              <div className={`pl-6 transition-opacity ${paceType !== 'daily_pages' ? 'opacity-50 pointer-events-none' : ''}`}>
                <input 
                  type="number" min={1}
                  value={dailyPages} onChange={(e) => setDailyPages(parseInt(e.target.value) || 0)}
                  className="bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-900 dark:text-white w-32 focus:border-teal-500 outline-none"
                />
                <span className="text-xs text-slate-500 dark:text-gray-400 mr-2">صفحة يومياً</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-200 dark:border-white/5">
              <label className="flex items-center gap-2 text-slate-800 dark:text-white font-bold mb-2 text-sm cursor-pointer">
                <input 
                  type="radio" 
                  name="paceType" 
                  checked={paceType === 'cycle_days'} 
                  onChange={() => setPaceType('cycle_days')}
                  className="accent-teal-500"
                />
                تحديد بالأيام (ختم الدورة خلال)
              </label>
              <div className={`pl-6 transition-opacity ${paceType !== 'cycle_days' ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" min={1}
                    value={cycleDays} onChange={(e) => setCycleDays(parseInt(e.target.value) || 0)}
                    className="bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-900 dark:text-white w-32 focus:border-teal-500 outline-none"
                  />
                  <span className="text-xs text-slate-500 dark:text-gray-400">يوماً</span>
                </div>
                {paceType === 'cycle_days' && cycleDays > 0 && totalPoolPages > 0 && (
                  <p className="text-xs text-teal-600 dark:text-teal-400 mt-2">
                    بناءً على رصيد المراجعة الحالي ({totalPoolPages} ص)، المطلوب: <strong>{Math.ceil(totalPoolPages / cycleDays)}</strong> صفحة يومياً.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h5 className="font-bold text-sm text-slate-700 dark:text-gray-300 mb-2">إضافة كتب خارجية لرصيد المراجعة</h5>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
              <div className="flex-1">
                <input 
                  type="text" placeholder="اسم الكتاب الخارجي"
                  value={newExtTitle} onChange={e => setNewExtTitle(e.target.value)}
                  className="w-full bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:border-teal-500 outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-full sm:w-36 shrink-0 flex-1 sm:flex-none">
                  <input 
                    type="number" placeholder="عدد الصفحات" min={1}
                    value={newExtPages} onChange={e => setNewExtPages(parseInt(e.target.value) || '')}
                    className="w-full bg-white dark:bg-black/50 border border-slate-200 dark:border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:border-teal-500 outline-none"
                  />
                </div>
                <button 
                  onClick={handleAddExternal}
                  className="bg-teal-500/20 text-teal-700 dark:text-teal-400 hover:bg-teal-500/30 px-4 py-1.5 rounded-md text-sm border border-teal-500/30 transition-colors shrink-0 font-bold h-[34px] cursor-pointer"
                >
                  إضافة
                </button>
              </div>
            </div>
            
            {(reviewState.externalBooks || []).length > 0 && (
              <ul className="mt-3 space-y-2">
                {reviewState.externalBooks.map(b => (
                  <li key={b.id} className="flex items-center justify-between bg-slate-50 dark:bg-white/5 px-3 py-2 rounded-md border border-slate-200 dark:border-white/5 text-sm">
                    <span className="text-slate-800 dark:text-gray-300">{b.title} <span className="text-xs text-slate-500 dark:text-gray-500">({b.totalPages} ص)</span></span>
                    <button onClick={() => handleDeleteExternal(b.id)} className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 p-1 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-white/10">
            <button 
              onClick={handleSaveSettings}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-6 py-2 rounded-lg transition-colors shadow-md cursor-pointer"
            >
              حفظ الإعدادات وبدء المراجعة
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4 bg-slate-50 dark:bg-black/30 p-3 rounded-xl border border-slate-200 dark:border-white/5">
            <div>
              <span className="text-slate-800 dark:text-white font-bold">
                الدورة الحالية
              </span>
            </div>
            <div className="text-left">
              <span className="text-xs text-slate-500 dark:text-gray-400 block mb-0.5">رصيد المراجعة</span>
              <span className="text-teal-600 dark:text-teal-400 font-bold">{totalPoolPages} صفحة</span>
            </div>
          </div>

          {totalPoolPages === 0 ? (
            <p className="text-slate-500 dark:text-gray-500 text-sm text-center py-6">رصيد المراجعة فارغ. سيتم إضافة الصفحات تلقائياً عند تسجيل حفظ في الكتب، أو يمكنك إضافة كتب خارجية من الإعدادات.</p>
          ) : hasReviewedToday && !showExtraReview ? (
            <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950/30 dark:via-[#18181B] dark:to-teal-950/20 border border-emerald-500/30 rounded-xl p-4 md:p-5 shadow-sm dark:shadow-inner">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-emerald-500/20 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">تم إنجاز مراجعة اليوم بنجاح</h4>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300/80 mt-0.5">
                      تم تسجيل مراجعة {todayPages} صفحة لهذا اليوم. لا توجد مراجعات متبقية اليوم.
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30 font-bold self-start sm:self-center">
                  مكتمل لليوم ✓
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-gray-400 mb-4 bg-white/80 dark:bg-black/30 p-3 rounded-lg border border-slate-200 dark:border-white/5">
                تم تأكيد مراجعة حصة اليوم ({currentDailyQuota} صفحة). ستتاح الحصة القادمة غداً بإذن الله.
              </p>
              
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-white/5 text-xs">
                <button
                  onClick={() => setShowExtraReview(true)}
                  className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 font-medium transition-colors cursor-pointer"
                >
                  + هل ترغب في مراجعة حصة إضافية اليوم؟
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-teal-50/70 to-white dark:from-teal-900/20 dark:to-transparent border border-teal-500/20 rounded-xl p-4 md:p-5 shadow-sm dark:shadow-none">
              <div className="flex items-start sm:items-center justify-between mb-3 border-b border-teal-500/20 pb-3 gap-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 leading-tight">
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shrink-0"></span>
                  <span className="flex-1">
                    {showExtraReview ? `حصة إضافية (${currentDailyQuota} صفحة)` : `حصة اليوم (${Math.max(0, currentDailyQuota - todayPages)} صفحة متبقية)`}
                  </span>
                </h4>
                {showExtraReview ? (
                  <button onClick={() => setShowExtraReview(false)} className="text-xs text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white underline shrink-0 whitespace-nowrap cursor-pointer">
                    إلغاء الحصة الإضافية
                  </button>
                ) : todayPages > 0 ? (
                  <span className="text-xs bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/30 font-bold flex items-center gap-1 shrink-0 whitespace-nowrap">
                    تم إنجاز {todayPages} ص
                  </span>
                ) : null}
              </div>

              <div className="space-y-3 mb-6">
                {quotaPages.map((range, idx) => (
                  <div key={idx} className="bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 rounded-lg p-3 flex justify-between items-center group shadow-sm dark:shadow-none">
                    <div className="flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-gray-200">{range.title}</p>
                        <p className="text-xs text-teal-700 dark:text-teal-300 mt-1">
                          من صفحة <strong>{range.startPage}</strong> إلى صفحة <strong>{range.endPage}</strong>
                          {range.startPage === range.endPage ? '' : ` (${range.endPage - range.startPage + 1} ص)`}
                        </p>
                      </div>
                    </div>
                    {!range.isExternal && (
                      <button 
                        onClick={() => {
                          const volId = parseInt(range.sourceId.replace('internal_', ''), 10);
                          onOpenVolume(volId, range.startPage);
                        }}
                        className="text-xs bg-teal-50 dark:bg-teal-500/20 hover:bg-teal-100 dark:hover:bg-teal-500/30 text-teal-700 dark:text-teal-300 border border-teal-500/30 px-3 py-1.5 rounded-md transition-colors font-bold shrink-0 cursor-pointer"
                      >
                        فتح ص {range.startPage}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 bg-slate-50 dark:bg-black/50 p-3 rounded-lg border border-slate-200 dark:border-white/5">
                <div className="flex-1">
                  <label className="text-xs text-slate-600 dark:text-gray-400 block mb-1">تسجيل الإنجاز الفعلي (بالصفحات)</label>
                  <input 
                    type="number" min={1}
                    placeholder={(showExtraReview ? currentDailyQuota : currentDailyQuota - todayPages).toString()}
                    value={actualReviewed} onChange={e => setActualReviewed(e.target.value === '' ? '' : parseInt(e.target.value))}
                    className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-teal-500 outline-none"
                  />
                </div>
                <button 
                  onClick={handleLogReview}
                  className="sm:mt-0 bg-teal-600 hover:bg-teal-500 text-white font-bold px-6 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(20,184,166,0.2)] cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>تأكيد المراجعة</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
