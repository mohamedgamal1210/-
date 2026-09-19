const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const hifzRegex = /\{\/\* Slot 1: Hifz 🔴 \*\/\}.*?\{\/\* Slot 2: Murajaa 🟡 \*\/\}/s;
const murajaaRegex = /\{\/\* Slot 2: Murajaa 🟡 \*\/\}.*?\{\/\* Slot 3: Qiraa 🟢 \*\/\}/s;
const qiraaRegex = /\{\/\* Slot 3: Qiraa 🟢 \*\/\}.*?<\/div>[\s\n]*<\/motion\.div>/s;

let hifzBlock = content.match(hifzRegex)[0];
let murajaaBlock = content.match(murajaaRegex)[0];
let qiraaBlock = content.match(qiraaRegex)[0];

// Hifz: red -> emerald
hifzBlock = hifzBlock.replace(/🔴/g, '🟢')
                     .replace(/red/g, 'emerald');

// Murajaa: amber -> sky
murajaaBlock = murajaaBlock.replace(/🟡/g, '🔵')
                           .replace(/amber/g, 'sky');

// Qiraa: emerald -> amber
qiraaBlock = qiraaBlock.replace(/🟢/g, '🟡')
                       .replace(/emerald/g, 'amber');

content = content.replace(hifzRegex, hifzBlock);
content = content.replace(murajaaRegex, murajaaBlock);
content = content.replace(qiraaRegex, qiraaBlock);

// Also need to update the delete confirmation modal
const confirmRegex = /\{deleteConfirmSlotInModal === 'hifz' \? 'الحفظ 🔴' : deleteConfirmSlotInModal === 'murajaa' \? 'المراجعة 🟡' : 'القراءة 🟢'\}/g;
content = content.replace(confirmRegex, "{deleteConfirmSlotInModal === 'hifz' ? 'الحفظ 🟢' : deleteConfirmSlotInModal === 'murajaa' ? 'المراجعة 🔵' : 'القراءة 🟡'}");

fs.writeFileSync('src/App.tsx', content);
