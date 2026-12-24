import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 | VOIDS",
  robots: { index: false },
};

/**
 * 404 page for every unknown URL (NL and EN). It uses the same stylesheet, header and footer
 * as the static pages in public/site; kit.js fills in #k-header and #k-footer.
 * The server does not know the language here, so a small script switches to English under /en.
 */
const BODY = `
<style>html:not([lang=en]) [data-l=en],html[lang=en] [data-l=nl]{display:none!important}[data-l] .k-h1{margin:14px 0 20px!important}[data-l] .k-lead{margin:0!important}</style>
<div id="k-header"></div>
<main>
  <section class="k-hero solo k-lav" style="min-height:62vh;display:grid;align-items:center">
    <div class="k-wrap" style="width:100%">
      <div data-l="nl">
        <div class="k-eyebrow">Foutmelding 404</div>
        <h1 class="k-h1">DEZE PAGINA BESTAAT NIET.</h1>
        <p class="k-lead">De link klopt niet meer of de pagina is verplaatst. Vanaf hier kom je weer verder.</p>
        <div class="k-cta-row"><a class="k-btn" href="/">Naar de homepage</a><a class="k-btn ghost" href="/jobboard">Bekijk de vacatures</a></div>
      </div>
      <div data-l="en">
        <div class="k-eyebrow">Error 404</div>
        <h1 class="k-h1">THIS PAGE DOESN'T EXIST.</h1>
        <p class="k-lead">The link no longer works or the page has moved. You can carry on from here.</p>
        <div class="k-cta-row"><a class="k-btn" href="/en">Go to the homepage</a><a class="k-btn ghost" href="/en/jobboard">View the vacancies</a></div>
      </div>
    </div>
  </section>
</main>
<div id="k-footer"></div>
<script>
(function(){
  if(!/^\\/en(\\/|$)/.test(location.pathname))return;
  document.documentElement.lang='en';
})();
</script>
<script src="/site/kit.js"></script>
<script>document.querySelectorAll('.k-lang a').forEach(function(a){a.href=document.documentElement.lang==='en'?'/':'/en'})</script>
`;

export default function GlobalNotFound() {
  return (
    <html lang="nl" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap"
        />
        <link rel="stylesheet" href="/site/kit.css" />
        <link rel="stylesheet" href="/site/mobile.css" />
      </head>
      <body>
        {/* In its own div: Next.js adds its own elements to <body>, which would clash with this HTML. */}
        <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: BODY }} />
      </body>
    </html>
  );
}
