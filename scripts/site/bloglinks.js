/* Internal links between blog posts (SEO + reading flow). Used by genblog.js.
 *
 * 1. REFS: "ons artikel over <topic>" / "our article on <topic>" in the body text. The <topic> becomes a link.
 *    Add a pair here when you write a new reference in lib/content/blog-posts.ts.
 * 2. KEYWORDS: the first mention of a key term in a paragraph or list item links to the post about it.
 *    At most MAX_KW keyword links per article, each target once per article, never to the article itself.
 *    When an article has more matches than MAX_KW, posts with the fewest inbound links so far win.
 *    An optional third value ("talent" or "bedrijf") limits a keyword to articles for that audience.
 * 3. related(): "Ook interessant" picks posts this article links to, posts that link here,
 *    posts with the same tag, then the same audience.
 */
const MAX_KW = 5;

const REFS = {
  nl: [
    ["studiefinanciering en werken", "studiefinanciering-en-werken-combineren"],
    ["werken als internationale student", "internationale-student-werken-nederland"],
    ["een matchprofiel dat opvalt", "matchprofiel-dat-opvalt"],
    ["werkstudent, stagiair of starter", "werkstudent-stagiair-of-starter"],
    ["de kosten van een werkstudent tegenover een starter", "kosten-werkstudent-vs-starter"],
    ["het minimumloon voor werkstudenten", "minimumloon-werkstudent-2026"],
    ["het minimumloon", "minimumloon-werkstudent-2026"],
    ["wat een werkstudent gemiddeld verdient", "wat-verdient-een-werkstudent-gemiddeld"],
    ["de motivatiebrief", "motivatiebrief-werkstudent"],
    ["werkstudent worden zonder ervaring", "werkstudent-worden-zonder-ervaring"],
    ["zzp of werkstudent", "zzp-of-werkstudent"],
    ["werving en selectie, uitzenden of zelf werven", "werving-selectie-uitzendbureau-of-zelf-werven"],
    ["werkstudent bij een startup of een corporate", "werkstudent-startup-of-corporate"],
    ["werkstudent aannemen", "werkstudent-aannemen-checklist-werkgever"],
    ["welke vragen een werkgever mag stellen", "sollicitatiegesprek-welke-vragen-mag-een-werkgever-stellen"],
    ["sollicitatiegesprekken", "sollicitatiegesprek-welke-vragen-mag-een-werkgever-stellen"],
    ["waarom werken met werkstudenten", "waarom-werken-met-werkstudenten"],
    ["tentamenweken", "tentamenweek-vrij-van-werk-werkstudent"],
    ["selecteren op potentie", "selecteren-op-potentie"],
    ["reiskosten voor werkstudenten", "reiskostenvergoeding-werkstudent"],
    ["red flags bij een jobaanbod", "red-flags-bij-een-jobaanbod"],
    ["een werkstudent onboarden in de eerste maand", "werkstudent-onboarden-eerste-maand"],
    ["onboarding", "werkstudent-onboarden-eerste-maand"],
    ["nepvacatures", "nepvacature-herkennen-signalen"],
    ["loontransparantie", "salaris-in-vacature-loontransparantie-richtlijn"],
    ["loonheffingskorting en de eerste baan", "loonheffingskorting-student-eerste-baan"],
    ["junior instroom die blijft", "junior-instroom-die-blijft-plakken"],
    ["een werkstudent aansturen", "werkstudent-aansturen-planning"],
    ["een vacaturetekst die junior talent aanspreekt", "vacaturetekst-die-junior-talent-aanspreekt"],
    ["een recruitmentpartner voor werkstudenten kiezen", "recruitmentbureau-werkstudenten-kiezen"],
    ["een eerlijk uurtarief voor werkstudenten", "eerlijk-uurtarief-werkstudent"],
    ["diversiteit in junior recruitment", "diversiteit-in-junior-recruitment"],
    ["de stagevergoeding", "stagevergoeding-wat-geldt-er-wettelijk"],
    ["een nulurencontract of werkstudentcontract", "nulurencontract-vs-werkstudentcontract"],
    ["werken als werkstudent in Amsterdam", "werkstudent-amsterdam"],
    ["werkstudenten werven in Amsterdam", "werkstudenten-werven-amsterdam"],
    ["werken als werkstudent in Rotterdam", "werkstudent-rotterdam"],
    ["werkstudenten werven in Rotterdam", "werkstudenten-werven-rotterdam"],
    ["werken als werkstudent in Utrecht", "werkstudent-utrecht"],
    ["werkstudenten werven in Utrecht", "werkstudenten-werven-utrecht"],
    ["werken als werkstudent in Den Haag", "werkstudent-den-haag"],
    ["werkstudenten werven in Den Haag", "werkstudenten-werven-den-haag"],
    ["werken als werkstudent in Leiden", "werkstudent-leiden"],
    ["werkstudenten werven in Leiden", "werkstudenten-werven-leiden"],
    ["werken als werkstudent in Delft", "werkstudent-delft"],
    ["werkstudenten werven in Delft", "werkstudenten-werven-delft"],
    ["werken als werkstudent in Haarlem", "werkstudent-haarlem"],
    ["werkstudenten werven in Haarlem", "werkstudenten-werven-haarlem"],
  ],
  en: [
    ["student finance and working", "studiefinanciering-en-werken-combineren"],
    ["working as an international student", "internationale-student-werken-nederland"],
    ["a match profile that stands out", "matchprofiel-dat-opvalt"],
    ["working student, intern or starter", "werkstudent-stagiair-of-starter"],
    ["the cost of a working student compared with a starter", "kosten-werkstudent-vs-starter"],
    ["the minimum wage for working students", "minimumloon-werkstudent-2026"],
    ["the minimum wage", "minimumloon-werkstudent-2026"],
    ["what a working student earns on average", "wat-verdient-een-werkstudent-gemiddeld"],
    ["the cover letter", "motivatiebrief-werkstudent"],
    ["becoming a working student without experience", "werkstudent-worden-zonder-ervaring"],
    ["freelance or working student", "zzp-of-werkstudent"],
    ["recruitment, temporary agency work or hiring yourself", "werving-selectie-uitzendbureau-of-zelf-werven"],
    ["recruitment and selection, temp agencies or hiring yourself", "werving-selectie-uitzendbureau-of-zelf-werven"],
    ["being a working student at a startup or a corporate", "werkstudent-startup-of-corporate"],
    ["hiring a working student", "werkstudent-aannemen-checklist-werkgever"],
    ["which questions an employer may ask", "sollicitatiegesprek-welke-vragen-mag-een-werkgever-stellen"],
    ["job interviews", "sollicitatiegesprek-welke-vragen-mag-een-werkgever-stellen"],
    ["why work with working students", "waarom-werken-met-werkstudenten"],
    ["exam weeks", "tentamenweek-vrij-van-werk-werkstudent"],
    ["selecting for potential", "selecteren-op-potentie"],
    ["travel expenses for working students", "reiskostenvergoeding-werkstudent"],
    ["red flags in a job offer", "red-flags-bij-een-jobaanbod"],
    ["onboarding a working student in the first month", "werkstudent-onboarden-eerste-maand"],
    ["onboarding", "werkstudent-onboarden-eerste-maand"],
    ["fake job ads", "nepvacature-herkennen-signalen"],
    ["pay transparency", "salaris-in-vacature-loontransparantie-richtlijn"],
    ["the payroll tax credit and your first job", "loonheffingskorting-student-eerste-baan"],
    ["junior intake that sticks", "junior-instroom-die-blijft-plakken"],
    ["managing a working student", "werkstudent-aansturen-planning"],
    ["a vacancy text that appeals to junior talent", "vacaturetekst-die-junior-talent-aanspreekt"],
    ["choosing a recruitment partner for working students", "recruitmentbureau-werkstudenten-kiezen"],
    ["a fair hourly rate for working students", "eerlijk-uurtarief-werkstudent"],
    ["diversity in junior recruitment", "diversiteit-in-junior-recruitment"],
    ["the internship allowance", "stagevergoeding-wat-geldt-er-wettelijk"],
    ["a zero-hours or working-student contract", "nulurencontract-vs-werkstudentcontract"],
    ["working as a student in Amsterdam", "werkstudent-amsterdam"],
    ["recruiting working students in Amsterdam", "werkstudenten-werven-amsterdam"],
    ["working as a student in Rotterdam", "werkstudent-rotterdam"],
    ["recruiting working students in Rotterdam", "werkstudenten-werven-rotterdam"],
    ["working as a student in Utrecht", "werkstudent-utrecht"],
    ["recruiting working students in Utrecht", "werkstudenten-werven-utrecht"],
    ["working as a student in The Hague", "werkstudent-den-haag"],
    ["recruiting working students in The Hague", "werkstudenten-werven-den-haag"],
    ["working as a student in Leiden", "werkstudent-leiden"],
    ["recruiting working students in Leiden", "werkstudenten-werven-leiden"],
    ["working as a student in Delft", "werkstudent-delft"],
    ["recruiting working students in Delft", "werkstudenten-werven-delft"],
    ["working as a student in Haarlem", "werkstudent-haarlem"],
    ["recruiting working students in Haarlem", "werkstudenten-werven-haarlem"],
  ],
};

