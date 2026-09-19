const fs = require('fs');
let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

// Replace old icon image tag
pdf = pdf.replace(
  '<img src="/icon.png" alt="رواق السنة" className="w-8 h-8 rounded-lg object-contain inline-block" />',
  '<img src="/icon.png" alt="رواق السنة" className="w-9 h-9 rounded-xl object-contain ml-2 inline-block shadow-md" />'
);

fs.writeFileSync('src/PdfViewer.tsx', pdf);
