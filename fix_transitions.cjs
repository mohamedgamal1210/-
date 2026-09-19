const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(
  'transition-transform duration-300 ${isImmersiveMode ? "translate-y-full" : "translate-y-0"}',
  'transition-all duration-300 ease-in-out ${isImmersiveMode ? "translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"}'
);
fs.writeFileSync('src/App.tsx', app);

let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');
pdf = pdf.replace(
  'transition-transform duration-300 ${isImmersiveMode ? "-translate-y-full" : "translate-y-0"}',
  'transition-all duration-300 ease-in-out ${isImmersiveMode ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"}'
);
// Also I should add EyeOff just in case it is ever visible, but it's hidden in immersive mode anyway.
fs.writeFileSync('src/PdfViewer.tsx', pdf);
