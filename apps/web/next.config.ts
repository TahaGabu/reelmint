import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/replicate/:path*",
        destination: "https://api.replicate.com/:path*",
      },
    ];
  },
};

export default nextConfig;
