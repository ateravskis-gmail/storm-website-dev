export const EVENT_TIMEZONE = 'America/Los_Angeles'

export type WebinarStatus = 'draft' | 'published' | 'cancelled'

export type Webinar = {
  id: string
  slug: string
  title: string
  description: string
  startsAt: Date
  endsAt: Date
  timezone: string
  zoomRegistrationUrl: string
  featuredImageUrl: string | null
  featuredImageAlt: string | null
  status: WebinarStatus
  createdAt: Date
  updatedAt: Date
}

export type LiveWebinar = {
  slug: string
  title: string
  zoomRegistrationUrl: string
}

export type EventTiming = 'upcoming' | 'live' | 'past'

export function getEventTiming(webinar: Pick<Webinar, 'startsAt' | 'endsAt'>, now = Date.now()): EventTiming {
  const start = webinar.startsAt.getTime()
  const end = webinar.endsAt.getTime()
  if (now < start) return 'upcoming'
  if (now <= end) return 'live'
  return 'past'
}

export function isWebinarLive(webinar: Pick<Webinar, 'status' | 'startsAt' | 'endsAt'>, now = Date.now()) {
  return webinar.status === 'published' && getEventTiming(webinar, now) === 'live'
}

function part(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return parts.find((item) => item.type === type)?.value ?? ''
}

export function formatEventDateTime(date: Date, timeZone = EVENT_TIMEZONE) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date)
}

export function formatEventDate(date: Date, timeZone = EVENT_TIMEZONE) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatEventTime(date: Date, timeZone = EVENT_TIMEZONE) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date)
}

export function toPacificInputValue(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: EVENT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  return `${part(parts, 'year')}-${part(parts, 'month')}-${part(parts, 'day')}T${part(parts, 'hour')}:${part(parts, 'minute')}`
}

function timezoneOffsetMs(date: Date, timeZone: string) {
  const name =
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'longOffset',
    })
      .formatToParts(date)
      .find((item) => item.type === 'timeZoneName')?.value ?? 'GMT'

  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name)
  if (!match) return 0
  const sign = match[1] === '-' ? -1 : 1
  const hours = Number(match[2])
  const minutes = Number(match[3] ?? 0)
  return sign * (hours * 60 + minutes) * 60 * 1000
}

export function pacificWallTimeToUtc(local: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/.exec(local)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  const asUtc = Date.UTC(year, month - 1, day, hour, minute, 0)
  const first = asUtc - timezoneOffsetMs(new Date(asUtc), EVENT_TIMEZONE)
  const utc = asUtc - timezoneOffsetMs(new Date(first), EVENT_TIMEZONE)
  return new Date(utc)
}

export function slugifyTitle(title: string) {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return slug || 'webinar'
}

export function excerpt(text: string, length = 160) {
  const trimmed = text.trim().replace(/\s+/g, ' ')
  if (trimmed.length <= length) return trimmed
  return `${trimmed.slice(0, length).replace(/\s+\S*$/, '')}…`
}

export function isZoomRegistrationUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us'))
  } catch {
    return false
  }
}
