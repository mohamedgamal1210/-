const fs = require('fs');

let content = fs.readFileSync('src/data.ts', 'utf8');

const regex = /export const getIshbiliDetailedTitle = .*?return title;\n\};\n/s;

const replacement = `export const getIshbiliDetailedTitle = (rawTitle: string, volId: number): string => {
  if (!rawTitle) return "";
  const title = rawTitle.trim();
  
  // Just return the original title to prevent hallucination, 
  // but we can extract and format the range if present without injecting external books.
  const hRangeMatch = title.match(/ح\\s*(\\d+)\\s*[-–]\\s*(\\d+)/);
  const numRangeMatch = title.match(/(\\d+)\\s*[-–]\\s*(\\d+)/);
  const hSingleMatch = title.match(/ح\\s*(\\d+)/);

  let startNum = 0;
  let endNum = 0;
  if (hRangeMatch) {
    startNum = parseInt(hRangeMatch[1], 10);
    endNum = parseInt(hRangeMatch[2], 10);
  } else if (numRangeMatch) {
    startNum = parseInt(numRangeMatch[1], 10);
    endNum = parseInt(numRangeMatch[2], 10);
  } else if (hSingleMatch) {
    startNum = parseInt(hSingleMatch[1], 10);
  }

  let collection = title.includes("مفردات البخاري") ? "مفردات البخاري" : 
                   title.includes("مفردات مسلم") ? "مفردات مسلم" : "المتفق عليه";

  const rangePart = (startNum > 0 && endNum > 0)
    ? \`من \${startNum} إلى \${endNum}\`
    : startNum > 0
    ? \`حديث \${startNum}\`
    : "";

  // If there's a book explicitly mentioned in the title, we can extract it. 
  // We do NOT use the hardcoded knownTopics array.
  const bookMatch = title.match(/كتاب\\s+([^\\s|،,-]+(?:\\s+[^\\s|،,-]+)?)/);
  const explicitTopic = bookMatch ? \`كتاب \${bookMatch[1].trim()}\` : "";

  if (explicitTopic && rangePart) {
    return \`\${collection} • \${explicitTopic} (\${rangePart})\`;
  } else if (explicitTopic) {
    return \`\${collection} • \${explicitTopic}\`;
  } else if (rangePart) {
    return \`\${collection} (\${rangePart})\`;
  }
  
  return title;
};
`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/data.ts', content);
