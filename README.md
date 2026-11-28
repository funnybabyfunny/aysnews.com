# AYS News — static newsroom

AYS News (Awareness · Youth · Society) as a fully static site: React + Vite,
built by GitHub Actions and served by GitHub Pages at **https://aysnews.com**.
There is no server, database or admin panel. Content is plain files in this repo.

## Publish an article

1. (Optional) add the image to `public/uploads/`, e.g. `public/uploads/my-photo.jpg`.
2. Add `content/articles/<slug>.json` (the file name becomes the URL `/article/<slug>`):

```json
{
  "headline": "Required headline",
  "standfirst": "One-sentence intro shown under the headline.",
  "summary": "Short summary for cards, RSS and search engines.",
  "category": "world",
  "kicker": "TOPIC LABEL",
  "tags": ["Tag one", "Tag two"],
  "city": "GENEVA",
  "author": "AYS News Desk",
  "breaking": false,
  "image": { "url": "/uploads/my-photo.jpg", "caption": "Caption", "credit": "Credit (licence)" },
  "publishedAt": "2026-11-28T09:00:00Z",
  "body": ["First paragraph.", "Second paragraph."]
}
```

3. Commit to `main`. The workflow in `.github/workflows/deploy.yml` rebuilds and the
   story is live about a minute later.

Required fields: `headline`, `body`. `category` must be one of the site's categories
(`world`, `politics`, `business`, `technology`, `science`, `sport`, `culture` by default).
Set `"published": false` to keep a draft in the repo without publishing it.
To edit or remove a story, edit or delete its file.

## Site-wide content (optional)

`content/site/` may contain any of:

- `breaking.json` — `{ "active": true, "headline": "…", "link": "/article/<slug>" }` for the breaking ticker
- `settings.json` — site name, tagline, description, footer
- `about.json` — About page text
- `categories.json` — `[{ "slug": "world", "label": "World" }, …]`

Missing files fall back to the defaults in `seo/store.mjs`.

## What the build produces

`npm run build` runs `vite build`, then `scripts/build-static.mjs`, which writes:

- `/data/*.json` — the content the app reads in the browser
- one pre-rendered HTML page per route with title, description, canonical,
  Open Graph and JSON-LD (`/`, `/about`, `/topics/*`, `/article/*`)
- `sitemap.xml`, `news-sitemap.xml` (stories from the last 48 hours), `feed.xml` (RSS), `robots.txt`, `404.html`, `CNAME`
- IndexNow key file at the site root (`public/<key>.txt`, copied into `dist/`)
- `/standards` (editorial standards) and `/desk` (AYS News Desk byline page)
- per-article NewsArticle + BreadcrumbList JSON-LD, Open Graph and Twitter cards

## Local development

```bash
npm ci
npm run build      # full static build into dist/
npx vite preview   # serve dist/ at http://localhost:4173
```
