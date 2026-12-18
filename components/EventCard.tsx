import Image from 'next/image'
import Link from 'next/link'
import { excerpt, formatEventDateTime, getEventTiming, type Webinar } from '@/lib/events'

export default function EventCard({ webinar }: { webinar: Webinar }) {
  const timing = getEventTiming(webinar)
  const imageAlt = webinar.featuredImageAlt?.trim() || webinar.title

  return (
    <article className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow h-full">
      <Link href={`/events/${webinar.slug}`} className="flex flex-col h-full">
        <div className="relative aspect-video bg-gradient-to-br from-storm-primary to-storm-secondary overflow-hidden">
          {webinar.featuredImageUrl ? (
            <Image
              src={webinar.featuredImageUrl}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white/80 text-4xl font-bold">{webinar.title.charAt(0)}</span>
            </div>
          )}
          {timing !== 'past' && (
            <div
              className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                timing === 'live' ? 'bg-red-600 text-white' : 'bg-white/90 text-storm-dark'
              }`}
            >
              {timing === 'live' ? 'Live' : 'Upcoming'}
            </div>
          )}
        </div>
        <div className="p-8 flex flex-col flex-1">
          <p className="text-sm text-gray-500 mb-3">{formatEventDateTime(webinar.startsAt, webinar.timezone)}</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 hover:text-storm-primary transition-colors">
            {webinar.title}
          </h2>
          {webinar.description ? (
            <p className="text-gray-600 leading-relaxed mb-6 line-clamp-3">{excerpt(webinar.description)}</p>
          ) : (
            <div className="mb-6" />
          )}
          <div className="mt-auto flex items-center text-storm-primary font-semibold">
            {timing === 'past' ? 'View details' : 'View event'}
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </Link>
    </article>
  )
}
