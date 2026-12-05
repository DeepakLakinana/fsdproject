'use client'

import { ArrowBigDown, ArrowBigUp } from 'lucide-react'
import { useForum } from './forum-store'
import { cn } from '@/lib/utils'

export function VoteControl({
  item,
  label,
  orientation = 'horizontal',
  size = 'md',
}: {
  item: { id: string; baseScore: number }
  label: string
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md'
}) {
  const { votes, vote, scoreOf } = useForum()
  const current = votes[item.id] ?? 0
  const score = scoreOf(item)
  const icon = size === 'sm' ? 'size-4' : 'size-5'

  return (
    <div
      role="group"
      aria-label={`Vote on ${label}`}
      className={cn(
        'inline-flex items-center rounded-full',
        orientation === 'vertical' ? 'flex-col gap-0.5 py-1' : 'gap-0.5 bg-lavender/60 px-1',
      )}
    >
      <button
        type="button"
        onClick={() => vote(item.id, 1)}
        aria-pressed={current === 1}
        className={cn(
          'inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-rose/30',
          current === 1 ? 'text-plum' : 'text-plum/55',
        )}
      >
        <ArrowBigUp aria-hidden="true" className={cn(icon, current === 1 && 'fill-plum')} />
        <span className="sr-only">Upvote</span>
      </button>
      <span
        aria-live="polite"
        className={cn(
          'min-w-[2ch] text-center text-sm font-medium tabular-nums',
          current === 1 && 'text-plum',
          current === -1 && 'text-plum/50',
        )}
      >
        <span className="sr-only">Score </span>
        {score}
      </span>
      <button
        type="button"
        onClick={() => vote(item.id, -1)}
        aria-pressed={current === -1}
        className={cn(
          'inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-rose/30',
          current === -1 ? 'text-plum' : 'text-plum/55',
        )}
      >
        <ArrowBigDown aria-hidden="true" className={cn(icon, current === -1 && 'fill-plum/70')} />
        <span className="sr-only">Downvote</span>
      </button>
    </div>
  )
}
