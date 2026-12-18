import { NextRequest, NextResponse } from 'next/server'

const DOCS_COOKIE = 'storm_docs_access'
const DOCS_MESSAGE = 'storm-docs-access-v1'
const ADMIN_COOKIE = 'storm_events_admin'
const ADMIN_MESSAGE = 'storm-events-admin-v1'

async function signature(password: string, message: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function sameValue(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

async function gatedResponse(
  request: NextRequest,
  options: {
    password: string | undefined
    cookie: string
    message: string
    loginPath: string
    publicPaths: string[]
  }
) {
  const path = request.nextUrl.pathname
  const publicPath = options.publicPaths.includes(path)
  let response: NextResponse

  if (
    !publicPath &&
    (!options.password ||
      !sameValue(request.cookies.get(options.cookie)?.value ?? '', await signature(options.password, options.message)))
  ) {
    const url = request.nextUrl.clone()
    url.pathname = options.loginPath
    url.search = ''
    response = NextResponse.redirect(url)
  } else {
    response = NextResponse.next()
  }

  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  return response
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  if (path.startsWith('/docs')) {
    return gatedResponse(request, {
      password: process.env.DOCS_PASSWORD,
      cookie: DOCS_COOKIE,
      message: DOCS_MESSAGE,
      loginPath: '/docs/login',
      publicPaths: ['/docs/login', '/docs/auth', '/docs/logout'],
    })
  }

  return gatedResponse(request, {
    password: process.env.EVENTS_ADMIN_PASSWORD,
    cookie: ADMIN_COOKIE,
    message: ADMIN_MESSAGE,
    loginPath: '/admin/login',
    publicPaths: ['/admin/login', '/admin/auth', '/admin/logout'],
  })
}

export const config = {
  matcher: [
    '/docs/:path*',
    '/admin',
    '/admin/login',
    '/admin/auth',
    '/admin/logout',
    '/admin/events',
    '/admin/events/:path*',
  ],
}
