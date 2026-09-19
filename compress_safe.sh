#!/bin/bash
for f in public/third.pdf public/sixth.pdf public/zawaid1.pdf public/zawaid2.pdf public/zawaid3.pdf; do
  size=$(stat -c%s "$f")
  if [ $size -gt 6000000 ]; then
    echo "Compressing $f ..."
    gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${f%.pdf}_compressed.pdf" "$f"
    if [ $? -eq 0 ] && [ -s "${f%.pdf}_compressed.pdf" ]; then
      mv "${f%.pdf}_compressed.pdf" "$f"
      echo "Done $f"
    else
      echo "Failed $f"
    fi
  fi
done
