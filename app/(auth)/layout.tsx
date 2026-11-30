import { verdana, tttkb, oswald, roboto } from "@/public/fonts/fonts";
import "../globals.css";

export const metadata = {
  title: "Giriş | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu giriş",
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

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      className={`${oswald.variable} ${tttkb.variable} ${verdana.variable} ${roboto.variable}`}
    >
      <body className="min-h-dvh">
        <main className="min-h-dvh w-full bg-white">{children}</main>
      </body>
    </html>
  );
}
