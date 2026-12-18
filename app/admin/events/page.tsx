import Link from 'next/link'
import { redirect } from 'next/navigation'
import AdminHeader from './AdminHeader'
import { isAdminSession } from '@/lib/events-admin'
import { listAllWebinars } from '@/lib/events-db'
import { formatEventDateTime, getEventTiming } from '@/lib/events'

export const dynamic = 'force-dynamic'

export default async function AdminEventsPage() {
  if (!isAdminSession()) redirect('/admin/login')

  let webinars = [] as Awaited<ReturnType<typeof listAllWebinars>>
  let loadError: string | null = null
  try {
    webinars = await listAllWebinars()
  } catch {
    loadError = 'Event storage could not be reached. Check that the database is configured.'
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-storm-light via-white to-storm-light px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <AdminHeader title="Webinar listings" action={{ href: '/admin/events/new', label: 'New event' }} />

        {loadError ? (
          <p className="bg-white rounded-2xl shadow-lg p-6 text-red-700">{loadError}</p>
        ) : webinars.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <p className="text-slate-600 mb-4">No webinars yet. Create a listing and paste the Zoom registration URL.</p>
            <Link href="/admin/events/new" className="text-storm-primary font-semibold">
              Create an event
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold hidden md:table-cell">Starts</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {webinars.map((webinar) => {
                  const timing = webinar.status === 'published' ? getEventTiming(webinar) : webinar.status
                  return (
                    <tr key={webinar.id} className="border-t border-slate-100">
                      <td className="px-4 py-4">
                        <div className="font-semibold text-slate-900">{webinar.title}</div>
                        <div className="text-slate-500 mt-1 md:hidden">{formatEventDateTime(webinar.startsAt)}</div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell text-slate-600">
                        {formatEventDateTime(webinar.startsAt)}
                      </td>
                      <td className="px-4 py-4 capitalize text-slate-700">{timing}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-3">
                          <Link href={`/admin/events/${webinar.id}`} className="font-semibold text-storm-primary">
                            Edit
                          </Link>
                          {webinar.status === 'published' && (
                            <Link href={`/events/${webinar.slug}`} className="font-semibold text-slate-600" target="_blank">
                              View
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
