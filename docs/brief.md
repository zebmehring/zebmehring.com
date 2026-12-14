# Personal site brief

Zeb’s public site introduces him as a Senior Software Engineer at Google DeepMind based in London. Rewrite the Home copy and About bio using the existing material as a factual starting point, retaining a personal voice and confirming outdated or unsupported claims. The Z List (formerly the Impossible List) remains public, including its Travel goals. Its approved name and introduction are recorded in `docs/copy.md`. Instagram is the contact channel.

## Content and design change plan

Updated 5 December 2026. This is the content and design plan. The items below are planned changes, not claims about completed implementation. They extend the existing brief; the captured content, current site and `docs/copy.md` are the starting point for the revisions.

### Content

- [ ] **DeepMind work and résumé:** Revamp the Achievement Library and résumé to cover all of Zeb’s Google DeepMind work, beyond the initial 2023 résumé. Collect the roles, dates, projects, responsibilities and accomplishments across his tenure; use confirmed outcomes and metrics where available. Keep the public library and revised résumé consistent, treating the dated 2023 résumé as a historical edition.
- [ ] **D&D project:** Add the D&D project to the Achievement Library, covering its purpose, Zeb’s contribution, substantive work and current status. Confirm the description and any links or outcomes before writing the entry.
- [ ] **Project Z:** Add a dedicated Project Z page or section with its own top-level navigation tab. Its purpose, scope, copy, supporting media and final URL still need to be established with Zeb.
- [ ] **Bio and Home copy:** Revamp and rewrite the About bio and Home page copy as a coherent introduction to Zeb today. Review the existing material for outdated facts, repetition and generic language, and retain the personal voice.
- [ ] **The Z List:** Audit and revamp the goals, categories, wording and presentation. The approved rebrand and introduction are in `docs/copy.md`. Identify completed, outdated, duplicate or no-longer-relevant goals and propose additions or revisions. Confirm status changes and removals with Zeb; preserve the original credit and historical completion dates unless he confirms a correction.

### Visual design and motion

- [ ] **Backgrounds and visual variety — exploration:** Consider background images or animations for plain, text-heavy sections, including areas that currently read as black text on white. Propose treatments for review within the agreed art direction; this is an exploration, not a requirement to add a background to every section.
- [ ] **Filtering throughout the site:** When a filter changes, animate excluded cards disappearing and the remaining cards floating up or moving smoothly into their new positions. Make returning cards enter smoothly when filters are relaxed or cleared, and use the same behavior wherever card filtering appears.
- [ ] **Dropdowns and long lists:** Add smooth opening and closing animations for dropdowns and expandable content, plus considered transitions while scrolling through large lists. Keep long lists easy to scan and navigate.
- [ ] **Home panels:** Add coordinated animations for the different Home page panels and their entrance or reveal as visitors move through the page.

Use the motion, readability and reduced-motion requirements in Art direction below. Keep this checklist open until the corresponding content or interaction has been reviewed and completed.

## Art direction

Use near-black graphite, pale steel type and a single bright specular edge against deep shadow. Use the original Squarespace typography throughout: Cormorant Garamond Medium for titles, Adobe Garamond Pro for prose and navigation, and Poppins for small labels. Use locally bundled EB Garamond when the original Adobe webfont is unavailable. Give a tightly cropped portrait most of the light on the opening screen. A narrow reflected slice of the image can disappear into a smoked-glass edge. Keep reading surfaces opaque, body text high contrast and mobile layouts single-column. Suggest the magician through lighting and partial reflections. Reserve glass for small surfaces such as the navigation.

Use short, interruptible transitions throughout the site. Give links and controls a 120 ms steel-edge highlight on interaction and newly opened detail text a 160 ms opacity transition. Show focus immediately. Under prefers-reduced-motion, apply the final state immediately. Use a still composition for reduced-motion preferences, visible keyboard focus in both modes, and user-initiated video playback. Generate static HTML, serve responsive images with dimensions, prioritize the first visible portrait and lazy-load the gallery.

## Achievement Library

Publish an interactive résumé at /achievement-library. Link it from the primary navigation and About. Show dated entries newest first, with the role or achievement and organization visible at a glance. Offer filters based on the sections actually present in the source. Use native expandable details for supporting accomplishments. Render all entries as static HTML, with filtering as a keyboard-accessible enhancement.

Use Zeb’s approved Drive file `Resume (2023).pdf` as the initial Achievement Library source. The captured copy of `/s/Resume-2023.pdf` has the same SHA-256 checksum and can seed the first build. The 2023 edition is a seed, not a limit on the library’s scope. Complete the DeepMind and D&D additions in the change plan above, then keep the designated résumé and public entries aligned. Treat open-ended dates in the 2023 edition as historical. Use Zeb’s confirmed Google DeepMind role and London location for current bio copy. At build time, read the designated source through a read-only integration, select public career fields, and generate the page. Keep the source document and credentials private. Rebuild after source changes and retain the last successful version if the import fails. Publish only supported details and preserve source wording for dates, titles and outcomes.

