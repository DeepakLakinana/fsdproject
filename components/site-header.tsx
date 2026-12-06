'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Menu, X, LogOut, UserRound } from 'lucide-react'
import { navItems, QUICK_EXIT_URL } from '@/lib/site'
import { EASE } from '@/components/motion/primitives'
import { cn } from '@/lib/utils'

function quickExit() {
  window.location.replace(QUICK_EXIT_URL)
}

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string; role?: string } | null>(null)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  useEffect(() => {
    setOpen(false)
    let active = true
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { name: string; email: string; role?: string } | null } | null) => {
        if (active) setUser(data?.user ?? null)
      })
      .catch(() => {
        if (active) setUser(null)
      })

  return () => {
      active = false
    }
  }, [pathname])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    router.refresh()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const isAdmin = user?.role === 'admin' || user?.role === 'moderator'
  const isStaffOrTherapist = user?.role === 'therapist' || user?.role === 'support_member'
  const visibleNavItems = user ? navItems.filter((item) => item.href !== '/about') : navItems

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: EASE, delay: 0.2 }}
      className={cn(
        'sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500',
        scrolled || open
          ? 'bg-ivory/85 shadow-[0_1px_0_0_rgb(67_36_58/0.1)] backdrop-blur-md'
          : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:h-20 md:gap-6 md:px-10">
        <Link href="/" className="group flex items-baseline gap-2" aria-label="ASTRAE home">
          <span className="font-serif text-2xl leading-none tracking-[0.08em] text-plum sm:text-3xl">ASTRAE</span>
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-rose transition-transform duration-500 group-hover:scale-150"
          />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {visibleNavItems.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className="relative block px-4 py-2 text-sm text-plum/80 transition-colors hover:text-plum"
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-x-4 -bottom-0.5 h-px bg-plum"
                        transition={{ duration: 0.5, ease: EASE }}
                      />
                    )}
                  </Link>
                </li>
              )
            })}
            {isStaffOrTherapist && (
              <li className="relative">
                <Link
                  href="/staff"
                  aria-current={pathname.startsWith('/staff') ? 'page' : undefined}
                  className="relative block px-4 py-2 text-sm font-medium text-plum transition-colors hover:text-plum-deep"
                >
                  {user?.role === 'therapist' ? 'Therapist Desk' : 'Support Desk'}
                  {pathname.startsWith('/staff') && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-4 -bottom-0.5 h-px bg-plum"
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  )}
                </Link>
              </li>
            )}
            {isAdmin && (
              <li className="relative">
                <Link
                  href="/admin"
                  aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                  className="relative block px-4 py-2 text-sm font-medium text-plum transition-colors hover:text-plum-deep"
                >
                  Admin
                  {pathname.startsWith('/admin') && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-4 -bottom-0.5 h-px bg-plum"
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  )}
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-2 rounded-full bg-lavender px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-plum transition-colors hover:bg-rose/40 sm:inline-flex"
              title={`Signed in as ${user.email}`}
            >
              <UserRound aria-hidden="true" className="size-3.5" />
              {user.name} · Sign out
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-plum px-3.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-plum-deep sm:h-auto sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.14em]"
            >
              <UserRound aria-hidden="true" className="size-3.5" />
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={quickExit}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-plum/25 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-plum transition-colors hover:border-plum hover:bg-plum hover:text-ivory sm:h-auto sm:gap-2 sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.14em]"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            <span>Exit</span>
            <span className="hidden sm:inline">quick</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="inline-flex size-10 items-center justify-center rounded-full text-plum transition-colors hover:bg-lavender lg:hidden"
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'calc(100dvh - 4rem)', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="overflow-y-auto bg-ivory lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-5 pb-10 pt-6">
              {visibleNavItems.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.06 }}
                  className="border-b border-plum/10"
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className="flex items-baseline justify-between py-4 font-serif text-3xl text-plum sm:text-4xl"
                  >
                    {item.label}
                    <span className="font-sans text-xs tracking-[0.2em] text-plum/50">0{i + 1}</span>
                  </Link>
                </motion.li>
              ))}
              {isStaffOrTherapist && (
                <li className="border-b border-plum/10">
                  <Link
                    href="/staff"
                    aria-current={pathname.startsWith('/staff') ? 'page' : undefined}
                    className="flex items-baseline justify-between py-4 font-serif text-3xl text-plum sm:text-4xl"
                  >
                    {user?.role === 'therapist' ? 'Therapist Desk' : 'Support Desk'}
                    <span className="font-sans text-xs tracking-[0.2em] text-plum/50">DESK</span>
                  </Link>
                </li>
              )}
              {isAdmin && (
                <li className="border-b border-plum/10">
                  <Link
                    href="/admin"
                    aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                    className="flex items-baseline justify-between py-4 font-serif text-3xl text-plum sm:text-4xl"
                  >
                    Admin Portal
                    <span className="font-sans text-xs tracking-[0.2em] text-plum/50">ADM</span>
                  </Link>
                </li>
              )}
              <li className="mt-6 flex flex-col gap-3">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-lavender px-5 text-sm font-medium text-plum transition-colors hover:bg-rose/40"
                  >
                    <UserRound aria-hidden="true" className="size-4" />
                    Signed in as {user.name} · Sign out
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-plum px-5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
                  >
                    <UserRound aria-hidden="true" className="size-4" />
                    Sign in / Create account
                  </Link>
                )}
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
