import { createHmac, timingSafeEqual } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { EVENTS_ADMIN_COOKIE, EVENTS_ADMIN_MESSAGE } from '@/lib/events-admin'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const expected = process.env.EVENTS_ADMIN_PASSWORD
  const form = await request.formData()
  const submitted = form.get('password')
  const provided = typeof submitted === 'string' ? Buffer.from(submitted) : Buffer.alloc(0)
  const correct = Buffer.from(expected ?? '')
  const valid = Boolean(expected) && provided.length === correct.length && timingSafeEqual(provided, correct)
  const url = new URL(valid ? '/admin/events' : '/admin/login?error=1', request.url)
  const response = NextResponse.redirect(url, 303)
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')

  if (valid && expected) {
    const signature = createHmac('sha256', expected).update(EVENTS_ADMIN_MESSAGE).digest('hex')
    response.cookies.set(EVENTS_ADMIN_COOKIE, signature, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/admin',
      maxAge: 60 * 60 * 24 * 7,
    })
  }
  return response
}
