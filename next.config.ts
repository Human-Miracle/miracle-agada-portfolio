import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // Source assets are already sized for their slots; keep them lossless-ish
    // so screenshots match the reference build.
    formats: ["image/webp"],
  },
};

export default nextConfig;
