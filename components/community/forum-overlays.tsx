'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { Modal, fieldClass, labelClass } from './modal'
import { useForum } from './forum-store'

const reasons = [
  'Shares someone’s personal information',
  'Harassment or bullying',
  'Unsafe or harmful advice',
  'Spam or self-promotion',
  'Something else',
]

export function ReportDialog() {
  const { reportTarget, closeReport, submitReport } = useForum()
  const [reason, setReason] = useState(reasons[0])

  useEffect(() => {
    if (reportTarget) setReason(reasons[0])
  }, [reportTarget])

  return (
    <Modal
      open={Boolean(reportTarget)}
      onClose={closeReport}
      title={`Report this ${reportTarget?.kind ?? 'post'}`}
      description="Reports are private. The author won’t know who reported them."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitReport(reason)
        }}
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Reason for reporting</legend>
          {reasons.map((r) => (
            <label
              key={r}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-plum/15 bg-white px-4 py-3 text-sm transition-colors has-[:checked]:border-plum has-[:checked]:bg-lavender/50"
            >
              <input
                type="radio"
                name="reason"
                value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="accent-plum"
              />
              {r}
            </label>
          ))}
        </fieldset>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeReport}
            className="h-10 rounded-full px-5 text-sm text-plum/70 hover:bg-lavender hover:text-plum"
          >
            Cancel
          </button>
          <button type="submit" className="h-10 rounded-full bg-plum px-5 text-sm font-medium text-ivory hover:bg-plum-deep">
            Submit report
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function ForumProfileDialog() {
  const { profileOpen, closeProfile, profile, updateProfile } = useForum()
  const id = useId()
  const [name, setName] = useState(profile.name)
  const [anonymous, setAnonymous] = useState(profile.anonymous)

  useEffect(() => {
    if (profileOpen) {
      setName(profile.name)
      setAnonymous(profile.anonymous)
    }
  }, [profileOpen, profile.name, profile.anonymous])

  return (
    <Modal
      open={profileOpen}
      onClose={closeProfile}
      title="Your community profile"
      description="Saved in this browser only. Choose a display name or post anonymously by default."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateProfile({ name: name.trim() || 'Guest', anonymous })
          closeProfile()
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Display name
          </label>
          <input
            id={`${id}-name`}
            maxLength={28}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="A first name or nickname"
            className={fieldClass}
          />
          <p className="mt-2 text-xs text-plum/55">Avoid using your full name or anything that identifies you.</p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-lavender/60 p-4">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="mt-0.5 size-4 accent-plum"
          />
          <span className="text-sm leading-relaxed">
            <span className="font-medium">Post &amp; comment anonymously by default</span>
            <span className="block text-plum/65">Your identity will show as “Anonymous” unless you uncheck it.</span>
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-plum/10 pt-4 text-xs">
          <div className="flex items-center gap-3">
            <Link
              href="/community?feed=mine"
              onClick={closeProfile}
              className="font-medium text-plum underline-offset-4 hover:underline"
            >
              View My Posts
            </Link>
            <span aria-hidden="true" className="text-plum/30">
              ·
            </span>
            <Link
              href="/community?feed=saved"
              onClick={closeProfile}
              className="font-medium text-plum underline-offset-4 hover:underline"
            >
              View Saved Posts
            </Link>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={closeProfile}
              className="h-10 rounded-full px-4 text-sm text-plum/70 hover:bg-lavender hover:text-plum"
            >
              Cancel
            </button>
            <button type="submit" className="h-10 rounded-full bg-plum px-5 text-sm font-medium text-ivory hover:bg-plum-deep">
              Save profile
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export function ForumToast() {
  const { toast } = useForum()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-full bg-plum px-5 py-3 text-sm text-ivory shadow-[0_20px_40px_-20px_rgb(46_24_40/0.7)]"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
