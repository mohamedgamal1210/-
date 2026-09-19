const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const startStr = '      {/* Cloud Sync Modal */}';
const endStr = '      {/* Resume Modal for 3 Bookmarks */}';

const startIndex = content.indexOf(startStr);
const endIndex = content.indexOf(endStr);

if (startIndex !== -1 && endIndex !== -1) {
  const newContent = content.substring(0, startIndex) +
    `      <AccountModal isOpen={showAccountModal} onClose={() => setShowAccountModal(false)} />\n      {showDataMigration && <DataMigrationModal onComplete={() => setShowDataMigration(false)} />}\n\n` +
    content.substring(endIndex);
  fs.writeFileSync('src/App.tsx', newContent);
  console.log('Replaced successfully');
} else {
  console.log('Not found');
}
