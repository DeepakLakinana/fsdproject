'use client'

import { useState } from 'react'
import { Flag, MessageSquareReply, Minus, Plus, VenetianMask } from 'lucide-react'
import type { Comment } from '@/lib/forum-data'
import { useForum } from './forum-store'
import { VoteControl } from './vote-control'
import { CommentForm } from './comment-form'
import { displayName, initials, timeAgo } from './forum-utils'
import { cn } from '@/lib/utils'

const MAX_VISIBLE_DEPTH = 4
const INITIAL_REPLIES = 3

type ChildrenMap = Map<string | null, Comment[]>

function countDescendants(id: string, map: ChildrenMap): number {
  const kids = map.get(id) ?? []
  return kids.reduce((sum, k) => sum + 1 + countDescendants(k.id, map), 0)
}

export function CommentList({
  comments,
  childrenMap,
  depth,
  postAuthorId,
  postAuthorAnonymous,
}: {
  comments: Comment[]
  childrenMap: ChildrenMap
  depth: number
  postAuthorId?: string
  postAuthorAnonymous?: boolean
}) {
  const [showAll, setShowAll] = useState(false)
  const limit = depth === 0 ? Infinity : INITIAL_REPLIES
  const userReplies = comments.filter((c) => !c.isSample)
  const visible = showAll
    ? comments
    : [
        ...comments.slice(0, limit),
        ...userReplies.filter((u) => !comments.slice(0, limit).some((v) => v.id === u.id)),
      ]
  const hidden = comments.length - visible.length

  return (
    <ul className={cn('flex flex-col', depth === 0 ? 'gap-7' : 'gap-5 pt-5')}>
      {visible.map((comment) => (
        <li key={comment.id}>
          <CommentNode
            comment={comment}
            childrenMap={childrenMap}
            depth={depth}
            postAuthorId={postAuthorId}
            postAuthorAnonymous={postAuthorAnonymous}
          />
        </li>
      ))}
      {hidden > 0 && (
        <li>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-plum hover:bg-lavender"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            Show {hidden} more {hidden === 1 ? 'reply' : 'replies'}
          </button>
        </li>
      )}
    </ul>
  )
}

function CommentNode({
  comment,
  childrenMap,
  depth,
  postAuthorId,
  postAuthorAnonymous,
}: {
  comment: Comment
  childrenMap: ChildrenMap
  depth: number
  postAuthorId?: string
  postAuthorAnonymous?: boolean
}) {
  const { openReport, reported } = useForum()
  const [collapsed, setCollapsed] = useState(false)
  const [replying, setReplying] = useState(false)
  const [continued, setContinued] = useState(false)

  const replies = childrenMap.get(comment.id) ?? []
  const totalReplies = countDescendants(comment.id, childrenMap)
  const name = displayName(comment.author.name)
  const isOwn = !comment.isSample
  const isOp =
    Boolean(postAuthorId) &&
    comment.authorId === postAuthorId &&
    Boolean(postAuthorAnonymous) === comment.author.anonymous
  const deepCutoff = depth + 1 >= MAX_VISIBLE_DEPTH && !continued

  return (
    <article aria-label={`Comment by ${name}`} className="relative">
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-8 shrink-0 items-center justify-center rounded-full font-serif text-base',
            comment.author.anonymous ? 'bg-plum text-ivory' : 'bg-lavender text-plum',
          )}
        >
          {comment.author.anonymous ? <VenetianMask className="size-4" /> : initials(comment.author.name)}
        </span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className="font-medium text-plum">{name}</span>
          {isOp && (
            <span className="rounded-full bg-plum px-2 py-px text-[0.6rem] font-medium uppercase tracking-[0.16em] text-ivory">
              OP
            </span>
          )}
          {isOwn ? (
            <span className="rounded-full bg-rose/40 px-2 py-px text-[0.6rem] font-medium uppercase tracking-[0.16em] text-plum">
              You
            </span>
          ) : (
            <span className="text-[0.6rem] font-medium uppercase tracking-[0.16em] text-plum/45">Sample</span>
          )}
          <span aria-hidden="true" className="text-plum/40">
            ·
          </span>
          <time
            dateTime={new Date(comment.createdAt).toISOString()}
            suppressHydrationWarning
            className="text-plum/60"
          >
            {timeAgo(comment.createdAt)}
          </time>
          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="inline-flex items-center gap-1 rounded-full bg-lavender px-2.5 py-0.5 text-[0.7rem] font-medium text-plum hover:bg-rose/40"
            >
              <Plus aria-hidden="true" className="size-3" />
              Expand{totalReplies > 0 ? ` (${totalReplies} ${totalReplies === 1 ? 'reply' : 'replies'})` : ''}
            </button>
          )}
        </div>
      </header>

      <div className="relative pl-11">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          className="group/line absolute inset-y-0 left-0 flex w-8 justify-center pt-2"
        >
          <span className="sr-only">{collapsed ? `Expand comment by ${name}` : `Collapse comment by ${name}`}</span>
          <span
            aria-hidden="true"
            className={cn(
              'h-full w-px bg-plum/15 transition-colors group-hover/line:bg-plum/60',
              collapsed && 'hidden',
            )}
          />
          {collapsed && (
            <span
              aria-hidden="true"
              className="inline-flex size-5 items-center justify-center rounded-full border border-plum/25 text-plum"
            >
              <Plus className="size-3" />
            </span>
          )}
        </button>

        {!collapsed && (
          <>
            <p className="pt-2 text-pretty text-[0.95rem] leading-relaxed text-plum/85 whitespace-pre-line">
              {comment.body}
            </p>

            <div className="-ml-2 mt-2 flex flex-wrap items-center gap-1">
              <VoteControl item={comment} label={`comment by ${name}`} size="sm" />
              <button
                type="button"
                onClick={() => setReplying((r) => !r)}
                aria-expanded={replying}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-plum/70 transition-colors hover:bg-lavender hover:text-plum"
              >
                <MessageSquareReply aria-hidden="true" className="size-3.5" />
                Reply
              </button>
              <button
                type="button"
                onClick={() => openReport({ kind: 'comment', id: comment.id })}
                disabled={Boolean(reported[comment.id])}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-plum/70 transition-colors hover:bg-lavender hover:text-plum disabled:cursor-default disabled:opacity-65 disabled:hover:bg-transparent"
              >
                <Flag aria-hidden="true" className="size-3.5" />
                {reported[comment.id] ? 'Reported' : 'Report'}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs text-plum/55 transition-colors hover:bg-lavender hover:text-plum"
              >
                <Minus aria-hidden="true" className="size-3.5" />
                Collapse
              </button>
            </div>

            {replying && (
              <CommentForm
                postId={comment.postId}
                parentCommentId={comment.id}
                replyingTo={name}
                onDone={() => setReplying(false)}
                autoFocus
                compact
              />
            )}

            {replies.length > 0 &&
              (deepCutoff ? (
                <button
                  type="button"
                  onClick={() => setContinued(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-plum/20 px-4 py-1.5 text-sm font-medium text-plum transition-colors hover:border-plum hover:bg-plum hover:text-ivory"
                >
                  Continue this thread
                  <span className="text-xs opacity-70">
                    {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
                  </span>
                </button>
              ) : (
                <CommentList
                  comments={replies}
                  childrenMap={childrenMap}
                  depth={continued ? 1 : depth + 1}
                  postAuthorId={postAuthorId}
                  postAuthorAnonymous={postAuthorAnonymous}
                />
              ))}
          </>
        )}
      </div>
    </article>
  )
}
