const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// I need to find where I messed up and replace the mess with the correct string.
// Let's first search for "<span>سجل الحفظ            <div"
const regex = /<span>سجل الحفظ\s*<div className="w-full mt-16 max-w-5xl mx-auto pb-12 space-y-16">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*\}\)\}\s*<\/div>\s*<\/div>\s*<span>الإنجاز<\/span>/;
const match = code.match(regex);
if (match) {
   console.log('Match found, but the file might be heavily corrupted. It is better to use the original string.');
}
