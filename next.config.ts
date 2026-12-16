import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  headers: async () => {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*"
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, OPTIONS"
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization"
          },
          {
            key: "Access-Control-Max-Age",
            value: "86400"
          }
        ]
      }
    ];
  }
};

export default nextConfig;