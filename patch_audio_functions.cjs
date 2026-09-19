const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace handleSeek
content = content.replace(/onChange=\{handleSeek\}/g, `onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  player?.seekTo(val, true);
                }}`);

// Remove isDragging since it's not defined, or define it locally in the App component?
// Actually we don't strictly need isDragging if we just remove onMouseDown/onMouseUp
content = content.replace(/onMouseDown=\{.*?\}\n\s*/g, '');
content = content.replace(/onMouseUp=\{.*?\}\n\s*/g, '');
content = content.replace(/onTouchStart=\{.*?\}\n\s*/g, '');
content = content.replace(/onTouchEnd=\{.*?\}\n\s*/g, '');

// Replace saveAudioBookmark
content = content.replace(/saveAudioBookmark\(currentHadith\?.id \|\| ''\)/g, `{
                      if (currentHadith) {
                        setAudioBookmark({
                          hadithId: currentHadith.id,
                          timestamp: currentTime
                        });
                        setSyncMsg({ text: 'تم حفظ الفاصل الصوتي', type: 'success' });
                      }
                    }`);

fs.writeFileSync('src/App.tsx', content);
