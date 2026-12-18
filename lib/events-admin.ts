import 'server-only'

import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

export const EVENTS_ADMIN_COOKIE = 'storm_events_admin'
export const EVENTS_ADMIN_MESSAGE = 'storm-events-admin-v1'

export class AdminError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function adminSignature(password: string) {
  return createHmac('sha256', password).update(EVENTS_ADMIN_MESSAGE).digest('hex')
}

export function signaturesMatch(actual: string, expected: string) {
  const left = Buffer.from(actual)
  const right = Buffer.from(expected)
  return left.length === right.length && timingSafeEqual(left, right)
}

export function adminPassword() {
  return process.env.EVENTS_ADMIN_PASSWORD ?? ''
}

export function isAdminRequest(request: NextRequest) {
  const password = adminPassword()
  if (!password) return false
  return signaturesMatch(request.cookies.get(EVENTS_ADMIN_COOKIE)?.value ?? '', adminSignature(password))
}

export function requireAdminRequest(request: NextRequest) {
  if (!isAdminRequest(request)) throw new AdminError(401, 'Please sign in again.')
}

export function isAdminSession() {
  const password = adminPassword()
  if (!password) return false
  return signaturesMatch(cookies().get(EVENTS_ADMIN_COOKIE)?.value ?? '', adminSignature(password))
}
