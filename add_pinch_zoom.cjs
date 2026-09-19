const fs = require('fs');

let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

// Insert state
const stateMarker = "const [manualScale, setManualScale] = useState<number>(1.2);";
const stateInsertion = `const [manualScale, setManualScale] = useState<number>(1.2);
  const [cssScale, setCssScale] = useState<number>(1);
  const [cssOrigin, setCssOrigin] = useState<string>('50% 50%');
  const pinchState = useRef({ initialDist: 0, currentCssScale: 1 });`;
content = content.replace(stateMarker, stateInsertion);

// Insert useEffect
const effectMarker = "const rawUrl = customPdfUrl || resolvePdfSrc(volumeId);";
const effectInsertion = `useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let isPinching = false;
    let initialScale = manualScale;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        isPinching = true;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchState.current.initialDist = Math.hypot(dx, dy);
        pinchState.current.currentCssScale = 1;

        const rect = el.getBoundingClientRect();
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const ox = ((cx - rect.left) / rect.width) * 100;
        const oy = ((cy - rect.top) / rect.height) * 100;
        setCssOrigin(\`\${ox}% \${oy}%\`);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && isPinching) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        
        let scaleFactor = dist / pinchState.current.initialDist;
        if (scaleFactor < 0.2) scaleFactor = 0.2;
        if (scaleFactor > 5) scaleFactor = 5;
        
        pinchState.current.currentCssScale = scaleFactor;
        setCssScale(scaleFactor);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isPinching && e.touches.length < 2) {
        isPinching = false;
        if (pinchState.current.currentCssScale !== 1) {
          let newScale = initialScale * pinchState.current.currentCssScale;
          newScale = Math.max(0.5, Math.min(newScale, 5.0));
          
          setScaleMode('manual');
          setManualScale(newScale);
          
          pinchState.current.currentCssScale = 1;
          setCssScale(1);
        }
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd);
    el.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [manualScale]);

  const rawUrl = customPdfUrl || resolvePdfSrc(volumeId);`;
content = content.replace(effectMarker, effectInsertion);

fs.writeFileSync('src/PdfViewer.tsx', content);
