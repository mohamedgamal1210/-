const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/{toArabicNumerals\(volMemorized\.length\)}/g, '{volMemorized.length}');
content = content.replace(/{toArabicNumerals\(estimatedTotalPages\)}/g, '{estimatedTotalPages}');
content = content.replace(/{toArabicNumerals\(lastPage\)}/g, '{lastPage}');
content = content.replace(/{toArabicNumerals\(totalMemorized\)}/g, '{totalMemorized}');
content = content.replace(/{toArabicNumerals\(threeBookmarks\.(hifz|murajaa|qiraa)\.pdfPage\)}/g, '{threeBookmarks.$1.pdfPage}');

// Remove the helper
const helper = `const toArabicNumerals = (str: string | number) => {
  return String(str).replace(/\\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
};`;
content = content.replace(helper, '');

fs.writeFileSync('src/App.tsx', content);
console.log("Reverted App.tsx texts");
