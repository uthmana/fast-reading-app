/** @type {import('next').NextConfig} */
const nextConfig = {
  // Public source maps would expose the full client source; nothing consumes them.
  productionBrowserSourceMaps: false,
};

module.exports = nextConfig;
