'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Webinar, WebinarStatus } from '@/lib/events'
import { toPacificInputValue } from '@/lib/events'
import { prepareFeaturedImage } from '@/lib/prepare-event-image'

type EventFormProps = {
  webinar?: Webinar
}

type FormState = {
  title: string
  description: string
  startsAt: string
  endsAt: string
  zoomRegistrationUrl: string
  featuredImageUrl: string
  featuredImageAlt: string
  status: WebinarStatus
}

function initialState(webinar?: Webinar): FormState {
  if (!webinar) {
    return {
      title: '',
      description: '',
      startsAt: '',
      endsAt: '',
      zoomRegistrationUrl: '',
      featuredImageUrl: '',
      featuredImageAlt: '',
      status: 'draft',
    }
  }

  return {
    title: webinar.title,
    description: webinar.description,
    startsAt: toPacificInputValue(new Date(webinar.startsAt)),
    endsAt: toPacificInputValue(new Date(webinar.endsAt)),
    zoomRegistrationUrl: webinar.zoomRegistrationUrl,
    featuredImageUrl: webinar.featuredImageUrl ?? '',
    featuredImageAlt: webinar.featuredImageAlt ?? '',
    status: webinar.status,
  }
}

export default function EventForm({ webinar }: EventFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<FormState>(() => initialState(webinar))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const update = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const prepared = await prepareFeaturedImage(file)
      const body = new FormData()
      body.set('file', prepared)
      const response = await fetch('/admin/api/webinars/image', { method: 'POST', body })
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!response.ok || !data.url) {
        throw new Error(
          data.error ||
            (response.status === 413
              ? 'That image is too large to upload. Please try a smaller file.'
              : 'The image could not be uploaded.')
        )
      }
      update('featuredImageUrl', data.url)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'The image could not be uploaded.')
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const payload = {
        title: form.title,
        description: form.description,
        startsAt: form.startsAt,
        endsAt: form.endsAt,
        zoomRegistrationUrl: form.zoomRegistrationUrl,
        featuredImageUrl: form.featuredImageUrl || null,
        featuredImageAlt: form.featuredImageAlt || null,
        status: form.status,
      }
      const response = await fetch(webinar ? `/admin/api/webinars/${webinar.id}` : '/admin/api/webinars', {
        method: webinar ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await response.json()) as { error?: string; webinar?: { id: string } }
      if (!response.ok) throw new Error(data.error || 'The event could not be saved.')
      router.push('/admin/events')
      router.refresh()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The event could not be saved.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-lg p-6 md:p-8 space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-slate-800 mb-2">
          Title
        </label>
        <input
          id="title"
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
          required
          maxLength={200}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-semibold text-slate-800 mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
          rows={6}
          maxLength={4000}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="startsAt" className="block text-sm font-semibold text-slate-800 mb-2">
            Starts (Pacific Time)
          </label>
          <input
            id="startsAt"
            type="datetime-local"
            value={form.startsAt}
            onChange={(event) => update('startsAt', event.target.value)}
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <div>
          <label htmlFor="endsAt" className="block text-sm font-semibold text-slate-800 mb-2">
            Ends (Pacific Time)
          </label>
          <input
            id="endsAt"
            type="datetime-local"
            value={form.endsAt}
            onChange={(event) => update('endsAt', event.target.value)}
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div>
        <label htmlFor="zoomRegistrationUrl" className="block text-sm font-semibold text-slate-800 mb-2">
          Zoom registration URL
        </label>
        <input
          id="zoomRegistrationUrl"
          type="url"
          value={form.zoomRegistrationUrl}
          onChange={(event) => update('zoomRegistrationUrl', event.target.value)}
          required
          placeholder="https://zoom.us/webinar/register/..."
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label htmlFor="featuredImage" className="block text-sm font-semibold text-slate-800 mb-2">
          Featured image
        </label>
        {form.featuredImageUrl ? (
          <div className="mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.featuredImageUrl} alt={form.featuredImageAlt || form.title || 'Featured image'} className="h-40 w-full max-w-md object-cover rounded-xl border border-slate-200" />
            <button
              type="button"
              onClick={() => update('featuredImageUrl', '')}
              className="mt-2 text-sm font-semibold text-red-700 hover:text-red-800"
            >
              Remove image
            </button>
          </div>
        ) : null}
        <input
          id="featuredImage"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={uploading || saving}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void uploadImage(file)
            event.target.value = ''
          }}
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-storm-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-600"
        />
        <p className="mt-2 text-sm text-slate-500">PNG, JPEG, or WebP. Large photos are resized before upload.</p>
      </div>

      <div>
        <label htmlFor="featuredImageAlt" className="block text-sm font-semibold text-slate-800 mb-2">
          Image description
        </label>
        <input
          id="featuredImageAlt"
          value={form.featuredImageAlt}
          onChange={(event) => update('featuredImageAlt', event.target.value)}
          maxLength={200}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-semibold text-slate-800 mb-2">
          Status
        </label>
        <select
          id="status"
          value={form.status}
          onChange={(event) => update('status', event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-gradient-storm px-6 py-3 font-semibold text-white shadow-lg disabled:opacity-60"
        >
          {saving ? 'Saving…' : webinar ? 'Save event' : 'Create event'}
        </button>
        {webinar && (
          <a
            href={`/events/${webinar.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-800 hover:border-storm-primary"
          >
            Preview public page
          </a>
        )}
      </div>
    </form>
  )
}
