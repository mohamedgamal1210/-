const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const helper = `
const toArabicNumerals = (str: string | number) => {
  return String(str).replace(/\\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
};
`;

if (!content.includes('toArabicNumerals')) {
  content = content.replace('const ALL_VOLUMES = ', helper + '\nconst ALL_VOLUMES = ');
}

content = content.replace(
  /\{volMemorized\.length\}/g,
  '{toArabicNumerals(volMemorized.length)}'
);

content = content.replace(
  /\{estimatedTotalPages\}/g,
  '{toArabicNumerals(estimatedTotalPages)}'
);

content = content.replace(
  /\{lastPage\}/g,
  '{toArabicNumerals(lastPage)}'
);

content = content.replace(
  /\{totalMemorized\}/g,
  '{toArabicNumerals(totalMemorized)}'
);

content = content.replace(
  /\{threeBookmarks\.([a-z]+)\.pdfPage\}/g,
  '{toArabicNumerals(threeBookmarks.$1.pdfPage)}'
);

fs.writeFileSync('src/App.tsx', content);
console.log("Patched App.tsx texts");
