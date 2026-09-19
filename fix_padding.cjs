const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');

// App.tsx dashboard
app = app.replace(
  'className="flex-1 overflow-y-auto bg-emerald-950 relative z-10 w-full h-full flex flex-col items-center justify-center p-6 bg-[url',
  'className="flex-1 overflow-y-auto bg-emerald-950 relative z-10 w-full h-full flex flex-col items-center justify-center p-6 pt-16 bg-[url'
);

// App.tsx volume hub
app = app.replace(
  'className="flex-1 overflow-y-auto bg-emerald-950 relative z-10 w-full h-full flex flex-col p-6"',
  'className="flex-1 overflow-y-auto bg-emerald-950 relative z-10 w-full h-full flex flex-col p-6 pt-12 md:pt-16"'
);

fs.writeFileSync('src/App.tsx', app);

// PdfViewer.tsx
let pdf = fs.readFileSync('src/PdfViewer.tsx', 'utf8');
pdf = pdf.replace(
  '{isImmersiveMode ? "pt-6 pb-6" : "pt-[60px] pb-[80px]"}',
  '{isImmersiveMode ? "pt-6 pb-6" : "pt-[80px] pb-[100px]"}'
);
fs.writeFileSync('src/PdfViewer.tsx', pdf);

