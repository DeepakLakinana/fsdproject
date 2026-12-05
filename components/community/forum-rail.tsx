'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShieldCheck, TrendingUp } from 'lucide-react'
import { categoryBySlug, guidelines, trendingTopics } from '@/lib/forum-data'
import { useForum } from './forum-store'

export function ForumRail() {
  const { posts, commentCountOf } = useForum()
  const pathname = usePathname()
  const currentId = pathname.startsWith('/community/post/') ? pathname.split('/').pop() : null

  const recommended = posts
    .filter((p) => p.id !== currentId)
    .sort((a, b) => commentCountOf(b.id) - commentCountOf(a.id))
    .slice(0, 3)

  return (
    <aside aria-label="Community information" className="flex flex-col gap-6">
      <section className="rounded-3xl bg-plum p-6 text-ivory">
        <h2 className="flex items-center gap-2 font-serif text-2xl">
          <ShieldCheck aria-hidden="true" className="size-5 text-rose" />
          Community guidelines
        </h2>
        <ol className="mt-5 flex flex-col gap-3.5">
          {guidelines.map((g, i) => (
            <li key={g} className="flex gap-3 text-sm leading-relaxed text-ivory/85">
              <span className="font-serif text-base italic text-rose">{String(i + 1).padStart(2, '0')}</span>
              {g}
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl border border-plum/10 bg-lavender/50 p-6">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-plum">
          <TrendingUp aria-hidden="true" className="size-5" />
          Trending topics
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {trendingTopics.map((t) => (
            <li key={t.label}>
              <Link
                href={`/community?q=${encodeURIComponent(t.query)}`}
                className="inline-flex rounded-full bg-white px-3.5 py-1.5 text-sm text-plum transition-colors hover:bg-plum hover:text-ivory"
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-plum/55">Topics are curated examples while the community grows.</p>
      </section>

      <section className="rounded-3xl border border-plum/10 bg-white/70 p-6">
        <h2 className="font-serif text-2xl text-plum">Recommended discussions</h2>
        <ul className="mt-4 flex flex-col divide-y divide-plum/10">
          {recommended.map((p) => (
            <li key={p.id} className="py-3.5 first:pt-0 last:pb-0">
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-plum/55">
                {categoryBySlug[p.categorySlug].short}
              </p>
              <Link
                href={`/community/post/${p.id}`}
                className="mt-1 block text-pretty font-medium leading-snug text-plum hover:underline"
              >
                {p.title}
              </Link>
              <p className="mt-1 text-xs text-plum/55">
                {commentCountOf(p.id)} comments
              </p>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
