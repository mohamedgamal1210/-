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
        console.log("Number of pages:", data.numpages);
        console.log("Sample text (first 500 chars):");
        console.log(data.text.substring(0, 500));
    }).catch(console.error);
  });
});
