import { NextResponse } from 'next/server'
import { getLiveWebinar } from '@/lib/events-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const webinar = await getLiveWebinar()
    if (!webinar) return NextResponse.json({ webinar: null })
    return NextResponse.json({
      webinar: {
        slug: webinar.slug,
        title: webinar.title,
        zoomRegistrationUrl: webinar.zoomRegistrationUrl,
      },
    })
  } catch {
    return NextResponse.json({ webinar: null })
  }
}
