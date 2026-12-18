import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Event admin access',
  robots: { index: false, follow: false },
}

export default function AdminLogin({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-storm-dark to-slate-900 px-5 py-16 flex items-center justify-center">
      <div aria-hidden="true" className="absolute -top-24 -right-16 h-96 w-96 rounded-full bg-storm-secondary/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 -left-16 h-96 w-96 rounded-full bg-storm-primary/25 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Link href="/" aria-label="Storm home" className="inline-block mb-9 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
          <Image src="/storm-logo-white.png" alt="Storm" width={132} height={42} className="h-auto" priority />
        </Link>
        <div className="rounded-3xl border border-white/70 bg-white p-8 sm:p-10 shadow-2xl">
          <p className="text-xs font-bold tracking-widest uppercase text-storm-primary mb-3">Storm events</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Enter your password</h1>
          <p className="mt-3 text-slate-600 leading-relaxed">
            Publish webinar listings and featured images. Registration and reminder emails stay in Zoom.
          </p>
          <form action="/admin/auth" method="post" className="mt-8">
            <label htmlFor="password" className="block text-sm font-semibold text-slate-800 mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-storm-primary focus:ring-2 focus:ring-blue-100"
            />
            {searchParams.error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                That password didn’t work. Please try again.
              </p>
            )}
            <button
              type="submit"
              className="mt-5 w-full rounded-full bg-gradient-storm px-4 py-3 font-semibold text-white shadow-lg shadow-blue-500/20 transition-shadow hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Continue to event admin
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
