const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

content = content.replace(/\? \(currentHadith\?\.videoId \? "pt-\[76px\] pb-24 sm:pb-20" : "pt-\[76px\] pb-4"\)/g, '? "pt-[76px] pb-4"');
content = content.replace(/\: \(currentHadith\?\.videoId \? "pt-\[48px\] pb-24 sm:pb-20" : "pt-\[48px\] pb-4"\)/g, ': "pt-[48px] pb-4"');

fs.writeFileSync('src/PdfViewer.tsx', content);
