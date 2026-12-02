/*
 * Mock mode, fail-closed. On Vercel (VERCEL=1) every deployment that is not production
 * (previews, branch deployments) runs on mock data. Locally NEXT_PUBLIC_MOCK_DATA=1 switches it on.
 * Vercel documents VERCEL and VERCEL_ENV as system environment variables available at build time.
 */
const onVercel = process.env.VERCEL === '1'
const vercelEnv = process.env.VERCEL_ENV
if (onVercel && !vercelEnv) {
  throw new Error('VERCEL=1 but VERCEL_ENV is missing: cannot tell preview from production, refusing to build.')
}
const isProductionDeploy = onVercel && vercelEnv === 'production'
if (isProductionDeploy && process.env.NEXT_PUBLIC_MOCK_DATA === '1') {
  throw new Error('NEXT_PUBLIC_MOCK_DATA=1 on a production deployment: refusing to build.')
}
const mock = (onVercel && vercelEnv !== 'production') || process.env.NEXT_PUBLIC_MOCK_DATA === '1'

// Versie van de thema-CSS in public/themes (zie lib/themes.ts): een hash van de inhoud, zodat de browser
// /themes/*.css?v=... lang mag bewaren en een nieuwe versie meteen een nieuwe URL heeft.
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const themeDir = path.join(__dirname, 'public', 'themes')
const themeHash = crypto.createHash('sha1')
fs.readdirSync(themeDir).sort().forEach((f) => themeHash.update(f).update(fs.readFileSync(path.join(themeDir, f))))
const themeCssVersion = themeHash.digest('hex').slice(0, 10)

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Read by lib/mockMode.ts (client) and middleware.ts (API routes).
  env: {
    ZVB_MOCK: mock ? '1' : '',
    ZVB_THEME_V: themeCssVersion,
  },
  // /voorkeuren heet nu /instellingen (thema + pushberichten)
  async redirects() {
    return [{ source: '/voorkeuren', destination: '/instellingen', permanent: true }]
  },
  async headers() {
    return [
      {
        // altijd met ?v=<hash> opgevraagd (lib/themes.ts), dus mag onbeperkt in de cache
        source: '/themes/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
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
