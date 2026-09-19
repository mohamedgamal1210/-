const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// فاصل الحفظ: red -> emerald
content = content.replace(/فاصل الحفظ 🔴/g, 'فاصل الحفظ 🟢');
content = content.replace(/fill-red-500 text-red-500 dark:fill-red-400 dark:text-red-400/g, 'fill-emerald-500 text-emerald-500 dark:fill-emerald-400 dark:text-emerald-400');
content = content.replace(/text-red-700 dark:text-red-300/g, 'text-emerald-700 dark:text-emerald-300');
content = content.replace(/bg-red-100 dark:bg-red-500\/20 border-red-500\/30 text-red-700 dark:text-red-200/g, 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-500/30 text-emerald-700 dark:text-emerald-200');
content = content.replace(/border border-red-500\/30 text-red-700 dark:text-red-200/g, 'border border-emerald-500/30 text-emerald-700 dark:text-emerald-200');
content = content.replace(/from-red-500\/10 to-transparent border-red-500\/30/g, 'from-emerald-500/10 to-transparent border-emerald-500/30');

// فاصل المراجعة: amber/yellow -> sky
content = content.replace(/فاصل المراجعة 🟡/g, 'فاصل المراجعة 🔵');
content = content.replace(/fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400/g, 'fill-sky-500 text-sky-500 dark:fill-sky-400 dark:text-sky-400');
content = content.replace(/text-amber-700 dark:text-amber-300/g, 'text-sky-700 dark:text-sky-300');
content = content.replace(/bg-amber-100 dark:bg-amber-500\/20 border-amber-500\/30 text-amber-700 dark:text-amber-200/g, 'bg-sky-100 dark:bg-sky-500/20 border-sky-500/30 text-sky-700 dark:text-sky-200');
content = content.replace(/border border-amber-500\/30 text-amber-700 dark:text-amber-200/g, 'border border-sky-500/30 text-sky-700 dark:text-sky-200');
content = content.replace(/from-amber-500\/10 to-transparent border-amber-500\/30/g, 'from-sky-500/10 to-transparent border-sky-500/30');

// فاصل القراءة: emerald/green -> amber
content = content.replace(/فاصل القراءة 🟢/g, 'فاصل القراءة 🟡');
// This one is tricky because we just changed red to emerald. 
// We should have replaced them uniquely.