## Instagram

Use a public Photos gallery and a small Home selection with a direct profile link. Schedule a server-side refresh through an authorized Instagram integration, cache permitted media and regenerate static thumbnails and post links. Keep the last successful gallery on refresh failure. The profile link works independently. Account eligibility, authorization, permitted caching and credential renewal still need verification before automatic updates can go live. Keep credentials server-side.

## Publication and migration

Import Travel and Writing with their original slugs, chronology, text and associated media into private draft storage. Exclude those collections and their exclusive assets from deployment, public repository content, indexes, feeds, search, navigation and related-content links. Preserve draft-to-draft references privately. Check the generated output and request former URLs directly before launch. Use ordinary 404 responses for unpublished paths. Remove Contact and its entry points entirely. The planned public navigation is the name linking home, About, Achievement Library, Project Z and The Z List, with Photos and Instagram reachable from Home and the footer. The Project Z tab and its destination are planned additions.

## Route decisions

Paths cover both apex and www. Use www as the canonical host for published pages. Each draft retains the listed path privately for possible future publication.

| Existing path | Decision | Intended public URL or response |
|---|---|---|
| `/` | Revamp and rewrite copy | `/` |
| `/about` | Revamp and rewrite bio | `/about` |
| `/cart` | Remove | `410` |
| `/contact` | Remove | `410` |
| `/creative` | Retire alias, archive view or feed | `404` |
| `/european-christmas-markets` | Migrate as private draft | `404` |
| `/european-christmas-markets/cologne` | Migrate as private draft | `404` |
| `/european-christmas-markets/copenhagen` | Migrate as private draft | `404` |
| `/european-christmas-markets/helsinki` | Migrate as private draft | `404` |
| `/european-christmas-markets/london` | Migrate as private draft | `404` |
| `/european-christmas-markets/strasbourg` | Migrate as private draft | `404` |
| `/european-christmas-markets/vilnius` | Migrate as private draft | `404` |
| `/european-christmas-markets/zurich` | Migrate as private draft | `404` |
| `/european-christmas-markets?author=62c4567a7634003b8bb8b049` | Retire alias, archive view or feed | `404` |
| `/european-christmas-markets?format=rss` | Retire alias, archive view or feed | `404` |
| `/grand-european-tour` | Migrate as private draft | `404` |
| `/grand-european-tour/week-1` | Migrate as private draft | `404` |
| `/grand-european-tour/week-10` | Migrate as private draft | `404` |
| `/grand-european-tour/week-11` | Migrate as private draft | `404` |
| `/grand-european-tour/week-12` | Migrate as private draft | `404` |
| `/grand-european-tour/week-13` | Migrate as private draft | `404` |
| `/grand-european-tour/week-14` | Migrate as private draft | `404` |
| `/grand-european-tour/week-15` | Migrate as private draft | `404` |
| `/grand-european-tour/week-16` | Migrate as private draft | `404` |
| `/grand-european-tour/week-2` | Migrate as private draft | `404` |
| `/grand-european-tour/week-3` | Migrate as private draft | `404` |
| `/grand-european-tour/week-4` | Migrate as private draft | `404` |
| `/grand-european-tour/week-5` | Migrate as private draft | `404` |
| `/grand-european-tour/week-6` | Migrate as private draft | `404` |
| `/grand-european-tour/week-7` | Migrate as private draft | `404` |
| `/grand-european-tour/week-8` | Migrate as private draft | `404` |
| `/grand-european-tour/week-9` | Migrate as private draft | `404` |
| `/grand-european-tour?author=62c4567a7634003b8bb8b049` | Retire alias, archive view or feed | `404` |
| `/grand-european-tour?format=rss` | Retire alias, archive view or feed | `404` |
| `/home` | Redirect permanently | `/` |
| `/impossible-list` | Static redirect; preserve query strings and fragments | `/z-list/` |
| `/z-list` | Canonical public Z List page | `/z-list/` |
| `/photos` | Rewrite as Instagram gallery | `/photos` |
| `/tour` | Retire alias, archive view or feed | `404` |
| `/writing` | Migrate as private draft | `404` |
| `/writing/overshadowed-pt-1` | Migrate as private draft | `404` |
| `/writing/overshadowed-pt-2` | Migrate as private draft | `404` |
| `/writing?author=62c4567a7634003b8bb8b049` | Retire alias, archive view or feed | `404` |
| `/writing?format=rss` | Retire alias, archive view or feed | `404` |

Leave the proposed /travel hub unpublished. Proposed legacy redirect at launch: /s/Resume-2023.pdf → /achievement-library (301). Retain the original PDF in the migration backup.
