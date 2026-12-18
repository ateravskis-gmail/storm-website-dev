import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import AdminHeader from '../AdminHeader'
import EventForm from '../EventForm'
import { isAdminSession } from '@/lib/events-admin'
import { getWebinarById } from '@/lib/events-db'

export const dynamic = 'force-dynamic'

export default async function EditEventPage({ params }: { params: { id: string } }) {
  if (!isAdminSession()) redirect('/admin/login')

  const webinar = await getWebinarById(params.id)
  if (!webinar) notFound()

  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <AdminHeader title="Edit webinar" />
        <Link href="/admin/events" className="inline-block mb-6 font-semibold text-storm-primary">
          Back to listings
        </Link>
        <EventForm webinar={webinar} />
      </div>
    </main>
  )
}
