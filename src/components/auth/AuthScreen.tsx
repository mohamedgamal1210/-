import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { UserPlus, LogIn, Mail, Lock, User, ArrowRight, ShieldCheck, AlertCircle, Eye, EyeOff, Sun, Moon } from 'lucide-react';

type AuthMode = 'welcome' | 'login' | 'register' | 'verify' | 'forgot-password';

export default function AuthScreen() {
  const { currentUser } = useAuth();
  const [mode, setMode] = useState<AuthMode>(currentUser && !currentUser.emailVerified ? 'verify' : 'welcome');
  
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('app_theme');
    if (saved) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('app_theme', next ? 'dark' : 'light');
  };

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resendCooldown, setResendCooldown] = useState(0);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      return setError('كلمتا المرور غير متطابقتين');
    }
    
    if (password.length < 6) {
      return setError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل');
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile in Firestore (best effort / offline safe)
      try {
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          profile: {
            name,
            email,
            createdAt: Date.now()
          },
          appData: {} // Empty initially, migration will fill this later
        });
      } catch (dbErr) {
        console.warn('Profile write deferred in offline cache:', dbErr);
      }

      // Send verification email
      await sendEmailVerification(userCredential.user);
      
      setMode('verify');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('هذا البريد الإلكتروني مسجل بالفعل');
      } else {
        setError('حدث خطأ أثناء إنشاء الحساب');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (!cred.user.emailVerified) {
        setMode('verify');
      }
      // If verified, AuthContext will catch the change and the main App will render.
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else {
        setError('حدث خطأ أثناء تسجيل الدخول');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      setMessage('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني');
    } catch (err: any) {
      console.error(err);
      setError('حدث خطأ أثناء إرسال الرابط. تأكد من صحة البريد الإلكتروني.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser || resendCooldown > 0) return;
    try {
      setLoading(true);
      await sendEmailVerification(currentUser);
      setMessage('تم إعادة إرسال رسالة التفعيل');
      setResendCooldown(60);
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) clearInterval(timer);
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء إعادة إرسال الرسالة');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setMode('welcome');
    setError('');
    setMessage('');
  };

  const checkVerification = async () => {
    if (currentUser) {
      await currentUser.reload();
      if (currentUser.emailVerified) {
        window.location.reload(); // Force reload to trigger AuthContext and migration check
      } else {
        setError('لم يتم تفعيل الحساب بعد. يرجى مراجعة بريدك الإلكتروني.');
      }
    }
  };

  return (
    <div 
      className="min-h-[100dvh] bg-[#f8faf9] dark:bg-black text-slate-800 dark:text-gray-200 flex flex-col items-center justify-center px-4 pt-[max(4.5rem,calc(env(safe-area-inset-top,0px)+3rem))] pb-[max(2rem,calc(env(safe-area-inset-bottom,0px)+1.5rem))] relative overflow-y-auto overflow-x-hidden" 
      dir="rtl"
    >
      {/* Theme Toggle Button with safe-area protection */}
      <div className="absolute top-[max(1.25rem,calc(env(safe-area-inset-top,0px)+1rem))] left-4 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 transition-colors border border-slate-200 dark:border-white/[0.08] cursor-pointer shadow-sm"
          title={isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
        >
          {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
        </button>
      </div>

      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/10 dark:bg-emerald-900/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-amber-500/10 dark:bg-amber-900/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white/95 dark:bg-[#16202C]/90 backdrop-blur-xl border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-xl dark:shadow-2xl p-6 sm:p-8 relative z-10"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="/icon1.png" 
              alt="رواق السنة" 
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain hidden dark:block drop-shadow-sm" 
            />
            <img 
              src="/icon.png" 
              alt="رواق السنة" 
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain block dark:hidden drop-shadow-sm" 
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-kufi font-bold text-emerald-700 dark:text-emerald-400 mb-1">
            رواق السنة
          </h1>
          <p className="text-slate-600 dark:text-slate-400 font-amiri text-sm sm:text-base">منصة الحفظ والمراجعة</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-xl text-red-700 dark:text-red-300 text-sm font-amiri flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm font-amiri flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <p>{message}</p>
          </div>
        )}

        {mode === 'welcome' && (
          <div className="space-y-3.5">
            <button
              onClick={() => setMode('login')}
              className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-kufi font-bold text-base transition-all shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-3 cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              تسجيل الدخول
            </button>
            <button
              onClick={() => setMode('register')}
              className="w-full py-3.5 px-6 bg-slate-100 hover:bg-slate-200 dark:bg-[#121A24] dark:hover:bg-[#1A2432] text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white rounded-xl font-kufi font-bold text-base transition-all border border-slate-200 dark:border-white/[0.08] flex items-center justify-center gap-3 cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              إنشاء حساب جديد
            </button>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-4 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2 items-center">
                <label className="text-xs font-kufi text-slate-700 dark:text-slate-300">كلمة المرور</label>
                <button type="button" onClick={() => setMode('forgot-password')} className="text-xs font-amiri text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer">
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-11 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-xl font-kufi font-bold text-base transition-all shadow-lg shadow-emerald-900/30 mt-2 cursor-pointer"
            >
              {loading ? 'جاري التحقق...' : 'دخول'}
            </button>
            <button
              type="button"
              onClick={() => setMode('welcome')}
              className="w-full py-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors font-kufi text-sm cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">الاسم الكريم</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-4 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors font-kufi text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-4 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-11 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">تأكيد كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-11 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-xl font-kufi font-bold text-base transition-all shadow-lg shadow-emerald-900/30 mt-2 cursor-pointer"
            >
              {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
            </button>
            <button
              type="button"
              onClick={() => setMode('welcome')}
              className="w-full py-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors font-kufi text-sm cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </form>
        )}

        {mode === 'verify' && (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
              <Mail className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-xl font-kufi font-bold text-slate-900 dark:text-white">تحقق من بريدك الإلكتروني</h2>
            <p className="text-slate-600 dark:text-slate-300 font-amiri text-base leading-relaxed">
              لقد أرسلنا رابط التفعيل إلى بريدك الإلكتروني.<br/>
              يرجى الضغط على الرابط لتفعيل حسابك والمتابعة.
            </p>
            
            <div className="pt-4 space-y-3">
              <button
                onClick={checkVerification}
                className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-kufi font-bold transition-all shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                تأكيد التفعيل والدخول
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button
                onClick={handleResendVerification}
                disabled={loading || resendCooldown > 0}
                className="w-full py-3.5 px-6 bg-slate-100 hover:bg-slate-200 dark:bg-[#121A24] dark:hover:bg-[#1A2432] disabled:bg-slate-50 dark:disabled:bg-[#0D131A] disabled:text-slate-400 dark:disabled:text-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-kufi font-bold transition-all border border-slate-200 dark:border-white/[0.08] cursor-pointer"
              >
                {resendCooldown > 0 ? `إعادة الإرسال بعد (${resendCooldown}) ثانية` : 'إعادة إرسال رابط التفعيل'}
              </button>

              <button
                onClick={handleLogout}
                className="w-full py-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors text-sm font-kufi cursor-pointer"
              >
                تسجيل الخروج والعودة
              </button>
            </div>
          </div>
        )}

        {mode === 'forgot-password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <h2 className="text-xl font-kufi font-bold text-slate-900 dark:text-white mb-2 text-center">استعادة كلمة المرور</h2>
            <p className="text-slate-600 dark:text-slate-300 font-amiri text-base text-center mb-6">
              أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
            </p>
            <div>
              <label className="block text-xs font-kufi text-slate-700 dark:text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#121A24] border border-slate-200 dark:border-white/[0.08] rounded-xl py-3 pr-11 pl-4 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-left font-sans text-sm"
                  dir="ltr"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-xl font-kufi font-bold text-base transition-all shadow-lg shadow-emerald-900/30 mt-2 cursor-pointer"
            >
              {loading ? 'جاري الإرسال...' : 'إرسال الرابط'}
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full py-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors font-kufi text-sm cursor-pointer"
            >
              العودة لتسجيل الدخول
            </button>
          </form>
        )}

      </motion.div>
    </div>
  );
}
