const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /const payload = { memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths };/g,
  `const payload = { memorizedPages, memoLogs, dailyStreak, savedHadiths, reviewHadiths, audioBookmark };`
);

// also for the multiline one
code = code.replace(
  /savedHadiths,\s*reviewHadiths\s*\};/g,
  `savedHadiths,
        reviewHadiths,
        audioBookmark
      };`
);

fs.writeFileSync('src/App.tsx', code);
