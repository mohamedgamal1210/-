sed -i '/<div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">/a \
            <motion.button \
              initial={{ opacity: 0, y: -20 }}\
              animate={{ opacity: 1, y: 0 }}\
              onClick={handleResumeReading}\
              className="bg-white/90 dark:bg-[#16202C]/90 hover:bg-slate-100 dark:hover:bg-[#1E293B] backdrop-blur-md border border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40 p-2 sm:px-3.5 sm:py-2 rounded-full inline-flex items-center justify-center gap-2 shadow-sm dark:shadow-lg transition-all text-emerald-600 dark:text-emerald-400 cursor-pointer"\
              title="من حيث توقفت"\
            >\
              <Bookmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />\
              <span className="hidden sm:inline text-xs sm:text-[13px] font-kufi font-medium text-slate-700 dark:text-[#E2E8F0] hover:text-slate-900 dark:hover:text-white leading-none">\
                من حيث توقفت\
              </span>\
            </motion.button>' src/App.tsx
