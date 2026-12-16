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
- `src/components/SiteHeader.astro` persists across internal routes, with same-tab links and an active page indicator. It stays at the top as you scroll. Its background is transparent at the top and darkens with a soft blur on scroll. HeaderMark.astro sets both initials in Cormorant Garamond with a network between them.
- `src/components/home/Hero.astro` renders the name and scroll link. `HeroMedia.astro` owns the photography, cropping and gradients.
- `src/copy/home.md` supplies the name, introduction and destinations shared by the navigation and four editorial rows. Project Z links to Instagram until it has a dedicated page.
- Homepage layout rules in `src/styles/home.css` are scoped to `html.homepage`. Component styles are scoped by Astro.

## Updating Life Lately

The site uses a local archive. There is no live Instagram connection. Each image links to its original post.

1. Save new images under `public/images/library/`. The current images are 640 × 800 portraits.
2. Add the image paths, alt text and Instagram post URLs to `src/data/instagram.json`.
3. Choose three entries in the `gallery` array in `src/pages/index.astro` and update their captions and descriptive alt text. The gallery fits the whole image inside a 4:5 frame.
4. Rebuild the site to include the changes.

## Z List invitations

The homepage builds its invitation pool from the public Z List. Classify each new collection with an explicit `sharedOutings` boolean using the [Z List editing guide](z-list.md#homepage-invitations). Open and in-progress singular goals in those collections are eligible. The first sentence of the description supplies the invitation. Personal prompts and invitations over 78 characters are skipped. A visitor gets one random choice per homepage visit. Rebuild after editing the list.
