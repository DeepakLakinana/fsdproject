import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { Eyebrow } from '@/components/editorial'
import { StaffPortal } from '@/components/staff/staff-portal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff & Therapist Desk',
  description: 'Accept appointments and support ASTRAE members.',
}

const ALLOWED_ROLES = ['therapist', 'support_member', 'moderator', 'admin']

export default async function StaffPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/login')
  }

  const allowed = ALLOWED_ROLES.includes(user.role)
  const isTherapist = user.role === 'therapist'

  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-[1120px] px-5 pb-8 pt-10 md:px-10 md:pt-14">
        <Eyebrow index="stf.">
          {isTherapist ? 'Therapist Desk' : 'ASTRAE Support Desk'}
        </Eyebrow>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-plum md:text-6xl">
          {isTherapist ? (
            <>
              Counselling <em>appointments.</em>
            </>
          ) : (
            <>
              Support &amp; <em>care desk.</em>
            </>
          )}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-plum/75">
          {isTherapist
            ? `Signed in as ${user.name}. Review, accept, and manage your therapy session requests.`
            : `Signed in as ${user.name}. Accept ASTRAE support appointments and help keep the community safe.`}
        </p>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-20 md:px-10">
        {allowed ? (
          <StaffPortal userName={user.name} userRole={user.role} />
        ) : (
          <div className="rounded-3xl border border-plum/15 bg-white p-8 text-center">
            <h2 className="font-serif text-3xl text-plum">Staff or Therapist access required</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-plum/70">
              You are signed in as a community member ({user.email}). Sign in with a therapist or ASTRAE support
              member account to view this portal.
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
