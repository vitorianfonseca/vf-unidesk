/**
 * DGES Course Scraper
 * Extracts all courses from the Portuguese Higher Education portal (DGES)
 *
 * Usage: node scraper/scrape_dges.js
 * Output: scraper/dges_courses.json
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.dges.gov.pt/guias';
// Note: DGES uses letters without K, U, W, X, Y for Portuguese alphabet
const LETTERS = 'ABCDEFGHIJLMNOPQRSTVZ'.split('');

// Delay helper to be respectful to the server
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Map DGES degree codes to our schema
function mapGrau(dgesGrau) {
  if (!dgesGrau) return 'Licenciatura';

  if (dgesGrau.includes('Mest Integ') || dgesGrau.includes('Mestrado Integrado')) {
    return 'Mestrado Integrado';
  }
  if (dgesGrau.includes('Mest') || dgesGrau.includes('2º cic')) {
    return 'Mestrado';
  }
  if (dgesGrau.includes('CTeSP') || dgesGrau.includes('TeSP')) {
    return 'CTeSP';
  }
  if (dgesGrau.includes('Dout')) {
    return 'Doutoramento';
  }
  if (dgesGrau.includes('Pós')) {
    return 'Pós-Graduação';
  }
  return 'Licenciatura';
}

async function scrapeCoursesForLetter(page, letter) {
  const url = `${BASE_URL}/indcurso.asp?letra=${letter}`;
  console.log(`  Scraping letter ${letter}...`);

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await delay(500);

    // Extract course data using the actual HTML structure
    const courses = await page.evaluate(() => {
      const results = [];

      // Course headers are in .box10 divs
      const courseHeaders = document.querySelectorAll('.box10');

      courseHeaders.forEach(header => {
        // Get course code
        const codeEl = header.querySelector('.lin-area-c1');
        const codigoCurso = codeEl?.textContent?.trim();

        // Get course name
        const nameEl = header.querySelector('.lin-area-c2');
        const nomeCurso = nameEl?.textContent?.trim();

        // Get degree type
        const grauEl = header.querySelector('.lin-area-c3');
        const grauDGES = grauEl?.textContent?.trim().replace(/[\[\]]/g, '');

        if (!nomeCurso) return;

        // Find all institution entries that follow this header
        // They are .lin-curso siblings until the next .box10 or <br>
        let sibling = header.nextElementSibling;

        while (sibling && !sibling.classList.contains('box10') && sibling.tagName !== 'BR') {
          if (sibling.classList.contains('lin-curso')) {
            const instCodeEl = sibling.querySelector('.lin-curso-c2');
            const instLinkEl = sibling.querySelector('.lin-curso-c3 a');
            const vagasEl = sibling.querySelector('.lin-curso-c4');

            if (instLinkEl) {
              const href = instLinkEl.getAttribute('href') || '';
              const codeMatch = href.match(/codc=([^&]+)&code=(\d+)/);

              results.push({
                nomeCurso,
                codigoCurso,
                grauDGES,
                instituicao: instLinkEl.textContent?.trim(),
                codigoInstituicao: instCodeEl?.textContent?.trim() || (codeMatch ? codeMatch[2] : null),
                vagas: parseInt(vagasEl?.textContent?.trim()) || null,
                linkDGES: href ? `https://www.dges.gov.pt/guias/${href}` : null,
              });
            }
          }
          sibling = sibling.nextElementSibling;
        }
      });

      return results;
    });

    console.log(`    Found ${courses.length} course-institution pairs for letter ${letter}`);
    return courses;

  } catch (error) {
    console.error(`    Error scraping letter ${letter}:`, error.message);
    return [];
  }
}

async function scrapeAllCourses() {
  console.log('Starting DGES course scraper...\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
  });
  const page = await context.newPage();

  const allCourses = [];

  for (const letter of LETTERS) {
    const courses = await scrapeCoursesForLetter(page, letter);
    allCourses.push(...courses);
    await delay(1000); // Be respectful to the server
  }

  await browser.close();

  console.log(`\nTotal raw course-institution pairs: ${allCourses.length}`);

  // Group by institution
  const byInstitution = {};
  for (const course of allCourses) {
    const key = course.codigoInstituicao || course.instituicao;
    if (!byInstitution[key]) {
      byInstitution[key] = {
        nome: course.instituicao,
        codigo: course.codigoInstituicao,
        cursos: []
      };
    }

    // Check if course already exists for this institution
    const exists = byInstitution[key].cursos.some(
      c => c.nome === course.nomeCurso && c.grauDGES === course.grauDGES
    );

    if (!exists) {
      byInstitution[key].cursos.push({
        nome: course.nomeCurso,
        grau: mapGrau(course.grauDGES),
        grauDGES: course.grauDGES,
        codigoCurso: course.codigoCurso,
        vagas: course.vagas,
        linkDGES: course.linkDGES,
      });
    }
  }

  const result = {
    scrapedAt: new Date().toISOString(),
    totalInstitutions: Object.keys(byInstitution).length,
    totalCoursePairs: allCourses.length,
    uniqueCourses: Object.values(byInstitution).reduce((sum, i) => sum + i.cursos.length, 0),
    institutions: Object.values(byInstitution)
  };

  // Save to file
  const outputPath = path.join(__dirname, 'dges_courses.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));

  console.log(`\nScraping complete!`);
  console.log(`  Institutions: ${result.totalInstitutions}`);
  console.log(`  Total course-institution pairs: ${result.totalCoursePairs}`);
  console.log(`  Unique courses: ${result.uniqueCourses}`);
  console.log(`  Output: ${outputPath}`);

  return result;
}

// Run the scraper
scrapeAllCourses().catch(console.error);
