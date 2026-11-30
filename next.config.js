/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Vercel sets VERCEL_ENV at build time (production | preview | development).
  // lib/mockMode.ts switches mock mode on for previews, so previews never touch live data.
  env: {
    ZVB_VERCEL_ENV: process.env.VERCEL_ENV || '',
  },
  // swcMinify: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'googleusercontent.com',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'craftsnippets.com',
        port: ''
      }
    ]
  },
  async rewrites() {
    return [
      {
        source: '/__/auth/:path*',
        destination: 'https://zaalvoetbalbazen.firebaseapp.com/__/auth/:path*',
      },
    ]
  },
}

// const withBundleAnalyzer = require("@next/bundle-analyzer")({
//   enabled: true//process.env.ANALYZE === "false",
// });

//module.exports = withBundleAnalyzer(nextConfig)
module.exports = nextConfig
