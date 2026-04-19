/** @type {import('next').NextConfig} */
const BACKEND = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "";

const nextConfig = {
  reactStrictMode: true,
  // Proxy /backend/* → Colab Cloudflare tunnel at the edge (no serverless
  // function involved, so the 4.5 MB body limit doesn't apply).
  async rewrites() {
    if (!BACKEND) return [];
    return [
      { source: "/backend/:path*", destination: `${BACKEND}/:path*` },
    ];
  },
};

module.exports = nextConfig;
