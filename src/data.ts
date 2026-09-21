import { getMukhtasarTrack, getMukhtasarTrackPdfPage, getMukhtasarTrackPageRange, formatMukhtasarPageRange } from './data/hadithAudioCatalog';
export { getMukhtasarTrack, getMukhtasarTrackPdfPage, getMukhtasarTrackPageRange, formatMukhtasarPageRange };

export interface Hadith {
  id: string;
  title: string;
  videoId: string;
  volume: number;
  page?: number;
  pdfPage?: number;
  endPdfPage?: number;
  pageRangeStr?: string;
  trackId?: number;
  startHadith?: number;
  endHadith?: number;
}

export interface BookmarkSlotItem {
  bookId: number;
  bookTitle: string;
  pdfPage: number;
  page?: number;
  trackId?: string;
  audioTrackId?: string;
  hadithTitle?: string;
  audioTime?: number;
  updatedAt?: string;
  savedAt?: string;
}

export interface ThreeBookmarks {
  hifz: BookmarkSlotItem | null;    // 🔴 فاصل الحفظ
  murajaa: BookmarkSlotItem | null; // 🟡 فاصل المراجعة
  qiraa: BookmarkSlotItem | null;   // 🟢 فاصل القراءة
  save?: BookmarkSlotItem | null;   // 🔴 alias
  review?: BookmarkSlotItem | null; // 🟡 alias
  read?: BookmarkSlotItem | null;   // 🟢 alias
}

export const formatArabicDateTime = (date: Date = new Date()): string => {
  try {
    const timeStr = date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const dateStr = `${date.getDate()}/${date.getMonth() + 1}`;
    return `${dateStr} - ${timeStr}`;
  } catch (e) {
    return date.toISOString().slice(0, 10);
  }
};

export const VOLUME_TOTAL_PAGES: Record<number, number> = {
  // يحيى اليحيى
  1: 188,
  2: 191,
  3: 209,
  4: 174,
  5: 174,
  6: 212,
  // زوائد السنن
  21: 284,
  22: 277,
  23: 227,
  24: 52,
  25: 73,
  26: 20,
  // الإشبيلي
  31: 262,
  32: 268,
  33: 266,
  34: 236,
  35: 338,
  // مختصر الإشبيلي
  41: 391,
  42: 381,
  43: 388,
  // زوائد المسانيد
  51: 300,
  52: 300,
  53: 300,
  54: 300,
  55: 300,
  // زوائد الصحاح والمعاجم
  61: 300,
  62: 300,
  63: 300,
  64: 300,
};

export const getVolumeName = (volumeId: number) => {
  if (volumeId >= 61 && volumeId <= 64) {
    const names = [
      'زوائد صحيح ابن خزيمة',
      'زوائد صحيح ابن حبان',
      'زوائد مستدرك الحاكم',
      'زوائد معاجم الطبراني'
    ];
    return names[volumeId - 61] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 51 && volumeId <= 55) {
    const names = [
      'زوائد مسند الإمام أحمد',
      'زوائد مسند ابن أبي شيبة',
      'زوائد مسند إسحاق بن راهويه',
      'زوائد مسند البزار',
      'زوائد مسند أبي يعلى'
    ];
    return names[volumeId - 51] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 41 && volumeId <= 43) {
    const names = [
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الأول',
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثاني',
      'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثالث'
    ];
    return names[volumeId - 41] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 31 && volumeId <= 35) {
    const names = [
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الأول',
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الثاني',
      'الإمام عبد الحق الإشبيلي - المتفق عليه - المجلد الثالث',
      'الإمام عبد الحق الإشبيلي - مفردات البخاري',
      'الإمام عبد الحق الإشبيلي - مفردات مسلم'
    ];
    return names[volumeId - 31] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 21 && volumeId <= 26) {
    return ['زوائد سنن أبي داود - الجزء الأول', 'زوائد سنن أبي داود - الجزء الثاني', 'زوائد سنن الترمذي', 'زوائد سنن النسائي', 'زوائد سنن ابن ماجه', 'زوائد سنن الدارمي'][volumeId - 21] || `مجلد ${volumeId}`;
  }
  if (volumeId >= 11 && volumeId <= 16) {
    return `غريب الألفاظ - المجلد ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][volumeId - 11] || 'الأول'}`;
  }
  return `مجموعة الشيخ يحيى اليحيى - المجلد ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][(volumeId - 1) % 6] || 'الأول'}`;
};

