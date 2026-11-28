# Article file formats (stable)

The auto-publisher must keep these shapes and paths. Paths are relative to each repo root.

## AYS News (`funnybabyfunny/aysnews.com`)

- **Path:** `content/articles/<slug>.json`
- **Images:** `public/uploads/<file>` (referenced as `/uploads/<file>`)
- **Publish:** add or edit the JSON, commit to `main`. GitHub Actions runs `npm run build` (Vite + `scripts/build-static.mjs`) and deploys Pages.
- **Fields:** see `aysnews/README.md`. Required: `headline`, `body` (array of paragraphs). Optional: `standfirst`, `summary`, `category`, `kicker`, `tags`, `city`, `author` (use `AYS News Desk` for desk-written pieces), `authorRole`, `breaking`, `image: { url, caption, credit }`, `publishedAt`, `published` (set `false` to hold a draft).
- **Do not** rename `content/articles/` or change the JSON field names.

## Neural Daily News (`funnybabyfunny/neuraldailynews.com`)

- **Path:** objects in `assets/js/content.js` (`window.AYS.GENERATED_ARTICLES`). Seed stories in `assets/js/data.js` (`SEED` / `SEED_ARTICLES`) use the same shape and should be left alone unless a seed is being edited.
- **Images:** optional `imageUrl` (e.g. `assets/img/photos/wafer.jpg` or a new file under `assets/img/`). If omitted, a category photograph is used.
- **Publish:** append the object, commit to `main`. The workflow runs `node build.js` and deploys Pages.
- **Fields:** see `neuraldailynews/README.md`. Required: `slug`, `title`, `category`, `dateISO`, `body`. Desk-written pieces use `author: "Neural Daily Staff"`.
- **Do not** rename `assets/js/data.js` or `assets/js/content.js`, or change required field names.

`author` bylines must not include personal data about private individuals at the company. Use the desk bylines above, or the established correspondent names already in the story files.
