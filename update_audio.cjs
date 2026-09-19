const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// The replacement logic for audio footer
const audioFooterRegex = /\{\/\* Audio Player Footer \*\/\}.*?\{\/\* Missing Audio Banner \*\/\}/s;

const newAudioFooter = `\{/\* Audio Player Footer \*/\}
      {activeView === "viewer" && currentHadith?.videoId && (
        <div 
          key={\`audio-footer-\${activeVolume}-\${currentHadith?.id || 'none'}\`} 
          className={\`absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-[#121820]/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-2 py-1.5 sm:px-3 sm:py-2 shrink-0 z-20 shadow-[0_-8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.6)] transition-all duration-300 ease-in-out landscape:h-14 landscape:py-0.5 landscape:flex landscape:items-center \${
            isImmersiveMode ? "translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
          }\`}
        >
          <div className="w-full max-w-7xl mx-auto flex flex-col landscape:flex-row landscape:items-center gap-1.5 sm:gap-2">
            
            {/* Top Row: Track Title & Bookmark indicator */}
            <div className="flex items-center justify-between gap-2 w-full landscape:w-auto landscape:min-w-[180px] shrink-0" dir="rtl">
              {/* Right: Track Title with quick sidebar index trigger */}
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-emerald-950/70 hover:bg-slate-200 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 border border-slate-200 dark:border-emerald-500/30 transition-all shadow-xs shrink-0 cursor-pointer landscape:p-1"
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
              {/* Left: Bookmark Indicators & Save Button */}
              <div className="flex items-center gap-1.5 shrink-0 landscape:hidden">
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
                  onClick={() => saveAudioBookmark(currentHadith?.id || '')}
                  className="p-1 text-slate-400 hover:text-emerald-600 dark:text-gray-500 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  title="حفظ فاصل صوتي هنا"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Middle: Progress Bar */}
            <div className="w-full flex-1 flex flex-col justify-center landscape:min-w-[200px]" dir="ltr">
              <input 
                type="range" 
                min={0} 
                max={duration || 100} 
                value={currentTime} 
                onChange={handleSeek}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onTouchStart={() => setIsDragging(true)}
                onTouchEnd={() => setIsDragging(false)}
                className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-all"
                style={{
                  background: \`linear-gradient(to right, #10b981 \${(currentTime / (duration || 1)) * 100}%, transparent \${(currentTime / (duration || 1)) * 100}%)\`
                }}
              />
              <div className="flex justify-between text-[10px] sm:text-xs text-slate-500 dark:text-gray-400 mt-1 font-mono font-medium">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              
              {/* Loop Markers Visualization */}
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

            {/* Bottom/Right Controls: Responsive & Compact */}
            <div className="flex flex-row items-center justify-between landscape:justify-end gap-2 w-full landscape:w-auto shrink-0">
              
              {/* Combined Options Strip: A-B, Repeat, Speed */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-lg px-2 py-1 shadow-2xs overflow-x-auto custom-scrollbar whitespace-nowrap" dir="rtl">
                
                {/* A-B Loop Controls */}
                <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 dark:border-white/10 pl-1.5">
                  <button 
                    onClick={handleSetLoopA}
                    className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                      loopA !== null 
                        ? 'bg-emerald-600 text-white font-bold' 
                        : 'bg-white dark:bg-white/5 text-slate-700 hover:text-slate-900 dark:text-gray-300'
                    }\`}
                  >
                    <span>A</span>
                  </button>
                  <button 
                    onClick={handleSetLoopB}
                    className={\`text-[10px] sm:text-xs px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 font-mono \${
                      loopB !== null 
                        ? 'bg-emerald-600 text-white font-bold' 
                        : 'bg-white dark:bg-white/5 text-slate-700 hover:text-slate-900 dark:text-gray-300'
                    }\`}
                  >
                    <span>B</span>
                  </button>
                  <button 
                    onClick={toggleLoopAB}
                    className={\`p-1 rounded transition-all cursor-pointer \${
                      isLoopingAB 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-gray-300'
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

                {/* Repeat Select */}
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
                </div>
              </div>

              {/* Playback Main Controls */}
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 shrink-0" dir="ltr">
                <button onClick={playPrevHadith} className="p-1 text-slate-400 hover:text-emerald-700 dark:text-gray-400 transition-colors">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button onClick={seekBackward} className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 transition-colors text-slate-700 dark:text-white">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow hover:scale-105 active:scale-95 transition-all"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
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
        </div>
      )}
      {/* Missing Audio Banner */}`;

content = content.replace(audioFooterRegex, newAudioFooter);
fs.writeFileSync('src/App.tsx', content);
