import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageBanners from '@/components/PageBanners'
import { getWebinarBySlug } from '@/lib/events-db'
import { formatEventDate, formatEventTime, getEventTiming } from '@/lib/events'
import { siteConfig } from '@/lib/site'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const webinar = await getWebinarBySlug(params.slug)
  if (!webinar || webinar.status !== 'published') {
    return { title: 'Event' }
  }

  return {
    title: webinar.title,
    description: webinar.description || `Register for ${webinar.title}, a live Storm webinar.`,
    alternates: { canonical: `/events/${webinar.slug}` },
    openGraph: {
      title: `${webinar.title} | Storm`,
      description: webinar.description || `Register for ${webinar.title}, a live Storm webinar.`,
      url: `${siteConfig.url}/events/${webinar.slug}`,
      type: 'website',
      images: webinar.featuredImageUrl
        ? [{ url: webinar.featuredImageUrl, alt: webinar.featuredImageAlt || webinar.title }]
        : [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: webinar.title }],
    },
  }
}

export default async function EventDetailPage({ params }: PageProps) {
  const webinar = await getWebinarBySlug(params.slug)
  if (!webinar || webinar.status !== 'published') notFound()

  const timing = getEventTiming(webinar)
  const imageAlt = webinar.featuredImageAlt?.trim() || webinar.title
  const registerLabel = timing === 'live' ? 'Join / Register' : 'Register'
  const showRegister = timing !== 'past'

  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light">
      <Navbar forceScrolled />
      <PageBanners reserveNav />

      <article className="pt-12 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link href="/events" className="inline-flex items-center text-storm-primary hover:text-storm-secondary transition-colors font-semibold mb-8">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            All events
          </Link>

          {webinar.featuredImageUrl ? (
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-10 bg-gradient-to-br from-storm-primary to-storm-secondary">
              <Image
                src={webinar.featuredImageUrl}
                alt={imageAlt}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
                priority
                unoptimized
              />
            </div>
          ) : (
            <div className="aspect-video rounded-2xl overflow-hidden shadow-lg mb-10 bg-gradient-to-br from-storm-primary to-storm-secondary" />
          )}

          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-storm-primary mb-3">
            {timing === 'live' ? 'Live now' : timing === 'upcoming' ? 'Upcoming webinar' : 'Past webinar'}
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{webinar.title}</h1>
          <p className="text-lg text-gray-600 mb-8">
            {formatEventDate(webinar.startsAt, webinar.timezone)}
            <span className="mx-2 text-gray-300">·</span>
            {formatEventTime(webinar.startsAt, webinar.timezone)}
            {' – '}
            {formatEventTime(webinar.endsAt, webinar.timezone)}
          </p>

          {webinar.description && (
            <div className="bg-white rounded-2xl p-8 md:p-10 shadow-lg mb-8">
              <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">{webinar.description}</p>
            </div>
          )}

          {showRegister ? (
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <a
                href={webinar.zoomRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-gradient-storm px-8 py-3 font-semibold text-white shadow-lg hover:shadow-xl transition-shadow"
              >
                {registerLabel}
              </a>
              <p className="mt-4 text-sm text-gray-500 max-w-xl">
                Registration opens on Zoom. After you register, Zoom emails you a confirmation with your unique join
                link and sends reminder emails before the webinar. If you already registered, use the join link in that
                email.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <p className="text-gray-600">This webinar has ended. Browse other Storm events for upcoming sessions.</p>
            </div>
          )}
        </div>
      </article>

      <Footer />
    </main>
  )
}
