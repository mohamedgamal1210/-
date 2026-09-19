const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

content = content.replace(
  `<span>{totalMemorized} من {estimatedTotalPages} صفحة</span>`,
  `<span>{toArabicNumerals(totalMemorized)} من {toArabicNumerals(estimatedTotalPages)} صفحة</span>`
);

fs.writeFileSync('src/PdfViewer.tsx', content);
console.log("Patched PdfViewer.tsx texts");
