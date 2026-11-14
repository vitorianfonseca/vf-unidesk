// Gera os ícones da app (separador, ecrã inicial, PWA): um "U" a pincel sobre lima.
//   node e2e/icons.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const font = fs.readFileSync('node_modules/@fontsource/kolker-brush/files/kolker-brush-latin-400-normal.woff2').toString('base64');
const html = (round) => `<style>
@font-face { font-family: K; src: url(data:font/woff2;base64,${font}); }
html, body { margin: 0; background: transparent; }
div { width: 512px; height: 512px; background: #BCC11F; border-radius: ${round ? '50%' : '0'}; position: relative; overflow: hidden; }
span { position: absolute; left: 50%; top: 50%; font: 640px/1 K; color: #241712; transform: translate(-52%, -47%) rotate(-6deg); }
</style><div><span>U</span></div>`;

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
for (const [file, size, round] of [['favicon.png', 64, true], ['apple-touch-icon.png', 180, false], ['pwa-192x192.png', 192, false], ['pwa-512x512.png', 512, false], ['pwa-icon-source.png', 512, false]]) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: size / 512 });
  await page.setContent(html(round));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/${file}`, omitBackground: true });
  await page.close();
}
await browser.close();
