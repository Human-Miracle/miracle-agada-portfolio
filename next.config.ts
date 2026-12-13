import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // Source assets are already sized for their slots; keep them lossless-ish
    // so screenshots match the reference build.
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Static media rarely changes; let browsers and the CDN keep it for a week
  // and revalidate in the background after that.
  async headers() {
    const cache = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=2592000",
      },
    ];
    return ["/projects/:path*", "/fun/:path*", "/about/:path*", "/fonts/:path*", "/cards/:path*", "/connect/:path*"].map(
      (source) => ({ source, headers: cache }),
    );
  },
};

export default nextConfig;
