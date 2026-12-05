'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { categoryBySlug, CURRENT_USER_ID, sortOptions, type CategorySlug, type SortKey } from '@/lib/forum-data'
import { useForum } from './forum-store'
import { PostCard } from './post-card'
import { EASE } from '@/components/motion/primitives'
import { cn } from '@/lib/utils'

export function ForumFeed() {
  const params = useSearchParams()
  const { posts, saved, scoreOf, commentCountOf } = useForum()

  const sort = (sortOptions.find((s) => s.key === params.get('sort'))?.key ?? 'popular') as SortKey
  const feed = params.get('feed')
  const categoryParam = params.get('category') as CategorySlug | null
  const category = categoryParam && categoryBySlug[categoryParam] ? categoryBySlug[categoryParam] : null
  const rawQuery = params.get('q')?.trim() ?? ''
  const q = rawQuery.toLowerCase()

  let list = posts
  if (category) list = list.filter((p) => p.categorySlug === category.slug)
  if (feed === 'mine') list = list.filter((p) => p.authorId === CURRENT_USER_ID)
  if (feed === 'saved') list = list.filter((p) => saved[p.id])
  if (q) {
    list = list.filter((p) => {
      const catName = categoryBySlug[p.categorySlug].name
      return `${p.title} ${p.body} ${p.author.name} ${catName}`.toLowerCase().includes(q)
    })
  }

  list = [...list].sort((a, b) => {
    if (sort === 'new') return b.createdAt - a.createdAt
    if (sort === 'discussed') return commentCountOf(b.id) - commentCountOf(a.id) || scoreOf(b) - scoreOf(a)
    return scoreOf(b) - scoreOf(a)
  })

  const heading = category
    ? category.name
    : feed === 'mine'
      ? 'My Posts'
      : feed === 'saved'
        ? 'Saved Posts'
        : rawQuery
          ? `Results for “${rawQuery}”`
          : sort === 'new'
            ? 'Latest discussions'
            : sort === 'popular' && params.get('sort') === 'popular'
              ? 'Popular discussions'
              : 'All discussions'

  const sortHref = (key: SortKey) => {
    const next = new URLSearchParams(params.toString())
    next.set('sort', key)
    return `/community?${next.toString()}`
  }

  const clearQueryHref = () => {
    const next = new URLSearchParams(params.toString())
    next.delete('q')
    const qs = next.toString()
    return qs ? `/community?${qs}` : '/community'
  }

  return (
    <section aria-labelledby="feed-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-plum/10 bg-lavender/45 px-4 py-2.5 text-xs text-plum/75">
        <p>
          <span className="font-medium text-plum">Sample &amp; local demo forum:</span> Seeded threads are sample
          content. New posts, replies, votes, saves and reports stay stored in your browser.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="feed-heading" className="font-serif text-3xl text-plum">
            {heading}
          </h2>
          <p className="mt-1 text-sm text-plum/65">
            {category
              ? category.description
              : feed === 'mine'
                ? 'Discussions you started in this browser.'
                : feed === 'saved'
                  ? 'Discussions you bookmarked to revisit.'
                  : 'Threaded conversations for women — share openly or anonymously.'}
          </p>
          {rawQuery && (
            <Link
              href={clearQueryHref()}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-plum/15 bg-white px-3 py-1 text-xs text-plum hover:border-plum/40"
            >
              Filter: “{rawQuery}”
              <X aria-hidden="true" className="size-3" />
              <span className="sr-only">Clear search filter</span>
            </Link>
          )}
        </div>
        <div
          role="tablist"
          aria-label="Sort posts"
          className="inline-flex shrink-0 self-start rounded-full border border-plum/15 bg-white p-1"
        >
          {sortOptions.map((s) => (
            <Link
              key={s.key}
              href={sortHref(s.key)}
              role="tab"
              aria-selected={sort === s.key}
              scroll={false}
              className={cn(
                'relative rounded-full px-4 py-1.5 text-sm transition-colors',
                sort === s.key ? 'text-ivory' : 'text-plum/70 hover:text-plum',
              )}
            >
              {sort === s.key && (
                <motion.span
                  layoutId="sort-pill"
                  transition={{ duration: 0.4, ease: EASE }}
                  className="absolute inset-0 rounded-full bg-plum"
                />
              )}
              <span className="relative">{s.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-plum/25 px-6 py-14 text-center">
          <p className="font-serif text-2xl text-plum">
            {feed === 'saved'
              ? 'Nothing saved yet'
              : feed === 'mine'
                ? 'You haven’t posted yet'
                : 'No discussions found'}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-plum/65">
            {feed === 'saved'
              ? 'Use Save on any post to keep it here.'
              : rawQuery
                ? `No posts matched “${rawQuery}”. Try another term or start a new discussion.`
                : 'Start a conversation — you can always post anonymously.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {rawQuery && (
              <Link
                href={clearQueryHref()}
                className="inline-flex h-10 items-center rounded-full border border-plum/25 bg-white px-5 text-sm font-medium text-plum hover:border-plum"
              >
                Clear search
              </Link>
            )}
            <Link
              href="/community/submit"
              className="inline-flex h-10 items-center rounded-full bg-plum px-5 text-sm font-medium text-ivory hover:bg-plum-deep"
            >
              Create a post
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-5">
          {list.map((post, i) => (
            <motion.li
              key={post.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 5) * 0.05 }}
            >
              <PostCard post={post} />
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}
