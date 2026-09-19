const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

content = content.replace(/{toArabicNumerals\(totalMemorized\)} من {toArabicNumerals\(estimatedTotalPages\)}/g, '{totalMemorized} من {estimatedTotalPages}');
content = content.replace(/{toArabicNumerals\(pageNumber\)}/g, '{pageNumber}');

// Revert input forms
content = content.replace(
  `type="text"
                inputMode="numeric"
                value={toArabicNumerals(inputPage)}
                onChange={(e) => setInputPage(toEnglishNumerals(e.target.value))}`,
  `type="number"
                value={inputPage}
                onChange={(e) => setInputPage(e.target.value)}`
);

content = content.replace(
  `type="text"
                      inputMode="numeric"
                      value={toArabicNumerals(gharibInputPage)}
                      onChange={(e) => setGharibInputPage(toEnglishNumerals(e.target.value))}`,
  `type="number"
                      value={gharibInputPage}
                      onChange={(e) => setGharibInputPage(e.target.value)}`
);

// Remove the helper
const helper = `const toArabicNumerals = (str: string | number) => {
  return String(str).replace(/\\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
};
const toEnglishNumerals = (str: string) => {
  return str.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString());
};`;
content = content.replace(helper, '');

fs.writeFileSync('src/PdfViewer.tsx', content);
console.log("Reverted PdfViewer.tsx texts");
