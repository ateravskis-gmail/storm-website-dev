import 'server-only'

import { neon } from '@neondatabase/serverless'
import {
  EVENT_TIMEZONE,
  isZoomRegistrationUrl,
  slugifyTitle,
  type Webinar,
  type WebinarStatus,
} from './events'

export class EventsError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export type WebinarInput = {
  title: string
  description: string
  startsAt: Date
  endsAt: Date
  zoomRegistrationUrl: string
  featuredImageUrl: string | null
  featuredImageAlt: string | null
  status: WebinarStatus
}

type Sql = ReturnType<typeof neon>

type WebinarRow = {
  id: string
  slug: string
  title: string
  description: string
  starts_at: string
  ends_at: string
  timezone: string
  zoom_registration_url: string
  featured_image_url: string | null
  featured_image_alt: string | null
  status: WebinarStatus
  created_at: string
  updated_at: string
}

let client: Sql | null = null
let schemaReady = false

function getClient() {
  const url = process.env.DATABASE_URL
  if (!url) return null
  if (!client) client = neon(url)
  return client
}

async function ensureSchema(sql: Sql) {
  if (schemaReady) return
  await sql`
    CREATE TABLE IF NOT EXISTS webinars (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      description text NOT NULL DEFAULT '',
      starts_at timestamptz NOT NULL,
      ends_at timestamptz NOT NULL,
      timezone text NOT NULL DEFAULT 'America/Los_Angeles',
      zoom_registration_url text NOT NULL,
      featured_image_url text,
      featured_image_alt text,
      status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS webinars_status_starts_idx ON webinars (status, starts_at)`
  schemaReady = true
}

async function withSql(required: true): Promise<Sql>
async function withSql(required?: false): Promise<Sql | null>
async function withSql(required = false) {
  const sql = getClient()
  if (!sql) {
    if (required) throw new EventsError(503, 'Event storage is not configured.')
    return null
  }
  await ensureSchema(sql)
  return sql
}

