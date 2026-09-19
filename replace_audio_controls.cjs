const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldControls = `                {/* Repeat Select */}
                <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5">
                  <Repeat className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                  <select 
                    value={repeatMode}
                    onChange={(e) => setRepeatMode(e.target.value)}
                    className="bg-transparent text-[10px] sm:text-xs font-amiri font-semibold focus:outline-none text-slate-800 dark:text-white cursor-pointer"
                  >
                    <option value="0" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">بدون</option>
                    <option value="3" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">3 مرات</option>
                    <option value="5" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">5 مرات</option>
                    <option value="infinite" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">مستمر ∞</option>
                  </select>
                </div>
                {/* Speed Select */}
                <div className="flex items-center shrink-0">
                  <select 
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                    className="bg-transparent text-[10px] sm:text-xs font-mono font-semibold focus:outline-none text-slate-800 dark:text-white cursor-pointer pr-1"
                  >
                    <option value="0.75" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">0.75x</option>
                    <option value="1" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">1x</option>
                    <option value="1.25" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">1.25x</option>
                    <option value="1.5" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">1.5x</option>
                    <option value="1.75" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">1.75x</option>
                    <option value="2" className="bg-white text-slate-800 dark:bg-[#1a1a1a] dark:text-white">2x</option>
                  </select>
                </div>`;

const newControls = `                {/* Audio Settings Pill */}
                <div className="relative flex items-center shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5 ml-1">
                  <button
                    onClick={() => setShowAudioSettings(!showAudioSettings)}
                    className={\`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold font-amiri transition-colors \${
                      showAudioSettings 
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'
                    }\`}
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
                      <div className="absolute bottom-full left-0 mb-3 bg-white dark:bg-[#16202C] border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl p-3 z-50 w-[240px] flex flex-col gap-3">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">سرعة القراءة</span>
                          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
                            {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                              <button
                                key={speed}
                                onClick={() => { setPlaybackRate(speed); setShowAudioSettings(false); }}
                                className={\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors \${playbackRate === speed ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'}\`}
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
                                className={\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors \${repeatMode === opt.val ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10'}\`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>`;

content = content.replace(oldControls, newControls);
fs.writeFileSync('src/App.tsx', content);
