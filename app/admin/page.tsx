import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { Eyebrow } from '@/components/editorial'
import { AdminDashboard } from '@/components/admin/admin-dashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin Portal',
  description: 'Review support appointments and moderate reported community posts and replies.',
}

export default async function AdminPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/login')
  }

  const isAdmin = user.role === 'admin' || user.role === 'moderator'

  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-[1120px] px-5 pb-8 pt-10 md:px-10 md:pt-14">
        <Eyebrow index="adm.">Admin Portal</Eyebrow>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-plum md:text-6xl">
          Care &amp; <em>moderation.</em>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-plum/75">
          Review scheduled support appointments and moderate reported community posts or replies.
        </p>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-20 md:px-10">
        {isAdmin ? (
          <AdminDashboard />
        ) : (
          <div className="rounded-3xl border border-plum/15 bg-white p-8 text-center">
            <h2 className="font-serif text-3xl text-plum">Admin access required</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-plum/70">
              You are signed in as {user.email}. Sign in with an admin account (such as{' '}
              <code>admin@astrae.org</code>) to view appointments and moderation reports.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex rounded-full bg-plum px-6 py-3 text-sm font-medium text-ivory hover:bg-plum-deep"
            >
              Switch account
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
