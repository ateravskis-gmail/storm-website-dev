import 'server-only'

import { EventsError } from './events-db'

type PutBlobResponse = {
  url: string
  downloadUrl?: string
  pathname: string
}

export async function uploadEventImage(pathname: string, data: Buffer, contentType: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new EventsError(503, 'Image storage is not configured.')

  const url = new URL(`/${pathname}`, 'https://blob.vercel-storage.com')
  url.searchParams.set('access', 'public')
  url.searchParams.set('addRandomSuffix', '0')

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'x-api-version': '7',
      'x-content-type': contentType,
    },
    body: new Uint8Array(data),
  })

  if (!response.ok) {
    throw new EventsError(503, 'The image could not be uploaded.')
  }

  const blob = (await response.json()) as PutBlobResponse
  if (!blob.url) throw new EventsError(503, 'The image could not be uploaded.')
  return blob.url
}
