const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /const volumesStats = \[1, 2, 3, 4\]\.map\(volId => \{/,
  `const volumesStats = ALL_VOLUMES.map(vol => vol.id).map(volId => {`
);

fs.writeFileSync('src/App.tsx', code);
