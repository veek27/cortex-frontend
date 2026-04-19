/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Large 3D meshes + activation arrays — bump the body limit for server actions
  experimental: {
    serverActions: { bodySizeLimit: "50mb" },
  },
};

module.exports = nextConfig;