export const getGharibPdfUrl = (volumeId: number | string): string | null => {
  if (!volumeId) return null;
  const cleanId = String(volumeId).trim().toLowerCase();
  const num = parseInt(cleanId, 10);

  // Al-Hafiz Abdul Haq Al-Ishbili (31-35) or ('g1' to 'g5')
  if (num === 31 || cleanId === '31' || cleanId === 'g1') {
    return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/g1.pdf';
  }
  if (num === 32 || cleanId === '32' || cleanId === 'g2') {
    return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/g2.pdf';
  }
  if (num === 33 || cleanId === '33' || cleanId === 'g3') {
    return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/g3.pdf';
  }
  if (num === 34 || cleanId === '34' || cleanId === 'g4') {
    return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/g4.pdf';
  }
  if (num === 35 || cleanId === '35' || cleanId === 'g5') {
    return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/g5.pdf';
  }

  // Sheikh Yahya Al-Yahya (1-6) or (11-16) or 'gareeb1' - 'gareeb6'
  if ((num >= 1 && num <= 6) || (num >= 11 && num <= 16)) {
    const volNum = num > 10 ? num - 10 : num;
    return `https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/gareeb${volNum}.pdf`;
  }
  if (cleanId.startsWith('gareeb')) {
    return `https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/${cleanId}.pdf`;
  }

  return null;
};

export const getGharibTitle = (volumeId: number | string): string => {
  const cleanId = String(volumeId).trim().toLowerCase();
  const num = parseInt(cleanId, 10);
  if (num === 31 || cleanId === 'g1') return 'غريب المتفق عليه - المجلد الأول (الإشبيلي)';
  if (num === 32 || cleanId === 'g2') return 'غريب المتفق عليه - المجلد الثاني (الإشبيلي)';
  if (num === 33 || cleanId === 'g3') return 'غريب المتفق عليه - المجلد الثالث (الإشبيلي)';
  if (num === 34 || cleanId === 'g4') return 'غريب مفردات البخاري (الإشبيلي)';
  if (num === 35 || cleanId === 'g5') return 'غريب مفردات مسلم (الإشبيلي)';

  if ((num >= 1 && num <= 6) || (num >= 11 && num <= 16)) {
    const volNum = num > 10 ? num - 10 : num;
    const arabicOrdinal = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][volNum - 1] || 'الأول';
    return `غريب الألفاظ - المجلد ${arabicOrdinal} (الشيخ يحيى اليحيى)`;
  }
  return 'غريب الألفاظ';
};

export const VOLUMES = [
  { id: 1, name: 'المجلد الأول', filename: '/first.txt', pdfUrl: '/first.pdf' },
  { id: 2, name: 'المجلد الثاني', filename: '/second.txt', pdfUrl: '/second.pdf' },
  { id: 3, name: 'المجلد الثالث', filename: '/third.txt', pdfUrl: '/third.pdf' },
  { id: 4, name: 'المجلد الرابع', filename: '/fourth.txt', pdfUrl: '/fourth.pdf' },
  { id: 5, name: 'المجلد الخامس', filename: '/fifth.txt', pdfUrl: '/fifth.pdf' },
  { id: 6, name: 'المجلد السادس', filename: '/sixth.txt', pdfUrl: '/sixth.pdf' },
];

