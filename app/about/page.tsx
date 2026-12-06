import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { NumberedList, PageIntro, Section } from '@/components/page-intro'
import { MaskedLines, Reveal } from '@/components/motion/primitives'
import { ClosingCta } from '@/components/home/closing-cta'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About',
  description: 'Why ASTRAE exists and the principles shaping it.',
}

const commitments = [
  { title: 'Privacy first', body: 'Collect as little as possible. Make leaving quick. Never sell or share personal stories.' },
  { title: 'Honest about limits', body: 'We will not promise safety we cannot guarantee, or present ourselves as an emergency service.' },
  { title: 'Calm, not alarming', body: 'No sensational headlines or fear-based design. Information should steady you, not shake you.' },
  { title: 'Built with women', body: 'Shaped through listening — and open to correction as we learn what is genuinely useful.' },
]

export default async function AboutPage() {
  const user = await getCurrentUser()
  if (user) {
    redirect('/community')
  }

  return (
    <>
      <PageIntro
        index="v."
        eyebrow="About ASTRAE"
        lines={['Something', <em key="e">steady</em>, 'to lean on.']}
        intro="Astrae means support. This project began with a simple belief: no woman should have to navigate fear, harm or uncertainty on her own."
        image="/images/evening.png"
        imageAlt="A woman walking alone on a quiet street at dusk"
      />
      <section className="bg-lavender">
        <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
          <MaskedLines
            as="p"
            className="max-w-5xl font-serif text-4xl leading-[1.12] text-plum text-balance md:text-6xl"
            lines={[
              'Help is often scattered across',
              'websites, helplines and group chats.',
              <em key="e">We want to gather it in one calm place.</em>,
            ]}
          />
          <Reveal delay={0.2} className="mt-10 max-w-xl text-lg leading-relaxed text-plum/80">
            <p>
              ASTRAE is an early-stage concept. Everything you see — circles, articles and pathways — is
              sample content while the platform is designed carefully and responsibly.
            </p>
          </Reveal>
        </div>
      </section>
      <Section title={<>What we <em>commit to</em></>}>
        <NumberedList items={commitments} />
      </Section>
      <ClosingCta />
    </>
  )
}
