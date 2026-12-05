import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Eyebrow({
  children,
  className,
  index,
}: {
  children: React.ReactNode
  className?: string
  index?: string
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-current/70',
        className,
      )}
    >
      {index && <span className="font-serif text-base normal-case italic tracking-normal">{index}</span>}
      <span aria-hidden="true" className="h-px w-8 bg-current/40" />
      <span>{children}</span>
    </p>
  )
}

export function SampleTag({ className, label = 'Sample content' }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-current/25 px-2.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-current/70',
        className,
      )}
    >
      {label}
    </span>
  )
}

export function PillLink({
  href,
  children,
  variant = 'solid',
  className,
}: {
  href: string
  children: React.ReactNode
  variant?: 'solid' | 'outline' | 'light'
  className?: string
}) {
  const styles = {
    solid: 'bg-plum text-ivory hover:bg-plum-deep',
    outline: 'border border-current/30 text-current hover:border-current hover:bg-current/[0.04]',
    light: 'bg-ivory text-plum hover:bg-white',
  }
  return (
    <Link
      href={href}
      className={cn(
        'group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-300',
        styles[variant],
        className,
      )}
    >
      {children}
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  )
}
