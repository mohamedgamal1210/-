const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Audio Player Footer \*\/\}.*?\{\/\* Missing Audio Banner \*\/\}/s;

const newFooter = `      {/* Audio Player Footer */}
      {activeView === "viewer" && currentHadith?.videoId && (
        <div 
          key={\`audio-footer-\${activeVolume}-\${currentHadith?.id || 'none'}\`} 
          className={\`fixed bottom-0 left-0 right-0 pointer-events-none p-3 sm:p-5 z-40 flex flex-col gap-2 items-center transition-all duration-300 ease-in-out \${
            isImmersiveMode ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"
          }\`}
        >
          {/* Top Pill: Title & Progress */}
          <div className="pointer-events-auto w-full max-w-3xl bg-white/95 dark:bg-[#16202C]/95 backdrop-blur-md border border-slate-200/50 dark:border-white/10 rounded-2xl p-2 sm:p-3 shadow-lg flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 w-full" dir="rtl">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-emerald-950/70 hover:bg-slate-200 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 transition-all cursor-pointer"
                  title="فتح الفهرس"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                </button>
                {currentHadith && (
                  <div 
                    className="truncate text-slate-800 dark:text-emerald-100 text-xs sm:text-sm font-amiri font-bold cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex-1" 
                    onClick={() => setIsSidebarOpen(true)}
                    title={currentHadith.title}
                  >
                    {currentHadith.title}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {currentHadith && audioBookmark?.hadithId === currentHadith.id && (
                  <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-500/30 px-2 py-0.5 rounded-lg text-[10px] font-mono text-emerald-800 dark:text-emerald-300">
                    <button 
                      onClick={() => player?.seekTo(audioBookmark.timestamp, true)}
                      className="hover:underline flex items-center gap-1 cursor-pointer"
                      title="القفز للموضع المحفوظ"
                    >
                      <MapPin className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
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
                  className="p-1 text-slate-400 hover:text-emerald-600 dark:text-gray-500 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  title="حفظ فاصل صوتي هنا"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            
            <div className="w-full flex flex-col justify-center" dir="ltr">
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
                className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-all"
                style={{
                  background: \`linear-gradient(to right, #10b981 \${(currentTime / (duration || 1)) * 100}%, transparent \${(currentTime / (duration || 1)) * 100}%)\`
                }}
              />
              <div className="flex justify-between text-[10px] text-slate-500 dark:text-gray-400 mt-1 font-mono font-medium">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              {(loopA !== null || loopB !== null) && duration > 0 && (
                <div className="relative w-full h-1 mt-1 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  {loopA !== null && (
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-emerald-500 z-10 shadow-[0_0_4px_#10b981]"
                      style={{ left: \`\${(loopA / duration) * 100}%\` }}
                    />
                  )}
                  {loopB !== null && (
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 shadow-[0_0_4px_#ef4444]"
                      style={{ left: \`\${(loopB / duration) * 100}%\` }}
                    />
                  )}
                  {loopA !== null && loopB !== null && (
                    <div 
                      className="absolute top-0 bottom-0 bg-emerald-500/20 dark:bg-emerald-500/30"
                      style={{ 
                        left: \`\${(loopA / duration) * 100}%\`,
                        width: \`\${((loopB - loopA) / duration) * 100}%\`
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Options & FAB */}
          <div className="flex items-center justify-between w-full max-w-3xl mt-1">
            
            {/* Options Pill */}
            <div className="pointer-events-auto flex items-center gap-1.5 bg-white/95 dark:bg-[#16202C]/95 backdrop-blur-md border border-slate-200/50 dark:border-white/10 rounded-2xl px-2 py-1 shadow-lg" dir="rtl">
              <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5">
                <button 
                  onClick={handleSetLoopA}
                  className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                    loopA !== null 
                      ? 'bg-emerald-600 text-white font-bold' 
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 hover:text-slate-900 dark:text-gray-300'
                  }\`}
                >
                  <span>A</span>
                </button>
                <button 
                  onClick={handleSetLoopB}
                  className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                    loopB !== null 
                      ? 'bg-emerald-600 text-white font-bold' 
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 hover:text-slate-900 dark:text-gray-300'
                  }\`}
                >
                  <span>B</span>
                </button>
                <button 
                  onClick={toggleLoopAB}
                  className={\`p-1 rounded transition-all cursor-pointer \${
                    isLoopingAB 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-gray-300'
                  }\`}
                >
                  <Repeat className="w-3 h-3" />
                </button>
                {(loopA !== null || loopB !== null) && (
                  <button 
                    onClick={handleClearLoop} 
                    className="p-1 text-red-500 hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              
              <div className="relative flex items-center shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5 ml-1">
                <button
                  onClick={() => setShowAudioSettings(!showAudioSettings)}
                  className={\`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold font-amiri transition-colors \${
                    showAudioSettings 
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300" 
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10"
                  }\`}
                >
                  <span className="font-mono">{playbackRate}x</span>
                  <span className="opacity-50 mx-0.5">•</span>
                  <Repeat className="w-2.5 h-2.5" />
                  <span>{repeatMode === "0" ? "بدون" : repeatMode === "infinite" ? "∞" : repeatMode}</span>
                </button>
                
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
                              className={\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors \${playbackRate === speed ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10"}\`}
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
                            { label: "بدون", val: "0" },
                            { label: "3", val: "3" },
                            { label: "5", val: "5" },
                            { label: "∞", val: "infinite" }
                          ].map(opt => (
                            <button
                              key={opt.val}
                              onClick={() => { setRepeatMode(opt.val); setShowAudioSettings(false); }}
                              className={\`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors \${repeatMode === opt.val ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10"}\`}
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

            {/* Playback Controls (Skip/FAB) */}
            <div className="pointer-events-auto flex items-center justify-center gap-1.5 sm:gap-2 bg-white/95 dark:bg-[#16202C]/95 backdrop-blur-md border border-slate-200/50 dark:border-white/10 rounded-full px-3 py-1.5 shadow-lg" dir="ltr">
              <button onClick={playPrevHadith} className="p-1 text-slate-400 hover:text-emerald-700 dark:text-gray-400 transition-colors">
                <SkipBack className="w-4 h-4" />
              </button>
              <button onClick={seekBackward} className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 transition-colors text-slate-700 dark:text-white">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              
              {/* True FAB Play Button */}
              <button 
                onClick={togglePlay}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-xl hover:scale-105 active:scale-95 transition-all transform pointer-events-auto"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
              </button>
              
              <button onClick={seekForward} className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 transition-colors text-slate-700 dark:text-white">
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button onClick={playNextHadith} className="p-1 text-slate-400 hover:text-emerald-700 dark:text-gray-400 transition-colors">
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
            
          </div>
        </div>
      )}
      {/* Missing Audio Banner */}`;

content = content.replace(regex, newFooter);
fs.writeFileSync('src/App.tsx', content);
