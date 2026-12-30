import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep browser session cookies first-party even during the API domain migration.
  async rewrites() {
    const configured = process.env.API_UPSTREAM_URL?.trim() ||
      process.env.NEXT_PUBLIC_API_URL?.trim() || "https://api.growseeker.com";
    const upstream = new URL(configured);
    if (["growseeker.com", "www.growseeker.com"].includes(upstream.hostname)) {
      throw new Error("Set API_UPSTREAM_URL to the backend origin, not the frontend.");
    }
    if (upstream.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(upstream.hostname)) {
      throw new Error("Use HTTPS for the API upstream.");
    }
    return [{ source: "/api/:path*", destination: upstream.origin + "/api/:path*" }];
  },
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
