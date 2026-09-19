const fs = require('fs');
let appContent = fs.readFileSync('src/App.tsx', 'utf8');

if (!appContent.includes("@capacitor/app")) {
  appContent = appContent.replace(
    `import { Capacitor } from '@capacitor/core';`,
    `import { Capacitor } from '@capacitor/core';\nimport { App as CapApp } from '@capacitor/app';`
  );
  
  const hookStr = `
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const listener = CapApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive && player) {
          // If app goes to background, wait a bit and force play again to override YouTube's auto-pause
          setTimeout(() => {
             if (player && typeof player.playVideo === 'function') {
                 player.playVideo();
             }
          }, 300);
        }
      });
      return () => {
        listener.then(l => l.remove());
      };
    }
  }, [player]);
  `;
  
  appContent = appContent.replace(
    `const bgAudioRef = useRef<HTMLAudioElement | null>(null);`,
    `const bgAudioRef = useRef<HTMLAudioElement | null>(null);\n${hookStr}`
  );
  
  fs.writeFileSync('src/App.tsx', appContent);
  console.log("Patched App.tsx with @capacitor/app listener");
}
