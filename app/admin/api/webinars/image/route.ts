import { randomUUID } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { AdminError, requireAdminRequest } from '@/lib/events-admin'
import { EventsError } from '@/lib/events-db'
import { uploadEventImage } from '@/lib/events-blob'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const MAX = 4 * 1024 * 1024

function jsonError(error: unknown) {
  if (error instanceof EventsError || error instanceof AdminError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  return NextResponse.json({ error: 'The image could not be uploaded.' }, { status: 500 })
}

function imageType(data: Buffer) {
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { ext: 'png', mime: 'image/png' }
  }
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' }
  }
  if (data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' }
  }
  return null
}

export async function POST(request: NextRequest) {
  try {
    requireAdminRequest(request)
    const length = Number(request.headers.get('content-length'))
    if (Number.isFinite(length) && length > MAX + 65536) {
      throw new EventsError(413, 'That image is too large to upload. Please try a smaller file.')
    }
    const form = await request.formData()
    const file = form.get('file')
    if (!file || typeof file === 'string' || file.size < 1 || file.size > MAX) {
      throw new EventsError(400, 'Choose a PNG, JPEG, or WebP image smaller than 4 MB.')
    }
    const data = Buffer.from(await file.arrayBuffer())
    const type = imageType(data)
    if (!type) throw new EventsError(400, 'Choose a PNG, JPEG, or WebP image.')
    const url = await uploadEventImage(`events/${randomUUID()}.${type.ext}`, data, type.mime)
    return NextResponse.json({ url })
  } catch (error) {
    return jsonError(error)
  }
}
