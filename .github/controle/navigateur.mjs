// Ouvre les pages dans un vrai navigateur, sur ordinateur et téléphone, contre le site construit localement.
// Échec : page en erreur, erreur JavaScript, image ou script du site introuvable, page plus large que l'écran.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(`${process.cwd()}/`)('playwright');
const site = JSON.parse(fs.readFileSync(new URL('site.json', import.meta.url), 'utf8'));
const base = process.env.BASE_URL ?? 'http://localhost:3000';
// Mise en forme venue de l'extérieur : utile. Le reste (statistiques, publicité) est coupé.
const allowed = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

for (let i = 0; ; i++) {
  try { await fetch(base); break; } catch { if (i >= 60) throw new Error('le site ne démarre pas'); await new Promise((r) => setTimeout(r, 500)); }
}

const browser = await chromium.launch();
const errors = new Set();
for (const [name, options] of [
  ['ordinateur', { viewport: { width: 1280, height: 800 } }],
  ['téléphone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
]) {
  const context = await browser.newContext({ ...options, locale: 'fr-FR' });
  await context.route((url) => url.origin !== base && !allowed.includes(url.hostname), (route) => route.abort());
  for (const p of site.pages) {
    const page = await context.newPage();
    const fail = (t) => errors.add(`${p} (${name}) : ${t}`);
    page.on('pageerror', (e) => fail(e.message.split('\n')[0]));
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().includes('/api/')) fail(`${r.status()} ${r.url().slice(base.length)}`); });
    try {
      await page.goto(base + p, { waitUntil: 'load', timeout: 30_000 });
      await page.waitForTimeout(500);
      const width = options.viewport.width;
      const overflow = (await page.evaluate(() => document.documentElement.scrollWidth)) - width;
      if (overflow > 1) {
        const culprit = await page.evaluate((w) => {
          const scrolls = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowX !== 'visible') return true; return false; };
          const e = [...document.querySelectorAll('body *')].filter((x) => x.getBoundingClientRect().right > w + 1 && !scrolls(x)).pop();
          return e ? `<${e.tagName.toLowerCase()} class="${e.getAttribute('class') ?? ''}"> ${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}` : 'élément inconnu';
        }, width);
        fail(`dépasse de l'écran de ${overflow} px : ${culprit}`);
      }
    } catch (e) { fail(e.message.split('\n')[0]); }
    await page.close();
  }
  await context.close();
}
await browser.close();
for (const e of errors) console.log(`- ${e}`);
console.log(`${site.pages.length} pages ouvertes sur 2 écrans, ${errors.size} problème(s)`);
process.exit(errors.size ? 1 : 0);
