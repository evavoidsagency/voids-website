import type { ReactNode } from "react";
import "@/app/globals.css";
import { WhatsAppProvider } from "@/components/site/WhatsAppProvider";
import { SOCIALS, type Lang } from "@/lib/i18n/common";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  legalName: "VOIDS vof",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  description:
    "VOIDS is een junior talent agency in Amsterdam die hoogopgeleid junior talent verbindt aan ambitieuze bedrijven via werkstudentschappen, stages en starterrollen.",
  founder: [
    { "@type": "Person", name: "Eva van Raaij" },
    { "@type": "Person", name: "Wieke Sleutjes" },
  ],
  address: { "@type": "PostalAddress", addressLocality: "Amsterdam", addressCountry: "NL" },
  email: "contact@voids.agency",
  sameAs: [SOCIALS.linkedin, SOCIALS.instagram, SOCIALS.tiktok],
};

/**
 * Shared `<html>`/`<body>` shell used by each locale's root layout (see
 * app/(nl)/layout.tsx and app/en/layout.tsx). Each locale has its own real
 * root layout (no shared app/layout.tsx) specifically so `lang` is correct
 * in the server-rendered HTML for every locale, not patched in client-side.
 */
export function RootHtml({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang}>
      {/* Fonts load in the browser (like the static pages in public/site), not at build time:
          next/font/google downloads from Google during the build, which broke Vercel builds. */}
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <WhatsAppProvider>{children}</WhatsAppProvider>
      </body>
    </html>
  );
}
