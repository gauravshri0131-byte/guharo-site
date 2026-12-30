# Guharo (`guharo.us`)

Project portfolio and Google Play support site for **Guharo**, hosted on **Cloudflare Workers Static Assets** at `https://guharo.us`.

## Routes

- `/` — Studio, featured project, and application catalog
- `/apps/` — Full project and applications index
- `/apps/<slug>/` — Project details with a GitHub link for public repositories
- `/support/` — Studio contact and links for app support, privacy, and data deletion
- `/privacy/` — Developer privacy policy (Google Play compliant)
- `/data-deletion/` — Data deletion & account erasure instructions (Google Play Data Safety URL)
- `/terms/` — Terms of Use
- `/apps/<slug>/privacy/` — Generated for Google Play app entries in `src/data/apps.json`

Edit `src/data/projects.json` to update portfolio entries. Add a `repository` URL only when the source is public. Keep store listings and app-specific privacy disclosures in `src/data/apps.json`.

## Adding a New Google Play App

1. Open `src/data/apps.json` (see `src/data/apps.example.json` for the complete object shape).
2. Add your app entry (`slug`, `name`, `tagline`, `description`, `packageId`, `playStoreUrl`, `dataSafety`, etc.).
3. Rebuild and verify locally:

```sh
npm run build
npm test
```

4. Deploy the updated `dist/` directory and `src/worker.js` to Cloudflare Workers (or ask Antigravity via the connected Cloudflare MCP to publish the update to `guharo.us`).

## Project Structure

- `src/data/site.json` — Brand, domain, and contact email configuration
- `src/data/projects.json` — Project descriptions, features, availability, and public source links
- `src/data/apps.json` — List of Google Play applications
- `src/static/` — Stylesheets, scripts, SVG assets, security `_headers`, `robots.txt`, and `manifest.webmanifest`
- `src/worker.js` — Cloudflare Worker handler for canonical `www` redirects and static asset serving
- `scripts/build.mjs` — Zero-dependency static site generator outputting to `dist/`
- `scripts/verify.mjs` — Automated HTML, accessibility, CSP, and link checks
