const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Audio Player Footer \*\/\}.*?\{\/\* Missing Audio Banner \*\/\}/s;

const newFooter = `      {/* Audio Player Footer */}
      {activeView === "viewer" && currentHadith?.videoId && (
        <div 
          key={\`audio-footer-\${activeVolume}-\${currentHadith?.id || 'none'}\`} 
          className={\`fixed bottom-3 inset-x-0 z-40 px-3 flex justify-center pointer-events-none transition-all duration-300 ease-in-out \${
            isImmersiveMode ? "translate-y-[150%] opacity-0" : "translate-y-0 opacity-100"
          }\`}
        >
          <div className="pointer-events-auto w-full max-w-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-800 dark:text-white rounded-2xl shadow-xl dark:shadow-2xl border border-slate-200 dark:border-slate-700/60 p-2.5 flex flex-col gap-2 transition-all landscape:max-w-4xl landscape:flex-row landscape:items-center landscape:justify-between landscape:py-1.5 landscape:px-3 landscape:rounded-full">
            
            {/* Top Row: Track Title, Save Bookmark & Progress Bar */}
            <div className="flex flex-col gap-1.5 w-full landscape:w-auto landscape:flex-1 landscape:flex-row landscape:items-center landscape:gap-3">
              {/* Title & Bookmark Button */}
              <div className="flex items-center justify-between gap-2 w-full landscape:w-auto landscape:shrink-0" dir="rtl">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-emerald-600 dark:text-emerald-400 transition-all cursor-pointer"
                    title="فتح الفهرس"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                  {currentHadith && (
                    <div 
                      className="truncate text-slate-800 dark:text-white text-xs sm:text-sm font-amiri font-bold cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" 
                      onClick={() => setIsSidebarOpen(true)}
                      title={currentHadith.title}
                    >
                      {currentHadith.title}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0 landscape:hidden">
                  {currentHadith && audioBookmark?.hadithId === currentHadith.id && (
                    <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/50 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
                      <button 
                        onClick={() => player?.seekTo(audioBookmark.timestamp, true)}
                        className="hover:underline flex items-center gap-1 cursor-pointer"
                        title="القفز للموضع المحفوظ"
                      >
                        <MapPin className="w-2.5 h-2.5" />
                        <span>{formatTime(audioBookmark.timestamp)}</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setAudioBookmark(null);
                        }}
                        className="text-emerald-600/70 hover:text-emerald-700 dark:text-emerald-400/70 dark:hover:text-emerald-300 pr-1 border-r border-emerald-500/30 cursor-pointer"
                        title="حذف الفاصل"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <button 
                    onClick={() => {
                        if (currentHadith) {
                          setAudioBookmark({
                            hadithId: currentHadith.id,
                            timestamp: currentTime
                          });
                          setSyncMsg({ text: 'تم حفظ الفاصل الصوتي', type: 'success' });
                        }
                      }}
                    className="p-1 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                    title="حفظ فاصل صوتي هنا"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              
              {/* Progress Bar & Timers */}
              <div className="w-full flex-1 flex flex-col justify-center landscape:max-w-[200px]" dir="ltr">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-medium shrink-0">{formatTime(currentTime)}</span>
                  <input 
                    type="range" 
                    min={0} 
                    max={duration || 100} 
                    value={currentTime} 
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCurrentTime(val);
                      player?.seekTo(val, true);
                    }}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-all"
                    style={{
                      background: \`linear-gradient(to right, #10b981 \${(currentTime / (duration || 1)) * 100}%, transparent \${(currentTime / (duration || 1)) * 100}%)\`
                    }}
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-medium shrink-0">{formatTime(duration)}</span>
                </div>
                {(loopA !== null || loopB !== null) && duration > 0 && (
                  <div className="relative w-full h-1 mt-0.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mx-auto" style={{ width: 'calc(100% - 70px)' }}>
                    {loopA !== null && (
                      <div className="absolute top-0 bottom-0 w-0.5 bg-emerald-500 z-10" style={{ left: \`\${(loopA / duration) * 100}%\` }} />
                    )}
                    {loopB !== null && (
                      <div className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10" style={{ left: \`\${(loopB / duration) * 100}%\` }} />
                    )}
                    {loopA !== null && loopB !== null && (
                      <div className="absolute top-0 bottom-0 bg-emerald-500/30" style={{ left: \`\${(loopA / duration) * 100}%\`, width: \`\${((loopB - loopA) / duration) * 100}%\` }} />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row: Settings & Playback Controls */}
            <div className="flex items-center justify-between w-full landscape:w-auto landscape:shrink-0 gap-4" dir="rtl">
              
              {/* Settings Pill */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-lg px-1.5 py-1">
                <button 
                  onClick={handleSetLoopA}
                  className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                    loopA !== null ? 'bg-emerald-600 text-white font-bold' : 'bg-white dark:bg-white/5 text-slate-600 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-transparent'
                  }\`}
                >
                  <span>A</span>
                </button>
                <button 
                  onClick={handleSetLoopB}
                  className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                    loopB !== null ? 'bg-emerald-600 text-white font-bold' : 'bg-white dark:bg-white/5 text-slate-600 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-transparent'
                  }\`}
                >
                  <span>B</span>
                </button>
                <button 
                  onClick={toggleLoopAB}
                  className={\`p-1 rounded transition-all cursor-pointer \${
                    isLoopingAB ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-white/5 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-transparent'
                  }\`}
                >
                  <Repeat className="w-3 h-3" />
                </button>
                {(loopA !== null || loopB !== null) && (
                  <button onClick={handleClearLoop} className="p-1 text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                )}
                
                <div className="relative flex items-center shrink-0 border-r border-slate-300 dark:border-white/10 pr-1.5 mr-1">
                  <button
                    onClick={() => setShowAudioSettings(!showAudioSettings)}
                    className={\`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold font-amiri transition-colors \${
                      showAudioSettings 
                        ? "bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300" 
                        : "bg-white dark:bg-white/5 text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-transparent"
                    }\`}
                  >
                    <span className="font-mono">{playbackRate}x</span>
                    <span className="opacity-50 mx-0.5">•</span>
                    <Repeat className="w-2.5 h-2.5" />
                    <span>{repeatMode === "0" ? "بدون" : repeatMode === "infinite" ? "∞" : repeatMode}</span>
                  </button>
                  
                  {/* Fixed Popover inside the unified bar relative container */}
                  {showAudioSettings && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowAudioSettings(false)} />
                      <div className="absolute bottom-full mb-2 start-0 sm:end-0 z-50 w-64 bg-white/98 dark:bg-slate-800/98 border border-slate-200 dark:border-slate-600 rounded-xl p-3 shadow-2xl backdrop-blur-md" dir="rtl">
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">سرعة القراءة</span>
                          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
                            {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                              <button
                                key={speed}
                                onClick={() => { setPlaybackRate(speed); setShowAudioSettings(false); }}
                                className={\`shrink-0 px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-colors \${playbackRate === speed ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/20"}\`}
                              >
                                {speed}x
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 mt-2">
                          <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">تكرار المقطع</span>
                          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1">
                            {[
                              { label: "بدون", val: "0" },
                              { label: "3", val: "3" },
                              { label: "5", val: "5" },
                              { label: "∞", val: "infinite" }
                            ].map(opt => (
                              <button
                                key={opt.val}
                                onClick={() => { setRepeatMode(opt.val); setShowAudioSettings(false); }}
                                className={\`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors \${repeatMode === opt.val ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/20"}\`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-2 shrink-0" dir="ltr">
                <button onClick={playPrevHadith} className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button onClick={seekBackward} className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-slate-700 dark:text-white">
                  <RotateCcw className="w-3 h-3" />
                </button>
                
                <button 
                  onClick={togglePlay}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg active:scale-95 transition-all"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
                
                <button onClick={seekForward} className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-slate-700 dark:text-white">
                  <RotateCw className="w-3 h-3" />
                </button>
                <button onClick={playNextHadith} className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
              
            </div>
          </div>
        </div>
      )}
      {/* Missing Audio Banner */}`;

content = content.replace(regex, newFooter);
fs.writeFileSync('src/App.tsx', content);
