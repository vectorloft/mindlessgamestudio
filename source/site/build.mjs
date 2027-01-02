// Writes the game cards and search details into the home page, and sitemap.xml, from games/games.js.
// Run "node source/site/build.mjs" after changing games/games.js.
import {readFileSync as read, writeFileSync as write, existsSync} from 'node:fs';
import {SITE, STUDIO, GAMES, root, esc, json, studio, about, pageOf} from './search.mjs';
const at = path => new URL(path, root);
for (const g of GAMES) for (const file of [g.cover, g.share, `games/${g.folder}/index.html`])
  if (!existsSync(at(file))) throw new Error(`build.mjs: ${g.title} needs ${file}`);

// Keep these cards the same as the ones assets/site.js makes
const card = (g, i) => `    <article class="game" style="--cover-color:${g.color}">
      <a class="cover" href="games/${g.folder}/" tabindex="-1" aria-hidden="true"><img src="${g.cover}" alt="${esc(g.coverText || '')}" width="1400" height="1344" decoding="async"${i > 1 ? ' loading="lazy"' : ''}></a>
      <div class="info"><h3>${esc(g.title)}</h3><p class="line">${esc(g.line)}</p><p class="about">${esc(g.about)}</p>
      <div class="actions"><a class="play button" href="games/${g.folder}/" aria-label="Play ${esc(g.title)}">Play now<span aria-hidden="true">↗</span></a>${g.store ? `<a class="store-badge" href="${g.store}" aria-label="Download ${esc(g.title)} on the App Store"><img src="assets/download-on-the-app-store.svg" alt="Download on the App Store" width="141" height="47"></a>` : ''}</div></div>
    </article>`;
const details = json({'@context': 'https://schema.org', '@graph': [
  studio,
  {'@type': 'WebSite', '@id': SITE + '#website', name: STUDIO, url: SITE, inLanguage: 'en', publisher: {'@id': studio['@id']}},
  {'@type': 'ItemList', name: 'Games by ' + STUDIO, itemListElement: GAMES.map((g, i) => ({'@type': 'ListItem', position: i + 1, item: about(g)}))}
]});
let html = read(at('index.html'), 'utf8');
const fill = (name, text) => {
  const spot = new RegExp(`(<!-- ${name}:start[^\\n]*\\n)[\\s\\S]*?([ ]*<!-- ${name}:end -->)`);
  if (!spot.test(html)) throw new Error(`build.mjs: index.html has lost its ${name} markers`);
  html = html.replace(spot, (_, start, end) => start + text + '\n' + end);
};
fill('search', details);
fill('games', GAMES.map(card).join('\n'));
write(at('index.html'), html);

const pages = [SITE, ...GAMES.map(pageOf), SITE + 'support/', SITE + 'privacy/'];
write(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`index.html and sitemap.xml are ready, with ${GAMES.length} games`);