const KEYWORDS = {
  nl: [
    ["tewerkstellingsvergunning", "internationale-student-werken-nederland"],
    ["proeftijd", "proeftijd-werkstudentcontract"],
    ["ketenregeling", "contract-werkstudent-verlengen-ketenregeling"],
    ["aanzegplicht", "contract-werkstudent-verlengen-ketenregeling"],
    ["nulurencontract", "nulurencontract-vs-werkstudentcontract"],
    ["reiskostenvergoeding", "reiskostenvergoeding-werkstudent"],
    ["loonheffingskorting", "loonheffingskorting-student-eerste-baan"],
    ["vakantiedagen", "vakantiedagen-opbouwen-als-werkstudent"],
    ["minimumloon", "minimumloon-werkstudent-2026"],
    ["stagevergoeding", "stagevergoeding-wat-geldt-er-wettelijk"],
    ["matchprofiel", "matchprofiel-dat-opvalt"],
    ["motivatiebrief", "motivatiebrief-werkstudent"],
    ["nepvacatures", "nepvacature-herkennen-signalen"],
    ["werkstudentovereenkomst", "werkstudentovereenkomst-wat-moet-erin"],
    ["studiefinanciering", "studiefinanciering-en-werken-combineren"],
    ["loontransparantie", "salaris-in-vacature-loontransparantie-richtlijn"],
    ["werkstudentpositie", "hoe-vind-je-een-werkstudentpositie"],
    ["uurtarief", "eerlijk-uurtarief-werkstudent"],
    ["werkervaring", "bijbaan-of-relevante-ervaring"],
    ["aansprakelijk", "aansprakelijkheid-werkstudent-fout-schade"],
    ["bedrijfscultuur", "bedrijfscultuur-herkennen-in-een-sollicitatiegesprek"],
    ["naast je studie", "betaald-werken-naast-je-studie"],
    ["cv", "cv-maken-als-student", "talent"],
    ["founders", "eerste-junior-hire-founders"],
    ["employer branding", "employer-branding-voor-gen-z"],
    ["Gen Z", "gen-z-matcht-op-karakter"],
    ["welke sector", "hoe-kies-je-een-sector-als-student"],
    ["uur per week", "hoeveel-uur-mag-een-werkstudent-maximaal-werken"],
    ["talentpool", "recruitmentbureau-talentpool-kosten-en-gegevens", "talent"],
    ["hybride", "remote-hybride-werken-als-werkstudent"],
    ["arbeidsmarkt", "trends-nederlandse-arbeidsmarkt-starters"],
    ["tweede bijbaan", "twee-bijbanen-tegelijk-nevenwerkzaamheden"],
    ["bijbanen", "twee-bijbanen-tegelijk-nevenwerkzaamheden"],
    ["eerste baan", "van-studie-naar-eerste-baan"],
    ["vaste baan", "van-werkstudent-naar-vaste-baan"],
    ["sollicitatiegesprek", "sollicitatiegesprek-werkstudent-voorbereiden", "talent"],
    ["taken", "taken-voor-een-werkstudent", "bedrijf"],
    ["werven", "waar-vind-je-een-werkstudent", "bedrijf"],
    ["tweede werkstudent", "wanneer-is-het-tijd-voor-een-tweede-werkstudent"],
    ["werkstudentcontract", "wat-is-een-werkstudent"],
    ["Amsterdam", "werkstudent-amsterdam", "talent"],
    ["Amsterdam", "werkstudenten-werven-amsterdam", "bedrijf"],
    ["Rotterdam", "werkstudent-rotterdam", "talent"],
    ["Rotterdam", "werkstudenten-werven-rotterdam", "bedrijf"],
    ["Utrecht", "werkstudent-utrecht", "talent"],
    ["Utrecht", "werkstudenten-werven-utrecht", "bedrijf"],
    ["The Hague", "werkstudent-den-haag", "talent"],
    ["The Hague", "werkstudenten-werven-den-haag", "bedrijf"],
    ["Leiden", "werkstudent-leiden", "talent"],
    ["Leiden", "werkstudenten-werven-leiden", "bedrijf"],
    ["Delft", "werkstudent-delft", "talent"],
    ["Delft", "werkstudenten-werven-delft", "bedrijf"],
    ["Haarlem", "werkstudent-haarlem", "talent"],
    ["Haarlem", "werkstudenten-werven-haarlem", "bedrijf"],
    ["Rotterdam", "werkstudent-rotterdam", "talent"],
    ["Rotterdam", "werkstudenten-werven-rotterdam", "bedrijf"],
    ["Utrecht", "werkstudent-utrecht", "talent"],
    ["Utrecht", "werkstudenten-werven-utrecht", "bedrijf"],
    ["Den Haag", "werkstudent-den-haag", "talent"],
    ["Den Haag", "werkstudenten-werven-den-haag", "bedrijf"],
    ["Leiden", "werkstudent-leiden", "talent"],
    ["Leiden", "werkstudenten-werven-leiden", "bedrijf"],
    ["Delft", "werkstudent-delft", "talent"],
    ["Delft", "werkstudenten-werven-delft", "bedrijf"],
    ["Haarlem", "werkstudent-haarlem", "talent"],
    ["Haarlem", "werkstudenten-werven-haarlem", "bedrijf"],
    ["Duitsland", "werkstudent-duitsland-vs-nederland"],
    ["opzeggen", "werkstudentcontract-opzeggen-tussentijds"],
    ["opzegtermijn", "werkstudentcontract-opzeggen-tussentijds"],
    ["scale-ups", "werkstudenten-inzetten-tijdens-een-groeifase", "bedrijf"],
    ["arbeidsovereenkomst", "werkstudentovereenkomst-wat-moet-erin"],
    ["ziek", "ziek-als-werkstudent"],
    ["startup", "werkstudent-startup-of-corporate", "talent"],
    ["inwerken", "werkstudent-onboarden-eerste-maand"],
    ["loonkosten", "kosten-werkstudent-vs-starter", "bedrijf"],
    ["diversiteit", "diversiteit-in-junior-recruitment"],
    ["vacaturetekst", "vacaturetekst-die-junior-talent-aanspreekt"],
  ],
  en: [
    ["employment permit", "internationale-student-werken-nederland"],
    ["probation period", "proeftijd-werkstudentcontract"],
    ["zero-hours contract", "nulurencontract-vs-werkstudentcontract"],
    ["travel allowance", "reiskostenvergoeding-werkstudent"],
    ["payroll tax credit", "loonheffingskorting-student-eerste-baan"],
    ["holiday days", "vakantiedagen-opbouwen-als-werkstudent"],
    ["minimum wage", "minimumloon-werkstudent-2026"],
    ["internship allowance", "stagevergoeding-wat-geldt-er-wettelijk"],
    ["match profile", "matchprofiel-dat-opvalt"],
    ["cover letter", "motivatiebrief-werkstudent"],
    ["fake job ads", "nepvacature-herkennen-signalen"],
    ["working-student agreement", "werkstudentovereenkomst-wat-moet-erin"],
    ["student finance", "studiefinanciering-en-werken-combineren"],
    ["pay transparency", "salaris-in-vacature-loontransparantie-richtlijn"],
    ["working-student job", "hoe-vind-je-een-werkstudentpositie"],
    ["hourly rate", "eerlijk-uurtarief-werkstudent"],
    ["work experience", "bijbaan-of-relevante-ervaring"],
    ["liable", "aansprakelijkheid-werkstudent-fout-schade"],
    ["liability", "aansprakelijkheid-werkstudent-fout-schade"],
    ["company culture", "bedrijfscultuur-herkennen-in-een-sollicitatiegesprek"],
    ["next to your studies", "betaald-werken-naast-je-studie"],
    ["CV", "cv-maken-als-student", "talent"],
    ["founders", "eerste-junior-hire-founders"],
    ["employer branding", "employer-branding-voor-gen-z"],
    ["Gen Z", "gen-z-matcht-op-karakter"],
    ["which sector", "hoe-kies-je-een-sector-als-student"],
    ["hours a week", "hoeveel-uur-mag-een-werkstudent-maximaal-werken"],
    ["talent pool", "recruitmentbureau-talentpool-kosten-en-gegevens", "talent"],
    ["hybrid", "remote-hybride-werken-als-werkstudent"],
    ["labour market", "trends-nederlandse-arbeidsmarkt-starters"],
    ["second job", "twee-bijbanen-tegelijk-nevenwerkzaamheden"],
    ["side jobs", "twee-bijbanen-tegelijk-nevenwerkzaamheden"],
    ["first job", "van-studie-naar-eerste-baan"],
    ["permanent job", "van-werkstudent-naar-vaste-baan"],
    ["interview", "sollicitatiegesprek-werkstudent-voorbereiden", "talent"],
    ["tasks", "taken-voor-een-werkstudent", "bedrijf"],
    ["recruit", "waar-vind-je-een-werkstudent", "bedrijf"],
    ["second working student", "wanneer-is-het-tijd-voor-een-tweede-werkstudent"],
    ["working-student contract", "wat-is-een-werkstudent"],
    ["Amsterdam", "werkstudent-amsterdam", "talent"],
    ["Amsterdam", "werkstudenten-werven-amsterdam", "bedrijf"],
    ["Germany", "werkstudent-duitsland-vs-nederland"],
    ["notice period", "werkstudentcontract-opzeggen-tussentijds"],
    ["terminate", "werkstudentcontract-opzeggen-tussentijds"],
    ["scale-ups", "werkstudenten-inzetten-tijdens-een-groeifase", "bedrijf"],
    ["employment contract", "werkstudentovereenkomst-wat-moet-erin"],
    ["sick", "ziek-als-werkstudent"],
    ["startup", "werkstudent-startup-of-corporate", "talent"],
    ["onboarding", "werkstudent-onboarden-eerste-maand"],
    ["wage costs", "kosten-werkstudent-vs-starter", "bedrijf"],
    ["diversity", "diversiteit-in-junior-recruitment"],
    ["vacancy text", "vacaturetekst-die-junior-talent-aanspreekt"],
  ],
};

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const L = "A-Za-zÀ-ÿ"; // letters: a keyword must not sit inside a longer word

