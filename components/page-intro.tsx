import { Eyebrow } from '@/components/editorial'
import { FloatingShape, MaskedLines, Reveal, RevealImage } from '@/components/motion/primitives'

export function PageIntro({
  index,
  eyebrow,
  lines,
  intro,
  image,
  imageAlt,
}: {
  index: string
  eyebrow: string
  lines: React.ReactNode[]
  intro: string
  image: string
  imageAlt: string
}) {
  return (
    <section aria-labelledby="page-title" className="relative overflow-hidden">
      <FloatingShape className="-right-24 top-10 size-80 bg-lavender md:size-[28rem]" duration={12} />
      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-5 pb-20 pt-12 md:px-10 lg:grid-cols-12 lg:gap-6 lg:pb-32 lg:pt-20">
        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow index={index}>{eyebrow}</Eyebrow>
          </Reveal>
          <MaskedLines
            as="h1"
            id="page-title"
            onMount
            delay={0.2}
            className="mt-10 font-serif text-6xl leading-[0.92] tracking-[-0.02em] text-plum md:text-8xl lg:text-[7.5rem]"
            lines={lines}
          />
          <Reveal delay={0.6}>
            <p className="mt-10 max-w-xl text-lg leading-relaxed text-plum/80 text-pretty">{intro}</p>
          </Reveal>
        </div>
        <div className="lg:col-span-4 lg:col-start-9 lg:pt-16">
          <RevealImage
            src={image}
            alt={imageAlt}
            onMount
            priority
            delay={0.3}
            className="aspect-[4/5] w-full rounded-t-[10rem] rounded-b-sm"
            sizes="(min-width: 1024px) 33vw, 100vw"
          />
        </div>
      </div>
    </section>
  )
}

export function Section({
  title,
  children,
  aside,
  tone = 'ivory',
}: {
  title: React.ReactNode
  children: React.ReactNode
  aside?: React.ReactNode
  tone?: 'ivory' | 'lavender' | 'plum'
}) {
  const tones = {
    ivory: 'bg-ivory text-plum',
    lavender: 'bg-lavender text-plum',
    plum: 'grain bg-plum text-ivory',
  }
  return (
    <section className={`relative overflow-hidden ${tones[tone]}`}>
      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-serif text-4xl leading-[1.05] text-balance md:text-5xl">{title}</h2>
          </Reveal>
          {aside && <Reveal delay={0.1} className="mt-6">{aside}</Reveal>}
        </div>
        <div className="lg:col-span-7 lg:col-start-6">{children}</div>
      </div>
    </section>
  )
}

export function NumberedList({
  items,
  dark = false,
}: {
  items: { title: string; body: string; meta?: string }[]
  dark?: boolean
}) {
  const line = dark ? 'border-ivory/15' : 'border-plum/15'
  return (
    <ol className={`border-t ${line}`}>
      {items.map((item, i) => (
        <li key={item.title} className={`border-b ${line}`}>
          <Reveal delay={i * 0.06} y={16}>
            <div className="group grid grid-cols-[2.5rem_1fr] gap-4 py-8 md:grid-cols-[3rem_1fr_auto]">
              <span className="pt-2 text-xs tracking-[0.2em] opacity-50">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="font-serif text-2xl transition-transform duration-500 group-hover:translate-x-2 md:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 max-w-xl leading-relaxed opacity-75">{item.body}</p>
              </div>
              {item.meta && (
                <span className="col-start-2 text-xs uppercase tracking-[0.18em] opacity-55 md:col-start-3 md:pt-3">
                  {item.meta}
                </span>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}
