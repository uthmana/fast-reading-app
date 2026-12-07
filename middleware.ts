import { NextResponse } from "next/server";
import { NextRequestWithAuth, withAuth } from "next-auth/middleware";

// Roles allowed into /admin. Kept inline (not imported from app/(auth)/api/auth/apiAuth) so the
// edge middleware bundle doesn't pull in Prisma.
const STAFF_ROLES = ["ADMIN", "SUBSCRIBER", "TEACHER"];

// API endpoints reachable without a session (landing-page forms).
const PUBLIC_API: { path: string; method: string }[] = [
  { path: "/api/registration", method: "POST" },
];

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const role = req.nextauth.token?.role as string | undefined;
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/api")) {
      const isPublic = PUBLIC_API.some(
        (p) => p.path === pathname && p.method === req.method,
      );
      if (!isPublic && !role) {
        return NextResponse.json(
          { error: "Oturum açmanız gerekiyor" },
          { status: 401 },
        );
      }
      // Role/ownership checks happen in each route handler.
      return NextResponse.next();
    }

    if (pathname === "/") {
      return NextResponse.next();
    }

    // Redirect to login if not authenticated
    if (!role) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Admin panel is staff-only; students (and any other role) go to their portal.
    if (pathname.startsWith("/admin") && !STAFF_ROLES.includes(role)) {
      return NextResponse.redirect(new URL("/ogrenci", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: () => true,
    },
  },
);
export const config = {
  // Paths left out are public. /sertifika is public so anyone can verify a
  // certificate from its QR code; the page itself only opens links signed
  // with the server secret (app/(certificate)/sertifika/certificateLink.ts).
  matcher: [
    "/((?!api/auth|_next/static|_next/image|.*\\.[^/]+$|kurum-giris|ogrenci-giris|login|register|bayilik|blog|kurumsal|basvur|sertifika).*)",
  ],
};
