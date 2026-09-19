const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(
  'className="text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold mb-4 drop-shadow-lg" style={{ lineHeight: \'1.4\' }}>',
  'className="text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold mb-4 drop-shadow-lg" style={{ fontFamily: "\\"Aref Ruqaa\\", serif", lineHeight: \'1.4\' }}>'
);
fs.writeFileSync('src/App.tsx', app);
