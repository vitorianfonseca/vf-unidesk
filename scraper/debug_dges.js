/**
 * Debug script to understand DGES page structure
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function debugDGES() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  console.log('Fetching DGES page...');
  await page.goto('https://www.dges.gov.pt/guias/indcurso.asp?letra=A', {
    waitUntil: 'networkidle',
    timeout: 30000
  });

  // Save HTML for inspection
  const html = await page.content();
  fs.writeFileSync(path.join(__dirname, 'dges_page.html'), html);
  console.log('HTML saved to scraper/dges_page.html');

  // Try different selectors
  const selectors = [
    'table',
    'table tr',
    'table td',
    '.curso',
    '[class*="curso"]',
    'a[href*="detcursopi"]',
    'a[href*="detcurso"]',
    'td a',
    'body table',
  ];

  for (const selector of selectors) {
    const count = await page.locator(selector).count();
    console.log(`Selector "${selector}": ${count} elements`);
  }

  // Get all links to course details
  const courseLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href*="detcurso"]'));
    return links.slice(0, 10).map(a => ({
      text: a.textContent?.trim(),
      href: a.getAttribute('href')
    }));
  });

  console.log('\nSample course links:');
  courseLinks.forEach(l => console.log(`  - ${l.text}: ${l.href}`));

  await browser.close();
}

debugDGES().catch(console.error);
