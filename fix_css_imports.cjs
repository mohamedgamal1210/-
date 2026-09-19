const fs = require('fs');
let code = fs.readFileSync('src/PdfViewer.tsx', 'utf8');
code = code.replace(/react-pdf\/dist\/esm\/Page\/AnnotationLayer\.css/g, 'react-pdf/dist/Page/AnnotationLayer.css');
code = code.replace(/react-pdf\/dist\/esm\/Page\/TextLayer\.css/g, 'react-pdf/dist/Page/TextLayer.css');
fs.writeFileSync('src/PdfViewer.tsx', code);
