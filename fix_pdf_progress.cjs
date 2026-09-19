const fs = require('fs');
let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

const oldProgress = `
          {(() => {
            // Calculate unique pages memorized for this volume
            const volLogs = memoLogs.filter(l => l.volId === volumeId);
            const allMemorized = new Set(memorizedPages);
            volLogs.forEach(log => {
               if (log.from !== undefined && log.to !== undefined) {
                 const min = Math.min(log.from, log.to);
                 const max = Math.max(log.from, log.to);
                 for(let i = min; i <= max; i++) {
                   allMemorized.add(i);
                 }
               }
            });
            const totalMemorized = allMemorized.size;
`;

const newProgress = `
          {(() => {
            const totalMemorized = memorizedPages.length;
`;

pdf = pdf.replace(oldProgress.trim(), newProgress.trim());
fs.writeFileSync('src/PdfViewer.tsx', pdf);
