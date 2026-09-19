const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

const regex = /<span>سجل الحفظ[\s\S]*?(?=<div className="w-full h-1\.5 bg-black\/60 rounded-full overflow-hidden border border-white\/5">)/;
const match = code.match(regex);
if (match) {
  const replacement = `<span>سجل الحفظ الشامل</span>
                <span className="text-xl">📜</span>
              </button>

              <button 
                onClick={() => setShowSyncModal(true)}
                className="group relative flex items-center justify-center gap-2 bg-[#141414] border border-emerald-500/40 hover:border-emerald-400 text-emerald-400 px-6 py-3 md:px-6 md:py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] hover:-translate-y-1 w-full sm:w-auto"
              >
                <span>مزامنة الأجهزة 🔄</span>
              </button>
            </div>
            
            <div className="w-full mt-16 max-w-5xl mx-auto pb-12 space-y-16">
              {[
                { title: 'الجمع بين الصحيحين', vols: VOLUMES },
                { title: 'زوائد السنن', vols: ZAWAID_VOLUMES },
                { title: 'الجمع بين الصحيحين للإشبيلي', vols: ISHBILI_VOLUMES }
              ].map((section, sIdx) => (
                <div key={sIdx} className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4 px-2">
                    <BookOpen className="w-7 h-7 text-emerald-500" />
                    <h2 className="text-2xl md:text-3xl font-bold text-emerald-400" style={{ fontFamily: "'Aref Ruqaa', serif" }}>{section.title}</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {section.vols.map((vol, idx) => {
                      const volMemorized = memorizedPages[vol.id] || [];
                      const estimatedTotalPages = VOLUME_TOTAL_PAGES[vol.id] || 200;
                      const progressPercent = Math.min(100, Math.round((volMemorized.length / estimatedTotalPages) * 100));
                      return (
                        <motion.div
                          key={vol.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * idx, duration: 0.5 }}
                          onClick={() => openVolume(vol.id)}
                          className="group flex flex-col items-center justify-center bg-[#111113] hover:bg-[#1a1a1f] border border-emerald-500/10 hover:border-emerald-400/50 rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_40px_rgba(16,185,129,0.2)] hover:-translate-y-2 hover:scale-[1.02] relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 via-transparent to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <BookOpen className="w-10 h-10 text-amber-600/70 group-hover:text-amber-400 transition-colors mb-4 relative z-10" />
                          <h3 className="text-amber-100 text-lg sm:text-xl font-bold text-center z-10 mb-4" style={{ fontFamily: "'Aref Ruqaa', serif" }}>{vol.name}</h3>
                          
                          {/* Mini Progress Bar */}
                          <div className="w-full mt-auto relative z-10">
                            <div className="flex justify-between text-[10px] text-gray-400 mb-1.5 font-bold px-1">
                              <span>الإنجاز</span>
                              <span className="text-emerald-400">{progressPercent}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-1000 ease-out"
                                style={{ width: \`\${progressPercent}%\` }}
                              ></div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            
            {/* The rest of the original code below the map needs to be skipped or handled? 
                Wait, the original map had closing tags. I need to replace everything down to the end of that motion div and map. 
                Let's match down to the exact spot where the old map ended. */}
`;
// Let's refine the regex:
}
