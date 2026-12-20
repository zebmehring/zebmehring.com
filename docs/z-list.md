# Editing The Z List

The Z List is the public name of the former Impossible List. Use `/z-list/` as the canonical route and preserve the legacy `/impossible-list/` redirect, IDs and historical records. The approved introductory copy lives in `docs/copy.md` and `src/pages/z-list.astro`.

The editable data lives in `src/data/z-list/`. Astro builds the page at `/z-list/`. The original Markdown remains a historical source. To use the maintenance instructions if the skill is missing from Codex, prompt “Read and follow .agents/skills/z-list/SKILL.md”.

## Goal and collection records

- In `collections.json`, use one stable collection ID, a title, a category and the ID of a member with a photo as the cover. Categories, collections and goals sort alphabetically, ignoring an initial “The”. The optional newest and in-progress sorts apply at all three levels, with alphabetical ties. The timeline and goal histories use newest first. The festival calendar runs January through December, then variable season. Entries sort by start day within each month, with alphabetical ties and undated entries at the end of the month. Empty collections are suppressed.
- In `goals.json`, use a stable ID as the fragment slug, such as `#N028`. Reserve O001 through O115 for originals. Allocate new N numbers above N231 and check aliases and retired IDs first. Use a playful title, measurable description, collection ID, main or side tier, type and status. Status can be Open, In progress, Completed, Paused, Needs confirmation or Retired. Keep unpublished records outside the repository. The retired state is for filtering during migration.
- A singular goal is completed once. A progressive goal has ordered steps. A checklist records distinct items. A counter accumulates one unit. The collection is the browsing group, independent of type. An alias belongs inside its canonical goal, with its own ID, title, description and collection. Aliases support search and old fragments. Keep shared milestones in one place without separate linked cards.
- Put historical completion dates on the original object or milestone, and final completion on the goal. Dates are YYYY, YYYY-MM or YYYY-MM-DD. Omit unknown dates. Optional fields include story, series, photo and evidence.
- An event uses the goal ID as its unique key. Set name, location, the usual date window and month (1–12 for the usual starting month or 0 for variable season). Set day when the window has a known usual start day. For verified dates, use a dates array with ISO start and optional inclusive end for each date or range. Record separate ranges for separate weekends. The calendar uses upcoming dates through their end day, then shows the usual window on the next build. Use editions for repeated attendances, including the first one. A celebration is counted once.

## Homepage invitations

Classify every collection when you create it or change its purpose. In `collections.json`, set the boolean `sharedOutings` on the collection itself. Its parent category does not determine eligibility.

- Use `true` for experiences someone could join Zeb for, such as a festival, dance or hike.
- Use `false` for individual achievements such as degrees, personal bests or professional milestones. For mixed collections, consider whether offering the singular goals as public invitations makes sense.

Edit the canonical goal once. The build generates the homepage pool from the same public records as the Z List. Both main and side quests qualify if they are `singular`, are `Open` or `In progress`, and belong to a collection with `sharedOutings: true`. Write a short, verb-led first sentence that reads naturally as an invitation. The generator skips personal wording and invitations longer than 78 characters.

After any change to a goal or collection, run the verification steps below and rebuild both pages together. Inspect the full pool with this command from the repository root. Loading the homepage shows only one random choice.

```sh
node --input-type=module -e "import { publicLibrary } from './src/lib/z-list/library.mjs'; import { footerInvitations } from './src/lib/z-list/invitations.mjs'; console.table(footerInvitations(publicLibrary()))"
```

Check new and reopened goals for inclusion when eligible. For edits and moves, verify the wording and eligibility in the destination collection. Check that completed, paused, unconfirmed, retired and removed goals are absent. Test that affected links open the correct goal by its stable ID. Include the rebuilt homepage in the next authorised deployment, even for a status-only change.

## Records and counting

