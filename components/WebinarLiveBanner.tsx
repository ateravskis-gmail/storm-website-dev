import type { LiveWebinar } from '@/lib/events'

export default function WebinarLiveBanner({ webinar }: { webinar: LiveWebinar }) {
  return (
    <section aria-label="Live webinar" className="relative bg-gradient-to-r from-storm-primary via-blue-500 to-storm-secondary text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col items-center gap-2.5 lg:flex-row lg:justify-between">
          <p className="text-center text-sm sm:text-base font-semibold leading-snug lg:text-left">
            <span className="inline-flex items-center gap-2 font-bold uppercase tracking-[0.16em]">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
              </span>
              Live now
            </span>
            <span className="mx-2 text-white/40">·</span>
            {webinar.title}
          </p>
          <a
            href={webinar.zoomRegistrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-storm-dark transition-colors hover:bg-storm-light whitespace-nowrap"
          >
            Join webinar
          </a>
        </div>
      </div>
    </section>
  )
}
