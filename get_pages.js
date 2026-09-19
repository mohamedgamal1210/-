import fs from 'fs';
import pdf from 'pdf-parse';

const files = [
  'first.pdf', 'second.pdf', 'third.pdf', 'fourth.pdf', 'fifth.pdf', 'sixth.pdf',
  'zawaid1.pdf', 'zawaid2.pdf', 'zawaid3.pdf', 'zawaid4.pdf', 'zawaid5.pdf', 'zawaid6.pdf',
  'ishbili1.pdf', 'ishbili2.pdf', 'ishbili3.pdf', 'ishbili4.pdf', 'ishbili5.pdf'
];

async function run() {
  for (const f of files) {
    if (fs.existsSync('public/' + f)) {
      const dataBuffer = fs.readFileSync('public/' + f);
      try {
        const data = await pdf(dataBuffer);
        console.log(`${f}: ${data.numpages}`);
      } catch (e) {
        console.error(`${f}: Error parsing PDF`);
      }
    } else {
      console.error(`${f}: File not found`);
    }
  }
}
run();