In `progress.json` key each record by goal ID. Put the unit, ordered steps, reached step count or independent checked values, and optional events with labels and dates here. Add new single-rep lifts with kg, bodyweight, approximate and date. Keep the approximate flag in the data. Display supplied measurements directly and count the thresholds they clear. Use current for a separate, explicitly supplied statement of present ability. The languages object maps each language to its achieved CEFR level. Keep each event unique. Derive counts from the inventory where available.

Use `inventory.json` for the shared geographic inventory, market cities and confirmed aggregate snapshots. Count 197 countries, including Taiwan in Asia and Kosovo and Cyprus in Europe. The UK counts once. Northern Cyprus is unvisited and included within Cyprus. French Guiana is labeled separately as French territory. Null means unknown. Keep stable country and city names. Deduplicate raw logs privately by event ID or distinct theatre title before replacing the published aggregate. Never add a new export to an overlapping old snapshot. Going RSVPs measure responses only.

## Maps and progress

The maps share one lazy-loaded atlas in `maps/atlas.json`. Its public domain [Natural Earth 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/) country and US state polygons were simplified as contiguous coverages (0.045° and 0.023°) to keep borders aligned. State coastlines match the country outline. Subtract the Natural Earth 1:50m physical lakes layer from both coverages after matching shorelines and before projecting. Round and join projected boundaries together, then build each outline from those shared edges. Administrative boundaries include offshore waters. Western Sahara is shown separately up to the northern territorial border. Land outside the active 197-country or 50-state inventory is gray and contributes no progress. The atlas stores paths, marker positions and areas by name, plus the active names and initial viewport for each map. All views use the same north-up cylindrical projection in thousandths of degrees, with y = −asinh(tan(0.55φ))/0.55 converted from radians. Regional views wrap across the date line. Update visits in inventory.json.

Use one checklist per skill with independent checked values for each arm, split or dance style. Only final completions appear on the timeline and in date filters and sorts. Sequential tracks use reached counts. Numeric bars use the recorded count, best ratio or highest achieved numeric step against the final target. A numeric goal with no achieved step displays an empty bar labeled with its target. Explicitly unknown counts have no bar.

## Images and source history

Completed goals can use an approved owner upload under `public/images/` with a site-relative photo path. Leave photo absent until an upload arrives. Link personal thumbnails to the original photo. Other goals use a collection motif or a star for side quests. Only maps expand. A goal can set art to the ID of an existing licensed background. Remove that reference on completion. For unfinished goals add a WebP in `src/assets/z-list/ID.webp` and the file name, author, Commons source, license and terms URL to `credits.json`. Use only CC0 or public domain photographs that require no attribution. Keep source records in the repository and omit inline credits. Strip location metadata and check the crop. Remove the old illustration and credit when a goal is completed.

Source mapping uses blob `10cda1d8bf238abf3cf361a2fe3efba62505b8e9` of `src/copy/z-list.md`. The first third-level heading maps to O001, the second to O002 and so on through O115. Each live original retains its criterion, image path and any historical date and evidence. Absent IDs stay in private history. Keep a full copy with the reason for retirement in private storage before removing a record. Retain the source Markdown and assets. The postbuild step omits unreferenced original goal photos from the generated site. Only serve the built output for review.

## Verification

Run `npm run test:z-list` and `npm run build`. The tests include fixture edits and launch totals. Update those totals only for intentional changes. Check the affected fragment and any aliases, keyboard operation, small screens and reduced motion. Check the generated output for stray private material before publication.

### Photo selection

Use an explicit `cardPhoto` for representative photos taken on another date. It overrides the goal card, festival and associated collection image without changing timeline events. Otherwise use the completion photo first, then the most recent photographed progress event, then a dated original. Set the optional photo on the matching event in progress.json. A timeline row only uses its own event photo or a matching dated photo. Choose a personal collection cover where possible. In focus.json each goal ID maps to an array of vertical object positions in percent. The first is for thin timeline strips. An optional second value frames the taller cards and thumbnails. Missing positions default to center.

Use `photo` on a lift to illustrate that record. For a playable goal, set `video` to /videos/ID.mp4. The personal image is the poster.
