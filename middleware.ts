import { NextRequest, NextResponse } from 'next/server'

/*
 * The API routes send real push notifications via firebase-admin (live data).
 * Block them in mock mode: on Vercel preview deployments and locally with NEXT_PUBLIC_MOCK_DATA=1.
 */
export function middleware(_req: NextRequest) {
  const isPreview = process.env.VERCEL_ENV === 'preview'
  const isMock = process.env.NEXT_PUBLIC_MOCK_DATA === '1'
  if (isPreview || isMock) {
    return NextResponse.json({ error: 'API disabled in mock mode / preview deployments' }, { status: 403 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
