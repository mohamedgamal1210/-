import fs from 'fs';
import pdf from 'pdf-parse';

const dir = fs.readdirSync('public').filter(f => f.endsWith('.pdf'));

async function run() {
  for (const file of dir) {
    const dataBuffer = fs.readFileSync('public/' + file);
    try {
      await pdf(dataBuffer);
    } catch (e) {
      console.error(`${file}: CORRUPTED`);
    }
  }
}
run();
