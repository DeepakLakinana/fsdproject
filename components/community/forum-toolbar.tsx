'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { PenLine, Search, UserRound, VenetianMask, X } from 'lucide-react'
import { useForum } from './forum-store'

export function ForumToolbar() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const { profile, openProfile } = useForum()
  const urlQuery = pathname === '/community' ? (params.get('q') ?? '') : ''
  const [query, setQuery] = useState(urlQuery)

  useEffect(() => {
    setQuery(urlQuery)
  }, [urlQuery])

  function applySearch(nextQuery: string) {
    const next = new URLSearchParams(pathname === '/community' ? params.toString() : '')
    const q = nextQuery.trim()
    if (q) next.set('q', q)
    else next.delete('q')
    const qs = next.toString()
    router.push(qs ? `/community?${qs}` : '/community')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    applySearch(query)
  }

  function clearSearch() {
    setQuery('')
    if (urlQuery) applySearch('')
  }

  return (
    <div className="flex flex-col gap-4 border-b border-plum/10 pb-6 md:flex-row md:items-end md:justify-between md:gap-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-plum/60">The ASTRAE forum</p>
        <h1 className="mt-1 font-serif text-5xl leading-none text-plum md:text-6xl">
          <Link href="/community" className="hover:opacity-85 transition-opacity">
            Community<span className="text-rose">.</span>
          </Link>
        </h1>
      </div>

      <div className="flex flex-1 items-center gap-2 md:max-w-xl">
        <form role="search" onSubmit={submit} className="relative flex-1">
          <label htmlFor="forum-search" className="sr-only">
            Search discussions
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-plum/50"
          />
          <input
            id="forum-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search discussions"
            className="h-11 w-full rounded-full border border-plum/15 bg-white pl-11 pr-9 text-base text-plum placeholder:text-plum/45 focus-visible:border-plum focus-visible:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-plum/55 hover:bg-lavender hover:text-plum"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </form>
        <Link
          href="/community/submit"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-plum px-4 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep sm:px-5"
        >
          <PenLine aria-hidden="true" className="size-4" />
          <span className="sm:hidden">Post</span>
          <span className="hidden sm:inline">Create Post</span>
        </Link>
        <button
          type="button"
          onClick={openProfile}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-plum/15 bg-white px-3 text-sm text-plum transition-colors hover:border-plum/40"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-lavender">
            {profile.anonymous ? (
              <VenetianMask aria-hidden="true" className="size-4" />
            ) : (
              <UserRound aria-hidden="true" className="size-4" />
            )}
          </span>
          <span className="hidden max-w-28 truncate pr-1 lg:inline">
            {profile.anonymous ? 'Anonymous' : profile.name}
          </span>
          <span className="sr-only lg:hidden">
            Profile: {profile.anonymous ? 'Anonymous' : profile.name}
          </span>
        </button>
      </div>
    </div>
  )
}
