const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{showMemoDialog && \([\s\S]*?\}\s*\)\s*\}/;

const newModalStr = `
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
`;

app = app.replace(regex, newModalStr.trim());
fs.writeFileSync('src/App.tsx', app);