/** Apply a function only to the text outside tags and existing links. */
function outsideLinks(html, fn) {
  return html
    .split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/)
    .map((part, i) => (i % 2 ? part : fn(part)))
    .join("");
}

/**
 * Link a post's rendered blocks. blocks: array of html strings (one per <p> or <li> text).
 * Returns { blocks, targets } where targets is the set of slugs linked from this post.
 */
function linkPost(blocks, { lang, self, pfx, valid, postAud, inbound }) {
  const targets = new Set();
  const a = (slug, text) => `<a href="${pfx}/blog/${slug}">${text}</a>`;
  const refIntro = lang === "en" ? "(?:our articles? (?:on|about) |and on )" : "(?:(?:ons|onze) artikel(?:en)? over |en over )";
  // pass 1: explicit references (longest phrase first)
  const refs = [...REFS[lang]].sort((x, y) => y[0].length - x[0].length);
  blocks = blocks.map((h) =>
    outsideLinks(h, (t) => {
      for (const [phrase, slug] of refs) {
        if (slug === self || !valid.has(slug)) continue;
        const re = new RegExp(`(${refIntro})(${reEsc(phrase)})(?![${L}])`, "i");
        t = t.replace(re, (m, intro, ph) => {
          targets.add(slug);
          return intro + "\u0000" + slug + "\u0001" + ph + "\u0002";
        });
      }
      return t;
    }).replace(/\u0000([^\u0001]+)\u0001([^\u0002]*)\u0002/g, (m, slug, ph) => a(slug, ph))
  );
  // pass 2: keywords. Collect every possible keyword link, then keep the MAX_KW whose targets have
  // the fewest inbound links so far (inbound is shared across all posts of one run).
  const used = new Set(targets);
  const cands = [];
  KEYWORDS[lang].forEach(([word, slug, aud], order) => {
    if (slug === self || used.has(slug) || !valid.has(slug)) return;
    if (aud && postAud !== "beide" && aud !== postAud) return;
    const re = new RegExp(`(?<![${L}-])(${reEsc(word)})(?![${L}-])`, "i");
    if (blocks.some((h) => outsideLinks(h, (t) => (re.test(t) ? "\u0003" : "")).includes("\u0003")))
      cands.push({ slug, re, order });
  });
  const seen = new Set();
  cands
    .filter((c) => (seen.has(c.slug) ? false : seen.add(c.slug)))
    .sort((x, y) => (inbound[x.slug] || 0) - (inbound[y.slug] || 0) || x.order - y.order)
    .slice(0, MAX_KW)
    .forEach(({ slug, re }) => {
      for (let i = 0; i < blocks.length; i++) {
        let hit = false;
        blocks[i] = outsideLinks(blocks[i], (t) =>
          hit ? t : t.replace(re, (m) => { hit = true; return a(slug, m); })
        );
        if (hit) { targets.add(slug); break; }
      }
    });
  targets.forEach((s) => (inbound[s] = (inbound[s] || 0) + 1));
  return { blocks, targets };
}

/** "Ook interessant": up to 3 posts this article links to, 1 post that links here, then posts for the same
 *  audience with the fewest links pointing at them (same tag first), so every post gets found. */
function related(p, posts, links, n, inb) {
  const out = [];
  const add = (x) => { if (x && x.slug !== p.slug && !out.includes(x) && out.length < n) { out.push(x); inb[x.slug] = (inb[x.slug] || 0) + 1; } };
  const by = (s) => posts.find((x) => x.slug === s);
  [...(links.get(p.slug) || [])].slice(0, 3).forEach((s) => add(by(s)));
  const back = posts.filter((x) => (links.get(x.slug) || new Set()).has(p.slug) && !out.includes(x));
  if (out.length < n && back.length) add(back[0]);
  const sameAud = (x) => x.aud === p.aud || x.aud === "beide" || p.aud === "beide";
  const rank = (x) => (inb[x.slug] || 0) * 2 - (x.tag.nl === p.tag.nl ? 1 : 0);
  [...posts].filter(sameAud).sort((x, y) => rank(x) - rank(y)).forEach(add);
  [...posts].sort((x, y) => rank(x) - rank(y)).forEach(add);
  return out;
}

module.exports = { linkPost, related };
