// Generates Play Store listing assets from the Solace rising-sun branding.
// Run: node scripts/gen-store-assets.mjs
//   assets/play-icon-512.png   — 512x512 hi-res listing icon
//   assets/feature-graphic.png — 1024x500 feature graphic
import sharp from 'sharp'

const C = {
  navyTop: '#1E2B48',
  navyBottom: '#0F172A',
  terracotta: '#D9603B',
  amber: '#F4A261',
  gold: '#FFD08A',
  cream: '#FFF5EB',
  softSand: '#E8C5B0',
}

function solaceMark() {
  return `
    <defs>
      <linearGradient id="sunGrad" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stop-color="${C.gold}"/>
        <stop offset="52%" stop-color="${C.amber}"/>
        <stop offset="100%" stop-color="${C.terracotta}"/>
      </linearGradient>
      <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${C.terracotta}" stop-opacity="0.35"/>
        <stop offset="50%" stop-color="${C.gold}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${C.terracotta}" stop-opacity="0.35"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="56%" r="44%">
        <stop offset="0%" stop-color="${C.amber}" stop-opacity="0.28"/>
        <stop offset="65%" stop-color="${C.terracotta}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="${C.navyBottom}" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="aboveHorizon">
        <rect x="0" y="0" width="1024" height="580"/>
      </clipPath>
    </defs>
    <circle cx="512" cy="560" r="390" fill="url(#glow)"/>
    <path d="M 224 568 A 288 288 0 0 1 800 568" fill="none" stroke="url(#arcGrad)" stroke-width="24" stroke-linecap="round"/>
    <circle cx="512" cy="580" r="196" fill="url(#sunGrad)" clip-path="url(#aboveHorizon)"/>
    <rect x="196" y="612" width="632" height="28" rx="14" fill="${C.cream}"/>
    <rect x="304" y="676" width="416" height="22" rx="11" fill="${C.amber}" opacity="0.88"/>
    <rect x="404" y="732" width="216" height="18" rx="9" fill="${C.terracotta}" opacity="0.9"/>
  `
}

const bgGrad = `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0%" stop-color="${C.navyTop}"/><stop offset="100%" stop-color="${C.navyBottom}"/>
</linearGradient></defs>`

// 1) 512 hi-res icon (deep navy gradient bg + rising sun mark)
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bgGrad}<rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(${512 - 512 * 0.92}, ${512 - 512 * 0.92}) scale(0.92)">${solaceMark()}</g>
</svg>`

// 2) Feature graphic 1024x500 — rising sun mark on the left, wordmark + tagline on the right
const feature = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  ${bgGrad}<rect width="1024" height="500" fill="url(#bg)"/>
  <g transform="translate(-18, -16) scale(0.5)">${solaceMark()}</g>
  <text x="468" y="232" font-family="Georgia, 'Times New Roman', serif" font-size="118" font-weight="700" fill="${C.cream}">Solace</text>
  <text x="472" y="298" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="${C.softSand}">Build habits, rise every day.</text>
  <text x="472" y="350" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="${C.gold}">Streaks · Wellness score · AI coach</text>
</svg>`

const A = './assets'
await Promise.all([
  sharp(Buffer.from(icon)).resize(512, 512).png().toFile(`${A}/play-icon-512.png`),
  sharp(Buffer.from(feature)).png().toFile(`${A}/feature-graphic.png`),
])
console.log('✓ Generated Play Store assets: play-icon-512.png (512x512), feature-graphic.png (1024x500)')
