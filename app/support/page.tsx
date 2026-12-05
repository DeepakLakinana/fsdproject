import type { Metadata } from 'next'
import { ShieldAlert } from 'lucide-react'
import { NumberedList, PageIntro, Section } from '@/components/page-intro'
import { Reveal } from '@/components/motion/primitives'
import { supportPathways } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Find Support',
  description: 'Support pathways for women — from immediate help to safety planning and supporting a friend.',
}

const planningSteps = [
  { title: 'Name the moments', body: 'Think about the times and places that feel least safe — a commute, a conversation, a particular room.' },
  { title: 'Choose your people', body: 'Pick one or two people you could contact quickly, and agree on a simple word or signal.' },
  { title: 'Keep essentials close', body: 'Identification, a charged phone, some money and any medication — somewhere you can reach easily.' },
  { title: 'Know your exits', body: 'Routes, doors and public places nearby. Familiarity reduces panic when you need to move quickly.' },
]

export default function FindSupportPage() {
  return (
    <>
      <PageIntro
        index="iii."
        eyebrow="Find support"
        lines={['Start where', <em key="e">you are.</em>]}
        intro="Choose the question closest to what you’re feeling. Each pathway points toward a different kind of help — at your pace, with nothing asked of you in return."
        image="/images/support.png"
        imageAlt="Two women’s hands gently holding each other across a table"
      />

      <section aria-label="Emergency notice" className="bg-rose">
        <Reveal className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 md:flex-row md:items-center md:gap-8 md:px-10">
          <ShieldAlert aria-hidden="true" className="size-6 shrink-0 text-plum" />
          <p className="font-serif text-2xl text-plum md:text-3xl">In immediate danger?</p>
          <p className="max-w-2xl text-plum/85">
            Contact your local emergency number now. SAHARA is an information and community space, not an
            emergency or crisis service.
          </p>
        </Reveal>
      </section>

      <Section title={<>Four <em>pathways</em></>}>
        <NumberedList items={supportPathways.map((p) => ({ title: p.title, body: p.body }))} />
      </Section>

      <Section
        tone="plum"
        title={<>A safety plan, <em className="text-rose">gently</em></>}
        aside={
          <p className="max-w-sm leading-relaxed text-ivory/70">
            General guidance only. Every situation is different — adapt what helps and leave what
            doesn&apos;t.
          </p>
        }
      >
        <NumberedList items={planningSteps} dark />
      </Section>
    </>
  )
}
