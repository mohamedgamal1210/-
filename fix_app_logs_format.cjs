const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const oldMap = `
                      {allLogs.map((log, i) => {
                        const date = new Date(log.date);
                        const today = new Date();
                        const isToday = date.toDateString() === today.toDateString();
                        const dateStr = isToday ? 'اليوم' : date.toLocaleDateString('ar-EG', { month: 'long', day: 'numeric' });
                        const timeStr = date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
                        const volName = volumesStats.find(v => v.volId === log.volId)?.name || \`المجلد \${log.volId}\`;
                        
                        return (
                          <li key={i} className="flex items-start gap-3 p-3 bg-black/30 rounded-lg border border-white/5">
                            <div className="mt-0.5 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-300">
                                تم تعليم <span className="text-emerald-400 font-bold">الصفحة {log.page}</span> كمحفوظة في <span className="text-amber-300 font-bold">{volName}</span>
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {dateStr} - {timeStr}
                              </p>
                            </div>
                          </li>
                        );
                      })}
`;

const newMap = `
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
`;

app = app.replace(oldMap.trim(), newMap.trim());
fs.writeFileSync('src/App.tsx', app);
