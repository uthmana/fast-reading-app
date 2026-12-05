/** @type {import('next').NextConfig} */
const nextConfig = {
  // Public source maps would expose the full client source; nothing consumes them.
  productionBrowserSourceMaps: false,
  // Music files are versioned by name (see `playlists` in the student
  // constants), so browsers can keep them for a week without re-checking.
  async headers() {
    return [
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
