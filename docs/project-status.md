# Project status

Updated 4 December 2026.

## Decisions

- Migrate zebmehring.com to static Astro on GitHub Pages, with the apex domain as the site's canonical URL.
- Keep domain registration and DNS management at Squarespace.
- Save redesign work on `astro-redesign`, based on `main`.
- Keep site deployment, GitHub Pages configuration, and DNS changes for Step 7.
- Keep migration exports and other private working data in the ignored `migration-private/` directory.
- Use npm with a committed lockfile and Astro 7.4.14.

## Completed stages

1. Inspected the connected cloud checkout and confirmed that its only tracked file was the original README. Preserved that file and checked the ignore rules before any migration data capture.
2. Scaffolded Astro with a minimal homepage, generated and installed the npm lockfile, and verified the static build. Astro generated `dist/index.html` with the expected heading and canonical URL.

## Tested commands

The Cloud environment used Node.js v24.22.3 and npm 11.19.1.

```sh
git switch -c astro-redesign
git check-ignore -- migration-private/export.xml .env.local credentials.json secrets/token.txt .npmrc signing.pem node_modules/astro/package.json .astro/types.d.ts dist/index.html

npm install --package-lock-only
npm ci
npm run build
test -s dist/index.html
rg -F '<h1>Zeb Mehring</h1>' dist/index.html
rg -F 'href="https://zebmehring.com/"' dist/index.html
```

Use `npm ci` and `npm run build` to reproduce the build from the committed lockfile.

## Blockers

- Local setup is complete. Saving the branch to GitHub is blocked by HTTP 403 from both the GitHub connector and the Cloud checkout's HTTPS push.

## Next action

Grant the ChatGPT Codex Connector access to `zebmehring/zebmehring.com`, then publish the working branch with `git push -u origin astro-redesign`. The next migration stage is to inventory existing site pages, media, and URLs for the redesign.
