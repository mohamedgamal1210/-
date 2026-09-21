const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Target densities and dimensions
// Android adaptive icon specifications:
// Total canvas: 108dp x 108dp (1:1)
// Inner Safe Zone: 66dp or 72dp diameter circle in center (approx 55% - 60% of canvas)
// Logo height: around 68% of foreground canvas or ~294px on 432px xxxhdpi canvas
const DENSITIES = [
  { name: 'mipmap-mdpi', iconSize: 48, fgSize: 108 },
  { name: 'mipmap-hdpi', iconSize: 72, fgSize: 162 },
  { name: 'mipmap-xhdpi', iconSize: 96, fgSize: 216 },
  { name: 'mipmap-xxhdpi', iconSize: 144, fgSize: 324 },
  { name: 'mipmap-xxxhdpi', iconSize: 192, fgSize: 432 },
];

console.log("Preparing high quality adaptive icons and legacy icons for Android...");

// Step 1: Crop and prepare transparent logo mark
const projectRoot = path.resolve(__dirname, '..');
const tempDir = path.join(projectRoot, '.temp_icon_gen');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const croppedLogo = path.join(tempDir, 'logo_mark.png');
// Crop transparent margins off assets/icon.png
execSync(`convert "${path.join(projectRoot, 'assets/icon.png')}" -trim +repage "${croppedLogo}"`);

const resDir = path.join(projectRoot, 'android/app/src/main/res');

for (const d of DENSITIES) {
  const dirPath = path.join(resDir, d.name);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });

  // 1. Foreground image for Adaptive Icon (ic_launcher_foreground.png):
  // Logo size scaled to fit safely within the 66% viewport (safe zone)
  const maxFgDimension = Math.round(d.fgSize * 0.64);
  const fgPath = path.join(dirPath, 'ic_launcher_foreground.png');
  execSync(`convert -size ${d.fgSize}x${d.fgSize} xc:none \\( "${croppedLogo}" -resize ${maxFgDimension}x${maxFgDimension} \\) -gravity center -composite "${fgPath}"`);

  // 2. Background image (ic_launcher_background.png)
  const bgPath = path.join(dirPath, 'ic_launcher_background.png');
  execSync(`convert -size ${d.fgSize}x${d.fgSize} xc:"#111827" "${bgPath}"`);

  // 3. Legacy square icon (ic_launcher.png):
  // Safe padding inside square: logo size around 72% of square
  const maxIconDimension = Math.round(d.iconSize * 0.72);
  const iconPath = path.join(dirPath, 'ic_launcher.png');
  execSync(`convert -size ${d.iconSize}x${d.iconSize} xc:"#111827" \\( "${croppedLogo}" -resize ${maxIconDimension}x${maxIconDimension} \\) -gravity center -composite "${iconPath}"`);

  // 4. Legacy round icon (ic_launcher_round.png):
  // Logo centered on circular background with #111827
  const roundPath = path.join(dirPath, 'ic_launcher_round.png');
  const r = d.iconSize / 2;
  execSync(`convert -size ${d.iconSize}x${d.iconSize} xc:none -fill "#111827" -draw "circle ${r},${r} ${r},0" \\( "${croppedLogo}" -resize ${maxIconDimension}x${maxIconDimension} \\) -gravity center -composite "${roundPath}"`);

  console.log(`Generated all icons for ${d.name}`);
}

// Generate PWA and public icons as well with exact same ratio
const pwaPublic192 = path.join(projectRoot, 'public/icon-192.png');
const pwaPublic512 = path.join(projectRoot, 'public/icon-512.png');
const pwaPublicMask192 = path.join(projectRoot, 'public/icon2-pwa-192.png');
const pwaPublicMask512 = path.join(projectRoot, 'public/icon2-pwa.png');

// For PWA maskable icons (must have safe padding)
execSync(`convert -size 512x512 xc:"#111827" \\( "${croppedLogo}" -resize 330x330 \\) -gravity center -composite "${pwaPublicMask512}"`);
execSync(`convert -size 192x192 xc:"#111827" \\( "${croppedLogo}" -resize 124x124 \\) -gravity center -composite "${pwaPublicMask192}"`);
execSync(`cp "${pwaPublicMask512}" "${pwaPublic512}"`);
execSync(`cp "${pwaPublicMask192}" "${pwaPublic192}"`);

// Also update root icon.png
execSync(`cp "${pwaPublicMask512}" "${path.join(projectRoot, 'icon.png')}"`);

console.log("All Android & PWA icons generated successfully!");
