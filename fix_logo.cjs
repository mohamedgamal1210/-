const fs = require('fs');

let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

const oldHtml = `<div className="flex items-center gap-2 sm:border-l sm:border-white/10 sm:pl-3 ml-2">
            <span className="text-xl">🏛️</span>
            <h1 className="text-base md:text-lg font-bold text-emerald-400 font-[Amiri] tracking-wide hidden sm:block mt-1">رواق السنة</h1>
          </div>`;

const newHtml = `<div className="flex items-center gap-2 sm:border-l sm:border-white/10 sm:pl-3 ml-2">
            <img src="/icon.png" alt="رواق السنة" className="w-8 h-8 rounded-lg object-contain inline-block" />
            <h1 className="text-base md:text-lg font-bold text-emerald-400 font-[Amiri] tracking-wide hidden sm:block mt-1">رواق السنة</h1>
          </div>`;

pdf = pdf.replace(oldHtml, newHtml);
fs.writeFileSync('src/PdfViewer.tsx', pdf);
