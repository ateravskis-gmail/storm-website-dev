import { NextRequest, NextResponse } from 'next/server'
import { parseWebinarPayload } from '@/lib/admin-api'
import { AdminError, requireAdminRequest } from '@/lib/events-admin'
import { createWebinar, EventsError, listAllWebinars } from '@/lib/events-db'

export const dynamic = 'force-dynamic'

function jsonError(error: unknown) {
  if (error instanceof EventsError || error instanceof AdminError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
}

export async function GET(request: NextRequest) {
  try {
    requireAdminRequest(request)
    const webinars = await listAllWebinars()
    return NextResponse.json({ webinars })
  } catch (error) {
    return jsonError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    requireAdminRequest(request)
    const webinar = await createWebinar(parseWebinarPayload(await request.json()))
    return NextResponse.json({ webinar })
  } catch (error) {
    return jsonError(error)
  }
}
