import type { Metadata } from "next";
import { oswald, roboto } from "@/public/fonts/fonts";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Sertifika Doğrulama",
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicons/favicon.ico" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16" },
      { url: "/favicons/favicon-32x32.png", sizes: "32x32" },
    ],
    apple: "/favicons/apple-touch-icon.png",
  },
  robots: { index: false, follow: false },
  // The link's signature is what opens the certificate; don't send it on.
  referrer: "no-referrer",
};

export default function CertificateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${oswald.variable} ${roboto.variable}`}>
      <body className="min-h-screen bg-brand-tertiary-10 font-roboto text-brand-primary-200">
        {children}
      </body>
    </html>
  );
}
