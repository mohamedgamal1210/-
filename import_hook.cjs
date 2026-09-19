const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const importStr = "import { useCloudSync } from './hooks/useCloudSync';\n";

if (!content.includes('useCloudSync')) {
  // insert after DataMigrationModal
  content = content.replace("import { DataMigrationModal } from './components/auth/DataMigrationModal';", "import { DataMigrationModal } from './components/auth/DataMigrationModal';\n" + importStr);
  
  // insert hook call inside App component
  const hookCall = `
  useCloudSync(
    { memorizationPlans, reviewPlanState, threeBookmarks, userNotes, memoLogs, savedHadiths, reviewHadiths, audioBookmark },
    { setMemorizationPlans, setReviewPlanState, setThreeBookmarks, setUserNotes, setMemoLogs, setSavedHadiths, setReviewHadiths, setAudioBookmark }
  );
  `;
  
  content = content.replace('const [testNotifMsg, setTestNotifMsg] = useState<string | null>(null);', 'const [testNotifMsg, setTestNotifMsg] = useState<string | null>(null);\n' + hookCall);
  
  fs.writeFileSync('src/App.tsx', content);
  console.log('Hook added successfully');
} else {
  console.log('Hook already added');
}
