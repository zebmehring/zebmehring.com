# Homepage

The static banner blends New York on the left with London on the right using a soft diagonal fade. The name is centred in the responsive hero on all screen sizes.

## Hero photography

These locally hosted images are available under the [Pexels license](https://www.pexels.com/license/).

| File in `src/assets/home` | Photo | Photographer |
| --- | --- | --- |
| new-york.webp | [New York skyline at dusk](https://www.pexels.com/photo/scenic-view-of-city-during-evening-4053814/) | Ino Pascual |
| london.webp | [London at dusk](https://www.pexels.com/photo/london-city-at-dusk-15156229/) | ANA TINCA |

## Homepage structure

- `src/components/SiteRuntime.astro` sets up Astro's client router, shared local fonts and styles for the homepage and the inner layout. The shared grey accent lives in `src/styles/shared.css`.
- `src/components/SiteHeader.astro` persists across internal routes, with same-tab internal links, new-tab external links and an active page indicator. It stays at the top as you scroll. Its background is transparent at the top and darkens with a soft blur on scroll. HeaderMark.astro sets both initials in Cormorant Garamond with a network between them.
- `src/components/home/Hero.astro` renders the name and scroll link. The down arrow scrolls to the introduction without adding an #about fragment; the current scroll position is retained for reloads. `HeroMedia.astro` owns the photography, cropping and gradients.
- `src/copy/home.md` supplies the name, introduction and destinations shared by the navigation and four editorial rows. Project Z links to Instagram until it has a dedicated page.
- Homepage layout rules in `src/styles/home.css` are scoped to `html.homepage`. Component styles are scoped by Astro.

## Updating Life Lately

The three selected photographs live in `src/data/life-lately.json`. The site renders only this manifest and locally hosted WebP files; the historical `instagram.json` remains as an archive. There are no Instagram scripts or API calls in the browser.

See [Life Lately editorial workflow](life-lately.md) for private Instagram ingestion, visual review, selection, and tested publication.

## Z List invitations

The homepage builds its invitation pool from the public Z List. Classify each new collection with an explicit `sharedOutings` boolean using the [Z List editing guide](z-list.md#homepage-invitations). Open and in-progress singular goals in those collections are eligible. The first sentence of the description supplies the invitation. Personal prompts and invitations over 78 characters are skipped. A visitor gets one random choice per homepage visit. Rebuild after editing the list.

External HTTP(S) links use `externalLinkAttrs(href)` from `src/lib/navigation.mjs` (including Markdown links) to open securely in a new tab. Internal routes, local assets and fragments retain same-tab navigation.

The hero selects its MP4 during HTML parsing (rather than waiting for Astro page-load). The lifecycle controller adopts the existing request, pauses offscreen or in hidden tabs, and honors reduced motion. Mobile uses a silent 720×1280 fast-start H.264 encode, while desktop retains the original full-size encode. Keep the source version parameter in sync when replacing the mobile MP4.

On a fresh top-of-homepage navigation, the hero poster appears first. The header, name and controls fade in on first video playback or after a 1.2-second maximum wait; user interaction also releases the reveal immediately. Reduced-motion preferences and restored scroll positions skip the staged intro. Below-fold reveal observers initialize as soon as the page module executes.

Native responsive video sources preload during parsing. The immediate inline play() request starts the film without an autoplay attribute (iOS Low Power Mode forces native player controls on autoplay elements). The real poster remains visible until playback starts; if playback is denied or paused the video is transparent and the custom play button remains available. The decorative video never receives pointer input. To diagnose a device-specific playback issue, open /?hero-debug=1 and share the on-screen state (no telemetry is sent).
