import type { NextConfig } from "next";

// Address of the live API. Set in the hosting settings, not needed locally.
const apiUrl = process.env.API_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  // The browser calls this website and the request is passed on to the API, so
  // the login cookie belongs to the website's own address.
  async rewrites() {
    return apiUrl
      ? [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }]
      : [];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "example.com",
      },
      {
        protocol: "http",
        hostname: "example.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;
