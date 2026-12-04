# Project status

Updated 4 December 2026.

## Decisions

- Migrate zebmehring.com to static Astro on GitHub Pages, with the apex domain as the site's canonical URL.
- Keep domain registration and DNS management at Squarespace.
- Save redesign work on `astro-redesign`, based on `main`.
- Keep site deployment, GitHub Pages configuration, and DNS changes for Step 7.
- Keep migration exports and other private working data in the ignored `migration-private/` directory.

## Completed stages

1. Inspected the connected cloud checkout and confirmed that its only tracked file was the original README. Preserved that file and added and checked the ignore rules before any migration data capture.

## Tested commands

```sh
git switch -c astro-redesign
git check-ignore -- migration-private/export.xml .env.local credentials.json secrets/token.txt .npmrc signing.pem node_modules/astro/package.json .astro/types.d.ts dist/index.html
```

## Blockers

None for local setup.

## Next action

Scaffold Astro, generate the npm lockfile, and verify the static starter build.
