const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(
  'text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold font-[Aref_Ruqaa]',
  'text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold'
);
app = app.replace(
  'font-[Amiri] mb-4 drop-shadow-lg" style={{ lineHeight: \'1.4\' }}>',
  'mb-4 drop-shadow-lg" style={{ fontFamily: "\\"Aref Ruqaa\\", serif", lineHeight: \'1.4\' }}>'
);
app = app.replace(
  'text-lg md:text-xl text-gray-300 font-[Amiri] mb-10 max-w-xl',
  'text-lg md:text-xl text-gray-300 mb-10 max-w-xl" style={{ fontFamily: "\\"Aref Ruqaa\\", serif" }}'
);
app = app.replace(
  'text-white font-[Amiri] text-lg font-bold text-center z-10',
  'text-white text-lg font-bold text-center z-10" style={{ fontFamily: "\\"Aref Ruqaa\\", serif" }}'
);
fs.writeFileSync('src/App.tsx', app);

let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');
pdf = pdf.replace(
  '<h1 className="text-base md:text-lg font-bold text-emerald-400 font-[Aref_Ruqaa] tracking-wide hidden sm:block mt-1">رِوَاقُ السُّنَّـةِ</h1>',
  '<h1 className="text-base md:text-lg font-bold text-emerald-400 tracking-wide hidden sm:block mt-1" style={{ fontFamily: "\\"Aref Ruqaa\\", serif" }}>رِوَاقُ السُّنَّـةِ</h1>'
);
fs.writeFileSync('src/PdfViewer.tsx', pdf);
