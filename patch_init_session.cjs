const fs = require('fs');

let appContent = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `const bgAudioRef = useRef<HTMLAudioElement | null>(null);`;

const hookStr = `
  const hasRestoredSession = useRef(false);
  useEffect(() => {
    if (!hasRestoredSession.current) {
      hasRestoredSession.current = true;
      if (savedSession && savedSession.bookId) {
        // Open volume but do not close drawer (just initialize the viewer)
        openVolume(Number(savedSession.bookId), false);
        
        // Let the PDF page jump happen after a small delay
        if (savedSession.pdfPage) {
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('app_jump_to_page', { detail: { page: savedSession.pdfPage } }));
          }, 1000);
        }
      } else {
        // Default initial volume
        const initialVol = typeof window !== 'undefined' ? (Number(localStorage.getItem('app_last_volume')) || 1) : 1;
        openVolume(initialVol, false);
      }
    }
  }, []);
`;

if (!appContent.includes('hasRestoredSession.current = true')) {
  appContent = appContent.replace(targetStr, hookStr + '\n  ' + targetStr);
  fs.writeFileSync('src/App.tsx', appContent);
  console.log("Patched App.tsx with initial session load");
} else {
  console.log("Already patched");
}
