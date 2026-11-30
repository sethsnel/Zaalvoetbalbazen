/**
 * Mock mode: the app talks to a fake database in localStorage instead of Firebase.
 * Decided at build time in next.config.js (fail-closed): on for every Vercel deployment that is
 * not production, and locally with NEXT_PUBLIC_MOCK_DATA=1 (e.g. in .env.development.local).
 * Production always uses the live data.
 */
export const IS_MOCK = process.env.ZVB_MOCK === "1" || process.env.NEXT_PUBLIC_MOCK_DATA === "1"
