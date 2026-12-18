import { NextResponse } from 'next/server'
import { EVENTS_ADMIN_COOKIE } from '@/lib/events-admin'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL('/admin/login', request.url), 303)
  response.cookies.set(EVENTS_ADMIN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/admin',
    maxAge: 0,
  })
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  return response
}
