const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

app = app.replace(
  "localStorage.getItem('app_memo_logs')",
  "localStorage.getItem('memorization_logs')"
);

app = app.replace(
  "localStorage.setItem('app_memo_logs', JSON.stringify(newLogs));",
  "localStorage.setItem('memorization_logs', JSON.stringify(newLogs));"
);

fs.writeFileSync('src/App.tsx', app);
