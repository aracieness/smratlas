# SMR Atlas

Global small modular reactor intelligence platform for **smratlas.com**: projects, designs, companies, countries, policy, licensing, agreements, history, news and open data.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, MapLibre GL and d3-geo.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build (≈1,700 static pages) and server |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run check:data` | Validates every data record, image licence and the news archive |
| `npm run import:smrmap` | Rebuilds `src/data/generated/smrmap.json` from the SMRMap snapshot in `data-sources/smrmap/` |
| `npm run news:sync` | Pulls the World Nuclear News RSS feed into the news archive |

## Data

- **Typed data layer:** `src/types/smr.ts` (schemas), `src/data/` (records), `src/lib/data.ts` (queries). Designed to move to Supabase/PostgreSQL later without changing pages.
- **SMRMap import:** projects, designs, organisations, developments, licensing actions, policies, programmes and sources from the [SMRMap](https://smrmap.com/) dataset (CC BY 4.0), merged with curated Atlas records. Attribution and upstream notices: `/downloads#license`.
- **Unknown values** are shown as "Not recorded", never estimated. Plant capacity totals only add plant- or unit-scope values; module ratings are never multiplied.
- **Backups** of the data folder are in `backups/`.

## News pipeline

- `src/lib/news-core.ts`: RSS parsing, SMR relevance scoring, tagging, de-duplication (pure functions).
- `src/lib/news-build.ts`: builds the tag lexicon from the dataset.
- `src/lib/news.ts`: runtime layer, re-reads the feed at most hourly (`"use cache"` + `cacheLife("hours")`) and merges it with the archive.
- `scripts/sync-news.ts` + `.github/workflows/news-sync.yml`: every 3 hours, appends new SMR articles to `src/data/news/wnn-archive.json` and commits it.
- **Content policy:** only title, link, date, section and image URL + credit are stored. Summaries are original. The publisher's full text is never stored (enforced by `check:data`).
- **Summaries:** set the `ANTHROPIC_API_KEY` repository secret to have Claude write 2–3 sentence summaries (rejected if they copy 8+ consecutive words from the source). Without it, a template summary built from the tags is used.

## Images

Design images live in `public/images/designs/<design>/` and are listed in `src/data/design-images.json` with author, licence, source URL and retrieval date. Only public-domain, CC0, CC BY and CC BY-SA files that were checked by eye against the named design are accepted. Vendor press images are not copied. Credits are shown under each image and at `/sources#image-credits`.

## Deployment

Any Node host that runs `next start` (e.g. Vercel). The news page revalidates hourly on the server. For the scheduled archive sync, push the repository to GitHub and enable Actions with write permission.

## Licence

Data: CC BY 4.0 (see `/downloads#license` for upstream notices). Linked articles, documents and images belong to their publishers and credited owners.
