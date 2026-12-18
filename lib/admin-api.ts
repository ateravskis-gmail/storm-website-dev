import { pacificWallTimeToUtc, type WebinarStatus } from './events'
import { EventsError, type WebinarInput } from './events-db'

export function parseWebinarPayload(value: unknown): WebinarInput {
  if (!value || typeof value !== 'object') throw new EventsError(400, 'Please provide event details.')
  const data = value as Record<string, unknown>
  const startsAt = typeof data.startsAt === 'string' ? pacificWallTimeToUtc(data.startsAt) : null
  const endsAt = typeof data.endsAt === 'string' ? pacificWallTimeToUtc(data.endsAt) : null
  if (!startsAt || !endsAt) throw new EventsError(400, 'Please enter a valid start and end time in Pacific Time.')
  const status = data.status
  if (status !== 'draft' && status !== 'published' && status !== 'cancelled') {
    throw new EventsError(400, 'Please choose a valid status.')
  }

  return {
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    startsAt,
    endsAt,
    zoomRegistrationUrl: typeof data.zoomRegistrationUrl === 'string' ? data.zoomRegistrationUrl : '',
    featuredImageUrl: typeof data.featuredImageUrl === 'string' ? data.featuredImageUrl : null,
    featuredImageAlt: typeof data.featuredImageAlt === 'string' ? data.featuredImageAlt : null,
    status: status as WebinarStatus,
  }
}
