// Astro copies public/ verbatim. Keep the original Markdown and its source
// paths intact, but omit superseded and retired images from the static site.
import { globSync, readFileSync, unlinkSync } from 'node:fs';

const source = readFileSync('src/copy/impossible-list.md', 'utf8');
const pages = globSync('dist/**/*.html').map(path => readFileSync(path, 'utf8')).join('\n');
if (!pages.includes('id="catalog"')) throw Error('Missing Impossible List output');
const originals = new Set(source.match(/\/images\/library\/[a-f0-9]{20}\.webp/g));
for (const path of originals) {
  if (!pages.includes(path)) unlinkSync('dist' + path);
}
