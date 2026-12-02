import { NextRequest, NextResponse } from 'next/server'

/*
 * The API routes send real push notifications via firebase-admin (live data).
 * Blocked in mock mode, fail-closed: on every Vercel deployment that is not production
 * (also when VERCEL_ENV is missing), and locally with NEXT_PUBLIC_MOCK_DATA=1.
 */
export function middleware(_req: NextRequest) {
  const onVercel = process.env.VERCEL === '1'
  const notProduction = onVercel && process.env.VERCEL_ENV !== 'production'
  const mock = process.env.ZVB_MOCK === '1' || process.env.NEXT_PUBLIC_MOCK_DATA === '1'
  if (notProduction || mock) {
    return NextResponse.json({ error: 'API disabled in mock mode / preview deployments' }, { status: 403 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
