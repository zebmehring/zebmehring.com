# Editing the Impossible List

The editable data lives in `src/data/impossible/`. Astro builds the page at `/impossible-list/`. The original Markdown remains a historical source. To use the maintenance instructions if the skill is missing from Codex, prompt “Read and follow .agents/skills/impossible-list/SKILL.md”.

## Goal and collection records

- In `collections.json`, use one stable collection ID, a title, a category and the ID of a member with a photo as the cover. Array order controls browsing. Empty collections are suppressed.
- In `goals.json`, use a stable ID as the fragment slug, such as `#N028`. Reserve O001 through O115 for originals. Allocate new N numbers above N088 and check aliases and retired IDs first. Use a playful title, measurable description, collection ID, main or side tier, type and status. Status can be Open, In progress, Completed, Paused, Needs confirmation or Retired. Keep unpublished records outside the repository. The retired state is for filtering during migration.
- A singular goal is completed once. A progressive goal has ordered steps. A checklist records distinct items. A counter accumulates one unit. The collection is the browsing group, independent of type. An alias belongs inside its canonical goal, with its own ID, title, description and collection. Use related IDs for separate achievements that share context.
- Put historical completion dates on the original object or milestone, and final completion on the goal. Dates are YYYY, YYYY-MM or YYYY-MM-DD. Omit unknown dates. Optional fields include story, series, photo and evidence.
- An event uses the goal ID as its unique key. Set name, location, window and month (1–12 for the usual starting month or 0 for variable season). Only add next for a verified edition. Use editions for repeated attendances, including the first one. A celebration is counted once.

## Records and counting

In `progress.json` key each record by goal ID. Put the unit, ordered steps, reached step count or independent checked values, and optional events with labels and dates here. Use provisional for an uncertain threshold. Add new single-rep lifts with kg, bodyweight, approximate and date. Use current for a separate, explicitly supplied statement of present ability. The languages object maps each language to its achieved CEFR level. Keep each event unique. Derive counts from the inventory where available.

Use `inventory.json` for the shared geographic inventory, market cities and confirmed aggregate snapshots. Count UN members and observer states using UN M49 regions, including Türkiye, Cyprus and Armenia in Asia. Treat the UK as one country. Track Taiwan separately. Null means unknown. Keep stable country and city names. Deduplicate raw logs privately by event ID or distinct theatre title before replacing the published aggregate. Never add a new export to an overlapping old snapshot. Going RSVPs measure responses only.

## Images and source history

Completed goals can use an approved owner upload under `public/images/` with a site-relative photo path. Leave photo absent until an upload arrives. Keep the original milestone photograph available for expanded goals. For unfinished goals add a WebP in `src/assets/impossible/ID.webp` and the file name, author, Commons source, license and terms URL to `credits.json`. The detail links to the original and the license. Resized WebP versions and cover crops retain the indicated license. Strip location metadata and check the crop. Remove the old illustration and credit when a goal is completed.

Source mapping uses blob `10cda1d8bf238abf3cf361a2fe3efba62505b8e9` of `src/copy/impossible-list.md`. The first third-level heading maps to O001, the second to O002 and so on through O115. Each live original retains its criterion, image path and any historical date and evidence. Absent IDs stay in private history. Keep a full copy with the reason for retirement in private storage before removing a record. Retain the source Markdown and assets. The postbuild step omits unreferenced original goal photos from the generated site. Only serve the built output for review.

## Verification

Run `npm run test:impossible` and `npm run build`. The tests include fixture edits and launch totals. Update those totals only for intentional changes. Check the affected fragment and related links, keyboard operation, small screens and reduced motion. Check the generated output for stray private material before publication.
