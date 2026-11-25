import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/replicate/:path*",
        destination: "https://api.replicate.com/:path*",
      },
      {
        source: "/replicate-files/:path*",
        destination: "https://replicate.delivery/:path*",
      },
    ];
  },
};

export default nextConfig;
