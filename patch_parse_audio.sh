cat << 'INNER_EOF' >> src/data.ts

export const parseAudioFromText = (text: string, cleanId: string, volId: number): Hadith[] => {
  const lines = text.split('\n');
  let volHadiths: Hadith[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    if (trimmed.includes('Playlist') || trimmed.startsWith('Video #') || (trimmed.includes('Title') && trimmed.includes('ID'))) {
      continue;
    }
    
    const parts = trimmed.split(/\t+/);
    let videoId = '';
    let title = '';
    
    if (parts.length >= 2) {
      const lastPart = parts[parts.length - 1].trim();
      const firstPart = parts[0].trim();
      const secondPart = parts[1]?.trim();
      
      if (/^[A-Za-z0-9_-]{11}$/.test(lastPart)) {
        videoId = lastPart;
        title = parts.slice(0, parts.length - 1).join(' ').trim();
      } else if (/^[A-Za-z0-9_-]{11}$/.test(secondPart)) {
        title = firstPart;
        videoId = secondPart;
      } else {
        title = firstPart;
        videoId = secondPart || '';
      }
    }
    
    if (videoId && videoId.length === 11) {
      let cleanTitle = title;
      
      if (volId >= 31 && volId <= 35) {
         const rangeMatch = title.match(/ح\s*(\d+(?:\s*-\s*\d+)?)/);
         if (rangeMatch) {
           const rangeStr = rangeMatch[1].replace(/\s/g, '');
           let rangeText = '';
           if (rangeStr.includes('-')) {
              rangeText = `حديث من ${rangeStr.split('-')[0]} إلى ${rangeStr.split('-')[1]}`;
           } else {
              rangeText = `حديث ${rangeStr}`;
           }
           
           if (volId >= 31 && volId <= 33) {
               cleanTitle = `متفق عليه (${rangeText})`;
           } else if (volId === 34) {
               cleanTitle = `مفردات البخاري (${rangeText})`;
           } else if (volId === 35) {
               cleanTitle = `مفردات مسلم (${rangeText})`;
           }
         } else {
             if (volId >= 31 && volId <= 33) {
               cleanTitle = `متفق عليه`;
             } else if (volId === 34) {
               cleanTitle = `مفردات البخاري`;
             } else if (volId === 35) {
               cleanTitle = `مفردات مسلم`;
             }
         }
      } else if (volId === 5 || volId === 6) {
        const match = cleanTitle.match(/\(?(كتاب\s*[^)]+)\)?/);
        if (match) {
          cleanTitle = match[1].trim();
        } else {
          cleanTitle = cleanTitle
            .replace(/الجمع بين الصحيحين\s*-\s*الجزء\s*(الخامس|السادس)\s*-?\s*/gi, '')
            .replace(/زوائد سنن.*?-?\s*/gi, '')
            .replace(/\(\s*\)/g, '')
            .trim();
        }
      } else {
        if (title.includes('الجمع بين الصحيحين -') && !title.includes('باب')) {
            continue;
        }
        cleanTitle = title
          .replace(/\s*-\s*قراءة الجمع بين الصحيحين/gi, '')
          .replace(/قراءة الجمع بين الصحيحين/gi, '')
          .replace(/\s*-\s*قراءة الجمع بين الصحيحن/gi, '')
          .replace(/قراءة الجمع بين الصحيحن/gi, '')
          .trim();
          
        cleanTitle = cleanTitle.replace(/^(\d+)\s*-?\s*/, '$1 - ');
      }
      
      volHadiths.push({
        id: videoId,
        title: cleanTitle,
        videoId: videoId,
        volume: volId,
        page: undefined
      });
    }
  }
  
  if (volId === 5 || volId === 6) {
    const orderArr = getOrderArray(volId);
    if (orderArr.length > 0) {
      const finalHadiths: Hadith[] = [];
      const seen = new Set();
      
      for (const originalSection of orderArr) {
        const section = originalSection;
        const matches = volHadiths.filter((h, idx) => {
           let normalizedTitle = h.title.replace('كتاب', '').trim();
           
           if (normalizedTitle === 'الايمان') {
             if (idx < 15) normalizedTitle = 'الإيمان';
             else normalizedTitle = 'الأيمان';
           }
           
           if (normalizedTitle === 'فضائل النبي') normalizedTitle = 'فضائل النبي صلى الله عليه وسلم';
           if (normalizedTitle === 'الأننبياء') normalizedTitle = 'الأنبياء';
           if (normalizedTitle === 'الرؤى') normalizedTitle = 'الرؤيا';
           
           if (section === 'الإيمان' && (normalizedTitle.includes('الأيمان') || idx > 15)) return false;
           if (section.includes('الأيمان') && (normalizedTitle === 'الإيمان' || idx < 15)) return false;
           
           return normalizedTitle === section || normalizedTitle.includes(section);
        });
        
        if (matches.length > 0) {
           for (const match of matches) {
             if (!seen.has(match.videoId)) {
               match.title = 'كتاب ' + originalSection;
               finalHadiths.push(match);
               seen.add(match.videoId);
               break;
             }
           }
        }
      }
      volHadiths = finalHadiths;
    }
  }
  
  return volHadiths;
};
INNER_EOF
