import React, { useState, useEffect } from 'react';
import { ChevronDown, FileText, Trash2, BookOpen, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getVolumeName } from '../data';

interface NoteItem {
  volumeId: number;
  pageNumber: number;
  note: string;
}

export const NotesSection = ({ isOpen, onToggle, onJumpToNote }: { isOpen: boolean, onToggle: () => void, onJumpToNote: (v: number, p: number) => void }) => {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadNotes();
    }
  }, [isOpen]);

  const loadNotes = () => {
    const loadedNotes: NoteItem[] = [];
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rawaq_user_notes');
      if (saved) {
        try {
          const arr = JSON.parse(saved);
          arr.forEach((item: any) => {
            if (item.content && item.content.trim().length > 0) {
              loadedNotes.push({
                volumeId: parseInt(item.bookId, 10),
                pageNumber: item.pageNumber,
                note: item.content
              });
            }
          });
        } catch(e) {}
      }
    }
    
    loadedNotes.sort((a, b) => {
      if (a.volumeId !== b.volumeId) return a.volumeId - b.volumeId;
      return a.pageNumber - b.pageNumber;
    });

    setNotes(loadedNotes);
  };

  const handleDelete = (volumeId: number, pageNumber: number) => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rawaq_user_notes');
      if (saved) {
        try {
          let arr = JSON.parse(saved);
          arr = arr.filter((item: any) => !(parseInt(item.bookId, 10) === volumeId && item.pageNumber === pageNumber));
          localStorage.setItem('rawaq_user_notes', JSON.stringify(arr));
        } catch(e) {}
      }
      loadNotes();
      setDeleteConfirm(null);
      window.dispatchEvent(new Event('rawaq_notes_updated'));
    }
  };

  const filteredNotes = notes.filter(n => n.note.includes(searchQuery) || getVolumeName(n.volumeId).includes(searchQuery));

  return (
    <div className="mb-8">
      <div className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden transition-all duration-300">
        <button 
          onClick={onToggle}
          className={`w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-right transition-colors ${isOpen ? 'bg-slate-100 dark:bg-[#1E293B]' : 'hover:bg-slate-50 dark:hover:bg-[#1E293B]'}`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-kufi font-bold text-slate-800 dark:text-[#E2E8F0] text-sm sm:text-base">سجل الفوائد والتقييدات</span>
          </div>
          <div className="flex items-center gap-3">
            {notes.length > 0 && (
              <span className="shrink-0 text-[10px] sm:text-xs bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-full font-medium">
                {notes.length} فائدة
              </span>
            )}
            <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </div>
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
              <div className="p-4 bg-slate-50 dark:bg-[#0D131A] flex flex-col gap-4">
                
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="ابحث في الفوائد أو أسماء المجلدات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl py-2.5 pr-10 pl-4 text-slate-800 dark:text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {filteredNotes.length === 0 ? (
                  <div className="text-center py-6 bg-white dark:bg-[#16202C] rounded-xl border border-slate-200 dark:border-white/[0.08]">
                    <p className="text-slate-500 dark:text-slate-400 mb-1">لا توجد فوائد تطابق بحثك</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredNotes.map((note) => {
                      const key = `${note.volumeId}-${note.pageNumber}`;
                      return (
                        <div 
                          key={key}
                          className="bg-white dark:bg-[#16202C] hover:bg-slate-50 dark:hover:bg-[#1E293B] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-white/[0.08] flex flex-col transition-all duration-300 relative group"
                        >
                          <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/[0.08] pb-2 mb-2">
                            <div>
                              <h3 className="font-amiri font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                                {getVolumeName(note.volumeId)}
                              </h3>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-amiri">
                                صفحة {note.pageNumber}
                              </div>
                            </div>
                            
                            {deleteConfirm === key ? (
                              <div className="flex items-center gap-1 bg-rose-500/10 p-1 rounded-lg border border-rose-500/20">
                                <button
                                  onClick={() => handleDelete(note.volumeId, note.pageNumber)}
                                  className="text-[10px] font-bold text-rose-600 dark:text-rose-400 px-2 py-1 hover:bg-rose-500/20 rounded transition-colors"
                                >
                                  تأكيد
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="text-[10px] font-bold text-slate-500 dark:text-slate-400 px-2 py-1 hover:bg-slate-100 dark:hover:bg-white/5 rounded transition-colors"
                                >
                                  إلغاء
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirm(key)}
                                className="p-1.5 text-rose-500/70 hover:text-rose-600 dark:text-rose-400/70 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                                title="حذف الملاحظة"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          
                          <p className="text-slate-700 dark:text-slate-300 text-[13px] whitespace-pre-wrap line-clamp-3 leading-relaxed mb-3 flex-1 font-amiri">
                            {note.note}
                          </p>
                          
                          <button
                            onClick={() => onJumpToNote(note.volumeId, note.pageNumber)}
                            className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 rounded-lg text-xs font-amiri font-bold transition-colors mt-auto border border-emerald-200 dark:border-emerald-500/20 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            الانتقال للصفحة
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
