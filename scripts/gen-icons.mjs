// Generates Solace app icon assets from an inline SVG rising-sun & horizon mark.
// Run: node scripts/gen-icons.mjs
import sharp from 'sharp'

const C = {
  navyTop: '#1E2B48',
  navyBottom: '#0F172A',
  terracotta: '#D9603B',
  coral: '#E87A50',
  amber: '#F4A261',
  gold: '#FFD08A',
  cream: '#FFF5EB',
}

function solaceMark(mono = false) {
  if (mono) {
    return `
      <defs>
        <clipPath id="aboveHorizon">
          <rect x="0" y="0" width="1024" height="580"/>
        </clipPath>
      </defs>
      <!-- Outer dawn arc -->
      <path d="M 224 568 A 288 288 0 0 1 800 568" fill="none" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round" opacity="0.55"/>
      <!-- Rising sun half-disc -->
      <circle cx="512" cy="580" r="196" fill="#FFFFFF" clip-path="url(#aboveHorizon)"/>
      <!-- Horizon line -->
      <rect x="196" y="612" width="632" height="30" rx="15" fill="#FFFFFF"/>
      <!-- Calm reflection bars -->
      <rect x="304" y="676" width="416" height="24" rx="12" fill="#FFFFFF" opacity="0.8"/>
      <rect x="404" y="734" width="216" height="20" rx="10" fill="#FFFFFF" opacity="0.55"/>
    `
  }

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
    <!-- Subtle warm dawn glow -->
    <circle cx="512" cy="560" r="390" fill="url(#glow)"/>
    <!-- Concentric dawn horizon arc -->
    <path d="M 224 568 A 288 288 0 0 1 800 568" fill="none" stroke="url(#arcGrad)" stroke-width="24" stroke-linecap="round"/>
    <!-- Rising sun orb -->
    <circle cx="512" cy="580" r="196" fill="url(#sunGrad)" clip-path="url(#aboveHorizon)"/>
    <!-- Crisp horizon line -->
    <rect x="196" y="612" width="632" height="28" rx="14" fill="${C.cream}"/>
    <!-- Warm reflection ripples -->
    <rect x="304" y="676" width="416" height="22" rx="11" fill="${C.amber}" opacity="0.88"/>
    <rect x="404" y="732" width="216" height="18" rx="9" fill="${C.terracotta}" opacity="0.9"/>
  `
}

const wrap = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${inner}</svg>`

const scaled = (s, mono = false) =>
  `<g transform="translate(${512 - 512 * s}, ${512 - 512 * s}) scale(${s})">${solaceMark(mono)}</g>`

const bgGrad = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${C.navyTop}"/>
      <stop offset="100%" stop-color="${C.navyBottom}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
`

// 1) Main icon — deep navy gradient + rising sun mark
const icon = wrap(`${bgGrad}${scaled(0.92)}`)
// 2) Android adaptive foreground (safe zone)
const foreground = wrap(scaled(0.68))
// 3) Android themed monochrome icon
const monochrome = wrap(scaled(0.68, true))
// 4) Splash icon (transparent bg; background color comes from app.json)
const splash = wrap(scaled(0.76))
// 5) Android adaptive solid background
const adaptiveBg = wrap(`<rect width="1024" height="1024" fill="${C.navyBottom}"/>`)

const A = './assets'
await Promise.all([
  sharp(Buffer.from(icon)).png().toFile(`${A}/icon.png`),
  sharp(Buffer.from(foreground)).png().toFile(`${A}/android-icon-foreground.png`),
  sharp(Buffer.from(monochrome)).png().toFile(`${A}/android-icon-monochrome.png`),
  sharp(Buffer.from(adaptiveBg)).png().toFile(`${A}/android-icon-background.png`),
  sharp(Buffer.from(splash)).png().toFile(`${A}/splash-icon.png`),
  sharp(Buffer.from(icon)).resize(48, 48).png().toFile(`${A}/favicon.png`),
])
console.log('✓ Generated Solace icon assets')
