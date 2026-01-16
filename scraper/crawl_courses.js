// Node.js script para descobrir links de cursos e planos curriculares
// Usa Playwright para navegação e Cheerio para parsing
// Uso: node scraper/crawl_courses.js

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const cheerio = require('cheerio');

const institutions = require('../seed_institutions.json');

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function crawlInstitution(inst) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let result = {
    name: inst.name,
    slug: inst.slug,
    website: inst.website,
    coursesPage: null,
    courses: []
  };
  try {
    await page.goto(inst.website, { timeout: 30000 });
    await delay(2000); // Espera para garantir carregamento
    const html = await page.content();
    const $ = cheerio.load(html);
    // Heurística: procurar links com texto "Cursos" ou "Licenciaturas"
    let courseLink = null;
    $('a').each((i, el) => {
      const text = $(el).text().toLowerCase();
      if (text.includes('cursos') || text.includes('licenciaturas')) {
        const href = $(el).attr('href');
        if (href && !href.startsWith('javascript:')) {
          courseLink = href.startsWith('http') ? href : inst.website.replace(/\/$/, '') + '/' + href.replace(/^\//, '');
          return false;
        }
      }
    });
    result.coursesPage = courseLink;
    // Opcional: seguir o link e tentar extrair lista de cursos
    if (courseLink) {
      await page.goto(courseLink, { timeout: 30000 });
      await delay(2000);
      const courseHtml = await page.content();
      const $$ = cheerio.load(courseHtml);
      // Heurística: procurar links para cursos
      $$("a").each((i, el) => {
        const href = $$(el).attr('href');
        const text = $$(el).text().trim();
        if (href && (href.toLowerCase().includes('curso') || href.toLowerCase().includes('licenciatura'))) {
          result.courses.push({
            name: text,
            url: href.startsWith('http') ? href : courseLink.replace(/\/$/, '') + '/' + href.replace(/^\//, '')
          });
        }
      });
    }
  } catch (e) {
    result.error = e.message;
  } finally {
    await browser.close();
  }
  return result;
}

(async () => {
  const allResults = [];
  for (const inst of institutions) {
    console.log(`Crawling: ${inst.name}`);
    const res = await crawlInstitution(inst);
    allResults.push(res);
    await delay(1500); // Respeitar rate limit
  }
  fs.writeFileSync(path.join(__dirname, 'courses_discovery.json'), JSON.stringify(allResults, null, 2));
  console.log('Discovery complete. Output: scraper/courses_discovery.json');
})();
