import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import EventCard from '@/components/EventCard'
import PageBanners from '@/components/PageBanners'
import { listPublishedWebinars } from '@/lib/events-db'
import { getEventTiming } from '@/lib/events'
import { siteConfig } from '@/lib/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Register for upcoming Storm live webinars on SWPPP writing, mapping, and stormwater compliance.',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Events | Storm',
    description: 'Register for upcoming Storm live webinars on SWPPP writing, mapping, and stormwater compliance.',
    url: `${siteConfig.url}/events`,
    type: 'website',
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: 'Storm Events',
      },
    ],
  },
}

export default async function EventsPage() {
  const published = await listPublishedWebinars()
  const upcoming = published.filter((webinar) => getEventTiming(webinar) !== 'past')
  const past = published.filter((webinar) => getEventTiming(webinar) === 'past').reverse()

  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light">
      <Navbar forceScrolled />
      <PageBanners reserveNav />

      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6">
              <span className="text-gradient">Storm Events</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Live Zoom webinars on SWPPP writing, mapping, and stormwater compliance.
            </p>
          </div>

          {upcoming.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {upcoming.map((webinar) => (
                <EventCard key={webinar.id} webinar={webinar} />
              ))}
            </div>
          ) : (
            <div className="max-w-xl mx-auto text-center bg-white rounded-2xl shadow-lg px-8 py-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">No upcoming webinars</h2>
              <p className="text-gray-600">
                {past.length > 0
                  ? 'There are no live or upcoming Storm webinars right now. Browse past sessions below, or check back soon.'
                  : 'There are no live or upcoming Storm webinars right now. Check back soon.'}
              </p>
            </div>
          )}

          {past.length > 0 && (
            <div className="max-w-6xl mx-auto mt-20">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Past events</h2>
              <div className="grid md:grid-cols-2 gap-8">
                {past.map((webinar) => (
                  <EventCard key={webinar.id} webinar={webinar} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  )
}
