import type { Metadata } from 'next'
import { NumberedList, PageIntro, Section } from '@/components/page-intro'
import { SampleTag } from '@/components/editorial'
import { ClosingCta } from '@/components/home/closing-cta'
import { sampleResources } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Resources',
  description: 'Guides, checklists and essays on safety, boundaries and support.',
}

const categories = ['Guides', 'Checklists', 'Essays', 'Conversations', 'Digital safety']

export default function ResourcesPage() {
  return (
    <>
      <PageIntro
        index="iv."
        eyebrow="Resources"
        lines={['Read, learn,', <em key="e">prepare.</em>]}
        intro="A growing library — practical when you need a plan, reflective when you need to make sense of things. Articles below are sample titles while the library is written."
        image="/images/resources.png"
        imageAlt="An open notebook and linen-bound books on an ivory table in morning light"
      />
      <Section
        title={<>From the <em>library</em></>}
        aside={
          <div className="flex flex-col items-start gap-5">
            <SampleTag label="Sample articles" />
            <ul className="flex flex-wrap gap-2" aria-label="Categories">
              {categories.map((c) => (
                <li key={c} className="rounded-full border border-plum/20 px-3 py-1 text-sm text-plum/75">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <NumberedList items={sampleResources.map((r) => ({ title: r.title, body: r.category, meta: r.length }))} />
      </Section>
      <ClosingCta />
    </>
  )
}
