const fs = require('fs');
const pdf = require('pdf-parse');
const https = require('https');

const url = 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/one.pdf';

https.get(url, (res) => {
  const data = [];
  res.on('data', (chunk) => data.push(chunk));
  res.on('end', () => {
    const buffer = Buffer.concat(data);
    pdf(buffer).then(function(data) {
        let text = data.text.substring(0, 1000);
        
        // 1. Remove diacritics
        text = text.replace(/[\u0617-\u061A\u064B-\u0652]/g, '');
        // 2. Remove Kashida
        text = text.replace(/ـ/g, '');
        // 3. Remove weird spaces between letters (simple heuristic: if single Arabic letter is surrounded by spaces)
        // Actually, let's just see word reversal first.
        
        const lines = text.split('\n');
        const reversedLines = lines.map(line => {
            return line.split(' ').reverse().join(' ');
        });
        
        console.log("=== Original Extracted ===");
        console.log(text);
        console.log("=== Cleaned & Reversed ===");
        console.log(reversedLines.join('\n'));
    }).catch(console.error);
  });
});
