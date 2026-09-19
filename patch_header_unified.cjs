const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Top Right Badges: Theme Switch \+ Sync Badge \*\/\}.*?<\/div>[\s\n]*<motion\.div/s;

const replacement = `{/* Top Right Badges: Theme Switch + Sync Badge */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">
            
            {/* Desktop View: Separate Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <motion.button 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleResumeReading}
                className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40 p-2 sm:px-3.5 sm:py-2 rounded-full inline-flex items-center justify-center gap-2 shadow-sm dark:shadow-lg transition-all text-emerald-600 dark:text-emerald-400 cursor-pointer"
                title="من حيث توقفت"
              >
                <Bookmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="hidden sm:inline text-xs sm:text-[13px] font-kufi font-medium text-slate-700 dark:text-[#E2E8F0] hover:text-slate-900 dark:hover:text-white leading-none">
                  من حيث توقفت
                </span>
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
                <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl p-1.5 flex flex-col gap-1 z-50">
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
          <motion.div`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', content);
