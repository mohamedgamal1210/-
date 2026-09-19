const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Repeat Select \*\/\}.*?\{\/\* Speed Select \*\/\}.*?<\/select>\s*<\/div>/s;

const newControls = \`                {/* Audio Settings Pill */}
                <div className="relative flex items-center shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5 ml-1">
                  <button
                    onClick={() => setShowAudioSettings(!showAudioSettings)}
                    className={\\\`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold font-amiri transition-colors \${
                      showAudioSettings 
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'
                    }\\\`}
                  >
                    <span className="font-mono">{playbackRate}x</span>
                    <span className="opacity-50 mx-0.5">•</span>
                    <Repeat className="w-2.5 h-2.5" />
                    <span>{repeatMode === '0' ? 'بدون' : repeatMode === 'infinite' ? '∞' : repeatMode}</span>
                  </button>
                  
                  {/* Popover */}
                  {showAudioSettings && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowAudioSettings(false)}
                      />
                      <div className="absolute bottom-full left-0 mb-3 bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl p-3 z-50 w-[240px] flex flex-col gap-3" dir="rtl">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">سرعة القراءة</span>
                          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
                            {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                              <button
                                key={speed}
                                onClick={() => { setPlaybackRate(speed); setShowAudioSettings(false); }}
                                className={\\\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors \${playbackRate === speed ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'}\\\`}
                              >
                                {speed}x
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">تكرار المقطع</span>
                          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
                            {[
                              { label: 'بدون', val: '0' },
                              { label: '3', val: '3' },
                              { label: '5', val: '5' },
                              { label: '∞', val: 'infinite' }
                            ].map(opt => (
                              <button
                                key={opt.val}
                                onClick={() => { setRepeatMode(opt.val); setShowAudioSettings(false); }}
                                className={\\\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors \${repeatMode === opt.val ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'}\\\`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>\`;

content = content.replace(regex, newControls);
fs.writeFileSync('src/App.tsx', content);
