import type { Metadata } from 'next'
import { PageIntro } from '@/components/page-intro'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in or create an account to save your ASTRAE community profile and activity.',
}

export default function LoginPage() {
  return (
    <>
      <PageIntro
        index="vi."
        eyebrow="Account access"
        lines={['Your space,', <em key="e">remembered.</em>]}
        intro="Sign in to sync your saved discussions, votes, and display profile across devices. You can still choose to post or reply anonymously at any time."
        image="/images/community.png"
        imageAlt="Warm evening light across a quiet table"
      />
      <section className="bg-ivory px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-md">
          <LoginForm />
        </div>
      </section>
    </>
  )
}
