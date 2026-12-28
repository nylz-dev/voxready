// Contrôle du vrai site : pages principales, articles déjà parus, plan du site.
// Écrit la liste des pannes dans pannes.md et sort en erreur s'il y en a.
import fs from 'node:fs';
import path from 'node:path';

const site = JSON.parse(fs.readFileSync(new URL('site.json', import.meta.url), 'utf8'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

const articles = !site.blog ? [] : fs.readdirSync(site.blog).filter((f) => f.endsWith('.md')).filter((f) => {
  const date = fs.readFileSync(path.join(site.blog, f), 'utf8').match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
  return date && date <= today;
}).map((f) => `/blog/${f.slice(0, -3)}`);

const get = async (p) => {
  const res = await fetch(site.url + p, { headers: { 'User-Agent': 'Mozilla/5.0 (controle-site)' }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`réponse ${res.status}`);
  return res.text();
};
const checkPage = async (p) => {
  if (!/<title[^>]*>[^<]+<\/title>/i.test(await get(p))) throw new Error('page sans titre');
};
const checkSitemap = async () => {
  const xml = await get('/sitemap.xml');
  const missing = articles.filter((a) => !xml.includes(`${a}<`) && !xml.includes(`${a}/<`));
  if (missing.length) throw new Error(`article(s) absent(s) : ${missing.join(', ')}`);
};

let todo = [...new Set([...site.pages, ...articles])].map((p) => ({ p, run: () => checkPage(p) }));
if (site.sitemap !== false) todo.push({ p: '/sitemap.xml', run: checkSitemap });
const total = todo.length;

// Trois essais espacés : une coupure de quelques secondes n'est pas une panne,
// et un article du jour n'apparaît qu'à la deuxième visite (page gardée en mémoire).
for (let attempt = 1; attempt <= 3 && todo.length; attempt++) {
  if (attempt > 1) await new Promise((r) => setTimeout(r, 30_000));
  const failed = [];
  const queue = [...todo];
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let t; (t = queue.shift());) {
      try { await t.run(); } catch (e) { failed.push({ ...t, why: e.cause?.code ?? e.message }); }
    }
  }));
  todo = failed;
}

const report = todo.map((t) => `- ${site.url}${t.p} : ${t.why}`).join('\n');
if (report) fs.writeFileSync('pannes.md', `${report}\n`);
console.log(report || 'Aucune panne');
console.log(`${total} adresses contrôlées, ${todo.length} en panne`);
process.exit(todo.length ? 1 : 0);
