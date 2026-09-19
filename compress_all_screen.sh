#!/bin/bash
for f in public/*.pdf; do
  if [[ "$f" != *"test_screen.pdf" ]]; then
    echo "Compressing $f to screen quality..."
    gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/screen -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${f%.pdf}_screen.pdf" "$f"
    if [ $? -eq 0 ] && [ -s "${f%.pdf}_screen.pdf" ]; then
      mv "${f%.pdf}_screen.pdf" "$f"
      echo "Successfully compressed $f"
    else
      echo "Failed to compress $f"
      rm -f "${f%.pdf}_screen.pdf"
    fi
  fi
done
