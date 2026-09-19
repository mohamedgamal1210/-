const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

// Add setImmersiveMode to PdfViewerProps
content = content.replace(
  'toggleImmersiveMode?: () => void;',
  'toggleImmersiveMode?: () => void;\n  setImmersiveMode?: (state: boolean) => void;'
);

// Add setImmersiveMode to component arguments
content = content.replace(
  '  toggleImmersiveMode,',
  '  toggleImmersiveMode,\n  setImmersiveMode,'
);

// Add lastScrollTop state
content = content.replace(
  'const [numPages, setNumPages] = useState<number | null>(null);',
  'const [numPages, setNumPages] = useState<number | null>(null);\n  const [lastScrollTop, setLastScrollTop] = useState(0);'
);

// Add handleScroll function
const handleScrollFunc = `
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    // Debounce/threshold for scroll direction
    if (Math.abs(scrollTop - lastScrollTop) > 20) {
      if (scrollTop > lastScrollTop && scrollTop > 50) {
        // Scrolling down
        if (setImmersiveMode && !isImmersiveMode) setImmersiveMode(true);
      } else if (scrollTop < lastScrollTop) {
        // Scrolling up
        if (setImmersiveMode && isImmersiveMode) setImmersiveMode(false);
      }
      setLastScrollTop(scrollTop);
    }
  };
`;

content = content.replace(
  '  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {',
  handleScrollFunc + '\n  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {'
);

// Add onScroll to the main container
content = content.replace(
  '        ref={containerRef}',
  '        ref={containerRef}\n        onScroll={handleScroll}'
);

fs.writeFileSync('src/PdfViewer.tsx', content);
