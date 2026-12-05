'use client'

import { motion } from 'motion/react'
import { CornerUpLeft, HandHeart, Heart, Lightbulb, VenetianMask } from 'lucide-react'
import {
  avatarTones,
  reactionLabels,
  type Message,
  type ReactionKind,
} from '@/lib/community-data'
import { EASE } from '@/components/motion/primitives'
import { cn } from '@/lib/utils'

const reactionIcons: Record<ReactionKind, typeof Heart> = {
  love: Heart,
  support: HandHeart,
  helpful: Lightbulb,
}

export function Avatar({ name, tone, anonymous }: { name: string; tone: number; anonymous: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full font-serif text-base',
        anonymous ? 'bg-plum-deep text-rose' : avatarTones[tone % avatarTones.length],
      )}
    >
      {anonymous ? <VenetianMask className="size-4" /> : name.charAt(0).toUpperCase()}
    </span>
  )
}

export function MessageItem({
  message,
  parent,
  onReact,
  onReply,
}: {
  message: Message
  parent?: Message
  onReact: (kind: ReactionKind) => void
  onReply: () => void
}) {
  const { own } = message
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className={cn('group flex gap-3', own && 'flex-row-reverse')}
    >
      <Avatar name={message.author} tone={message.authorTone} anonymous={message.anonymous} />

      <div className={cn('flex min-w-0 max-w-[min(36rem,85%)] flex-col', own ? 'items-end' : 'items-start')}>
        <p className={cn('flex items-baseline gap-2 text-xs', own && 'flex-row-reverse')}>
          <span className="font-medium text-plum">{own ? `${message.author} (you)` : message.author}</span>
          <time className="text-plum/50">{message.time}</time>
        </p>

        <div
          className={cn(
            'mt-1.5 rounded-2xl px-4 py-3 text-[0.95rem] leading-relaxed',
            own
              ? 'rounded-tr-sm bg-plum text-ivory'
              : 'rounded-tl-sm bg-white text-plum shadow-[0_1px_0_rgb(67_36_58/0.06),0_8px_24px_-18px_rgb(67_36_58/0.35)]',
          )}
        >
          {parent && (
            <p
              className={cn(
                'mb-2 border-l-2 pl-3 text-xs leading-snug',
                own ? 'border-rose/70 text-ivory/70' : 'border-rose text-plum/60',
              )}
            >
              <span className="font-medium">Replying to {parent.author}</span>
              <span className="line-clamp-1">{parent.body}</span>
            </p>
          )}
          <p className="whitespace-pre-wrap break-words">{message.body}</p>
        </div>

        <div className={cn('mt-1.5 flex flex-wrap items-center gap-1', own && 'flex-row-reverse')}>
          {(Object.keys(reactionIcons) as ReactionKind[]).map((kind) => {
            const Icon = reactionIcons[kind]
            const reaction = message.reactions[kind]
            return (
              <button
                key={kind}
                type="button"
                onClick={() => onReact(kind)}
                aria-pressed={reaction.mine}
                aria-label={`${reactionLabels[kind]}${reaction.count ? `, ${reaction.count}` : ''}`}
                title={reactionLabels[kind]}
                className={cn(
                  'inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs tabular-nums transition-colors',
                  reaction.mine
                    ? 'bg-rose/45 text-plum'
                    : reaction.count
                      ? 'bg-lavender/80 text-plum/75 hover:bg-lavender'
                      : 'text-plum/45 opacity-100 hover:bg-lavender hover:text-plum md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100',
                )}
              >
                <Icon aria-hidden="true" className={cn('size-3.5', reaction.mine && 'fill-current')} />
                {reaction.count > 0 && <span>{reaction.count}</span>}
              </button>
            )
          })}
          <button
            type="button"
            onClick={onReply}
            className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs text-plum/55 transition-colors hover:bg-lavender hover:text-plum"
          >
            <CornerUpLeft aria-hidden="true" className="size-3.5" />
            Reply
          </button>
        </div>
      </div>
    </motion.li>
  )
}
