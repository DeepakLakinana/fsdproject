import Link from 'next/link'
import { navItems } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-plum-deep text-ivory">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-20 md:px-10 md:pt-28">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-4xl leading-tight text-balance md:text-5xl">
              Your safety. <em className="text-rose">Your voice.</em> Your space.
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/65">
              SAHARA is an early-stage concept for a women&apos;s safety, support and community platform.
              It is not an emergency service.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p className="text-xs uppercase tracking-[0.22em] text-ivory/50">Explore</p>
            <ul className="mt-5 space-y-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ivory/85 underline-offset-4 transition-colors hover:text-rose hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.22em] text-ivory/50">In an emergency</p>
            <p className="mt-5 text-sm leading-relaxed text-ivory/85">
              If you or someone else is in immediate danger, please contact your local emergency number
              right away.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/65">
              Use the Quick exit button at the top of any page to leave this site quickly.
            </p>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-20 select-none font-serif text-[22vw] leading-[0.8] tracking-[0.04em] text-ivory/[0.06] md:text-[18vw]"
        >
          SAHARA
        </p>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-ivory/15 pt-6 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} SAHARA. A concept project.</p>
          <p>All people, stories and listings shown are sample content.</p>
        </div>
      </div>
    </footer>
  )
}
