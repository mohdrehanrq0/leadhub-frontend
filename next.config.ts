import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.growseeker\\.com" }],
        destination: "https://growseeker.com/:path*",
        permanent: true,
      },
    ];
  },
  // react-pdf / pdfjs use browser-only APIs; keep them out of the Node SSR bundle.
  serverExternalPackages: ["pdfjs-dist"],
};

export default nextConfig;
