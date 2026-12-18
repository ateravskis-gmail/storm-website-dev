import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageBanners from '@/components/PageBanners'

export default function EventNotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light">
      <Navbar forceScrolled />
      <PageBanners reserveNav />
      <div className="pt-12 pb-20 px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-bold mb-4">Event not found</h1>
        <p className="text-gray-600 mb-6">That webinar is not available or may have been unpublished.</p>
        <Link href="/events" className="text-storm-primary hover:text-storm-secondary font-semibold">
          Back to Events
        </Link>
      </div>
      <Footer />
    </main>
  )
}
