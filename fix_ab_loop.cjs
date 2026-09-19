const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /\} catch \(e\) \{\}\n      \}, 500\);\n    \}\n    return \(\) => clearInterval\(interval\);\n  \}, \[isPlaying, player\]\);/,
  `} catch (e) {}
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, player, isLoopingAB, loopA, loopB]);`
);

fs.writeFileSync('src/App.tsx', code);
