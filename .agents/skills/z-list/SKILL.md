---
name: z-list
description: Add, edit, complete or archive The Z List (formerly Impossible List) goals, update records and milestones, maintain collections and festivals, and attach approved public evidence.
---

Read docs/z-list.md, docs/z-list-workflow.md, the latest src/data/z-list files and the current Git diff first. For proactive reviews, follow the evidence, opportunity, deduplication and approval rules in docs/z-list-workflow.md.

1. Match the request to a stable ID, including original titles, aliases and related milestones. Propose a new entry only for a genuinely distinct ambition. Use a playful title and a concise verb-led criterion. Keep the aspiration timeless and leave current access advice to trip planning. “More of this” describes taste.
2. Choose one collection and tier. Keep practical qualifications in Tools of the Trade. Give each language its own CEFR progression in Speaking in Tongues. Split unrelated skills into separate goals. Keep shared milestones within one goal. Preserve old fragment URLs as aliases. Count distinct festival names, cities and theatre titles once.
3. Use only supplied facts. Ask about material ambiguities. Keep unknown dates and values unknown, retain earlier events and evidence, and separate personal bests from current ability. Compute lifts from single reps and bodyweight on that date. Retain precision in the source data and state supplied figures plainly. Track form, apparatus and assistance.
4. Edit approved public fields and assets only. Preserve original IDs and history. Retire reversibly in private storage, removing the public record, cover use and exclusive media. Never commit raw exports, credentials, personal notes or unapproved photos. For completed goals accept only the owner's uploads. Remove the illustration and credit on completion even if no replacement is ready. For unfinished goals choose a CC0 or public domain photo with no credit requirement. Verify the license and keep the photo and source details locally.
5. Classify every new or repurposed collection in collections.json. Set sharedOutings to true for activities someone could join Zeb for and false for personal milestones. Decide per collection, even within an existing category. Follow the homepage invitation rules in docs/z-list.md.
6. After adding, moving, editing, completing, reopening or retiring goals, rebuild the homepage with the Z List. Verify affected IDs in the generated invitation pool and test their links. Completed and removed goals must disappear. Never maintain a separate list of invitations.
7. Check references, data, milestone consistency and media. Run npm run test:z-list and npm run build. Check the URL, filters, keyboard controls, mobile layout and motion preferences for affected views. Inspect the diff and generated files for privacy. Report changes, uncertainties, validation and branch or PR state. Obtain authorization before publishing, merging or deploying.

## Festival date rollover

On each Z List maintenance run, including proactive reviews, check festivals with dates that change by year, including festivals with completed goals. Use the festival's local calendar date. Keep the current edition through the last scheduled day, using the latest `end` or `start` in `event.dates`.

Once the edition has passed, verify the next edition's dates with the organizer or an authoritative calendar and replace the expired `event.dates` with the verified ranges. Record separate ranges for separate weekends and cite the source in the PR. If the next dates are unconfirmed, remove the expired `event.dates` so the usual window displays, and recheck during later maintenance runs. Festival scheduling updates apply only to `event.dates` and preserve completion and attendance history.

For Midsommar (O099), once 26 June 2027 has passed in Sweden, replace the 2027 range with the verified 2028 dates.

Example requests

- “Mark the Camino complete in June 2030, using this photo.”
- “Record a squat of 150 kg at 65 kg bodyweight in 2030 and keep my previous best.”
- “Rename my guitar goal without changing the link.”
- “Move my sailing qualification to Tools of the Trade.”
- “Archive this side quest and keep its evidence private.”
