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
  async rewrites() {
    return [
      { source: "/demos/les-voiles", destination: "/demos/les-voiles/index.html" },
      { source: "/demos/les-voiles/", destination: "/demos/les-voiles/index.html" },
      { source: "/demos/les-voiles/credits", destination: "/demos/les-voiles/credits.html" },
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