export const ZAWAID_VOLUMES = [
  { id: 21, code: 'zawaid1', name: 'زوائد سنن أبي داود - الجزء الأول', filename: '/zawaid1.txt', pdfUrl: '/zawaid1.pdf' },
  { id: 22, code: 'zawaid2', name: 'زوائد سنن أبي داود - الجزء الثاني', filename: '/zawaid2.txt', pdfUrl: '/zawaid2.pdf' },
  { id: 23, code: 'zawaid3', name: 'زوائد سنن الترمذي', filename: '/zawaid3.txt', pdfUrl: '/zawaid3.pdf' },
  { id: 24, code: 'zawaid4', name: 'زوائد سنن النسائي', filename: '/zawaid4.txt', pdfUrl: '/zawaid4.pdf' },
  { id: 25, code: 'zawaid5', name: 'زوائد سنن ابن ماجه', filename: '/zawaid5.txt', pdfUrl: '/zawaid5.pdf' },
  { id: 26, code: 'zawaid6', name: 'زوائد سنن الدارمي', filename: '/zawaid6.txt', pdfUrl: '/zawaid6.pdf' },
];

export const ISHBILI_VOLUMES = [
  { id: 31, name: 'المتفق عليه - المجلد الأول', filename: '/ishbili1.txt', pdfUrl: '/ishbili1.pdf' },
  { id: 32, name: 'المتفق عليه - المجلد الثاني', filename: '/ishbili2.txt', pdfUrl: '/ishbili2.pdf' },
  { id: 33, name: 'المتفق عليه - المجلد الثالث', filename: '/ishbili3.txt', pdfUrl: '/ishbili3.pdf' },
  { id: 34, name: 'مفردات البخاري', filename: '/ishbili4.txt', pdfUrl: '/ishbili4.pdf' },
  { id: 35, name: 'مفردات مسلم', filename: '/ishbili5.txt', pdfUrl: '/ishbili5.pdf' },
];

export const MUKHTASAR_VOLUMES = [
  { id: 41, code: 'one', name: 'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الأول', shortName: 'المجلد الأول', filename: '/one.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/one.pdf' },
  { id: 42, code: 'two', name: 'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثاني', shortName: 'المجلد الثاني', filename: '/two.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/two.pdf' },
  { id: 43, code: 'three', name: 'مختصر الجمع بين الصحيحين للإشبيلي - المجلد الثالث', shortName: 'المجلد الثالث', filename: '/three.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/three.pdf' },
];

export const MASANEED_VOLUMES = [
  { id: 51, code: 'ahmed', name: 'زوائد مسند الإمام أحمد', shortName: 'مسند أحمد', filename: '/ahmed.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/ahmed.pdf', hasAudio: false },
  { id: 52, code: 'shaybah', name: 'زوائد مسند ابن أبي شيبة', shortName: 'ابن أبي شيبة', filename: '/shaybah.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/shaybah.pdf', hasAudio: false },
  { id: 53, code: 'ishaq', name: 'زوائد مسند إسحاق بن راهويه', shortName: 'إسحاق بن راهويه', filename: '/ishaq.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/ishaq.pdf', hasAudio: false },
  { id: 54, code: 'bazzar', name: 'زوائد مسند البزار', shortName: 'مسند البزار', filename: '/bazzar.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/bazzar.pdf', hasAudio: false },
  { id: 55, code: 'yala', name: 'زوائد مسند أبي يعلى', shortName: 'مسند أبي يعلى', filename: '/yala.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/yala.pdf', hasAudio: false },
];

