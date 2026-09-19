const fs = require('fs');

let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

const target = `  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);`;

const replacement = `  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    try {
      const stored = localStorage.getItem('dynamic_volume_pages');
      const parsed = stored ? JSON.parse(stored) : {};
      parsed[volumeId] = numPages;
      localStorage.setItem('dynamic_volume_pages', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('volumePagesUpdated', { detail: { volumeId, numPages } }));
      }
    } catch (e) {
      console.error('Failed to save dynamic page count', e);
    }`;

content = content.replace(target, replacement);
fs.writeFileSync('src/PdfViewer.tsx', content);
