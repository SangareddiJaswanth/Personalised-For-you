/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.tada.kids',
      },
      {
        protocol: 'https',
        hostname: 'tada.kids',
      },
    ],
  },
};

module.exports = nextConfig;