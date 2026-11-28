import { NextResponse } from "next/server";

// Reads the "VOIDS Vacatures" Notion database and returns the live vacancies
// for the jobboard. The Notion token stays on the server; the page only sees
// the JSON returned here. Set NOTION_TOKEN (and optionally
// NOTION_VACANCIES_DATA_SOURCE_ID) in the hosting environment.

const NOTION_VERSION = "2025-09-03";
const DEFAULT_DATA_SOURCE_ID = "467b3ab6-53ff-4fa2-8386-5cceb7cccf3f";
// Second Notion database: "Gecureerde bedrijven" (one row per company, holds the opt-out status).
const DEFAULT_COMPANIES_DATA_SOURCE_ID = "42651cb9-dbe2-8152-a6eb-000b37ae14ee";

type RichText = { plain_text: string }[];
type NotionProps = Record<string, any>;
type NotionPage = { id: string; created_time?: string; properties: NotionProps };

const text = (p: NotionProps, key: string) => ((p[key]?.rich_text ?? p[key]?.title ?? []) as RichText).map((t) => t.plain_text).join("").trim();
const select = (p: NotionProps, key: string) => (p[key]?.select?.name ?? "") as string;
const num = (p: NotionProps, key: string) => (typeof p[key]?.number === "number" ? (p[key].number as number) : null);
// "Bedrijf" is a plain text property (a select could not take new names through the API); old select rows still work.
const companyName = (p: NotionProps) => text(p, "Bedrijf") || select(p, "Bedrijf");
const lines = (value: string) => value.split("\n").map((l) => l.replace(/^[-•]\s*/, "").trim()).filter(Boolean);
const slug = (value: string) =>
  value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Curated vacancies (Soort = Gecureerd) are vacancies of other companies that VOIDS selects. They only go
// online when every rule of the curated procedure is met (see scripts/site/CURATED_VACANCIES.md):
//  - a source link (Bron-URL, https) to the company's own vacancy page and a Bron
//  - an own VOIDS text in "Over de rol" (never the company's text)
//  - the company (row in "Gecureerde bedrijven", matched on the name in Bedrijf) has been mailed (the
//    opt-out mail goes out the same day the vacancy goes online, so the site stays offline until the row
//    says Mail verstuurd), or said yes (Akkoord). The status is per company, so it covers later vacancies
//    of that company too. Bezwaar = offline and never again.
//  - "Laatst gecontroleerd" is no older than CURATED_MAX_AGE_DAYS, so a vacancy that is no longer checked
//    disappears from the site by itself
//  - it has been online for at most CURATED_MAX_ONLINE_DAYS (same as on Linktree: three weeks), counted
//    from "Online vanaf", or from the day the Notion row was created when that is empty
const CURATED_MAX_AGE_DAYS = 14;
const CURATED_MAX_ONLINE_DAYS = 21;
const CURATED_KIND = "Gecureerd";

const date = (p: NotionProps, key: string) => (p[key]?.date?.start as string | undefined)?.slice(0, 10) ?? "";
const daysBetween = (from: string, to: string) => Math.floor((Date.parse(to) - Date.parse(from)) / 864e5);

