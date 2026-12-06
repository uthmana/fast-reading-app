/** @type {import('next').NextConfig} */
const nextConfig = {
  // Public source maps would expose the full client source; nothing consumes them.
  productionBrowserSourceMaps: false,
  // Music files are versioned by name (see `playlists` in the student
  // constants), so browsers can keep them for a week without re-checking.
  async headers() {
    return [
      // No page may be framed by another site (clickjacking on the panel and
      // the login forms); the app's own YouTube iframes are unaffected.
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/music/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, immutable",
          },
        ],
      },
      // Image names aren't versioned, so cache for a day (not immutable) and
      // refresh in the background after that.
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
