sed -i 's/) : hadith.videoId ? (/) : hadith.videoId ? null : (/g' src/App.tsx
sed -i '/<span className="inline-flex items-center gap-1 text-slate-600 dark:text-gray-400 bg-slate-100\/80 dark:bg-white\/5 px-2 py-0.5 rounded-md">/,+3d' src/App.tsx
