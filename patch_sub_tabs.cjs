const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{\/\* Top Navigation Bar with Back Button and Tabs \*\/\}.*?\{\/\* LEVEL 1: 3 Master Cards \*\/\}/s;

const replacement = `{/* Top Navigation Bar with Back Button and Tabs */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-3 mb-6 sm:mb-8 w-full">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      if (selectedHadithBook) {
                        setSelectedHadithBook(null);
                      } else {
                        setActiveView('dashboard');
                      }
                    }}
                    className="w-10 h-10 rounded-2xl bg-white dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1e2d4a] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#1c4b38] dark:hover:text-emerald-400 flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0"
                    title="رجوع"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl text-slate-800 dark:text-slate-100 font-kufi font-bold leading-tight">
                      {selectedHadithBook ? (
                        selectedHadithBook === 'ishbili' ? 'الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي' :
                        selectedHadithBook === 'mukhtasar' ? 'الجمع بين الصحيحين — الإمام عبد الحق الإشبيلي' :
                        'الجمع بين الصحيحين — الشيخ يحيى اليحيى'
                      ) : 'الجمع بين الصحيحين'}
                    </h2>
                  </div>
                </div>

                <div className="w-full md:w-auto mx-auto max-w-md px-1 md:max-w-none md:mx-0 md:px-0">
                  {selectedHadithBook && (
                    <div className="grid grid-cols-3 md:flex md:items-center gap-1 bg-white dark:bg-[#152238] p-1 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm w-full">
                      <button
                        onClick={() => setSelectedHadithBook('ishbili')}
                        className={\`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer \${
                          selectedHadithBook === 'ishbili'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }\`}
                      >
                        الإشبيلي (5)
                      </button>
                      <button
                        onClick={() => setSelectedHadithBook('mukhtasar')}
                        className={\`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer \${
                          selectedHadithBook === 'mukhtasar'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }\`}
                      >
                        الإشبيلي (3)
                      </button>
                      <button
                        onClick={() => setSelectedHadithBook('yahya')}
                        className={\`w-full md:w-auto px-1 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10px] sm:text-sm font-amiri font-bold transition-all cursor-pointer \${
                          selectedHadithBook === 'yahya'
                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }\`}
                      >
                        الشيخ يحيى (6)
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* LEVEL 1: 3 Master Cards */}`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', content);
