'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="modal-title"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl bg-ivory p-0 text-plum shadow-[0_40px_80px_-30px_rgb(46_24_40/0.55)] backdrop:bg-plum-deep/45 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="font-serif text-3xl leading-tight">
              {title}
            </h2>
            {description && <p className="mt-2 text-sm leading-relaxed text-plum/70">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-lavender"
          >
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  )
}

export const fieldClass =
  'w-full rounded-xl border border-plum/20 bg-white px-4 py-3 text-base text-plum placeholder:text-plum/45 focus-visible:border-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum/15 sm:text-sm'

export const labelClass = 'mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-plum/70'
