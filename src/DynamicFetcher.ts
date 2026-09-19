import { VOLUMES, ZAWAID_VOLUMES, ISHBILI_VOLUMES, MUKHTASAR_VOLUMES, MASANEED_VOLUMES, SIHAH_VOLUMES, Hadith, parseAudioFromText } from './data';

export const loadBookContentAndAudio = async (bookId: number | string): Promise<Hadith[]> => {
  if (!bookId) return [];
  const cleanId = String(bookId).trim();
  
  let volId = 1;
  let textPath = `/${cleanId}.txt`;
  
  const allVols = [...VOLUMES, ...ZAWAID_VOLUMES, ...ISHBILI_VOLUMES, ...MUKHTASAR_VOLUMES, ...MASANEED_VOLUMES, ...SIHAH_VOLUMES];
  
  // Find volume by code or id
  const targetVol = allVols.find(v => String(v.id) === cleanId || (v as any).code === cleanId);
  if (targetVol) {
    if ((targetVol as any).hasAudio === false) {
      return [];
    }
    volId = targetVol.id;
    textPath = targetVol.filename;
  }
  
  try {
    const res = await fetch(textPath);
    if (!res.ok) throw new Error(`Failed to load ${textPath}`);
    const textContent = await res.text();
    
    // Parse dynamically
    return parseAudioFromText(textContent, cleanId, volId);
  } catch (err) {
    console.error(`Error loading assets for ${cleanId}:`, err);
    return [];
  }
};
