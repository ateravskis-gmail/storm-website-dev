'use client'

import SaleBanner from './SaleBanner'
import WebinarLiveBanner from './WebinarLiveBanner'
import { useBlackFridaySale } from '@/lib/black-friday-sale'
import { useLiveWebinar } from '@/lib/use-live-webinar'
import type { LiveWebinar } from '@/lib/events'

export default function PageBanners({
  includeSale = false,
  live,
  reserveNav = false,
}: {
  includeSale?: boolean
  live?: LiveWebinar | null
  reserveNav?: boolean
}) {
  const { saleActive } = useBlackFridaySale()
  const fetchedLive = useLiveWebinar(live === undefined)
  const liveWebinar = live !== undefined ? live : fetchedLive
  const showSale = includeSale && saleActive
  const showLive = Boolean(liveWebinar)

  if (!showSale && !showLive && !reserveNav) return null

  return (
    <>
      <div className="h-20" aria-hidden="true" />
      {showSale ? <SaleBanner withNavSpacer={false} /> : null}
      {liveWebinar ? <WebinarLiveBanner webinar={liveWebinar} /> : null}
    </>
  )
}
