import type { Metadata } from 'next'
import { Eyebrow } from '@/components/editorial'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in or create an account to save your ASTRAE community profile and activity.',
}

export default function LoginPage() {
  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-md px-5 pb-16 pt-10 md:pt-14">
        <Eyebrow index="vi.">Account access</Eyebrow>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-plum md:text-5xl">
          Sign in to <em>ASTRAE.</em>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-plum/70">
          Post in the community, book support sessions, or manage your portal.
        </p>

        <div className="mt-8">
          <LoginForm />
        </div>
      </section>
    </div>
  )
}
