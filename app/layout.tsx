import "./globals.css";
import BandeauLegal from "@/components/BandeauLegal";
import VerificationAge from "@/components/VerificationAge";
import EnTete from "@/components/EnTete";
import Pied from "@/components/Pied";
import BandeauBonCadeau from "@/components/BandeauBonCadeau";
import { Analytics } from "@vercel/analytics/next";
import GoogleAds from "@/components/GoogleAds";
import BandeauCookies from "@/components/BandeauCookies";
import { NOM_MAISON, ACCROCHE, URL_SITE, ADRESSE_MAISON, TELEPHONE_CONTACT, INSTAGRAM_URL } from "@/lib/config";

export const metadata = {
  metadataBase: new URL(URL_SITE),
  // Titre et description de la page d'accueil remplacés le 07/10/2026 à la
  // demande de Laurent (conseils SEO : "gin Lyon", "distillerie
  // française"). Toutes les autres pages définissent leur propre titre.
  title: "Maison Antoinette Gay | Gin & Pastis, Distillerie indépendante",
  description:
    "Distillerie indépendante au nord de Lyon : gins français de caractère et pastis à l'ancienne, distillés en petites séries. Précommandes ouvertes pour 2027 !",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${NOM_MAISON} — Gin et pastis, distillerie indépendante`,
    description: ACCROCHE,
    url: URL_SITE,
    siteName: NOM_MAISON,
    images: [{ url: "/images/hero-vue-tour.jpg", width: 1200, height: 630 }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${NOM_MAISON} — Gin et pastis, distillerie indépendante`,
    description: ACCROCHE,
    images: ["/images/hero-vue-tour.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLdMaison = {
  "@context": "https://schema.org",
  "@type": "LiquorStore",
  name: NOM_MAISON,
  description: ACCROCHE,
  url: URL_SITE,
  telephone: TELEPHONE_CONTACT,
  address: {
    "@type": "PostalAddress",
    streetAddress: ADRESSE_MAISON.split(",").slice(0, -1).join(",").trim(),
    addressLocality: "Neuville-sur-Saône",
    postalCode: "69250",
    addressCountry: "FR",
  },
  areaServed: "Lyon",
  sameAs: [INSTAGRAM_URL],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdMaison) }}
        />
      </head>
      <body
        style={{
          margin: 0,
          fontFamily: "var(--font-ui), Arial, sans-serif",
          background: "#F3ECDA",
          color: "#1F3D2E",
        }}
      >
        <VerificationAge />
        <BandeauLegal />
        {/* Bandeau "Bon cadeau" (02/11/2026), masqué automatiquement après le 31/12/2026. */}
        <BandeauBonCadeau />
        <EnTete />
        {children}
        <Pied />
        {/* Mesure d'audience Vercel Web Analytics ajoutée le 10/10/2026 à la
            demande de Laurent : visiteurs, pages vues, provenance, pays, appareil.
            Sans cookie. À activer aussi dans Vercel (onglet Analytics du projet). */}
        <Analytics />
        {/* Balise Google Ads (AW-18506524161) ajoutée le 12/10/2026, consentement
            refusé par défaut (Consent Mode v2) — voir components/GoogleAds.tsx. */}
        <GoogleAds />
        <BandeauCookies />
      </body>
    </html>
  );
}
