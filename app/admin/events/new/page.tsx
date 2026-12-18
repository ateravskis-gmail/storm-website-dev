import { redirect } from 'next/navigation'
import Link from 'next/link'
import AdminHeader from '../AdminHeader'
import EventForm from '../EventForm'
import { isAdminSession } from '@/lib/events-admin'

export const dynamic = 'force-dynamic'

export default function NewEventPage() {
  if (!isAdminSession()) redirect('/admin/login')

  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <AdminHeader title="New webinar" />
        <Link href="/admin/events" className="inline-block mb-6 font-semibold text-storm-primary">
          Back to listings
        </Link>
        <EventForm />
      </div>
    </main>
  )
}
