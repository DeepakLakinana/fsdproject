'use client'

import Link from 'next/link'
import { Bookmark, Flag, MessageSquare, Share2, VenetianMask } from 'lucide-react'
import { categoryBySlug, type Post } from '@/lib/forum-data'
import { useForum } from './forum-store'
import { VoteControl } from './vote-control'
import { displayName, timeAgo } from './forum-utils'
import { cn } from '@/lib/utils'

export function PostMeta({ post }: { post: Post }) {
  const category = categoryBySlug[post.categorySlug]
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-plum/65">
      <Link
        href={`/community?category=${post.categorySlug}`}
        className="relative z-10 font-medium uppercase tracking-[0.16em] text-plum hover:underline"
      >
        {category.name}
      </Link>
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1">
        {post.author.anonymous && <VenetianMask aria-hidden="true" className="size-3.5" />}
        {displayName(post.author.name)}
      </span>
      <span aria-hidden="true">·</span>
      <time dateTime={new Date(post.createdAt).toISOString()} suppressHydrationWarning>
        {timeAgo(post.createdAt)}
      </time>
      {post.isSample ? (
        <span className="rounded-full border border-plum/20 px-2 py-px text-[0.6rem] font-medium uppercase tracking-[0.16em] text-plum/60">
          Sample post
        </span>
      ) : (
        <span className="rounded-full bg-rose/40 px-2 py-px text-[0.6rem] font-medium uppercase tracking-[0.16em] text-plum">
          Your post
        </span>
      )}
    </div>
  )
}

export function PostActions({ post, showCommentLink = true }: { post: Post; showCommentLink?: boolean }) {
  const { saved, toggleSave, commentCountOf, openReport, reported, notify } = useForum()
  const isSaved = Boolean(saved[post.id])
  const count = commentCountOf(post.id)

  async function share() {
    const url = `${window.location.origin}/community/post/${post.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url })
        return
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        notify('Sharing was cancelled')
        return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      notify('Link copied to clipboard')
    } catch {
      notify('Share link: ' + `/community/post/${post.id}`)
    }
  }

  const action =
    'relative z-10 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-plum/70 transition-colors hover:bg-lavender hover:text-plum'

  return (
    <div className="flex flex-wrap items-center gap-1">
      <div className="relative z-10">
        <VoteControl item={post} label={post.title} />
      </div>
      {showCommentLink ? (
        <Link href={`/community/post/${post.id}#comments`} className={action}>
          <MessageSquare aria-hidden="true" className="size-4" />
          {count}
          <span className="sr-only sm:not-sr-only">{count === 1 ? 'comment' : 'comments'}</span>
        </Link>
      ) : (
        <span className="inline-flex h-9 items-center gap-1.5 px-3 text-sm text-plum/70">
          <MessageSquare aria-hidden="true" className="size-4" />
          {count} {count === 1 ? 'comment' : 'comments'}
        </span>
      )}
      <button type="button" onClick={() => toggleSave(post.id)} aria-pressed={isSaved} className={action}>
        <Bookmark aria-hidden="true" className={cn('size-4', isSaved && 'fill-plum text-plum')} />
        <span className="sr-only sm:not-sr-only">{isSaved ? 'Saved' : 'Save'}</span>
      </button>
      <button type="button" onClick={share} className={action}>
        <Share2 aria-hidden="true" className="size-4" />
        <span className="sr-only sm:not-sr-only">Share</span>
      </button>
      <button
        type="button"
        onClick={() => openReport({ kind: 'post', id: post.id })}
        disabled={Boolean(reported[post.id])}
        className={cn(action, 'disabled:cursor-default disabled:opacity-65 disabled:hover:bg-transparent')}
      >
        <Flag aria-hidden="true" className="size-4" />
        <span className="sr-only sm:not-sr-only">{reported[post.id] ? 'Reported' : 'Report'}</span>
      </button>
    </div>
  )
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative rounded-3xl border border-plum/10 bg-white/70 p-5 transition-[border-color,box-shadow] duration-300 hover:border-plum/25 hover:shadow-[0_24px_48px_-32px_rgb(67_36_58/0.45)] md:p-7">
      <PostMeta post={post} />
      <h2 className="mt-3 text-balance font-serif text-2xl leading-tight text-plum md:text-[1.75rem]">
        <Link href={`/community/post/${post.id}`} className="after:absolute after:inset-0 after:rounded-3xl">
          {post.title}
        </Link>
      </h2>
      <p className="mt-3 line-clamp-3 text-pretty leading-relaxed text-plum/75">{post.body}</p>
      {post.image && (
        <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-2xl bg-lavender">
          <img
            src={post.image.src}
            alt={post.image.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="mt-5 -ml-1">
        <PostActions post={post} />
      </div>
    </article>
  )
}
