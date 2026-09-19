import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DownloadCloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface DataMigrationModalProps {
  onComplete: () => void;
}

export const DataMigrationModal: React.FC<DataMigrationModalProps> = ({ onComplete }) => {
  const { currentUser } = useAuth();
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<'prompt' | 'migrating' | 'success' | 'error'>('prompt');
  
  const checkLocalData = () => {
    // Keys to check
    const hasNotes = !!localStorage.getItem('rawaq_user_notes');
    const hasPlans = !!localStorage.getItem('app_memorization_plans');
    const hasHistory = !!localStorage.getItem('memorization_logs');
    
    return hasNotes || hasPlans || hasHistory;
  };

  useEffect(() => {
    const runCheck = async () => {
      if (!currentUser) return;
      
      try {
        const docRef = doc(db, 'users', currentUser.uid);
        const docSnap = await getDoc(docRef);
        
        // Only show if appData is empty (meaning new account) AND local data exists
        if (docSnap.exists()) {
          const appData = docSnap.data().appData || {};
          const isCloudEmpty = Object.keys(appData).length === 0;
          
          if (isCloudEmpty && checkLocalData()) {
            setShow(true);
          } else {
            // Already migrated or no local data
            onComplete();
          }
        }
      } catch (err: any) {
        console.warn("Migration check notice (offline or unavailable):", err?.message || err);
        onComplete();
      }
    };
    
    runCheck();
  }, [currentUser, onComplete]);

  const handleMigrate = async () => {
    if (!currentUser) return;
    
    setStatus('migrating');
    try {
      const dataToMigrate = {
        hifzPlans: JSON.parse(localStorage.getItem('app_memorization_plans') || '[]'),
        murajaaPlan: JSON.parse(localStorage.getItem('app_review_plan_state') || '{}'),
        bookmarks: JSON.parse(localStorage.getItem('app_three_bookmarks') || '{}'),
        notes: JSON.parse(localStorage.getItem('rawaq_user_notes') || '[]'),
        hifzHistory: JSON.parse(localStorage.getItem('memorization_logs') || '[]'),
        savedHadiths: JSON.parse(localStorage.getItem('savedHadiths') || '[]'),
        reviewHadiths: JSON.parse(localStorage.getItem('app_review_hadiths') || '[]'),
      };

      const docRef = doc(db, 'users', currentUser.uid);
      await setDoc(docRef, {
        appData: dataToMigrate
      }, { merge: true });
      
      // We don't delete local storage immediately for safety.
      setStatus('success');
      setTimeout(() => {
        setShow(false);
        onComplete();
      }, 2000);
      
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };
  
  const handleSkip = () => {
    setShow(false);
    onComplete();
  };

  if (!show) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" dir="rtl">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-8 w-full max-w-lg shadow-2xl text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-amber-400"></div>
          
          <div className="w-20 h-20 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
            <DownloadCloud className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          
          <h2 className="text-xl sm:text-2xl font-kufi font-bold text-slate-900 dark:text-white mb-3">تم العثور على بيانات سابقة</h2>
          <p className="text-slate-600 dark:text-slate-300 font-amiri text-base mb-8 leading-relaxed">
            يبدو أن لديك خطط حفظ وملاحظات محفوظة على هذا الجهاز مسبقاً. هل تود ربطها بحسابك الجديد ومزامنتها سحابياً؟
          </p>
          
          {status === 'prompt' && (
            <div className="flex flex-col gap-3">
              <button
                onClick={handleMigrate}
                className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-kufi font-bold transition-all shadow-lg shadow-emerald-900/30 cursor-pointer"
              >
                نعم، اربط بياناتي بالحساب
              </button>
              <button
                onClick={handleSkip}
                className="w-full py-3.5 px-6 bg-slate-100 hover:bg-slate-200 dark:bg-[#121A24] dark:hover:bg-[#1A2432] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl font-kufi font-bold transition-all border border-slate-200 dark:border-white/[0.08] cursor-pointer"
              >
                لا، ابدأ بحساب جديد فارغ
              </button>
            </div>
          )}
          
          {status === 'migrating' && (
            <div className="py-6 flex flex-col items-center">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-emerald-600 dark:text-emerald-400 font-kufi font-bold">جاري ترحيل البيانات وحفظها سحابياً...</p>
            </div>
          )}
          
          {status === 'success' && (
            <div className="py-6 flex flex-col items-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-12 h-12 mb-2" />
              <p className="font-kufi font-bold">تم ترحيل البيانات بنجاح!</p>
            </div>
          )}
          
          {status === 'error' && (
            <div className="py-6 flex flex-col items-center text-red-500 dark:text-red-400">
              <AlertCircle className="w-12 h-12 mb-2" />
              <p className="font-kufi font-bold">حدث خطأ أثناء الترحيل. يمكنك المحاولة لاحقاً.</p>
              <button onClick={() => setStatus('prompt')} className="mt-4 text-emerald-600 dark:text-white underline text-sm font-kufi cursor-pointer">إعادة المحاولة</button>
            </div>
          )}
          
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
