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
    ];
  },
};

module.exports = nextConfig;
