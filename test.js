import fs from 'fs';
import pdf from 'pdf-parse';
pdf(fs.readFileSync('public/gareeb2.pdf')).then(data => console.log(data.numpages)).catch(e => console.error('Corrupted'));
