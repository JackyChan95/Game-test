// Renders the app icon, Android adaptive layers, splash and favicon from one
// SVG lantern, using the preinstalled Chromium. Run: node scripts/make-icons.js
const path = require('node:path');
const { chromium } = require('playwright');

const DUSK = '#1E2433';
const PAPER = '#F3EDE2';

function lantern({ bg, scale = 1, mono = false }) {
  const body = mono ? '#FFFFFF' : PAPER;
  const glow = mono ? '#FFFFFF' : '#F4E3B0';
  const leaf = mono ? '#FFFFFF' : '#8FB089';
  const s = scale;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <radialGradient id="halo" cx="50%" cy="56%" r="50%">
        <stop offset="0" stop-color="${glow}" stop-opacity="${mono ? 0 : 0.55}"/>
        <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="flame" cx="50%" cy="55%" r="50%">
        <stop offset="0" stop-color="#FFF6DE"/>
        <stop offset="0.6" stop-color="${glow}"/>
        <stop offset="1" stop-color="#E8B4A0"/>
      </radialGradient>
    </defs>
    ${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}
    <g transform="translate(512 540) scale(${s}) translate(-512 -540)">
      <circle cx="512" cy="570" r="380" fill="url(#halo)"/>
      <path d="M432 250 Q512 170 592 250" stroke="${body}" stroke-width="18" fill="none" stroke-linecap="round" opacity="${mono ? 1 : 0.8}"/>
      <rect x="420" y="250" width="184" height="46" rx="10" fill="${body}" opacity="${mono ? 1 : 0.85}"/>
      <rect x="352" y="296" width="320" height="470" rx="120" fill="${mono ? '#FFFFFF' : 'url(#flame)'}" opacity="${mono ? 1 : 0.92}"/>
      ${mono ? '' : `<path d="M512 300 V762 M430 318 Q392 531 430 744 M594 318 Q632 531 594 744" stroke="#C9A96A" stroke-width="7" fill="none" opacity="0.45"/>`}
      <rect x="420" y="766" width="184" height="40" rx="10" fill="${body}" opacity="${mono ? 1 : 0.85}"/>
      <path d="M512 250 C520 200 560 180 600 186 C578 214 552 236 512 250 Z" fill="${leaf}" opacity="${mono ? 1 : 0.95}"/>
      <path d="M512 250 C500 206 470 190 438 196 C456 222 478 240 512 250 Z" fill="${leaf}" opacity="${mono ? 1 : 0.8}"/>
    </g>
  </svg>`;
}

async function render(page, svg, out, size, transparent) {
  await page.setViewportSize({ width: size, height: size });
  const html = `<html><body style="margin:0;background:${transparent ? 'transparent' : DUSK}">
    <img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${size}" height="${size}"/></body></html>`;
  await page.setContent(html);
  await page.screenshot({ path: out, omitBackground: !!transparent, clip: { x: 0, y: 0, width: size, height: size } });
}

(async () => {
  const dir = path.resolve(__dirname, '../assets');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await render(page, lantern({ bg: DUSK, scale: 0.92 }), path.join(dir, 'icon.png'), 1024, false);
  await render(page, lantern({ bg: null, scale: 0.62 }), path.join(dir, 'android-icon-foreground.png'), 1024, true);
  await render(page, `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${DUSK}"/></svg>`, path.join(dir, 'android-icon-background.png'), 1024, false);
  await render(page, lantern({ bg: null, scale: 0.62, mono: true }), path.join(dir, 'android-icon-monochrome.png'), 1024, true);
  await render(page, lantern({ bg: null, scale: 0.9 }), path.join(dir, 'splash-icon.png'), 512, true);
  await render(page, lantern({ bg: DUSK, scale: 0.95 }), path.join(dir, 'favicon.png'), 64, false);
  await browser.close();
  console.log('icons written');
})();
