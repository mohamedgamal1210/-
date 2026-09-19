import fs from 'fs';
import pdf from 'pdf-parse';
pdf(fs.readFileSync('dist/gareeb6.pdf')).then(d => console.log(d.numpages)).catch(e => console.error('Corrupted'));
