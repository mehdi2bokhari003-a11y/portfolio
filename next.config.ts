import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first (smaller), WebP as fallback: Next serves the best one the browser accepts.
    formats: ["image/avif", "image/webp"],
    // Next 16 requires an explicit list of allowed qualities.
    qualities: [75, 85],
  },
  // Les Voiles demo, built by the les-voiles project into public/demos/les-voiles/
  // (npm run export:portfolio there): its folder URL serves its index.html.
  // Private customer proposal (branch demo-magasin): never indexed
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];
    return [
      { source: "/demos/magasin/:path*", headers: noindex },
      // Its admin (separate site, demo data kept in the browser)
      { source: "/demos/magasin-admin/:path*", headers: noindex },
    ];
  },
  async rewrites() {
    return [
      { source: "/demos/les-voiles", destination: "/demos/les-voiles/index.html" },
      { source: "/demos/les-voiles/", destination: "/demos/les-voiles/index.html" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
