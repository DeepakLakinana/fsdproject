import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/primitives'

const paths = [
  { href: '/community', label: 'Community', note: 'Rooms to talk, listen and be heard' },
  { href: '/support', label: 'Find Support', note: 'Routes to professional help' },
  { href: '/resources', label: 'Resources', note: 'Guides worth reading slowly' },
  { href: '/about', label: 'About', note: 'Why ASTRAE exists' },
]

export function Introduction() {
  return (
    <section id="explore" aria-labelledby="explore-title" className="scroll-mt-24">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-7">
          <h2 id="explore-title" className="sr-only">
            Explore ASTRAE
          </h2>
          <p className="font-serif text-4xl leading-[1.12] text-plum text-pretty md:text-5xl lg:text-[3.6rem]">
            <span className="italic text-plum/60">Astrae</span> means support — something steady to lean on.
            We&apos;re building a calm, moderated space where women can speak freely, look out for one
            another and find their way to help when they need it.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:pt-3">
          <nav aria-label="Explore ASTRAE">
            <ul className="border-t border-plum/15">
              {paths.map((p, i) => (
                <li key={p.href} className="border-b border-plum/15">
                  <Link href={p.href} className="group flex items-center gap-5 py-5">
                    <span className="w-6 text-xs tabular-nums tracking-[0.16em] text-plum/45">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1">
                      <span className="block font-serif text-2xl transition-transform duration-500 group-hover:translate-x-1.5">
                        {p.label}
                      </span>
                      <span className="mt-0.5 block text-sm text-plum/60">{p.note}</span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-plum/40 transition-all duration-500 group-hover:translate-x-1 group-hover:text-plum"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>
      </div>
    </section>
  )
}
