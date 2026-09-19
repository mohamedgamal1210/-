const fs = require('fs');
let appContent = fs.readFileSync('src/App.tsx', 'utf8');

appContent = appContent.replace(
  /if \(isPlaying\) \{\s+BackgroundMode\.enable\(\);\s+BackgroundMode\.setSettings\(\{[\s\S]*?\}\);\s+\} else \{\s+BackgroundMode\.disable\(\);\s+\}/,
  `if (currentHadith) {
        BackgroundMode.enable();
        BackgroundMode.setSettings({
          title: 'رواق السنة',
          text: currentHadith?.title || 'جاري التشغيل...',
          hidden: false,
          silent: true,
        });
      } else {
        BackgroundMode.disable();
      }`
);

appContent = appContent.replace(/\[isPlaying, currentHadith\?\.title\]\);/g, `[currentHadith?.id, currentHadith?.title]);`);

fs.writeFileSync('src/App.tsx', appContent);
console.log("Patched background mode");
