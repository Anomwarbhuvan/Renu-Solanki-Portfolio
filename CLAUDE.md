# Lettersbyteller

Personal storytelling portfolio and blog for Renu Solanki. Tagline: "Where letters create Magic!!"

- **Live repo:** `Anomwarbhuvan/Renu-Solanki-Portfolio` (GitHub)
- **Canonical local path:** `/Users/speargrowth/Desktop/Personal/lettersbyteller`
  (also reachable as `insideaimedia/lettersbyteller`, a symlink — same files, one source of truth)
- **Live site:** https://lettersbyteller.netlify.app
- **CMS:** https://lettersbyteller.netlify.app/admin/ — Decap CMS 3 + Netlify Identity
- **Hosting:** Netlify. Push to `main` triggers a build.

## Stack

Eleventy 3 (`@11ty/eleventy`) + Nunjucks, no framework.
Decap CMS (git-gateway) at `/admin` for non-technical publishing.

```
npm install
npm start      # eleventy --serve, local dev
npm run build  # eleventy -> _site/
```

## Design system — "letterhead"

The visual system comes from four handoff templates (lavender / lemon / ink,
Bricolage Grotesque + Instrument Serif + JetBrains Mono, 2px ink outlines, hard
offset shadows, butterflies). Source: `lettersbyteller-templates.zip` with
`DESIGN-HANDOFF.md`, which remains the reference for tokens and anatomy.

**Page markup carries inline styles**, ported verbatim from those templates so
the design stays pixel-faithful. `css/style.css` holds the tokens (`:root`
variables), shared animations, responsive rules, and the components the
templates don't inline — the article body and the contact form. When editing a
page, match the existing inline values; when adding something new, use the
tokens.

## Layout

```
.eleventy.js            filters + passthrough config
src/
  index.njk             home — "Dear reader" letter (permalink /)
  blog.njk              article archive (/blog/) — featured + tabs + load more
  category-page.njk     paginated over categories -> /blog/<slug>/
  skills.njk            "the walk" scroll page (/skills/)
  about.njk             bio, timeline, education (/about/)
  contact.njk           Netlify Forms page (/contact/) — not in the nav
  thank-you.njk         form redirect target
  _layouts/base.njk     nav + envelope footer + fonts + Identity widget
  _layouts/story.njk    single article
  _includes/cards.njk   articleCard / featuredCard macros
  _data/categories.json category registry + per-category cover colours
  _data/site.json       cardCovers toggle
  blogs/                21 posts as .md
  blogs/blogs.json      directory data: layout story.njk, tags ["blogs"]
  images/               post thumbnails, author photo, Amber logo
css/style.css  js/main.js  admin/   (passthrough as-is)
```

Output is `_site/` (gitignored). `css/`, `js/`, `admin/` sit at the repo root,
not under `src/` — they are passthrough-copied in `.eleventy.js`.

## Content model

Every post is `src/blogs/<slug>.md`. Front matter:

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD` |
| `category` | yes | must match a `slug` in `_data/categories.json` |
| `thumbnail` | yes | `/images/<file>` — public path, not `src/images` |
| `excerpt` | yes | 1–2 sentences, shown on cards |
| `subcategory` | no | only Tech and Fiction have any |
| `subtitle` | no | italic line under the title |
| `description` | no | SEO; overrides excerpt |
| `gradient`, `icon` | no | legacy, unused by the current design |

Posts are collected via the `blogs` tag. Filters in `.eleventy.js`:
`dateFormat`, `limit`, `filterByCategory`, `categoryLabel`, `subcategoryLabel`,
`getPrevStory`, `getNextStory`, plus `categoryMeta` (slug -> category object
with cover colours), `pad2`, `categoriesInUse` (tabs, counts) and `issueNo`
(a post's chronological rank, shown as "Nº 07").

## Card covers

`src/_data/site.json` -> `cardCovers`:

- `"colour"` (default) — flat per-category colour block with the category name
  in italic serif, exactly as the design templates specify.
- `"photo"` — the post's own `thumbnail` behind an ink scrim, same anatomy.

One value changes every card on `/blog/`, the category pages and the featured
card. Article pages always show the post's image regardless.

## Adding a category

Three places, or the CMS and the site disagree:
1. `src/_data/categories.json` — routing, nav, `/blog/<slug>/`, **and** the
   `cover` / `coverColor` / `tagBg` used by the cards.
2. `admin/config.yml` — the Category select options editors actually see.
3. Order in `categories.json` sets the tab order on `/blog/`.

## Gotchas

- `admin/config.yml` duplicates the category list by hand; it drifts easily.
- The Sub-category select uses empty-string values (`""`) as group headers
  (`— Tech —`, `— Fiction —`), so "no subcategory" and "header" are the same value.
- Tabs on `/blog/` only list categories that have at least one post
  (`categoriesInUse`), so empty categories never show an empty tab — but
  `/blog/<slug>/` pages are still generated for all 11 and show an empty state.
- Cards are rendered server-side; `js/main.js` only filters the DOM, so the
  archive still works without JavaScript (all 21 cards visible).
- The newest post appears twice in `/blog/` markup — once as the featured card,
  once as the first grid card. The JS hides the grid copy while "All" is active.
- Images are unoptimised: `src/images` is ~49 MB, several JPEGs over 3 MB
  (`casino.jpg` 7.9 MB, `mining.jpg` 6.6 MB). They ship full-size to visitors.
- `.git` is ~51 MB, largely those images in history.
