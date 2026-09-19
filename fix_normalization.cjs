const fs = require('fs');
let code = fs.readFileSync('src/data.ts', 'utf-8');

code = code.replace(
  /const normalizedTitle = h\.title\.replace\('كتاب', ''\)\.trim\(\);/,
  `const normalizedTitle = h.title.replace('كتاب', '').replace(/[أإآ]/g, 'ا').trim();`
);

code = code.replace(
  /for \(const section of orderArr\) \{/,
  `for (const originalSection of orderArr) {
            const section = originalSection.replace(/[أإآ]/g, 'ا');`
);

// We should also replace the references to `section` in matches and output:
// Wait, `originalSection` should be used for the final title: `match.title = 'كتاب ' + originalSection;`

code = code.replace(
  /match\.title = 'كتاب ' \+ section; \/\/ Force explicit name/,
  `match.title = 'كتاب ' + originalSection; // Force explicit name`
);

fs.writeFileSync('src/data.ts', code);