export const SIHAH_VOLUMES = [
  { id: 61, code: 'khuzaymah', name: 'زوائد صحيح ابن خزيمة', shortName: 'صحيح ابن خزيمة', filename: '/khuzaymah.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/khuzaymah.pdf', hasAudio: false },
  { id: 62, code: 'hibban', name: 'زوائد صحيح ابن حبان', shortName: 'صحيح ابن حبان', filename: '/hibban.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/hibban.pdf', hasAudio: false },
  { id: 63, code: 'hakim', name: 'زوائد مستدرك الحاكم', shortName: 'مستدرك الحاكم', filename: '/hakim.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/hakim.pdf', hasAudio: false },
  { id: 64, code: 'tabarani', name: 'زوائد معاجم الطبراني', shortName: 'معاجم الطبراني', filename: '/tabarani.txt', pdfUrl: 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/tabarani.pdf', hasAudio: false },
];

export const getAssetPath = (bookId: any, extension: string): string => {
  const cleanId = typeof bookId === 'object' && bookId !== null ? (bookId.code || bookId.id) : String(bookId).trim();
  return `/${cleanId}.${extension}`;
};

export const getFinalPdfUrl = (book: any): string => {
  return getAssetPath(book, 'pdf');
};

export const vol5Order = ["الإيمان", "الطهارة", "الصلاة", "الجمعة", "العيدين", "الاستسقاء", "الجنائز", "الزكاة", "الصيام", "الحج", "النكاح", "الطلاق", "الرضاع", "العتق", "البيوع", "الحرث والمزارعة", "الهبة", "الوصايا", "الأيمان والنذور", "الديات", "القسامة", "الحدود", "الشهادات", "الجهاد", "السير", "المغازي", "الإمارة", "الذبائح", "الأشربة", "الأطعمة", "اللباس", "الأدب", "فضائل النبي صلى الله عليه وسلم", "أحاديث الأنبياء", "فضائل الصحابة", "المظالم", "العلم", "الذكر", "المنافقين", "القيامة والجنة والنار", "الفتن", "الرقاق", "فضائل القرآن", "التفسير"];

export const vol6Order = ["الإيمان", "الوضوء", "الحيض", "خصال الفطرة", "الصلاة", "الجمعة", "العيدين", "السفر", "الاستسقاء", "الجنائز", "الزكاة", "الصيام", "الحج", "النكاح", "الطلاق", "العدة", "الرضاع", "النفقات", "العتق", "البيوع", "الوقف", "النذور", "الأيمان", "تحريم الدماء وذكر القصاص والدية", "الحدود", "القضاء والشهادات", "الضيافة", "الجهاد", "السير", "الهجرة والمغازي", "الإمارة", "الصيد والذبائح", "الأضاحي", "الأشربة", "الأطعمة", "اللباس والزينة", "الأدب", "الرقى", "الطب والطيرة والكهانة", "الحيات وغيرها", "الرؤيا", "فضائل النبي صلى الله عليه وسلم", "ذكر الأنبياء وفضلهم", "فضائل الصحابة", "البر والصلة", "الظلم", "القدر", "العلم", "الدعاء", "الذكر", "التوبة", "المنافقين", "الجنة", "النار", "الفتن", "الزهد والرقائق", "فضائل القرآن", "التفسير"];

export const zawaid1Order = ["الإيمان", "الوضوء", "التيمم", "الغسل", "الحيض", "سنن الفطرة وغيرها", "الصلاة", "الجمعة", "العيدين", "السفر", "الخوف", "الكسوف", "الاستسقاء", "الزكاة", "الصوم", "الاعتكاف", "المناسك", "النكاح", "الطلاق", "العدة", "اللعان", "العدة والرضاع"];

export const zawaid2Order = ["العتق", "البيوع", "المزارعة", "الإجارة", "الوصايا والنحل", "الفرائض", "الأيمان والنذور", "تحريم الدماء وذكر القصاص والدية", "الحدود", "الأقضية", "اللقطة", "الضيافة", "الجهاد", "السير", "المغازي", "الإمارة", "الأضاحي", "الأشربة", "الأطعمة", "اللباس", "الأدب", "الرقى", "الطيرة", "الطب", "الحيات وغيرها", "الرؤى", "فضائل النبي", "الأنبياء", "فضائل الصحابة", "البر والصلة", "الظلم", "القدر", "الدعاء", "التعوذ", "التوبة", "القيامة", "الجنة والنار", "الفتن", "الزهد والرقائق", "فضائل القرآن", "التفسير"];

export const normalizeChapterTitle = (rawTitle: string): string => {
  if (!rawTitle) return "";
  let clean = rawTitle.trim();

  const typoMap: Record<string, string> = {
    "العليمي": "العلم",
    "الحبض": "الحيض",
    "الأننبياء": "الأنبياء",
    "القصاصة": "القصاص",
    "الأشرية": "الأشربة",
    "العبدين": "العيدين",
    "الرقة والمرض": "الرقى والمرض",
    "الرقية والمرض": "الرقى والمرض",
  };

  for (const [typo, correct] of Object.entries(typoMap)) {
    if (clean.includes(typo)) {
      clean = clean.replace(new RegExp(typo, 'g'), correct);
    }
  }

  return clean;
};

export const zawaid3Order = ["الإيمان", "الطهارة", "الصلاة", "الجمعة", "العيدين", "الجنائز", "الزكاة", "الصوم", "الحج", "النكاح", "الرضاع", "البيوع", "الفرائض", "الدماء", "الحدود", "الجهاد", "السير والمغازي", "الإمارة", "الأضاحي", "الأشربة", "الأطعمة", "اللباس", "الأدب", "الطب", "الشعر", "فضائل النبي صلى الله عليه وسلم", "فضائل الصحابة", "البر والصلة", "القدر", "العلم", "الذكر", "الدعاء", "التوبة", "القيامة", "الجنة", "النار", "الفتن", "الزهد والرقائق", "فضائل القرآن", "التفسير"];

export const zawaid4Order = ["الإيمان", "الطهارة", "الغسل", "الصلاة", "العيدين", "الجنائز", "الصيام", "الحج", "النكاح", "الطلاق", "البيوع", "الحدود", "الجهاد", "فضائل النبي صلى الله عليه وسلم", "البر والصلة", "الذكر", "التعوذ", "الفتن", "التفسير"];

export const zawaid5Order = ["الإيمان", "الطهارة", "الصلاة", "الجمعة والعيدين", "الجنائز", "الزكاة", "الصيام", "الحج", "النكاح", "الطلاق", "الرضاع", "البيوع", "الفرائض والديات والدماء والحدود", "الوصايا", "الضيافة", "الجهاد", "الإمارة", "الأضاحي", "الأشربة والأطعمة", "الأدب", "الرقى والمرض", "الطب", "الشعر", "فضائل النبي صلى الله عليه وسلم", "فضائل الصحابة", "الظلم", "القدر", "العلم", "الذكر", "الدعاء", "التوبة", "الجنة والنار", "الفتن", "الزهد", "فضائل القرآن", "التفسير"];

export const zawaid6Order = ["الإيمان", "الصلاة", "الزكاة", "الجهاد", "المغازي", "الإمارة", "الأطعمة", "الأشربة", "الرؤيا", "فضائل النبي صلى الله عليه وسلم", "فضائل الصحابة", "العلم", "فضائل القرآن"];

export const getOrderArrayForBook = (cleanId: string, volId: number): string[] => {
  const cId = (cleanId || '').trim().toLowerCase();
  if (volId === 5 || cId === '5' || cId === 'fifth') return vol5Order;
  if (volId === 6 || cId === '6' || cId === 'sixth') return vol6Order;
  if (volId === 21 || cId === '21' || cId === 'zawaid1') return zawaid1Order;
  if (volId === 22 || cId === '22' || cId === 'zawaid2') return zawaid2Order;
  if (volId === 23 || cId === '23' || cId === 'zawaid3') return zawaid3Order;
  if (volId === 24 || cId === '24' || cId === 'zawaid4') return zawaid4Order;
  if (volId === 25 || cId === '25' || cId === 'zawaid5') return zawaid5Order;
  if (volId === 26 || cId === '26' || cId === 'zawaid6') return zawaid6Order;
  return [];
};

export const getIshbiliDetailedTitle = (rawTitle: string, volId: number): string => {
  if (!rawTitle) return "";
  const title = rawTitle.trim();
  
  // Just return the original title to prevent hallucination, 
  // but we can extract and format the range if present without injecting external books.
  const hRangeMatch = title.match(/ح\s*(\d+)\s*[-–]\s*(\d+)/);
  const numRangeMatch = title.match(/(\d+)\s*[-–]\s*(\d+)/);
  const hSingleMatch = title.match(/ح\s*(\d+)/);

  let startNum = 0;
  let endNum = 0;
  if (hRangeMatch) {
    startNum = parseInt(hRangeMatch[1], 10);
    endNum = parseInt(hRangeMatch[2], 10);
  } else if (numRangeMatch) {
    startNum = parseInt(numRangeMatch[1], 10);
    endNum = parseInt(numRangeMatch[2], 10);
  } else if (hSingleMatch) {
    startNum = parseInt(hSingleMatch[1], 10);
  }

  let collection = title.includes("مفردات البخاري") ? "مفردات البخاري" : 
                   title.includes("مفردات مسلم") ? "مفردات مسلم" : "المتفق عليه";

  const rangePart = (startNum > 0 && endNum > 0)
    ? `من ${startNum} إلى ${endNum}`
    : startNum > 0
    ? `حديث ${startNum}`
    : "";

  // If there's a book explicitly mentioned in the title, we can extract it. 
  // We do NOT use the hardcoded knownTopics array.
  const bookMatch = title.match(/كتاب\s+([^\s|،,-]+(?:\s+[^\s|،,-]+)?)/);
  const explicitTopic = bookMatch ? `كتاب ${bookMatch[1].trim()}` : "";

  if (explicitTopic && rangePart) {
    return `${collection} • ${explicitTopic} (${rangePart})`;
  } else if (explicitTopic) {
    return `${collection} • ${explicitTopic}`;
  } else if (rangePart) {
    return `${collection} (${rangePart})`;
  }
  
  return title;
};

export const getMukhtasarDetailedTitle = (rawTitle: string): string => {
  if (!rawTitle) return "";
  const title = rawTitle.trim();

  const rangeMatch = title.match(/(?:الأحاديث|أحاديث|الحديث|حديث)\s*(?:من\s*)?(\d+)\s*(?:[-–]|إلى)\s*(\d+)/);
  if (rangeMatch) {
    return `الأحاديث من ${rangeMatch[1]} إلى ${rangeMatch[2]}`;
  }

  const pureRangeMatch = title.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (pureRangeMatch) {
    return `الأحاديث من ${pureRangeMatch[1]} إلى ${pureRangeMatch[2]}`;
  }

  const stripped = title.replace(/مختصر\s*(?:الجمع\s*بين\s*الصحيحين)?\s*[•\-–]?\s*/g, '').trim();
  return sanitizeAudioTitle(stripped);
};

export const sanitizeAudioTitle = (rawTitle: string): string => {
  if (!rawTitle) return "";
  const title = rawTitle.trim();

  // 1. Range matching: "الأحاديث 1-43" or "أحاديث 1 - 43" or "الأحاديث من 1 إلى 43" or "حديث 1-43"
  const rangeMatch = title.match(/(?:الأحاديث|أحاديث|الحديث|حديث)\s*(?:من\s*)?(\d+)\s*(?:[-–]|إلى)\s*(\d+)/);
  if (rangeMatch) {
    return `أحاديث من ${rangeMatch[1]} إلى ${rangeMatch[2]}`;
  }

  // 2. Single hadith: "الحديث 45" or "حديث 45"
  const singleMatch = title.match(/(?:الحديث|حديث)\s*(\d+)/);
  if (singleMatch) {
    return `حديث ${singleMatch[1]}`;
  }

  // 3. Range with "ح": "ح1091-1120" or "ح 1091 - 1120"
  const hMatch = title.match(/ح\s*(\d+)\s*[-–]\s*(\d+)/);
  if (hMatch) {
    let prefix = "أحاديث";
    if (title.includes("مفردات البخاري")) prefix = "مفردات البخاري";
    else if (title.includes("مفردات مسلم")) prefix = "مفردات مسلم";
    else if (title.includes("المتفق عليه")) prefix = "المتفق عليه";
    return `${prefix} من ${hMatch[1]} إلى ${hMatch[2]}`;
  }

  // 4. Raw range numbers like "1-43"
  const pureRangeMatch = title.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (pureRangeMatch) {
    return `أحاديث من ${pureRangeMatch[1]} إلى ${pureRangeMatch[2]}`;
  }

  // 5. Fallback clean
  let cleaned = title
    .replace(/\|\s*صوت[:\s]+.*$/gi, '')
    .replace(/بصوت[:\s]+.*$/gi, '')
    .replace(/\|\s*مع\s+صور.*$/gi, '')
    .replace(/مختصر\s+الجمع\s+بين\s+الصحيحين\s*(?:للإشبيلي)?\s*\|?/gi, '')
    .replace(/الجمع\s+بين\s+الصحيحين\s*(?:للإشبيلي)?\s*\|?/gi, '')
    .replace(/المجلد\s+[^\s|،,-]+[،,-]?\s*\|?/gi, '')
    .replace(/الجزء\s+[^\s|،,-]+[،,-]?\s*\|?/gi, '')
    .replace(/^\d+\s*[-–.]?\s*/, '')
    .replace(/\|/g, '')
    .trim();

  return cleaned || title;
};

export const getCleanIshbiliTitle = (rawTitle: string): string => {
  if (!rawTitle) return "";
  
  // 1. تحديد نوع المقطع
  let type = "المتفق عليه";
  if (rawTitle.includes("مفردات البخاري")) type = "مفردات البخاري";
  else if (rawTitle.includes("مفردات مسلم")) type = "مفردات مسلم";

  // 2. استخراج المقطع المبتدئ بـ ح ومتبوع بالأرقام (مثل ح1091-1120)
  const hadithMatch = rawTitle.match(/ح\s*\d+[\d-]*\d+/);
  
  if (hadithMatch) {
    return `${type} ${hadithMatch[0].replace(/\s+/g, "")}`;
  }

  // في حال عدم وجود حرف ح، استخراج الأرقام المتسلسلة مباشرة
  const numbersMatch = rawTitle.match(/\d+[\s-]+\d+/);
  const numText = numbersMatch ? `ح${numbersMatch[0].replace(/\s+/g, "")}` : "";

  return `${type} ${numText}`.trim();
};

export const getCleanChapterTitle = (rawTitle: string): string => {
  if (!rawTitle) return "";
  let title = rawTitle.trim();

  const parenMatch = title.match(/\(([^)]+)\)/);
  if (parenMatch) {
    let inner = parenMatch[1].trim();
    inner = inner.replace(/^[–\s-]+/, '').trim();
    if (!inner.startsWith('كتاب') && !inner.startsWith('باب')) {
      inner = `كتاب ${inner}`;
    }
    return normalizeChapterTitle(inner);
  }

  title = title
    .replace(/^زوائد\s+سنن\s+[^\-–(]+(?:[\-–]\s*)?/gi, "")
    .replace(/^الجمع\s+بين\s+الصحيحين\s*(?:[\-–]\s*الجزء\s*[^\s\-–(]+)?\s*/gi, "")
    .replace(/\s*-\s*قراءة\s+الجمع\s+بين\s+الصحيحي?ن/gi, "")
    .replace(/قراءة\s+الجمع\s+بين\s+الصحيحي?ن/gi, "")
    .replace(/^الجزء\s+[^\s\-–(]+\s*/gi, "")
    .replace(/\(\s*\)/g, "")
    .trim();

  title = title.replace(/^(\d+)\s*[-–]?\s*/, '');

  if (!title.startsWith('كتاب') && !title.startsWith('باب') && title.length > 0) {
    title = `كتاب ${title}`;
  }

  return normalizeChapterTitle(title);
};

export async function OLD_fetchAllHadiths(): Promise<Hadith[]> {
  const allHadiths: Hadith[] = [];
  for (const vol of [...ISHBILI_VOLUMES, ...VOLUMES, ...ZAWAID_VOLUMES]) {
    try {
      const response = await fetch(vol.filename);
      if (!response.ok) {
        continue;
      }
      
      const text = await response.text();
      const volCode = (vol as any).code || String(vol.id);
      const volHadiths = parseAudioFromText(text, volCode, vol.id);
      allHadiths.push(...volHadiths);
    } catch (e) {
      console.warn('Failed to load volume', vol.id);
    }
  }
  return allHadiths;
}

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
      const isMukhtasar = String(cleanId).toLowerCase().includes('mukhtasar') || ['41', '42', '43', 'one', 'two', 'three'].includes(String(cleanId).toLowerCase()) || (volId >= 41 && volId <= 43);
      const isIshbili = String(cleanId).toLowerCase().includes('ishbili') || (volId >= 31 && volId <= 35);
      
      let cleanTitle = title;
      let catalogTrack = undefined;
      if (isMukhtasar) {
        cleanTitle = getMukhtasarDetailedTitle(title);
        catalogTrack = getMukhtasarTrack(volId, videoId) || getMukhtasarTrack(volId, volHadiths.length + 1);
        if (catalogTrack && catalogTrack.title) {
          cleanTitle = catalogTrack.title;
        }
      } else if (isIshbili) {
        cleanTitle = getIshbiliDetailedTitle(title, volId);
      } else {
        cleanTitle = getCleanChapterTitle(title);
      }

      const assignedPdfPage = catalogTrack?.pdfPage;
      const assignedEndPdfPage = catalogTrack?.endPdfPage;
      const pageRangeStr = assignedPdfPage 
        ? formatMukhtasarPageRange(assignedPdfPage, assignedEndPdfPage)
        : undefined;

      volHadiths.push({
        id: videoId,
        title: cleanTitle,
        videoId: videoId,
        volume: volId,
        page: assignedPdfPage,
        pdfPage: assignedPdfPage,
        endPdfPage: assignedEndPdfPage,
        pageRangeStr: pageRangeStr,
        trackId: catalogTrack?.trackId || (volHadiths.length + 1),
        startHadith: catalogTrack?.startHadith,
        endHadith: catalogTrack?.endHadith
      });
    }
  }
  
  const orderArr = getOrderArrayForBook(cleanId, volId);

  const normalizeString = (str: string) => {
    let cleaned = normalizeChapterTitle(str);
    return cleaned
      .replace(/^(كتاب|باب)\s*/, '')
      .replace(/صيام/g, 'صوم')
      .replace(/[أإآا]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[\s\-_()]/g, '')
      .toLowerCase();
  };

  if (orderArr.length > 0) {
    const uniqueMap = new Map<number, Hadith>();

    const findMatchingIndices = (cleanTitle: string) => {
      const normClean = normalizeString(cleanTitle);
      const matches: number[] = [];

      // Pass 1: exact normalized matches
      orderArr.forEach((orderName, idx) => {
        if (normClean === normalizeString(orderName)) {
          matches.push(idx);
        }
      });

      if (matches.length > 0) return matches;

      // Pass 2: partial matches
      orderArr.forEach((orderName, idx) => {
        const normOrder = normalizeString(orderName);
        if (normClean.includes(normOrder) || normOrder.includes(normClean)) {
          matches.push(idx);
        }
      });

      return matches;
    };

    // First Occurrence Only: map chapter to the first available index in orderArr
    for (const chapter of volHadiths) {
      const candidateIndices = findMatchingIndices(chapter.title);
      const openIdx = candidateIndices.find(idx => !uniqueMap.has(idx));

      if (openIdx !== undefined) {
        const section = orderArr[openIdx];
        const formattedTitle = section.startsWith('كتاب') || section.startsWith('باب') ? section : `كتاب ${section}`;
        uniqueMap.set(openIdx, {
          ...chapter,
          title: formattedTitle
        });
      }
    }

    // Fill missing target order items with placeholder
    for (let idx = 0; idx < orderArr.length; idx++) {
      if (!uniqueMap.has(idx)) {
        const section = orderArr[idx];
        const formattedTitle = section.startsWith('كتاب') || section.startsWith('باب') ? section : `كتاب ${section}`;
        uniqueMap.set(idx, {
          id: `${cleanId || volId}_missing_${idx}`,
          title: formattedTitle,
          videoId: '',
          volume: volId,
          page: undefined
        });
      }
    }

    return Array.from(uniqueMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(entry => entry[1]);
  } else {
    // For un-ordered books: First Occurrence Only & explicit Tafsir end cutoff
    const result: Hadith[] = [];
    const seenTitles = new Set<string>();
    const seenVideoIds = new Set<string>();
    let hitTafsir = false;

    for (const h of volHadiths) {
      if (hitTafsir) break;

      const norm = normalizeString(h.title);
      if (seenVideoIds.has(h.videoId) || seenTitles.has(norm)) {
        continue;
      }

      seenVideoIds.add(h.videoId);
      seenTitles.add(norm);
      result.push(h);

      if (norm.includes('تفسير')) {
        hitTafsir = true;
      }
    }

    return result;
  }
};
