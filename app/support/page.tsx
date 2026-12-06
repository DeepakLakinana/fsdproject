import type { Metadata } from 'next'
import { ShieldAlert } from 'lucide-react'
import { Eyebrow } from '@/components/editorial'
import { SupportBookingForm } from '@/components/support/booking-form'

export const metadata: Metadata = {
  title: 'Find Support',
  description: 'Book a confidential appointment with a licensed therapist or an ASTRAE team member.',
}

export default function FindSupportPage() {
  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-[960px] px-5 pb-8 pt-10 md:px-10 md:pt-14">
        <Eyebrow index="iii.">Find support</Eyebrow>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-plum md:text-6xl">
          Book a <em>conversation.</em>
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-plum/75">
          Choose between a licensed therapist or a trained ASTRAE team member, and pick a time that feels right.
        </p>
      </section>

      <section aria-label="Emergency notice" className="mx-auto max-w-[960px] px-5 pb-8 md:px-10">
        <div className="flex flex-col gap-2 rounded-2xl bg-rose/70 px-5 py-3.5 text-sm text-plum sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert aria-hidden="true" className="size-4 shrink-0" />
            <span>In immediate danger?</span>
          </div>
          <p className="text-plum/85">
            Contact your local emergency number now. ASTRAE is not an emergency service.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[960px] px-5 pb-20 md:px-10">
        <SupportBookingForm />
      </section>
    </div>
  )
}
