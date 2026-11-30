/**
 * Mock mode: the app talks to a fake database in localStorage instead of Firebase.
 * On when:
 * - NEXT_PUBLIC_MOCK_DATA=1 (local, e.g. in .env.development.local), or
 * - this is a Vercel preview deployment. next.config.js copies VERCEL_ENV (available at build
 *   time on Vercel) into ZVB_VERCEL_ENV, so a PR preview can never touch the group's real data.
 * Production (VERCEL_ENV=production) always uses the live data.
 */
export const IS_VERCEL_PREVIEW =
  process.env.ZVB_VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"

export const IS_MOCK = process.env.NEXT_PUBLIC_MOCK_DATA === "1" || IS_VERCEL_PREVIEW
