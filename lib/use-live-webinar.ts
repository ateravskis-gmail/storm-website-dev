'use client'

import { useEffect, useState } from 'react'
import type { LiveWebinar } from './events'

export function useLiveWebinar(enabled = true) {
  const [webinar, setWebinar] = useState<LiveWebinar | null>(null)

  useEffect(() => {
    if (!enabled) return

    let cancelled = false

    const load = async () => {
      try {
        const response = await fetch('/api/events/live', { cache: 'no-store' })
        if (!response.ok) {
          if (!cancelled) setWebinar(null)
          return
        }
        const data = (await response.json()) as { webinar?: LiveWebinar | null }
        if (!cancelled) setWebinar(data.webinar ?? null)
      } catch {
        if (!cancelled) setWebinar(null)
      }
    }

    load()
    const timer = setInterval(load, 30000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [enabled])

  return webinar
}
