'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Bookmark, Clock, Flame, Home, NotebookPen } from 'lucide-react'
import { categories } from '@/lib/forum-data'
import { cn } from '@/lib/utils'

const feeds = [
  { key: 'home', label: 'Community Home', href: '/community', icon: Home },
  { key: 'popular', label: 'Popular', href: '/community?sort=popular', icon: Flame },
  { key: 'latest', label: 'Latest', href: '/community?sort=new', icon: Clock },
  { key: 'mine', label: 'My Posts', href: '/community?feed=mine', icon: NotebookPen },
  { key: 'saved', label: 'Saved Posts', href: '/community?feed=saved', icon: Bookmark },
] as const

function useActiveKey() {
  const pathname = usePathname()
  const params = useSearchParams()
  if (pathname !== '/community') return null
  const category = params.get('category')
  if (category) return `cat:${category}`
  const feed = params.get('feed')
  if (feed === 'mine' || feed === 'saved') return feed
  const sort = params.get('sort')
  if (sort === 'popular') return 'popular'
  if (sort === 'new') return 'latest'
  if (params.get('q') || sort) return null
  return 'home'
}

const itemClass = (active: boolean) =>
  cn(
    'flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors',
    active ? 'bg-plum text-ivory' : 'text-plum/80 hover:bg-lavender hover:text-plum',
  )

export function ForumNav() {
  const active = useActiveKey()

  return (
    <nav aria-label="Community" className="flex flex-col gap-8">
      <ul className="flex flex-col gap-1">
        {feeds.map((f) => (
          <li key={f.key}>
            <Link href={f.href} aria-current={active === f.key ? 'page' : undefined} className={itemClass(active === f.key)}>
              <f.icon aria-hidden="true" className="size-4" />
              {f.label}
            </Link>
          </li>
        ))}
      </ul>
      <div>
        <h2 className="px-4 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-plum/55">Categories</h2>
        <ul className="mt-3 flex flex-col gap-1">
          {categories.map((c) => {
            const key = `cat:${c.slug}`
            return (
              <li key={c.slug}>
                <Link
                  href={`/community?category=${c.slug}`}
                  aria-current={active === key ? 'page' : undefined}
                  className={itemClass(active === key)}
                >
                  <span
                    aria-hidden="true"
                    className={cn('size-1.5 rounded-full', active === key ? 'bg-rose' : 'bg-plum/30')}
                  />
                  {c.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

export function ForumNavMobile() {
  const active = useActiveKey()
  const items = [
    ...feeds.map((f) => ({ key: f.key as string, label: f.label, href: f.href })),
    ...categories.map((c) => ({ key: `cat:${c.slug}`, label: c.short, href: `/community?category=${c.slug}` })),
  ]
  return (
    <nav aria-label="Community" className="-mx-5 overflow-x-auto px-5 lg:hidden">
      <ul className="flex w-max gap-2 pb-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={active === item.key ? 'page' : undefined}
              className={cn(
                'inline-flex h-9 items-center whitespace-nowrap rounded-full border px-4 text-sm transition-colors',
                active === item.key
                  ? 'border-plum bg-plum text-ivory'
                  : 'border-plum/15 bg-white text-plum/80 hover:border-plum/40',
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
