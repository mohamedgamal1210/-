const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

// Change overflow-x-auto to flex-wrap
app = app.replace(
  'className="flex gap-2 p-3 overflow-x-auto border-b border-white/5 shrink-0 snap-x"',
  'className="flex gap-2 p-3 flex-wrap border-b border-white/5 shrink-0"'
);

app = app.replace(
  'className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap snap-center ${',
  'className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${'
);

fs.writeFileSync('src/App.tsx', app);
