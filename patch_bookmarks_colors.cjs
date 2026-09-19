const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// فاصل الحفظ 🔴 (Hifz) -> Emerald
content = content.replace(/الحفظ 🔴/g, 'الحفظ 🟢');
content = content.replace(/fill-red-500/g, 'fill-emerald-500');
content = content.replace(/text-red-500/g, 'text-emerald-500');
content = content.replace(/dark:fill-red-400/g, 'dark:fill-emerald-400');
content = content.replace(/dark:text-red-400/g, 'dark:text-emerald-400');
content = content.replace(/text-red-700/g, 'text-emerald-700');
content = content.replace(/dark:text-red-300/g, 'dark:text-emerald-300');
content = content.replace(/bg-red-100/g, 'bg-emerald-100');
content = content.replace(/dark:bg-red-500\/20/g, 'dark:bg-emerald-500/20');
content = content.replace(/border-red-500\/30/g, 'border-emerald-500/30');
content = content.replace(/dark:text-red-200/g, 'dark:text-emerald-200');
content = content.replace(/from-red-500\/10/g, 'from-emerald-500/10');
content = content.replace(/text-red-600/g, 'text-emerald-600');
content = content.replace(/bg-red-500\/10/g, 'bg-emerald-500/10');

// Now, we need to be careful with Muraajaa (🟡 -> 🔵) and Qiraa (🟢 -> 🟡)
// Muraajaa was Amber, but Qiraa was Emerald!
// Let's replace Muraajaa's Amber with Sky manually.
// Wait, Muraajaa (review) has `fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400`
// Qiraa (read) has `fill-emerald-500 text-emerald-500 dark:fill-emerald-400 dark:text-emerald-400`
// But we just replaced red with emerald! So now Hifz is emerald and Qiraa is also emerald!

// This is getting tricky. It's better to rewrite the bookmark UI block.
