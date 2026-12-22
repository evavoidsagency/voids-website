# Site pipeline

The marketing site is a set of **static HTML pages** in `public/site/` (Dutch) and `public/site/en/` (English),
styled by `public/site/kit.css` and wired by `public/site/kit.js` (header, footer, reveal effects, small widgets).
`next.config.ts` rewrites clean URLs to these files (`/talent` -> `public/site/talent.html`, `/en/talent` ->
`public/site/en/talent.html`, `/` -> `public/site/index.html`, `/en` -> `public/site/en/home.html`,
`/blog/<slug>` -> `public/site/blog/<slug>.html`). The forms and the jobboard talk to the API routes in `app/api/`.

The old React pages under `app/(nl)` and `app/en` are shadowed by those rewrites and are not served any more
(except `/portal`). They can be deleted once you are happy with the new site.

## Editing a page

1. **Dutch is the source.** Edit `public/site/<page>.html` (home is `public/site/index.html`).
2. **English is generated** from the Dutch page: `python3 scripts/site/run_tr.py`.
   Translations live in `pairs.json` (older strings) and `extra.json` (newer ones, add new pairs here:
   `"Dutch sentence": "English sentence"`). The script prints strings it could not translate; names, logos and
   a few attribute leftovers are expected, anything else needs a pair.
3. **Blog** comes from `lib/content/blog-posts.ts`: `node scripts/site/genblog.js nl` and `node scripts/site/genblog.js en`
   (writes `public/site/blog/<slug>` and `public/site/en/blog/<slug>`, the blog index and `blogmeta_*.json`).
   The site serves `<slug>.html`, so copy every generated `<slug>` file to `<slug>.html` before `finalize.py`.
   Internal links between posts (in-text links and "Ook interessant") come from `bloglinks.js`: when you write
   "ons artikel over …" / "our article on …" in a post, add that phrase to `REFS` there.
   A post keeps its own photo when `photo` points to `/photography/blog/`; otherwise it gets one from the shared pool.
4. **Finish with** `python3 scripts/site/finalize.py`: writes the static header, mobile menu and footer, title, meta description,
   canonical, hreflang, Open Graph, JSON-LD, links `mobile.css` last and puts a content-hash version on `kit.css` / `kit.js` into every page. Titles and descriptions come from `meta.json`
   (pages) and `blogmeta_*.json` (blog). Never edit the `<!--seo-->` block by hand.

Order: edit NL page -> `run_tr.py` -> (`genblog.js` if blog changed) -> `partners.py` -> `finalize.py`.
`partners.py` fills the impact partner blocks (Impact page and home) from `lib/content/partners.json`; see [`PARTNERS.md`](PARTNERS.md).

The map in the "Ons talent" section on the companies page is drawn by `talentmap.py` (cities are listed at the top). After changing a city, run it before `run_tr.py`.

**Intro text width:** the intro under a section heading (`.k-head`) always runs the full page width; this is set once, in `kit.css`.
Do not give it a `max-width` or `text-wrap:balance`, in `kit.css` or on a page: `finalize.py` stops when it finds one.

## Company forms and mails

All company forms mail contact@voids.agency via `lib/company-mail.ts`, with the same subject
(`Nieuwe aanvraag van {Bedrijf}: {Dienst} (via {Route})`) and Dienst and Route on top of the body.

| Form | API route | Dienst | Route |
| --- | --- | --- | --- |
| `/companies/community-jobboard#vacature` | `/api/vacancy-request` | Vacature delen | `jobboard-formulier` |
| `/companies/recruitment-selection#aanvraag` | `/api/recruitment-request` | Werving en selectie | `ws-formulier` |
| `/companies/partnerships#aanmelden` | `/api/partner-request` | Partnership | `partnerships-formulier` |
| `/about#contact` | `/api/contact` | chosen by the visitor | `?route=` in the link: `contact-header`, `contact-blog`, `overzicht-meer-info`; otherwise `contact-pagina` |

A new button to the general form needs its own `?route=` value, also in `ROUTES` in `app/api/contact/route.ts`.
Calendly links carry `utm_campaign` with the page they are on. The talent pool mails are separate (`/api/talent-signup`).

## Environment variables

| Variable | Used for |
| --- | --- |
| `RESEND_API_KEY` | Contact form, vacancy request, job application, notification mails. Also the fallback for the talent pool sign-up. |
| `NOTION_TOKEN` | Jobboard vacancies (`/api/vacancies`) and the talent pool ATS (`/api/talent-signup`). Notion integration token; share the "VOIDS Vacatures" and "ATS" pages with that integration. |
| `NOTION_VACANCIES_DATA_SOURCE_ID`, `NOTION_ATS_DATA_SOURCE_ID` | Optional. Defaults are in the route files. |
| `NEXT_PUBLIC_SITE_URL` | Optional. Origin for absolute links; defaults to the request origin. |

Without `NOTION_TOKEN` the jobboard shows its empty state and the talent pool sign-up mails everything (with the CV attached)
to contact@voids.agency instead of writing to Notion.

## Notion

- Jobboard: HOME BASE > 09. Website & Jobboard > "VOIDS Vacatures". Status `Live` puts a vacancy online (cached about 5 minutes).
- Curated vacancies (Soort `Gecureerd`, other companies' vacancies selected by VOIDS): follow [`CURATED_VACANCIES.md`](CURATED_VACANCIES.md); the opt-out mail is in [`CURATED_MAIL.md`](CURATED_MAIL.md). The API only shows them when all rules are met.
- ATS: 05. Operations > Talent > ATS > "ATS Kandidaten". Column "Career pager" tracks the manual career pager process.

## Header, menu, footer, mobile

The header (with the mobile menu) and the footer are written into every page by `finalize.py` (blocks between
`<!--k-header-->` and `<!--k-footer-->` comments), so they are real HTML, not injected by JavaScript. Edit their text and links in
`finalize.py` (`LABELS`, `nav_items`), not in the pages. The home page has its own header; `finalize.py` adds the burger, menu and footer
to it and links `chrome.css`. Mobile-only styling lives in `public/site/mobile.css` (always linked last, so it wins over page styles).

## FAQ at the end of a post

A block with `h2: "Veelgestelde vragen"` (EN: "Frequently asked questions") turns every following `p` that starts with a question (text up to the first "? ") into a FAQ item: the question is shown bold on its own line, and genblog adds FAQPage structured data for Google. Format: `{ h2: "Veelgestelde vragen", p: "Vraag? Antwoord." }`, then `{ p: "Vraag? Antwoord." }` per question.
