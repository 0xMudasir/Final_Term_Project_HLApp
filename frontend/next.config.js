/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Real, royalty-free medical photography
      { protocol: 'https', hostname: 'images.unsplash.com' },
      // Deterministic, professional avatars for users
      { protocol: 'https', hostname: 'api.dicebear.com' },
    ],
  },
};

module.exports = nextConfig;
