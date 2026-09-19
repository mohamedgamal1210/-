const fs = require('fs');

let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
  "import { hadithData, VOLUMES, Hadith } from './data';",
  "import { fetchAllHadiths, VOLUMES, Hadith } from './data';"
);

appTsx = appTsx.replace(
  "  const [currentHadith, setCurrentHadith] = useState<Hadith | null>(null);",
  "  const [currentHadith, setCurrentHadith] = useState<Hadith | null>(null);\n  const [hadithData, setHadithData] = useState<Hadith[]>([]);\n  const [isLoading, setIsLoading] = useState(true);"
);

// We need to change the useEffect to fetch data
const oldUseEffect = `  useEffect(() => {
    const saved = localStorage.getItem('savedHadiths');
    if (saved) setSavedHadiths(JSON.parse(saved));
    
    const bookmark = localStorage.getItem('bookmarkedHadithId');
    if (bookmark) {
      setBookmarkedHadithId(bookmark);
      const bookmarkedHadith = hadithData.find(h => h.id === bookmark);
      if (bookmarkedHadith) {
        setActiveVolume(bookmarkedHadith.volume);
        setCurrentHadith(bookmarkedHadith);
      }
    } else {
      const firstInVol = hadithData.find(h => h.volume === 1);
      if (firstInVol) setCurrentHadith(firstInVol);
    }
  }, []);`;

const newUseEffect = `  useEffect(() => {
    const saved = localStorage.getItem('savedHadiths');
    if (saved) setSavedHadiths(JSON.parse(saved));
    
    const loadData = async () => {
      setIsLoading(true);
      const data = await fetchAllHadiths();
      setHadithData(data);
      
      const bookmark = localStorage.getItem('bookmarkedHadithId');
      if (bookmark && data.length > 0) {
        setBookmarkedHadithId(bookmark);
        const bookmarkedHadith = data.find(h => h.id === bookmark);
        if (bookmarkedHadith) {
          setActiveVolume(bookmarkedHadith.volume);
          setCurrentHadith(bookmarkedHadith);
        }
      } else if (data.length > 0) {
        const firstInVol = data.find(h => h.volume === 1);
        if (firstInVol) setCurrentHadith(firstInVol);
      }
      setIsLoading(false);
    };
    
    loadData();
  }, []);`;

appTsx = appTsx.replace(oldUseEffect, newUseEffect);

// Add loading state UI inside the main render area
const oldEmptyList = `          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-2">
              {volumeHadiths.map((hadith, index) => {`;

const newEmptyList = `          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-2">
              {isLoading && (
                <div className="text-center p-8 text-gray-500">
                  <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p>جاري تحميل الأحاديث...</p>
                  <p className="text-xs mt-2 text-gray-600">يرجى التأكد من رفع الملفات (first.txt, second.txt...) في مجلد public</p>
                </div>
              )}
              {!isLoading && volumeHadiths.length === 0 && (
                <div className="text-center p-8 text-amber-500 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <p className="font-bold mb-2">الملفات غير موجودة!</p>
                  <p className="text-sm">لإظهار الأحاديث، يرجى رفع الملفات النصية:</p>
                  <ul className="text-xs mt-2 text-right list-disc list-inside">
                    <li>first.txt</li>
                    <li>second.txt</li>
                    <li>third.txt</li>
                    <li>fourth.txt</li>
                  </ul>
                  <p className="text-sm mt-2">إلى مجلد <strong>public</strong> باستخدام متصفح الملفات على اليسار.</p>
                </div>
              )}
              {volumeHadiths.map((hadith, index) => {`;

appTsx = appTsx.replace(oldEmptyList, newEmptyList);

fs.writeFileSync('src/App.tsx', appTsx);
