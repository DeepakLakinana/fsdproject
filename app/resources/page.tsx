import type { Metadata } from 'next'
import Link from 'next/link'
import { ExternalLink, PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Eyebrow } from '@/components/editorial'
import { emergencyHelplines, immediateSafetySteps } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Emergency Helplines & Safety Resources',
  description:
    'Verified 24/7 emergency helplines, women safety numbers, cyber crime reporting, and immediate steps if you are in danger.',
}

export default function ResourcesPage() {
  return (
    <div className="bg-ivory">
      <section className="mx-auto max-w-[1120px] px-5 pb-8 pt-10 md:px-10 md:pt-14">
        <Eyebrow index="iv.">Helplines & Safety</Eyebrow>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-plum md:text-6xl">
          Immediate help, <em>when it matters.</em>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-plum/75">
          Direct, verified 24/7 helplines for police rescue, domestic safety, online abuse, and crisis counselling.
        </p>
      </section>

      <section aria-label="Urgent danger banner" className="mx-auto max-w-[1120px] px-5 pb-10 md:px-10">
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-rose/80 p-5 text-plum sm:flex-row sm:items-center md:p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
            <div>
              <p className="font-serif text-2xl leading-snug">In immediate physical danger?</p>
              <p className="mt-1 text-sm text-plum/85">
                Call emergency services now. ASTRAE is an information and community platform, not an emergency service.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href="tel:112"
              className="inline-flex items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
            >
              <PhoneCall className="size-4" />
              Call 112
            </a>
            <a
              href="tel:181"
              className="inline-flex items-center gap-2 rounded-full border border-plum/30 bg-ivory/75 px-5 py-2.5 text-sm font-medium text-plum transition-colors hover:bg-ivory"
            >
              <PhoneCall className="size-4" />
              Call 181
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="helplines-heading" className="mx-auto max-w-[1120px] px-5 pb-14 md:px-10">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="helplines-heading" className="font-serif text-3xl text-plum md:text-4xl">
            Verified <em>helplines</em>
          </h2>
          <span className="text-xs uppercase tracking-[0.18em] text-plum/55">Tap any number to call</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {emergencyHelplines.map((line) => (
            <article
              key={line.name}
              className="flex flex-col justify-between rounded-3xl border border-plum/15 bg-white p-6 transition-colors hover:border-plum/35"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-lavender px-3 py-1 text-xs font-medium text-plum">
                    {line.category}
                  </span>
                  <span className="text-xs text-plum/60">{line.availability}</span>
                </div>
                <h3 className="mt-4 font-serif text-2xl leading-snug text-plum">{line.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-plum/75">{line.description}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-plum/10 pt-4">
                <a
                  href={line.telHref}
                  className="inline-flex items-center gap-2 rounded-full bg-plum px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
                >
                  <PhoneCall className="size-3.5" />
                  {line.number}
                </a>
                {line.portalUrl && (
                  <a
                    href={line.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-plum/20 px-4 py-2 text-xs font-medium text-plum transition-colors hover:bg-lavender"
                  >
                    {line.portalLabel || 'Official Portal'}
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="safety-steps-heading" className="bg-lavender/70 py-14">
        <div className="mx-auto max-w-[1120px] px-5 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="safety-steps-heading" className="font-serif text-3xl text-plum md:text-4xl">
              If you feel unsafe <em>right now</em>
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-plum/65">
              <ShieldCheck className="size-4" />
              Quick safety checklist
            </span>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {immediateSafetySteps.map((step, i) => (
              <div key={step.title} className="rounded-2xl border border-plum/10 bg-white/85 p-5">
                <span className="text-xs font-medium tracking-[0.2em] text-plum/50">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-1 font-serif text-xl text-plum">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-plum/75">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-plum/15 bg-ivory p-5">
            <p className="text-sm text-plum/80">
              Need someone to talk through a safety plan or book a confidential session?
            </p>
            <Link
              href="/support"
              className="rounded-full bg-plum px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
            >
              Book support session
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
