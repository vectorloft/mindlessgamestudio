// What search engines and link previews read, made from games/games.js.
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
export const SITE = 'https://mindlessgamestudio.com/', STUDIO = 'Mindless Game Studio';
export const root = new URL('../../', import.meta.url);
const sandbox = {window: {}};
runInNewContext(read(new URL('games/games.js', root), 'utf8'), sandbox);
export const GAMES = sandbox.window.GAMES;
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const json = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
export const pageOf = g => `${SITE}games/${g.folder}/`;
export const studio = {'@type': 'Organization', '@id': SITE + '#studio', name: STUDIO, url: SITE, logo: SITE + 'assets/icon-512.png', email: 'info@mindlessgamestudio.com'};
export const about = g => ({
  '@type': ['VideoGame', 'WebApplication'], '@id': pageOf(g) + '#game', name: g.title, url: pageOf(g), description: g.search.description,
  image: [SITE + g.share, SITE + g.cover], applicationCategory: 'GameApplication', gamePlatform: g.store ? ['Web browser', 'iPhone'] : ['Web browser'],
  operatingSystem: 'Any', playMode: 'SinglePlayer', inLanguage: 'en', isAccessibleForFree: true,
  offers: {'@type': 'Offer', price: 0, priceCurrency: 'USD'}, publisher: {'@id': SITE + '#studio'}, ...(g.store && {sameAs: [g.store]})
});

// Adds the tags to a game's page. Only the website copy gets them, not the iPhone app.
export function forSearch(html, folder) {
  const g = GAMES.find(g => g.folder === folder);
  if (!g) throw new Error(`search.mjs: ${folder} is not in games/games.js`);
  if (!/<title>.*?<\/title>/.test(html)) throw new Error('search.mjs: no <title> in ' + folder);
  const {title, description} = g.search;
  return html.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${pageOf(g)}">
<meta property="og:site_name" content="${STUDIO}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(g.title)}">
<meta property="og:description" content="${esc(g.line)}">
<meta property="og:url" content="${pageOf(g)}">
<meta property="og:image" content="${SITE + g.share}">
<meta name="twitter:card" content="summary_large_image">
${json({'@context': 'https://schema.org', '@graph': [studio, about(g)]})}`);
}
