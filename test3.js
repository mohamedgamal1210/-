import fs from 'fs';
import pdf from 'pdf-parse';
pdf(fs.readFileSync('public/gareeb6.pdf')).then(d => console.log(d.numpages)).catch(e => console.error('Error:', e.message));
