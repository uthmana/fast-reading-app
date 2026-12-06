import routes from "./(utils)/constants/routes";
import { verdana, tttkb, oswald, roboto } from "@/public/fonts/fonts";
import RootProvider from "./(utils)/components/rootProvider/RootProvider";
import Navigation from "./(utils)/components/navigation/Navigation";
import "../../globals.css";
import { redirect } from "next/navigation";
import { getAdminSession } from "./(utils)/authHandler/authHandlerServer";
import { STAFF } from "@/app/(auth)/api/auth/apiAuth";
import { getSubscriberCredit } from "./(utils)/lib/dataRequest";
import { cookies } from "next/headers";
import { SIDEBAR_COOKIE } from "./(utils)/constants/constant";

export const metadata = {
  title: "HappyBrains | Yönetim Paneli",
  description: "Hızlı okuma yönetim Paneli",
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
  // Second line of defence after middleware: only staff may render the panel.
  const session = await getAdminSession();
  const role = session?.user?.role;
  // blocked: deactivated, deleted or given another role since logging in.
  if (!role || session.user.blocked) redirect("/kurum-giris");
  if (!(STAFF as readonly string[]).includes(role)) redirect("/ogrenci");

  // Credit badge in the navbar (non-admins only).
  const credit = await getSubscriberCredit({
    role,
    subscriberId: session.user.subscriberId,
  });

  return (
    <html
      lang="tr"
      className={`${oswald.variable} ${tttkb.variable} ${verdana.variable} ${roboto.variable}`}
    >
      <body className="overflow-x-hidden">
        <RootProvider>
          <Navigation
            routes={routes}
            userData={session.user}
            credit={credit}
            defaultCollapsed={cookies().get(SIDEBAR_COOKIE)?.value === "rail"}
          >
            {children}
          </Navigation>
        </RootProvider>
      </body>
    </html>
  );
}
