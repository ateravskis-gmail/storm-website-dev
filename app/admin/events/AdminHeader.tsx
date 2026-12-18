import Link from 'next/link'

export default function AdminHeader({ title, action }: { title: string; action?: { href: string; label: string } }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
      <div>
        <p className="text-xs font-bold tracking-widest uppercase text-storm-primary mb-2">Storm events</p>
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      </div>
      <div className="flex flex-wrap gap-3">
        {action && (
          <Link href={action.href} className="rounded-full bg-gradient-storm px-5 py-2.5 font-semibold text-white shadow-lg">
            {action.label}
          </Link>
        )}
        <form action="/admin/logout" method="post">
          <button type="submit" className="rounded-full border border-slate-300 px-5 py-2.5 font-semibold text-slate-800">
            Sign out
          </button>
        </form>
      </div>
    </header>
  )
}
