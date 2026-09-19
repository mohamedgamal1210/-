const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  'toggleImmersiveMode={toggleImmersiveMode}',
  'toggleImmersiveMode={toggleImmersiveMode}\n              setImmersiveMode={setIsImmersiveMode}'
);

fs.writeFileSync('src/App.tsx', content);
