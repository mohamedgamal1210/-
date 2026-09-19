import fs from 'fs';
import pdf from 'pdf-parse';

const dir = fs.readdirSync('public').filter(f => f.endsWith('.pdf'));

async function run() {
  for (const file of dir) {
    const dataBuffer = fs.readFileSync('public/' + file);
    try {
      await pdf(dataBuffer);
      console.log(`${file}: OK`);
    } catch (e) {
      console.error(`${file}: CORRUPTED or Error parsing`);
    }
  }
}
run();
