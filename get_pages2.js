import fs from 'fs';
import pdf from 'pdf-parse';

const files = [
  { id: 1, file: 'first.pdf' },
  { id: 2, file: 'second.pdf' },
  { id: 3, file: 'third.pdf' },
  { id: 4, file: 'fourth.pdf' },
  { id: 5, file: 'fifth.pdf' },
  { id: 6, file: 'sixth.pdf' },
  { id: 21, file: 'zawaid1.pdf' },
  { id: 22, file: 'zawaid2.pdf' },
  { id: 23, file: 'zawaid3.pdf' },
  { id: 24, file: 'zawaid4.pdf' },
  { id: 25, file: 'zawaid5.pdf' },
  { id: 26, file: 'zawaid6.pdf' },
  { id: 31, file: 'ishbili1.pdf' },
  { id: 32, file: 'ishbili2.pdf' },
  { id: 33, file: 'ishbili3.pdf' },
  { id: 34, file: 'ishbili4.pdf' },
  { id: 35, file: 'ishbili5.pdf' }
];

async function run() {
  const result = {};
  for (const {id, file} of files) {
    if (fs.existsSync('public/' + file)) {
      const dataBuffer = fs.readFileSync('public/' + file);
      try {
        const data = await pdf(dataBuffer);
        result[id] = data.numpages;
        console.log(`${file}: ${data.numpages}`);
      } catch (e) {
        console.error(`${file}: Error parsing PDF`);
      }
    }
  }
  fs.writeFileSync('pages.json', JSON.stringify(result, null, 2));
}
run();
