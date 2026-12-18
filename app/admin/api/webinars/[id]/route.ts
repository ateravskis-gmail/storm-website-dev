import { NextRequest, NextResponse } from 'next/server'
import { parseWebinarPayload } from '@/lib/admin-api'
import { AdminError, requireAdminRequest } from '@/lib/events-admin'
import { EventsError, getWebinarById, updateWebinar } from '@/lib/events-db'

export const dynamic = 'force-dynamic'

function jsonError(error: unknown) {
  if (error instanceof EventsError || error instanceof AdminError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
}

type RouteContext = { params: { id: string } }

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    requireAdminRequest(request)
    const webinar = await getWebinarById(params.id)
    if (!webinar) throw new EventsError(404, 'That event could not be found.')
    return NextResponse.json({ webinar })
  } catch (error) {
    return jsonError(error)
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    requireAdminRequest(request)
    const webinar = await updateWebinar(params.id, parseWebinarPayload(await request.json()))
    return NextResponse.json({ webinar })
  } catch (error) {
    return jsonError(error)
  }
}
