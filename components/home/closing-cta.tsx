import { PillLink } from '@/components/editorial'
import { FloatingShape, MaskedLines, Reveal } from '@/components/motion/primitives'

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-rose">
      <FloatingShape className="-left-20 -top-24 size-96 bg-ivory/30" duration={13} />
      <FloatingShape className="-bottom-32 right-[10%] size-[26rem] bg-plum/10" duration={10} distance={28} />
      <div className="relative mx-auto max-w-[1440px] px-5 py-28 text-center md:px-10 md:py-44">
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-plum/70">A steady place to begin</p>
        </Reveal>
        <MaskedLines
          as="h2"
          id="cta-title"
          className="mx-auto mt-8 max-w-5xl font-serif text-5xl leading-[0.98] text-plum md:text-8xl"
          lines={['You don’t have to', <em key="e">carry it alone.</em>]}
        />
        <Reveal delay={0.2}>
          <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-plum/80 text-pretty">
            Whether you&apos;re looking for help, for company, or simply for words that fit — there&apos;s
            room for you here.
          </p>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <PillLink href="/support">Find support</PillLink>
            <PillLink href="/community" variant="light">
              Join the community
            </PillLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
