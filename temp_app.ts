export const getAssetPath = (bookId: number | string, extension: string): string => {
  const cleanId = String(bookId).trim();
  if (extension === 'pdf') {
    if (cleanId === 'zawaid1') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid1.pdf';
    if (cleanId === 'zawaid2') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid2.pdf';
    if (cleanId === 'zawaid3') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid3.pdf';
  }
  return `/${cleanId}.${extension}`; // Returns exactly /zawaid1.pdf etc. without arbitrary fallback
};
