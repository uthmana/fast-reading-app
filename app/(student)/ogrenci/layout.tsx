import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "../../(auth)/api/auth/authOptions";
import ClientLayout from "./(utils)/clientLayout";
import { redirect } from "next/navigation";
import SessionProvider from "@/app/(student)/ogrenci/(utils)/providers/sessionProvider";
import getMenuItems from "@/app/(student)/ogrenci/(utils)/api/getMenuItems";
import { verdana, tttkb, oswald, roboto } from "@/public/fonts/fonts";
import "../../globals.css";

export const metadata = {
  title: "Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session: { user: { id: string; role: string; name: string } } | any =
    await getServerSession(authOptions);

  // blocked: deactivated or past endDate since logging in; logging in
  // again shows why.
  if (!session?.user?.id || session.user.blocked) {
    redirect("/ogrenci-giris");
  }

  const menuItems = await getMenuItems();

  return (
    <html
      lang="tr"
      className={`${oswald.variable} ${tttkb.variable} ${verdana.variable} ${roboto.variable}`}
    >
      <body className="bg-gray-100 w-full h-full">
        {menuItems.length ? (
          <SessionProvider>
            <ClientLayout menuItems={menuItems}>{children}</ClientLayout>
          </SessionProvider>
        ) : (
          // The menu (and the pages built from it) couldn't load. A segment
          // error.tsx can't catch a layout error, so say so here.
          <MenuUnavailable />
        )}
      </body>
    </html>
  );
}

function MenuUnavailable() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <section
        role="alert"
        className="w-full max-w-md rounded-xl border border-brand-tertiary-100 bg-white p-6 text-center shadow-sm"
      >
        <h1 className="font-oswald text-xl font-normal text-brand-primary-200">
          Platform şu anda yüklenemiyor
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Lütfen birkaç dakika sonra sayfayı yenileyin.
        </p>
        <a
          href="/ogrenci"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-brand-secondary-300 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
        >
          Yenile
        </a>
      </section>
    </main>
  );
}
