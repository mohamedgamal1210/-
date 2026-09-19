const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*\)\}\s*<\/div>\s*<\/div>\s*\)\}\s*\{\/\* Hidden YouTube Player \*\/\}/,
  `
          </div>
        </div>
      )}
      {/* Hidden YouTube Player */}`
);

fs.writeFileSync('src/App.tsx', code);
