const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/if \(showSyncModal\) setShowSyncModal\(false\);/g, '');
content = content.replace(/showSyncModal/g, 'showAccountModal');
content = content.replace(/setShowSyncModal/g, 'setShowAccountModal');
content = content.replace("import { RefreshCw,", "import { RefreshCw, User,"); // add User to imports if not there

fs.writeFileSync('src/App.tsx', content);
console.log('Fixed syntax errors');