function httpsUrl(value: unknown) {
  if (typeof value !== "string") return "";
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

type CompanyState = { ok: boolean; why: string };

// Status of a company: Akkoord and Mail verstuurd = ok (they can object at any moment, then Bezwaar takes
// everything offline); everything else (no row, not mailed yet, Bezwaar) = not ok.
function companyState(p: NotionProps | undefined): CompanyState {
  if (!p) return { ok: false, why: "bedrijf staat niet in Gecureerde bedrijven" };
  const status = select(p, "Afstemming");
  if (status === "Bezwaar") return { ok: false, why: "het bedrijf heeft bezwaar gemaakt" };
  if (status === "Akkoord" || status === "Mail verstuurd") return { ok: true, why: "" };
  return { ok: false, why: "bedrijf is nog niet gemaild" };
}

function curatedProblem(page: NotionPage, today: string, company: CompanyState): string | null {
  const p = page.properties;
  if (!httpsUrl(p["Bron-URL"]?.url)) return "Bron-URL ontbreekt of is geen https-link";
  if (!select(p, "Bron")) return "Bron ontbreekt";
  if (!company.ok) return company.why;
  if (!text(p, "Over de rol")) return "eigen tekst (Over de rol) ontbreekt";
  const checked = date(p, "Laatst gecontroleerd");
  if (!checked) return "Laatst gecontroleerd ontbreekt";
  if (daysBetween(checked, today) > CURATED_MAX_AGE_DAYS) return `niet gecontroleerd in de laatste ${CURATED_MAX_AGE_DAYS} dagen`;
  const since = date(p, "Online vanaf") || (page.created_time ?? "").slice(0, 10);
  if (since && daysBetween(since, today) > CURATED_MAX_ONLINE_DAYS) return `al langer dan ${CURATED_MAX_ONLINE_DAYS} dagen online (maximaal 3 weken)`;
  return null;
}

const FORM_EN: Record<string, string> = { hybride: "hybrid", "op kantoor": "on site", remote: "remote" };

function placeLabel(city: string, form: string, lang: "nl" | "en") {
  if (!city && !form) return "";
  if (city === "Remote" || (!city && form === "Remote")) return "Remote";
  const f = form ? (lang === "en" ? FORM_EN[form.toLowerCase()] ?? form.toLowerCase() : form.toLowerCase()) : "";
  return [city, f].filter(Boolean).join(", ");
}

function toVacancy(page: NotionPage) {
  const p = page.properties;
  const titleNl = text(p, "Functietitel");
  const titleEn = text(p, "Title (EN)");
  const company = companyName(p);
  const type = select(p, "Type").toLowerCase();
  const city = select(p, "Stad");
  const form = select(p, "Werkvorm");
  const salMin = num(p, "Salaris min");
  const salMax = num(p, "Salaris max");
  const hMin = num(p, "Uren min");
  const hMax = num(p, "Uren max");
  // Soort "Gesponsord" = paid placement (applications go to the company's own link).
  const featured = select(p, "Soort") === "Gesponsord";
  const curated = select(p, "Soort") === CURATED_KIND;
  const sourceUrl = curated ? httpsUrl(p["Bron-URL"]?.url) : "";
  // For curated vacancies only facts and the own VOIDS text are shown: never the company's task and
  // requirement lists. The logo is shown like on Linktree (the mail tells the company); without a logo file in
  // public/logos the page falls back to the company's initial.
  const own = (list: string[]) => (curated ? [] : list);
  const from = p["Online vanaf"]?.date?.start as string | undefined;

  return {
    id: page.id,
    co: company,
    logo: slug(company),
    type,
    field: select(p, "Vakgebied"),
    h: [hMin ?? hMax ?? 0, hMax ?? hMin ?? 0],
    loc: city || form,
    lt: { nl: placeLabel(city, form, "nl"), en: placeLabel(city, form, "en") },
    sal: [salMin ?? salMax ?? 0, salMax ?? salMin ?? 0],
    hasSal: salMin !== null || salMax !== null,
    month: select(p, "Salaris per") === "Maand",
    own: !featured && !curated,
    push: featured,
    curated,
    sourceUrl,
    sourceHost: sourceUrl ? new URL(sourceUrl).hostname.replace(/^www\./, "") : "",
    checked: curated ? date(p, "Laatst gecontroleerd") : "",
    applyUrl: curated ? sourceUrl : featured ? (p["Sollicitatielink"]?.url as string | null) ?? "" : "",
    posted: from ?? "",
    t: { nl: titleNl, en: titleEn },
    about: { nl: text(p, "Over de rol"), en: text(p, "About the role (EN)") },
    tasks: { nl: own(lines(text(p, "Taken"))), en: own(lines(text(p, "Tasks (EN)"))) },
    want: { nl: own(lines(text(p, "Wij zoeken"))), en: own(lines(text(p, "We are looking for (EN)"))) },
    offer: { nl: own(lines(text(p, "Wij bieden"))), en: own(lines(text(p, "We offer (EN)"))) },
    // The English site only shows vacancies that have an English title.
    hasEn: titleEn.length > 0,
  };
}

async function fetchLivePages(token: string, dataSourceId: string) {
  const pages: NotionPage[] = [];
  let cursor: string | undefined;
  do {
    const res = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { property: "Status", select: { equals: "Live" } },
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
      }),
    });
    if (!res.ok) throw new Error(`Notion responded ${res.status}`);
    const json = await res.json();
    pages.push(...(json.results as NotionPage[]));
    cursor = json.has_more ? json.next_cursor : undefined;
  } while (cursor);
  return pages;
}

async function fetchCompanies(token: string, dataSourceId: string) {
  const map = new Map<string, CompanyState>();
  let cursor: string | undefined;
  do {
    const res = await fetch(`https://api.notion.com/v1/data_sources/${dataSourceId}/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION, "Content-Type": "application/json" },
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
    });
    if (!res.ok) throw new Error(`Notion responded ${res.status}`);
    const json = await res.json();
    for (const page of json.results as NotionPage[]) {
      const name = text(page.properties, "Bedrijf");
      if (name) map.set(slug(name), companyState(page.properties));
    }
    cursor = json.has_more ? json.next_cursor : undefined;
  } while (cursor);
  return map;
}

export async function GET() {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    return NextResponse.json({ configured: false, vacancies: [] });
  }

  try {
    const pages = await fetchLivePages(token, process.env.NOTION_VACANCIES_DATA_SOURCE_ID || DEFAULT_DATA_SOURCE_ID);
    const today = new Date().toISOString().slice(0, 10);
    // If the company list cannot be read, curated vacancies stay offline (fail closed); the rest still shows.
    let companies = new Map<string, CompanyState>();
    if (pages.some((page) => select(page.properties, "Soort") === CURATED_KIND)) {
      try {
        companies = await fetchCompanies(token, process.env.NOTION_COMPANIES_DATA_SOURCE_ID || DEFAULT_COMPANIES_DATA_SOURCE_ID);
      } catch (err) {
        console.error("Vacancies: could not read Gecureerde bedrijven, curated vacancies stay offline.", err);
      }
    }
    const vacancies = pages
      .filter((page) => {
        const from = page.properties["Online vanaf"]?.date?.start as string | undefined;
        const until = page.properties["Online tot"]?.date?.start as string | undefined;
        if (!((!from || from <= today) && (!until || until >= today))) return false;
        if (select(page.properties, "Soort") === CURATED_KIND) {
          const problem = curatedProblem(page, today, companies.get(slug(companyName(page.properties))) ?? companyState(undefined));
          if (problem) {
            console.warn(`Vacancies: curated vacancy "${text(page.properties, "Functietitel")}" not shown: ${problem}.`);
            return false;
          }
        }
        return true;
      })
      .map(toVacancy)
      .filter((v) => v.t.nl && v.co)
      .sort((a, b) => b.posted.localeCompare(a.posted));

    return NextResponse.json(
      { configured: true, vacancies },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" } },
    );
  } catch (err) {
    console.error("Vacancies: could not read Notion.", err);
    return NextResponse.json({ configured: true, error: true, vacancies: [] }, { status: 502 });
  }
}