function mapWebinar(row: WebinarRow): Webinar {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    startsAt: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
    timezone: row.timezone,
    zoomRegistrationUrl: row.zoom_registration_url,
    featuredImageUrl: row.featured_image_url,
    featuredImageAlt: row.featured_image_alt,
    status: row.status,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

function validateInput(input: WebinarInput) {
  const title = input.title.trim()
  const description = input.description.trim()
  const zoomRegistrationUrl = input.zoomRegistrationUrl.trim()
  const featuredImageUrl = input.featuredImageUrl?.trim() || null
  const featuredImageAlt = input.featuredImageAlt?.trim() || null

  if (!title || title.length > 200) throw new EventsError(400, 'Please enter a title of up to 200 characters.')
  if (description.length > 4000) throw new EventsError(400, 'Please keep the description under 4,000 characters.')
  if (Number.isNaN(input.startsAt.getTime()) || Number.isNaN(input.endsAt.getTime())) {
    throw new EventsError(400, 'Please enter a valid start and end time.')
  }
  if (input.endsAt.getTime() <= input.startsAt.getTime()) {
    throw new EventsError(400, 'The end time must be after the start time.')
  }
  if (!isZoomRegistrationUrl(zoomRegistrationUrl)) {
    throw new EventsError(400, 'Please enter a valid Zoom registration URL.')
  }
  if (!['draft', 'published', 'cancelled'].includes(input.status)) {
    throw new EventsError(400, 'Please choose a valid status.')
  }
  if (featuredImageAlt && featuredImageAlt.length > 200) {
    throw new EventsError(400, 'Please keep the image description under 200 characters.')
  }

  return {
    title,
    description,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    zoomRegistrationUrl,
    featuredImageUrl,
    featuredImageAlt,
    status: input.status,
  }
}

async function uniqueSlug(sql: Sql, title: string, ignoreId?: string) {
  const base = slugifyTitle(title)
  const rows = ignoreId
    ? await sql`SELECT slug FROM webinars WHERE slug LIKE ${`${base}%`} AND id <> ${ignoreId}`
    : await sql`SELECT slug FROM webinars WHERE slug LIKE ${`${base}%`}`
  const used = new Set((rows as { slug: string }[]).map((row) => row.slug))
  if (!used.has(base)) return base
  for (let index = 2; index < 1000; index += 1) {
    const candidate = `${base}-${index}`
    if (!used.has(candidate)) return candidate
  }
  throw new EventsError(500, 'Could not create a unique event URL.')
}

export async function listPublishedWebinars() {
  const sql = await withSql()
  if (!sql) return []
  const rows = (await sql`
    SELECT * FROM webinars
    WHERE status = 'published'
    ORDER BY starts_at ASC
  `) as WebinarRow[]
  return rows.map(mapWebinar)
}

export async function listAllWebinars() {
  const sql = await withSql(true)
  const rows = (await sql`SELECT * FROM webinars ORDER BY starts_at DESC`) as WebinarRow[]
  return rows.map(mapWebinar)
}

export async function getWebinarBySlug(slug: string) {
  const sql = await withSql()
  if (!sql) return null
  const rows = (await sql`SELECT * FROM webinars WHERE slug = ${slug} LIMIT 1`) as WebinarRow[]
  return rows[0] ? mapWebinar(rows[0]) : null
}

export async function getWebinarById(id: string) {
  const sql = await withSql(true)
  const rows = (await sql`SELECT * FROM webinars WHERE id = ${id} LIMIT 1`) as WebinarRow[]
  return rows[0] ? mapWebinar(rows[0]) : null
}

export async function getLiveWebinar(now = new Date()) {
  const sql = await withSql()
  if (!sql) return null
  const rows = (await sql`
    SELECT * FROM webinars
    WHERE status = 'published'
      AND starts_at <= ${now.toISOString()}
      AND ends_at >= ${now.toISOString()}
    ORDER BY starts_at DESC
    LIMIT 1
  `) as WebinarRow[]
  return rows[0] ? mapWebinar(rows[0]) : null
}

export async function createWebinar(input: WebinarInput) {
  const sql = await withSql(true)
  const data = validateInput(input)
  const slug = await uniqueSlug(sql, data.title)
  const rows = (await sql`
    INSERT INTO webinars (
      slug, title, description, starts_at, ends_at, timezone,
      zoom_registration_url, featured_image_url, featured_image_alt, status
    )
    VALUES (
      ${slug}, ${data.title}, ${data.description}, ${data.startsAt.toISOString()}, ${data.endsAt.toISOString()}, ${EVENT_TIMEZONE},
      ${data.zoomRegistrationUrl}, ${data.featuredImageUrl}, ${data.featuredImageAlt}, ${data.status}
    )
    RETURNING *
  `) as WebinarRow[]
  return mapWebinar(rows[0])
}

export async function updateWebinar(id: string, input: WebinarInput) {
  const sql = await withSql(true)
  const existing = await getWebinarById(id)
  if (!existing) throw new EventsError(404, 'That event could not be found.')
  const data = validateInput(input)
  const rows = (await sql`
    UPDATE webinars
    SET
      title = ${data.title},
      description = ${data.description},
      starts_at = ${data.startsAt.toISOString()},
      ends_at = ${data.endsAt.toISOString()},
      zoom_registration_url = ${data.zoomRegistrationUrl},
      featured_image_url = ${data.featuredImageUrl},
      featured_image_alt = ${data.featuredImageAlt},
      status = ${data.status},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `) as WebinarRow[]
  return mapWebinar(rows[0])
}

export async function setWebinarStatus(id: string, status: WebinarStatus) {
  const sql = await withSql(true)
  if (!['draft', 'published', 'cancelled'].includes(status)) {
    throw new EventsError(400, 'Please choose a valid status.')
  }
  const rows = (await sql`
    UPDATE webinars
    SET status = ${status}, updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `) as WebinarRow[]
  if (!rows[0]) throw new EventsError(404, 'That event could not be found.')
  return mapWebinar(rows[0])
}
