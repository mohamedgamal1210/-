const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// move the state declarations up
code = code.replace(
  /  const \[currentTime, setCurrentTime\] = useState\(0\);\n  const \[duration, setDuration\] = useState\(0\);\n/,
  ''
);

code = code.replace(
  /  const \[isPlaying, setIsPlaying\] = useState\(false\);\n/,
  `  const [isPlaying, setIsPlaying] = useState(false);\n  const [currentTime, setCurrentTime] = useState(0);\n  const [duration, setDuration] = useState(0);\n`
);

fs.writeFileSync('src/App.tsx', code);
