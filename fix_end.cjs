const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');
const lines = app.split('\n');
const fixedLines = lines.slice(0, 800);

const newEnd = `
      {showMemoDialog && (() => {
        const volId = viewerMode === 'main' ? activeVolume : activeVolume + 4;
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
              ranges.push(start === end ? start.toString() : \`\${start}-\${end}\`);
              start = sortedPages[i];
              end = sortedPages[i];
            }
          }
          ranges.push(start === end ? start.toString() : \`\${start}-\${end}\`);
        }
        
        const totalMemorized = sortedPages.length;
        const estimatedTotalPages = VOLUME_TOTAL_PAGES[volId] || 200;
        const progressPercent = Math.min(100, Math.round((totalMemorized / estimatedTotalPages) * 100));
        
        const todayStr = new Date().toDateString();
        const todayLogs = memoLogs.filter(l => l.volId === volId && new Date(l.date).toDateString() === todayStr);
        
        return (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <div className="bg-[#141414] border border-emerald-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-[fadeIn_0.2s_ease-out] flex flex-col max-h-[80vh]">
              <div className="bg-emerald-600/10 p-4 border-b border-emerald-500/20 flex items-center justify-between shrink-0">
                <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                  <span>⭐</span> ملخص إنجاز المجلد
                </h3>
                <button onClick={() => setShowMemoDialog(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-300 mb-2 font-bold">
                    <span>نسبة الحفظ الكلية</span>
                    <span className="text-emerald-400">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-l from-emerald-400 to-emerald-600 transition-all duration-1000" style={{ width: \`\${progressPercent}%\` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-left">{totalMemorized} من {estimatedTotalPages} صفحة</p>
                </div>
                
                <div className="mb-6">
                  <h4 className="text-emerald-500 font-bold mb-2 text-sm border-b border-white/5 pb-2">نطاق الصفحات المحفوظة</h4>
                  {ranges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {ranges.map((r, i) => (
                        <span key={i} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-3 py-1 rounded-md text-sm font-mono dir-ltr inline-block">
                          {r}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">لم يتم حفظ أي صفحات في هذا المجلد بعد.</p>
                  )}
                </div>
                
                <div>
                  <h4 className="text-emerald-500 font-bold mb-2 text-sm border-b border-white/5 pb-2">سجل نشاطك اليوم</h4>
                  {todayLogs.length > 0 ? (
                    <ul className="space-y-2">
                      {todayLogs.map((log, i) => {
                        let pageText = '';
                        if (log.page !== undefined) {
                          pageText = \`الصفحة \${log.page}\`;
                        } else if (log.from !== undefined && log.to !== undefined) {
                          pageText = \`الصفحات من \${log.from} إلى \${log.to}\`;
                        } else {
                          pageText = 'صفحة غير معروفة';
                        }
                        return (
                          <li key={i} className="text-sm text-gray-300 flex items-center gap-2 bg-white/5 p-2 rounded">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span>تم حفظ {pageText}</span>
                            <span className="text-xs text-gray-500 mr-auto">{new Date(log.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400">لم تقم بحفظ أي صفحات جديدة اليوم.</p>
                  )}
                </div>
              </div>
              <div className="p-4 border-t border-white/10 shrink-0">
                <button 
                  onClick={() => setShowMemoDialog(false)}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all"
                >
                  إغلاق النافذة
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showGlobalProgress && (() => {
        // Prepare volume stats
        const volumesStats = [1, 2, 3, 4].map(volId => {
          const volPages = memorizedPages[volId] || [];
          const sortedPages = [...volPages].sort((a, b) => a - b);
          const totalMemorized = sortedPages.length;
          const estimatedTotalPages = VOLUME_TOTAL_PAGES[volId] || 200;
          const progressPercent = Math.min(100, Math.round((totalMemorized / estimatedTotalPages) * 100));
          return { volId, name: VOLUMES.find(v => v.id === volId)?.name || '', totalMemorized, estimatedTotalPages, progressPercent, sortedPages };
        });
        
        // Prepare timeline
        const allLogs = [...memoLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 50); // Get latest 50 logs
        
        return (
          <div className="fixed inset-0 bg-black/85 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-md" dir="rtl">
            <div className="bg-[#18181B] border border-amber-500/30 rounded-2xl w-full max-w-5xl overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.15)] animate-[fadeIn_0.3s_ease-out] flex flex-col max-h-[90vh]">
              
              <div className="bg-[#141414] p-5 border-b border-white/10 flex items-center justify-between shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent"></div>
                <h3 className="text-xl md:text-2xl font-bold text-amber-400 flex items-center gap-3 relative z-10" style={{ fontFamily: "'Aref Ruqaa', serif" }}>
                  <span className="text-2xl">📜</span> سجل الحفظ الشامل
                </h3>
                <button onClick={() => setShowGlobalProgress(false)} className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-lg transition-colors relative z-10">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-4 md:p-6 overflow-y-auto custom-scrollbar flex-1 bg-gradient-to-b from-[#18181B] to-[#09090B]">
                
                <h4 className="text-emerald-400 font-bold mb-4 text-lg border-b border-white/5 pb-2">ملخص المجلدات</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {volumesStats.map(stat => (
                    <div key={stat.volId} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-emerald-500/30 transition-colors flex flex-col">
                      <h5 className="font-bold text-white mb-3 text-center">{stat.name}</h5>
                      
                      <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                          <span>نسبة الحفظ</span>
                          <span className="text-emerald-400 font-bold">{stat.progressPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: \`\${stat.progressPercent}%\` }}></div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 text-center">{stat.totalMemorized} من {stat.estimatedTotalPages} صفحة</p>
                      </div>
                      
                      <div className="flex-1 min-h-[60px]">
                        {stat.sortedPages.length > 0 ? (
                           <p className="text-xs text-gray-400 leading-relaxed max-h-20 overflow-y-auto custom-scrollbar">
                             الصفحات: {stat.sortedPages.join('، ')}
                           </p>
                        ) : (
                           <p className="text-xs text-gray-500 text-center italic mt-4">لم يتم حفظ أي صفحات</p>
                        )}
                      </div>
                      
                      <button
                        onClick={() => {
                          setActiveVolume(stat.volId);
                          setViewerMode('main');
                          setActiveView('viewer');
                          setShowGlobalProgress(false);
                        }}
                        className="mt-4 w-full py-2 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 text-emerald-400 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        انتقال للمجلد <span className="rotate-180">➔</span>
                      </button>
                    </div>
                  ))}
                </div>
                
                <h4 className="text-amber-400 font-bold mb-4 text-lg border-b border-white/5 pb-2 flex items-center gap-2">
                  <span>📅</span> النشاط الأخير
                </h4>
                
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  {allLogs.length > 0 ? (
                    <ul className="space-y-3">
                      {allLogs.map((log, i) => {
                        const date = new Date(log.date);
                        const today = new Date();
                        const isToday = date.toDateString() === today.toDateString();
                        const dateStr = isToday ? 'اليوم' : date.toLocaleDateString('ar-EG', { month: 'long', day: 'numeric' });
                        const timeStr = date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
                        const volName = volumesStats.find(v => v.volId === log.volId)?.name || \`المجلد \${log.volId}\`;
                        
                        let pageText = '';
                        if (log.page !== undefined) {
                          pageText = \`الصفحة \${log.page}\`;
                        } else if (log.from !== undefined && log.to !== undefined) {
                          pageText = \`الصفحات من \${log.from} إلى \${log.to}\`;
                        } else {
                          pageText = 'صفحة غير معروفة';
                        }
                        
                        return (
                          <li key={i} className="flex items-start gap-3 p-3 bg-black/30 rounded-lg border border-white/5">
                            <div className="mt-0.5 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-300">
                                تم تعليم <span className="text-emerald-400 font-bold">{pageText}</span> كمحفوظة في <span className="text-amber-300 font-bold">{volName}</span>
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {dateStr} - {timeStr}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-2">لا يوجد نشاط مسجل بعد</p>
                      <p className="text-xs text-gray-600">ابدأ بحفظ الصفحات ليتم عرضها هنا تلقائياً</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
`;

fs.writeFileSync('src/App.tsx', fixedLines.join('\n') + '\n' + newEnd.trim() + '\n');
