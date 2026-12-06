'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { useForum } from './forum-store'
import { cn } from '@/lib/utils'

export function CommentForm({
  postId,
  parentCommentId,
  replyingTo,
  onDone,
  autoFocus = false,
  compact = false,
}: {
  postId: string
  parentCommentId: string | null
  replyingTo?: string
  onDone?: () => void
  autoFocus?: boolean
  compact?: boolean
}) {
  const { addComment, notify, profile, user, hydrated } = useForum()
  const [body, setBody] = useState('')
  const [anonymous, setAnonymous] = useState(profile.anonymous)
  const [touchedAnon, setTouchedAnon] = useState(false)
  const id = useId()
  const trimmed = body.trim()

  useEffect(() => {
    if (!touchedAnon) setAnonymous(profile.anonymous)
  }, [profile.anonymous, touchedAnon])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!trimmed || !user) return
    const commentId = addComment({ postId, parentCommentId, body: trimmed, anonymous })
    if (!commentId) return
    setBody('')
    notify(parentCommentId ? 'Reply posted' : 'Comment posted')
    onDone?.()
  }

  if (hydrated && !user) {
    return (
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-plum/15 bg-lavender/45 px-4 py-3.5 text-sm text-plum/80',
          compact ? 'mt-3' : '',
        )}
      >
        <span>Sign in to reply to this discussion (you can still reply anonymously).</span>
        <div className="flex items-center gap-2">
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="h-9 rounded-full px-4 text-sm text-plum/70 transition-colors hover:bg-lavender hover:text-plum"
            >
              Cancel
            </button>
          )}
          <Link
            href="/login"
            className="inline-flex h-9 items-center rounded-full bg-plum px-5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
          >
            Sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        'rounded-2xl border border-plum/15 bg-white transition-colors focus-within:border-plum/40',
        compact ? 'mt-3' : '',
      )}
    >
      <label htmlFor={`${id}-body`} className="sr-only">
        {replyingTo ? `Reply to ${replyingTo}` : 'Add a comment'}
      </label>
      <textarea
        id={`${id}-body`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && onDone) onDone()
        }}
        autoFocus={autoFocus}
        rows={compact ? 2 : 3}
        maxLength={4000}
        placeholder={replyingTo ? `Reply to ${replyingTo}…` : 'Share your thoughts, gently and honestly…'}
        className="block w-full resize-y rounded-t-2xl bg-transparent px-4 pt-3.5 text-base leading-relaxed text-plum placeholder:text-plum/45 focus-visible:outline-none sm:text-sm"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2 px-1 text-xs text-plum/70">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => {
              setTouchedAnon(true)
              setAnonymous(e.target.checked)
            }}
            className="size-4 rounded accent-plum"
          />
          <span>
            Comment anonymously{' '}
            <span className="text-plum/50">· as {anonymous ? 'Anonymous' : profile.name}</span>
          </span>
        </label>
        <div className="flex items-center gap-2">
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="h-9 rounded-full px-4 text-sm text-plum/70 transition-colors hover:bg-lavender hover:text-plum"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={!trimmed}
            className="h-9 rounded-full bg-plum px-5 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep disabled:cursor-not-allowed disabled:bg-plum/30"
          >
            {parentCommentId ? 'Reply' : 'Comment'}
          </button>
        </div>
      </div>
    </form>
  )
}
