import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import Header from "./(utils)/components/header";
import Footer from "./(utils)/components/footer";
import { oswald, roboto } from "@/public/fonts/landingFonts";
import "../globals.css";

import type { Metadata, Viewport } from "next";
import { isFilled } from "./(utils)/constants/landingContent";

const description =
  "Seviyeye göre günlük egzersizlerle okuma hızını ve anlama becerisini birlikte geliştiren hızlı okuma platformu.";

const defaultTitle = `${companyInfo.name} | Hızlı Okuma ve Anlama Eğitimi`;

export const viewport: Viewport = {
  themeColor: "#13315C",
};

export const metadata: Metadata = {
  metadataBase: new URL(companyInfo.website),
  title: {
    default: defaultTitle,
    template: `%s | ${companyInfo.name}`,
  },
  description,
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: companyInfo.name,
    title: defaultTitle,
    description,
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: `${companyInfo.name} hızlı okuma egzersizi önizlemesi`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description,
    images: ["/images/og-image.jpg"],
  },
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicons/favicon.ico" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16" },
      { url: "/favicons/favicon-32x32.png", sizes: "32x32" },
    ],
    apple: "/favicons/apple-touch-icon.png",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: companyInfo.name,
  ...(isFilled(companyInfo.legalName) && { legalName: companyInfo.legalName }),
  url: companyInfo.website,
  logo: `${companyInfo.website}/favicons/android-chrome-512x512.png`,
  ...(isFilled(companyInfo.email) && { email: companyInfo.email }),
  ...(isFilled(companyInfo.phone) && { telephone: companyInfo.phone }),
  ...(isFilled(companyInfo.address) && { address: companyInfo.address }),
  sameAs: Object.values(companyInfo.social ?? {}).filter(isFilled),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      className={`landing-smooth-scroll ${oswald.variable} ${roboto.variable}`}
    >
      <body>
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-primary-200 focus:shadow-lg"
        >
          İçeriğe geç
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Header />
        <main id="icerik" tabIndex={-1} className="w-full focus:outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
