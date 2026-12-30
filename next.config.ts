import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  // addresses of the previous site
  redirects: async () => [
    { source: "/post/:slug", destination: "/#writings", permanent: false },
    { source: "/portfolio", destination: "/", permanent: false },
  ],
};

export default nextConfig;
