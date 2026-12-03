import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
    // Fotos del panel: se achican en el navegador, pero dejamos margen.
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    // Fotos subidas desde /admin (Supabase Storage)
    remotePatterns: [new URL("https://*.supabase.co/storage/v1/object/public/**")],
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
