const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const titleSection = `<h1 className="text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold mb-4 drop-shadow-lg" style={{ fontFamily: "'Aref Ruqaa', serif", lineHeight: '1.4' }}>
              مَرْحَبًا بِكُمْ فِي رِوَاقِ السُّنَّـةِ
            </h1>`;

const newTitleSection = `<div className="flex items-center justify-center gap-4 w-full mb-4">
              <svg className="w-10 h-10 text-emerald-500/40 hidden md:block" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 0 C60 20, 80 40, 100 50 C80 60, 60 80, 50 100 C40 80, 20 60, 0 50 C20 40, 40 20, 50 0 Z"/>
                <circle cx="50" cy="50" r="10" fill="#050505" />
                <circle cx="50" cy="50" r="5" />
              </svg>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl text-emerald-400 font-bold drop-shadow-lg" style={{ fontFamily: "'Aref Ruqaa', serif", lineHeight: '1.4' }}>
                مَرْحَبًا بِكُمْ فِي رِوَاقِ السُّنَّـةِ
              </h1>

              <svg className="w-10 h-10 text-emerald-500/40 hidden md:block" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 0 C60 20, 80 40, 100 50 C80 60, 60 80, 50 100 C40 80, 20 60, 0 50 C20 40, 40 20, 50 0 Z"/>
                <circle cx="50" cy="50" r="10" fill="#050505" />
                <circle cx="50" cy="50" r="5" />
              </svg>
            </div>`;

app = app.replace(titleSection, newTitleSection);
fs.writeFileSync('src/App.tsx', app);
