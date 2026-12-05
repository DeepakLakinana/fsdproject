'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, MessageSquare } from 'lucide-react'
import { useForum } from './forum-store'
import { PostActions, PostMeta } from './post-card'
import { CommentForm } from './comment-form'
import { CommentList } from './comment-thread'
import { buildChildrenMap } from './forum-utils'
import { cn } from '@/lib/utils'

type CommentSort = 'top' | 'new' | 'old'

export function PostDetail({ postId }: { postId: string }) {
  const { posts, comments, hydrated, scoreOf } = useForum()
  const [commentSort, setCommentSort] = useState<CommentSort>('top')

  const post = posts.find((p) => p.id === postId)
  const postComments = useMemo(() => comments.filter((c) => c.postId === postId), [comments, postId])

  const childrenMap = useMemo(() => {
    const sorted = [...postComments].sort((a, b) => {
      if (commentSort === 'new') return b.createdAt - a.createdAt
      if (commentSort === 'old') return a.createdAt - b.createdAt
      return scoreOf(b) - scoreOf(a) || a.createdAt - b.createdAt
    })
    return buildChildrenMap(sorted)
  }, [postComments, commentSort, scoreOf])

  const topLevel = childrenMap.get(null) ?? []

  if (!post) {
    if (!hydrated) {
      return (
        <div className="rounded-3xl border border-plum/10 bg-white/70 p-8 text-sm text-plum/60">
          Loading discussion…
        </div>
      )
    }
    return (
      <div className="rounded-3xl border border-dashed border-plum/25 px-6 py-14 text-center">
        <p className="font-serif text-3xl text-plum">Discussion not found</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-plum/65">
          This post may have been cleared from your browser or the link may be incomplete.
        </p>
        <Link
          href="/community"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-plum px-5 text-sm font-medium text-ivory hover:bg-plum-deep"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Community
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/community"
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-plum/75 transition-colors hover:bg-lavender hover:text-plum"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to discussions
        </Link>
      </div>

      <article className="rounded-3xl border border-plum/10 bg-white/80 p-6 md:p-8">
        <PostMeta post={post} />
        <h2 className="mt-4 text-balance font-serif text-3xl leading-tight text-plum md:text-4xl">{post.title}</h2>
        <div className="mt-4 whitespace-pre-line text-pretty text-base leading-relaxed text-plum/85">
          {post.body}
        </div>
        {post.image && (
          <div className="relative mt-6 overflow-hidden rounded-2xl bg-lavender">
            <img
              src={post.image.src}
              alt={post.image.alt}
              className="max-h-[30rem] w-full object-cover"
            />
          </div>
        )}
        <div className="mt-6 -ml-1 border-t border-plum/10 pt-4">
          <PostActions post={post} showCommentLink={false} />
        </div>
      </article>

      <section id="comments" aria-labelledby="comments-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 id="comments-heading" className="flex items-center gap-2 font-serif text-2xl text-plum">
            <MessageSquare aria-hidden="true" className="size-5 text-plum/60" />
            {postComments.length} {postComments.length === 1 ? 'Comment' : 'Comments'}
          </h3>
          <div
            role="group"
            aria-label="Sort comments"
            className="inline-flex self-start rounded-full border border-plum/15 bg-white p-1"
          >
            {(
              [
                { key: 'top', label: 'Top' },
                { key: 'new', label: 'Newest' },
                { key: 'old', label: 'Oldest' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setCommentSort(opt.key)}
                aria-pressed={commentSort === opt.key}
                className={cn(
                  'rounded-full px-3.5 py-1 text-xs font-medium transition-colors',
                  commentSort === opt.key ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <CommentForm postId={post.id} parentCommentId={null} />

        {topLevel.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-plum/20 px-6 py-10 text-center">
            <p className="font-serif text-2xl text-plum">No comments yet</p>
            <p className="mt-1 text-sm text-plum/65">Start the thread — your voice sets the tone.</p>
          </div>
        ) : (
          <div className="rounded-3xl border border-plum/10 bg-white/60 p-5 md:p-7">
            <CommentList
              comments={topLevel}
              childrenMap={childrenMap}
              depth={0}
              postAuthorId={post.authorId}
              postAuthorAnonymous={post.author.anonymous}
            />
          </div>
        )}
      </section>
    </div>
  )
}
