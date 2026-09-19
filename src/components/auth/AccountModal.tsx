import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Lock, LogOut, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { sendPasswordResetEmail, updateEmail, signOut, deleteUser } from 'firebase/auth';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, userProfile } = useAuth();
  
  const [mode, setMode] = useState<'view' | 'change-email' | 'delete-confirm'>('view');
  const [newEmail, setNewEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!isOpen || !currentUser) return null;

  const handlePasswordReset = async () => {
    try {
      setLoading(true);
      setError('');
      setMessage('');
      if (currentUser.email) {
        await sendPasswordResetEmail(auth, currentUser.email);
        setMessage('تم إرسال رابط تغيير كلمة المرور إلى بريدك الإلكتروني.');
      }
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء إرسال رابط إعادة التعيين.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setMessage('');
      await updateEmail(currentUser, newEmail);
      setMessage('تم تغيير البريد الإلكتروني بنجاح (يرجى التحقق من بريدك لتفعيله مرة أخرى).');
      setMode('view');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/requires-recent-login') {
        setError('هذا الإجراء يتطلب تسجيل دخول حديث. يرجى تسجيل الخروج والدخول مجدداً ثم المحاولة.');
      } else {
        setError('حدث خطأ أثناء تغيير البريد الإلكتروني.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onClose();
  };

  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      setError('');
      await deleteUser(currentUser);
      // It will automatically sign out and trigger the auth listener
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/requires-recent-login') {
        setError('هذا الإجراء يتطلب تسجيل دخول حديث. يرجى تسجيل الخروج والدخول مجدداً ثم المحاولة.');
      } else {
        setError('حدث خطأ أثناء حذف الحساب.');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setMode('view');
    setMessage('');
    setError('');
    setNewEmail('');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        dir="rtl"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 w-full max-w-md shadow-2xl relative overflow-hidden text-slate-800 dark:text-white"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
            <h2 className="text-xl sm:text-2xl font-kufi font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <User className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <span>حسابي</span>
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer">
              <X className="w-6 h-6" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-xl text-red-700 dark:text-red-300 text-sm font-amiri flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <p>{error}</p>
            </div>
          )}

          {message && (
            <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm font-amiri flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <p>{message}</p>
            </div>
          )}

          {mode === 'view' && (
            <div className="space-y-6">
              {/* User Info */}
              <div className="bg-slate-50 dark:bg-[#121A24] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-white/[0.08] shadow-sm dark:shadow-inner space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 shrink-0 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-0.5">الاسم الكريم</p>
                    <p className="font-amiri font-bold text-slate-900 dark:text-slate-100 text-lg sm:text-xl truncate">{userProfile?.name || 'مستخدم'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 pt-3.5 border-t border-slate-200 dark:border-white/[0.06]">
                  <div className="w-11 h-11 shrink-0 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-amiri mb-0.5">البريد الإلكتروني</p>
                    <p className="font-sans font-medium text-slate-800 dark:text-slate-200 text-sm sm:text-base truncate" dir="ltr">{currentUser.email}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5">
                <button
                  onClick={handlePasswordReset}
                  disabled={loading}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-[#121A24] dark:hover:bg-[#1A2432] rounded-xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-white/[0.06] hover:border-emerald-500/30 font-amiri font-bold text-base sm:text-[17px] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>تغيير كلمة المرور</span>
                  </span>
                </button>

                <button
                  onClick={() => { resetState(); setMode('change-email'); }}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-[#121A24] dark:hover:bg-[#1A2432] rounded-xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-white/[0.06] hover:border-emerald-500/30 font-amiri font-bold text-base sm:text-[17px] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>تغيير البريد الإلكتروني</span>
                  </span>
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-amber-50/60 dark:bg-[#121A24] dark:hover:bg-[#1A2432] rounded-xl text-slate-700 dark:text-slate-200 hover:text-amber-800 dark:hover:text-white transition-colors border border-slate-200 dark:border-white/[0.06] hover:border-amber-500/30 font-amiri font-bold text-base sm:text-[17px] mt-2 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <LogOut className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>تسجيل الخروج</span>
                  </span>
                </button>

                <button
                  onClick={() => { resetState(); setMode('delete-confirm'); }}
                  className="w-full flex items-center justify-between p-3.5 bg-red-50 hover:bg-red-100/80 dark:bg-red-500/10 dark:hover:bg-red-500/20 rounded-xl text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors border border-red-200 dark:border-red-500/20 hover:border-red-300 dark:hover:border-red-500/40 font-amiri font-bold text-base sm:text-[17px] mt-3 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Trash2 className="w-4 h-4" />
                    <span>حذف الحساب نهائياً</span>
                  </span>
                </button>
              </div>
            </div>
          )}

          {mode === 'change-email' && (
            <form onSubmit={handleUpdateEmail} className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 font-amiri mb-4">
                أدخل البريد الإلكتروني الجديد. سيتم إرسال رسالة تفعيل إليه.
              </p>
              <div className="min-w-0">
                <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">البريد الجديد</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.1] rounded-xl py-3 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-xl font-kufi font-bold transition-colors cursor-pointer"
                >
                  {loading ? 'جاري الحفظ...' : 'تغيير البريد'}
                </button>
                <button
                  type="button"
                  onClick={resetState}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-[#121A24] dark:hover:bg-[#1A2432] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-white rounded-xl font-kufi font-bold transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}

          {mode === 'delete-confirm' && (
            <div className="space-y-4 text-center">
              <div className="w-14 h-14 bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-kufi font-bold text-slate-900 dark:text-white">هل أنت متأكد من حذف الحساب؟</h3>
              <p className="text-red-600 dark:text-red-300 text-sm font-amiri">
                هذا الإجراء نهائي ولا يمكن التراجع عنه. سيتم حذف جميع خططك، فواصلك، وملاحظاتك إلى الأبد.
              </p>
              
              <div className="flex flex-col gap-2.5 pt-4">
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-red-800 text-white rounded-xl font-kufi font-bold transition-colors shadow-lg shadow-red-900/30 cursor-pointer"
                >
                  {loading ? 'جاري الحذف...' : 'نعم، احذف حسابي نهائياً'}
                </button>
                <button
                  onClick={resetState}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-[#121A24] dark:hover:bg-[#1A2432] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-white rounded-xl font-kufi font-bold transition-colors cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            </div>
          )}

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
