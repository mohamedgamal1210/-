cat << 'INNER_EOF' > temp_app.ts
export const getAssetPath = (bookId: number | string, extension: string): string => {
  const cleanId = String(bookId).trim();
  if (extension === 'pdf') {
    if (cleanId === 'zawaid1') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid1.pdf';
    if (cleanId === 'zawaid2') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid2.pdf';
    if (cleanId === 'zawaid3') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid3.pdf';
  }
  return `/${cleanId}.${extension}`; // Returns exactly /zawaid1.pdf etc. without arbitrary fallback
};
INNER_EOF

awk '
  /export const getAssetPath =/ {
    in_block = 1
    system("cat temp_app.ts")
    next
  }
  in_block {
    if (/};/) {
      in_block = 0
    }
    next
  }
  { print $0 }
' src/App.tsx > src/App.tsx.new
mv src/App.tsx.new src/App.tsx

cat << 'INNER_EOF' > temp_pdf.ts
const resolvePdfSrc = (bookId: number | string) => {
  if (!bookId) return '/first.pdf';
  const cleanId = String(bookId || "").trim().replace(/^\/+/, "");
  
  if (['21', '22', '23', '24', '25', '26'].includes(cleanId)) {
    const num = parseInt(cleanId) - 20;
    if (num === 1) return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid1.pdf';
    if (num === 2) return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid2.pdf';
    if (num === 3) return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid3.pdf';
    return `/zawaid${num}.pdf`;
  }
  if (cleanId.startsWith('zawaid')) {
    if (cleanId === 'zawaid1' || cleanId === 'zawaid1.pdf') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid1.pdf';
    if (cleanId === 'zawaid2' || cleanId === 'zawaid2.pdf') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid2.pdf';
    if (cleanId === 'zawaid3' || cleanId === 'zawaid3.pdf') return 'https://raw.githubusercontent.com/mohamedgamal1210/zawaid-pdfs/main/zawaid3.pdf';
    return `/${cleanId}.pdf`;
  }
INNER_EOF

awk '
  /const resolvePdfSrc = / {
    in_block = 1
    system("cat temp_pdf.ts")
    next
  }
  in_block {
    if (/if \(cleanId === .ishbili1./) {
      in_block = 0
      print $0
    }
    next
  }
  { print $0 }
' src/PdfViewer.tsx > src/PdfViewer.tsx.new
mv src/PdfViewer.tsx.new src/PdfViewer.tsx

