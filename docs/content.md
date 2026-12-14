# Editing the static site

Edit Home, About and Achievement Library in `src/copy/`. For The Z List use `src/data/impossible/` and see `docs/impossible-list.md`; its introduction lives in `src/pages/impossible-list.astro`. Preserve completion dates and stable goal IDs. In `achievements.md` each entry contains section, title, organization, date label, detail and sort month (`YYYY-MM`). Use the end month for completed date ranges and the start month for open-ended roles. About uses level-two headings for sections and level-three headings for expandable Principles and Values. Update the public entries when the approved résumé changes. Keep personal contact details out of the entries. Replace the dated PDF only when the file is intended to represent that same edition.

Place public media under `public/images/` and reference it with a root-relative URL. The Instagram placeholder reads `src/data/instagram.json` with a local thumbnail, caption and Instagram permalink per entry. Home shows six entries and Photos shows the full selection. Automatic refresh requires an authorized account integration.

For a new public page, add its Astro route, metadata, navigation link and canonical path to `src/pages/sitemap.xml.ts`. Keep unpublished Markdown and its media in ignored `migration-private/`. The disposition of each captured URL is recorded in `migration-inventory/disposition.csv`.

Run `npm ci`, `npm run build` and `npm run preview`. GitHub Pages serves the generated dist directory at the custom domain root. The /home alias uses static HTML redirection. Removed paths use the custom 404 page. The original PDF remains downloadable at its existing URL because Pages cannot issue a server-side redirect for that file.
