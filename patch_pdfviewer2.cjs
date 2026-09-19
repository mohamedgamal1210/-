const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

const handleScrollFunc = `
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (Math.abs(scrollTop - lastScrollTop) > 20) {
      if (scrollTop > lastScrollTop && scrollTop > 50) {
        if (setImmersiveMode && !isImmersiveMode) setImmersiveMode(true);
      } else if (scrollTop < lastScrollTop) {
        if (setImmersiveMode && isImmersiveMode) setImmersiveMode(false);
      }
      setLastScrollTop(scrollTop);
    }
  };
`;

content = content.replace(
  '  const handleDocumentLoadSuccess',
  handleScrollFunc + '\n  const handleDocumentLoadSuccess'
);

fs.writeFileSync('src/PdfViewer.tsx', content);
