const fs = require('fs');

let yt = fs.readFileSync('src/YouTubePlayer.tsx', 'utf8');
yt = yt.replace('if (!window.YT)', 'if (!(window as any).YT)');
fs.writeFileSync('src/YouTubePlayer.tsx', yt);

let main = fs.readFileSync('src/main.tsx', 'utf8');
main = main.replace('this.props.children', '(this.props as any).children');
fs.writeFileSync('src/main.tsx', main);
