const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

const arabicNums = "٠١٢٣٤٥٦٧٨٩";

// Helper function injection
const helper = `
const toArabicNumerals = (str: string | number) => {
  return String(str).replace(/\\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
};
const toEnglishNumerals = (str: string) => {
  return str.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString());
};
`;

if (!content.includes('toArabicNumerals')) {
  content = content.replace('export const PdfViewer: React.FC<Props> = ({', helper + '\nexport const PdfViewer: React.FC<Props> = ({');
}

// Fix pdf-page-input
content = content.replace(
  `type="number"\n                value={inputPage}\n                onChange={(e) => setInputPage(e.target.value)}`,
  `type="text"\n                inputMode="numeric"\n                value={toArabicNumerals(inputPage)}\n                onChange={(e) => setInputPage(toEnglishNumerals(e.target.value))}`
);

// Fix gharib input
content = content.replace(
  `type="number"\n                      value={gharibInputPage}\n                      onChange={(e) => setGharibInputPage(e.target.value)}`,
  `type="text"\n                      inputMode="numeric"\n                      value={toArabicNumerals(gharibInputPage)}\n                      onChange={(e) => setGharibInputPage(toEnglishNumerals(e.target.value))}`
);

// Change all page numbers text to use toArabicNumerals
content = content.replace(/\{pageNumber\}/g, '{toArabicNumerals(pageNumber)}');

fs.writeFileSync('src/PdfViewer.tsx', content);
console.log("Patched PdfViewer.tsx inputs");
