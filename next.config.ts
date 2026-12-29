import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "**.openstreetcam.org" },
      { protocol: "https", hostname: "api.panoramax.xyz" },
      { protocol: "https", hostname: "**.panoramax.fr" },
    ],
  },
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        // School profiles are static data baked in at build time.
        source: "/scoli/:slug",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
