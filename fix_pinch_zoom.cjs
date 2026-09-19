const fs = require('fs');
let content = fs.readFileSync('src/PdfViewer.tsx', 'utf8');

// Fix the origin calculation
content = content.replace(
/const ox = \(\(cx - rect\.left\) \/ rect\.width\) \* 100;\s*const oy = \(\(cy - rect\.top\) \/ rect\.height\) \* 100;/g,
`const ox = ((cx - rect.left + el.scrollLeft) / el.scrollWidth) * 100;
        const oy = ((cy - rect.top + el.scrollTop) / el.scrollHeight) * 100;`
);

// Add style to the wrapper
content = content.replace(
/<div\s+className=\{\`w-full min-h-full flex justify-center bg-white dark:bg-gray-900 \$\{\w+ \? 'pdf-blur-mode' : ''\}\`\}\s+key=\{\`pdf-direct-frame-\$\{volumeId\}\`\}\s*>/g,
`<div 
              className={\`w-full min-h-full flex justify-center bg-white dark:bg-gray-900 \${isBlurMode ? 'pdf-blur-mode' : ''}\`}
              key={\`pdf-direct-frame-\${volumeId}\`} 
              style={{
                transform: cssScale !== 1 ? \`scale(\${cssScale})\` : undefined,
                transformOrigin: cssScale !== 1 ? cssOrigin : undefined,
                transition: cssScale === 1 ? 'transform 0.1s ease-out' : 'none',
              }}
            >`
);

fs.writeFileSync('src/PdfViewer.tsx', content);
