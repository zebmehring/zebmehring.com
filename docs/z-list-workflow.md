# Z List maintenance workflow

Use this workflow for explicit updates and periodic private reviews. `docs/z-list.md` governs the data, artwork, dates, and site behavior. The public website repository is the source of truth for published goals; conversations and connected sources are evidence, not the database.

## 1. Discover and reconcile

- Fetch current main's goals, progress, inventory, and collections. Match by ID, criterion, original title, aliases, related goals and festival name. Resolve synonyms against the live inventory (e.g. Gdańsk/Gdansk). Never create a duplicate to capture evidence of an existing goal.
- For a direct request, distinguish adding an ambition, completing a singular goal, recording a milestone, adding distinct checklist items, updating an aggregate, attaching a photo, and changing a criterion. For a review, consider recent first-person statements, attended calendar events only if corroborated, travel history, and available relevant personal photos or records. Use the existing private Instagram staging source only when accessible and relevant. A caption, booking, itinerary, search, invitation, or location alone does not establish attendance or completion. Do not fetch unrelated personal data.
- Prefer the authoritative source for each count: existing deduplicated travel/theatre/Project Z logs where available; measured results for sport; confirmed proficiency for languages. Do not extrapolate or double-count overlapping exports. Keep observations and candidate evidence private. A missing source means unknown, not zero.
- For each potential change, specify goal ID/title, exact criterion, current state, proposed change, date precision, what evidence supports it, and any uncertainty. For an inventory, specify only new distinct items and old/new counts. Do not publish private source excerpts or personal details.

## 2. Intelligent review

A review can include two short sections, only if actionable:
1. **Possible updates**: specific likely completions or progress not already recorded. Ask one grouped question for uncertain facts, including the missing date/measurement if material. Offer exact proposed changes so the owner can approve in one reply.
2. **Upcoming opportunities**: open goals relevant to an actual upcoming trip, nearby event, or verified booking/ticket window, prioritizing those needing action soon (usually within 90 days). Cross-check official event dates and availability; seasonal metadata is a lead, not a confirmed date. Distinguish travel plans from achievements. No generic recommendations, repeated reminders about completed goals, or speculative travel planning.

Deduplicate across current main, open update PRs and accessible prior review results. Suppress previously dismissed or already surfaced unchanged candidates, unless the owner requested a follow-up or there is material new evidence or an approaching deadline. Only notify on new actionable evidence/opportunities; do not send a periodic "nothing changed" message. If the necessary sources are unavailable, distinguish access failure from no changes. Never silently claim a review of inaccessible sources.

## 3. Approval and edits

A direct instruction to make a precisely specified update authorizes that edit, not unrelated changes. For proactive discoveries, request approval before changing public records, including new goals, revised criteria, completion, photos and evidence links. Never infer consent from silence. An approval should identify the exact proposed changes; confirm any remaining substantive ambiguity.

- Apply approved changes on a fresh narrow branch, re-reading the affected records against main to prevent stale or duplicate changes. Edit canonical records rather than generated output or the historical Markdown. Preserve ID, original source, aliases, previous milestones and evidence.
- For progressive/counter/checklist goals, update the appropriate progress or shared inventory record, then set goal status only when the criterion is actually satisfied. Keep early milestone dates in progress, final dates on the goal, and repeated festival editions in editions. Check applicable derived values and related goals. Do not backfill dates by guessing.
- Follow the artwork and credit removal requirements when completing a goal; no stock image on a completion. Do not use a personal image for publication without approval, and never publish raw logs, captions, private source material or signed URLs.
- Check current tests for launch totals and exact snapshot assertions. Adjust only expectations that intentionally change due to the approved edit, with an explanation in the PR; preserve unrelated assertions, historical facts, and invariant tests. Do not bypass tests or loosen checks merely to make CI pass.

## 4. Validate and publish

- Run `npm run test:z-list`, `npm run test:life-lately`, and `npm run build` (or verify the existing Build and publish website PR workflow runs them). Inspect the changed diff, the generated Z List and homepage invitation pool; verify intended goal anchors, status, progress, dates and image assets. Check privacy and prevent unrelated changes.
- Open a PR containing only approved changes and necessary validation updates. Summarize affected IDs, exact public changes, old/new progress, and test results, without exposing private evidence. Do not merge while checks are pending, failing, stale or absent. Obtain explicit publication authorization before merging unless the owner explicitly authorized that particular update through deployment.
- Merge with the verified head SHA; verify the main build and Pages deploy for the merge SHA, then the live /z-list/ and affected homepage invitation behavior where accessible. Report the PR, changes and deployment status honestly. Do not claim a deploy happened solely because a PR merged.
- If the change is already present, report no-op; do not open an empty PR. If CI or deployment is blocked, stop safely and report the blocker.

## Example

A recent conversation mentions Dresden Christmas markets. Compare against N037 and the actual inventory: Dresden is already present, so no change. A booking in a new city is not attendance. If the owner explicitly confirms attending the Christmas market in a city absent from the inventory, propose adding that canonical city once and recalculating the count. If the owner confirms a 30-second freestanding handstand, match O081, preserve the 10-second record, and add the new reached step using the supplied date only.
