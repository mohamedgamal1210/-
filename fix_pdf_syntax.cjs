const fs = require('fs');
let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

// original: <h1 className="..." style={{ fontFamily: "\"Aref Ruqaa\", serif" }}>رِوَاقُ السُّنَّـةِ</h1>
pdf = pdf.replace(
  'style={{ fontFamily: "\\"Aref Ruqaa\\", serif" }}>',
  'style={{ fontFamily: "\'Aref Ruqaa\', serif" }}>'
);
fs.writeFileSync('src/PdfViewer.tsx', pdf);
