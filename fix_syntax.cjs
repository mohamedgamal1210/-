const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

const match = code.match(/\{\/\* Audio Player Footer \*\/\}\s*\{activeView === "viewer" && \(\s*<div/);
console.log('Audio Player Footer exists:', !!match);

