'use client'

import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, CornerUpLeft, X } from 'lucide-react'
import type { Message } from '@/lib/community-data'
import type { Profile } from './use-community'
import { cn } from '@/lib/utils'

const MAX_LENGTH = 1000

export function Composer({
  roomName,
  profile,
  replyTo,
  onCancelReply,
  onSend,
  onToggleAnonymous,
  textareaRef,
}: {
  roomName: string
  profile: Profile
  replyTo?: Message
  onCancelReply: () => void
  onSend: (body: string) => void
  onToggleAnonymous: () => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}) {
  const [draft, setDraft] = useState('')
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const canSend = draft.trim().length > 0

  function submit(e?: React.FormEvent) {
    e?.preventDefault()
    if (!canSend) return
    onSend(draft.trim())
    setDraft('')
    if (textareaRef.current) textareaRef.current.style.height = ''
  }

  return (
    <form ref={formRef} onSubmit={submit} className="border-t border-plum/10 bg-ivory px-4 pb-4 pt-3 md:px-6">
      <AnimatePresence initial={false}>
        {replyTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-lavender/70 px-3 py-2 text-xs">
              <CornerUpLeft aria-hidden="true" className="size-3.5 shrink-0 text-plum/60" />
              <p className="min-w-0 flex-1 truncate text-plum/75">
                Replying to <span className="font-medium text-plum">{replyTo.author}</span> — {replyTo.body}
              </p>
              <button
                type="button"
                onClick={onCancelReply}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-white/70"
              >
                <X aria-hidden="true" className="size-3.5" />
                <span className="sr-only">Cancel reply</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-2 rounded-2xl border border-plum/15 bg-white p-2 pl-4 focus-within:border-plum/50">
        <label htmlFor={id} className="sr-only">
          Message {roomName}
        </label>
        <textarea
          ref={textareaRef}
          id={id}
          rows={1}
          value={draft}
          maxLength={MAX_LENGTH}
          onChange={(e) => {
            setDraft(e.target.value)
            e.target.style.height = 'auto'
            e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey) return
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            submit()
          }}
          placeholder={`Write to ${roomName}…`}
          className="max-h-40 min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-[0.95rem] leading-relaxed text-plum placeholder:text-plum/45 focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-plum text-ivory transition-colors hover:bg-plum-deep disabled:cursor-not-allowed disabled:bg-plum/25"
        >
          <ArrowUp aria-hidden="true" className="size-4" />
          <span className="sr-only">Send message</span>
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-plum/60">
        <button
          type="button"
          role="switch"
          aria-checked={profile.anonymous}
          onClick={onToggleAnonymous}
          className="inline-flex items-center gap-2.5 rounded-full py-1 pr-2 hover:text-plum"
        >
          <span
            aria-hidden="true"
            className={cn(
              'relative h-4 w-7 rounded-full transition-colors',
              profile.anonymous ? 'bg-plum' : 'bg-plum/20',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 size-3 rounded-full bg-ivory transition-transform',
                profile.anonymous ? 'translate-x-3.5' : 'translate-x-0.5',
              )}
            />
          </span>
          Post anonymously
          <span className="text-plum/45">
            · posting as <span className="font-medium text-plum/75">{profile.anonymous ? 'Anonymous' : profile.name}</span>
          </span>
        </button>
        <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
      </div>
    </form>
  )
}
