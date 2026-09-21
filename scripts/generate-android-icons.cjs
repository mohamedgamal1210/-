const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DENSITIES = [
  { name: 'mipmap-ldpi', iconSize: 36, fgSize: 81 },
  { name: 'mipmap-mdpi', iconSize: 48, fgSize: 108 },
  { name: 'mipmap-hdpi', iconSize: 72, fgSize: 162 },
  { name: 'mipmap-xhdpi', iconSize: 96, fgSize: 216 },
  { name: 'mipmap-xxhdpi', iconSize: 144, fgSize: 324 },
  { name: 'mipmap-xxxhdpi', iconSize: 192, fgSize: 432 },
];

const BG_COLOR = { r: 17, g: 24, b: 39, alpha: 1 }; // #111827
const BG_HEX = '#111827';

async function generateAll() {
  const projectRoot = path.resolve(__dirname, '..');
  const sourcePath = path.join(projectRoot, 'assets/icon.png');
  console.log('Reading source icon from:', sourcePath);

  // 1. Trim transparent padding from source
  const trimmedBuf = await sharp(sourcePath).trim().toBuffer();
  const trimmedMeta = await sharp(trimmedBuf).metadata();
  const emblemAspect = trimmedMeta.width / trimmedMeta.height;
  console.log(`Trimmed emblem: ${trimmedMeta.width}x${trimmedMeta.height} (ratio: ${emblemAspect.toFixed(3)})`);

  // 2. Generate splash_icon.png (high resolution 512x512 with transparent background and vivid colors)
  // Android 12+ enforces a 160dp circular mask on the 288dp canvas (ratio 160/288 = 55.5%, radius 142px on 512px).
  // With splashLogoH = 220px, max distance from center is ~138px, ensuring ZERO clipping of the arch top or base!
  const splashSize = 512;
  const splashLogoH = 220;
  const splashLogoW = Math.round(splashLogoH * emblemAspect);
  const splashLogoBuf = await sharp(trimmedBuf)
    .resize(splashLogoW, splashLogoH, { fit: 'contain' })
    .toBuffer();

  const splashOut = path.join(projectRoot, 'android/app/src/main/res/drawable/splash_icon.png');
  await sharp({
    create: { width: splashSize, height: splashSize, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: splashLogoBuf, gravity: 'center' }])
    .png()
    .toFile(splashOut);
  console.log('✓ splash_icon.png generated successfully at:', splashOut);

  // 3. Generate Android Mipmap densities
  const resDir = path.join(projectRoot, 'android/app/src/main/res');
  for (const d of DENSITIES) {
    const dir = path.join(resDir, d.name);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // A. ic_launcher_foreground.png (Adaptive Icon Foreground)
    // 46% of total 108dp canvas = exactly ~69% of the visible 72dp squircle viewport!
    // This perfectly matches the reference screenshot (balanced margins, not too big, not too small).
    const fgLogoH = Math.round(d.fgSize * 0.46);
    const fgLogoW = Math.round(fgLogoH * emblemAspect);
    const fgLogoBuf = await sharp(trimmedBuf)
      .resize(fgLogoW, fgLogoH, { fit: 'contain' })
      .toBuffer();

    const fgPath = path.join(dir, 'ic_launcher_foreground.png');
    await sharp({
      create: { width: d.fgSize, height: d.fgSize, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: fgLogoBuf, gravity: 'center' }])
      .png()
      .toFile(fgPath);

    // B. ic_launcher_background.png
    const bgPath = path.join(dir, 'ic_launcher_background.png');
    await sharp({
      create: { width: d.fgSize, height: d.fgSize, channels: 4, background: BG_COLOR },
    })
      .png()
      .toFile(bgPath);

    // C. ic_launcher.png (Legacy Square / Squircle Icon)
    // 68% of legacy icon dimension for balanced appearance
    const legacyLogoH = Math.round(d.iconSize * 0.68);
    const legacyLogoW = Math.round(legacyLogoH * emblemAspect);
    const legacyLogoBuf = await sharp(trimmedBuf)
      .resize(legacyLogoW, legacyLogoH, { fit: 'contain' })
      .toBuffer();

    const radius = Math.round(d.iconSize * 0.22);
    const roundedRectSvg = Buffer.from(
      `<svg width="${d.iconSize}" height="${d.iconSize}">
        <rect x="0" y="0" width="${d.iconSize}" height="${d.iconSize}" rx="${radius}" ry="${radius}" fill="${BG_HEX}"/>
      </svg>`
    );

    const legacyIconPath = path.join(dir, 'ic_launcher.png');
    await sharp(roundedRectSvg)
      .composite([{ input: legacyLogoBuf, gravity: 'center' }])
      .png()
      .toFile(legacyIconPath);

    // D. ic_launcher_round.png (Legacy Round Icon)
    const circleSvg = Buffer.from(
      `<svg width="${d.iconSize}" height="${d.iconSize}">
        <circle cx="${d.iconSize / 2}" cy="${d.iconSize / 2}" r="${d.iconSize / 2}" fill="${BG_HEX}"/>
      </svg>`
    );
    const roundIconPath = path.join(dir, 'ic_launcher_round.png');
    await sharp(circleSvg)
      .composite([{ input: legacyLogoBuf, gravity: 'center' }])
      .png()
      .toFile(roundIconPath);

    console.log(`✓ ${d.name} generated successfully`);
  }

  // 4. Update Web / PWA icons
  const pwa512LogoH = Math.round(512 * 0.68);
  const pwa512LogoW = Math.round(pwa512LogoH * emblemAspect);
  const pwa512Logo = await sharp(trimmedBuf).resize(pwa512LogoW, pwa512LogoH, { fit: 'contain' }).toBuffer();

  const pwa192LogoH = Math.round(192 * 0.68);
  const pwa192LogoW = Math.round(pwa192LogoH * emblemAspect);
  const pwa192Logo = await sharp(trimmedBuf).resize(pwa192LogoW, pwa192LogoH, { fit: 'contain' }).toBuffer();

  await sharp({ create: { width: 512, height: 512, channels: 4, background: BG_COLOR } })
    .composite([{ input: pwa512Logo, gravity: 'center' }])
    .png().toFile(path.join(projectRoot, 'public/icon-512.png'));

  await sharp({ create: { width: 192, height: 192, channels: 4, background: BG_COLOR } })
    .composite([{ input: pwa192Logo, gravity: 'center' }])
    .png().toFile(path.join(projectRoot, 'public/icon-192.png'));

  await sharp({ create: { width: 512, height: 512, channels: 4, background: BG_COLOR } })
    .composite([{ input: pwa512Logo, gravity: 'center' }])
    .png().toFile(path.join(projectRoot, 'public/icon2-pwa.png'));

  await sharp({ create: { width: 192, height: 192, channels: 4, background: BG_COLOR } })
    .composite([{ input: pwa192Logo, gravity: 'center' }])
    .png().toFile(path.join(projectRoot, 'public/icon2-pwa-192.png'));

  console.log('✓ All Android and PWA assets generated successfully!');
}

generateAll().catch(e => {
  console.error('Error generating icons:', e);
  process.exit(1);
});
