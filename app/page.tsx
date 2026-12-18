'use client'

import Hero from '@/components/Hero'
// Temporarily hidden: the Everything You Need section.
// import Features from '@/components/Features'
import ExamplePDF from '@/components/ExamplePDF'
// import HowItWorks from '@/components/HowItWorks'
import Testimonials from '@/components/Testimonials'
import Pricing from '@/components/Pricing'
import Team from '@/components/Team'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import FeatureTabs from '@/components/FeatureTabs'
import PageBanners from '@/components/PageBanners'
import { useBlackFridaySale } from '@/lib/black-friday-sale'
import { useLiveWebinar } from '@/lib/use-live-webinar'
// import WeeklyBanner from '@/components/WeeklyBanner'

export default function Home() {
  const { saleActive } = useBlackFridaySale()
  const liveWebinar = useLiveWebinar()

  return (
    <main className="min-h-screen">
      <Navbar forceScrolled={saleActive || Boolean(liveWebinar)} />
      <PageBanners includeSale live={liveWebinar} />
      {/* <WeeklyBanner /> */}
      <Hero />
      <FeatureTabs />
      <ExamplePDF />
      <Testimonials />
      {/* <Features /> */}
      {/* Temporarily hidden: <HowItWorks /> */}
      <Pricing />
      <Team />
      <Footer />
    </main>
  )
}


