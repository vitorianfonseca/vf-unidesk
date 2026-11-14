// Percorre todos os ecrãs com dados de demonstração e grava capturas.
// Falha se algum ecrã lançar um erro de consola ou uma exceção.
//
//   npm run shots                         claro, 1440 px, com dados
//   npm run shots -- --theme dark --width 390
//   npm run shots -- --state empty        conta sem dados
//   npm run shots -- --state offline      backend inacessível
//   npm run shots -- --only hoje,horario
//   npm run shots -- --out antes

import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { mockSupabase } from './demo/mock-supabase.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const theme = opt('theme', 'light');
const width = Number(opt('width', '1440'));
const state = opt('state', 'data');
const only = opt('only', '').split(',').filter(Boolean);
const base = opt('base', 'http://localhost:8080');
const custom = opt('custom', '');
// Para imagens de apresentação: --height 750 --scale 2.
const height = Number(opt('height', '0'));
const scale = Number(opt('scale', '0'));
const outName = opt('out', `${theme}-${width}${state === 'data' ? '' : `-${state}`}${custom ? '-custom' : ''}`);
const outDir = path.resolve('e2e/out', outName);

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => {
    const i = l.indexOf('=');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, '')];
  }),
);

/** `after` corre depois de a página carregar, para abrir separadores e diálogos. */
const SCREENS = [
  { name: 'hoje', path: '/' },
  { name: 'cadeiras', path: '/cadeiras' },
  { name: 'cadeiras-nova', path: '/cadeiras', click: [/Nova cadeira|New subject/i] },
  { name: 'cadeira-notas', path: '/cadeiras/pa' },
  { name: 'cadeira-nota-aberta', path: '/cadeiras/pa', click: [/Dúvidas para o teste/] },
  { name: 'cadeira-classificacoes', path: '/cadeiras/pa', tab: /Classificações|Grades/ },
  { name: 'cadeira-exames', path: '/cadeiras/pa', tab: /Exames/ },
  { name: 'cadeira-presencas', path: '/cadeiras/sgi', tab: /Presenças|Attendance/ },
  { name: 'cadeira-inexistente', path: '/cadeiras/nao-existe', expectMissing: true },
  { name: 'horario', path: '/horario' },
  { name: 'trabalhos', path: '/trabalhos' },
  { name: 'notas', path: '/notas' },
  { name: 'presencas', path: '/presencas' },
  { name: 'definicoes', path: '/definicoes' },
  { name: 'nao-encontrado', path: '/isto-nao-existe' },
  { name: 'entrar', path: '/auth', signedIn: false },
  { name: 'onboarding', path: '/onboarding', onboarding: true },
];

const IGNORED_CONSOLE = [
  /React Router Future Flag/,
  /Download the React DevTools/,
  /\[vite\]/,
  /workbox|service worker/i,
  /sentry/i,
  // A página 404 regista de propósito a rota em falta quando se está em desenvolvimento.
  /404 Error: User attempted to access non-existent route/,
];

fs.mkdirSync(outDir, { recursive: true });
// Usa o Chromium do Playwright se estiver instalado; senão, o Chrome do sistema.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const problems = [];

for (const screen of SCREENS) {
  if (only.length && !only.includes(screen.name)) continue;
  // Numa conta vazia não há cadeiras para abrir: esses ecrãs ficam cobertos por 'cadeira-inexistente'.
  if (state === 'empty' && screen.path.startsWith('/cadeiras/') && !screen.expectMissing) continue;

  const context = await browser.newContext({
    viewport: { width, height: height || (width < 768 ? 844 : 900) },
    deviceScaleFactor: scale || (width < 768 ? 2 : 1),
    colorScheme: theme === 'dark' ? 'dark' : 'light',
    locale: 'pt-PT',
    timezoneId: 'Europe/Lisbon',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (IGNORED_CONSOLE.some((re) => re.test(text))) return;
    if (state === 'offline' && /Failed to load resource|net::ERR|fetch/i.test(text)) return;
    // Pedir uma cadeira que não existe devolve 406; é o que este ecrã testa.
    if (screen.expectMissing && /406/.test(text)) return;
    errors.push(text);
  });
  page.on('pageerror', (err) => errors.push(`exceção: ${err.message}`));

  await page.addInitScript(([t, c]) => {
    try {
      localStorage.setItem('theme', t);
      if (c) { localStorage.setItem('colorTheme', 'custom'); localStorage.setItem('customColorHex', c); }
    } catch { /* sem localStorage */ }
  }, [theme, custom]);

  const mock = await mockSupabase(page, {
    supabaseUrl: env.VITE_SUPABASE_URL,
    empty: state === 'empty',
    offline: state === 'offline',
    signedIn: screen.signedIn !== false,
  });
  if (screen.onboarding) mock.db.profiles[0].onboarding_completed = false;

  try {
    await page.goto(base + screen.path, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    if (screen.tab) {
      const tab = page.getByRole('tab', { name: screen.tab }).or(page.getByRole('button', { name: screen.tab })).first();
      await tab.click({ timeout: 5000 }).catch(() => errors.push(`separador ${screen.tab} não encontrado`));
    }
    for (const name of screen.click ?? []) {
      await page.getByRole('button', { name }).first().click({ timeout: 5000 }).catch(() => errors.push(`botão ${name} não encontrado`));
    }
    await page.waitForTimeout(700);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) errors.push(`transborda ${overflow}px na horizontal`);

    await page.screenshot({ path: path.join(outDir, `${screen.name}.png`), fullPage: width < 768 });
  } catch (err) {
    errors.push(`falhou: ${err.message.split('\n')[0]}`);
  }

  if (mock.unhandled.length) errors.push(`pedidos sem resposta simulada: ${[...new Set(mock.unhandled)].join(', ')}`);
  const unique = [...new Set(errors)];
  console.log(`${unique.length ? '✗' : '✓'} ${screen.name}`);
  for (const e of unique) console.log(`    ${e.slice(0, 300)}`);
  if (unique.length) problems.push(screen.name);
  await context.close();
}

await browser.close();
console.log(`\n${outDir}`);
if (problems.length) {
  console.log(`Com problemas: ${problems.join(', ')}`);
  process.exit(1);
}
