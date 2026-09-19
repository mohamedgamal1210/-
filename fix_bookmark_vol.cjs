const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /setActiveVolume\(audioBookmark\.volId\);\n\s*\/\/ Determine if it's main or gareeb based on volume ID\n\s*if \(audioBookmark\.volId >= 11 && audioBookmark\.volId <= 16\) \{\n\s*setViewerMode\('gareeb'\);\n\s*\} else \{\n\s*setViewerMode\('main'\);\n\s*\}/,
  `// Determine if it's main or gareeb based on volume ID
                    if (audioBookmark.volId >= 11 && audioBookmark.volId <= 16) {
                      setActiveVolume(audioBookmark.volId - 10);
                      setViewerMode('gareeb');
                    } else {
                      setActiveVolume(audioBookmark.volId);
                      setViewerMode('main');
                    }`
);

fs.writeFileSync('src/App.tsx', code);
