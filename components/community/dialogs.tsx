'use client'

import { useId, useState } from 'react'
import { categories, type CategoryId } from '@/lib/community-data'
import { Modal, fieldClass, labelClass } from './modal'
import type { Profile } from './use-community'

const submitClass =
  'inline-flex items-center justify-center rounded-full bg-plum px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep disabled:cursor-not-allowed disabled:bg-plum/30'
const cancelClass = 'rounded-full px-5 py-3 text-sm font-medium text-plum/75 hover:bg-lavender hover:text-plum'

export function CreateRoomDialog({
  open,
  onClose,
  onCreate,
  defaultCategory,
}: {
  open: boolean
  onClose: () => void
  onCreate: (room: { name: string; categoryId: CategoryId; description: string }) => void
  defaultCategory: CategoryId
}) {
  const id = useId()
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState<CategoryId>(defaultCategory)
  const [description, setDescription] = useState('')

  function close() {
    setName('')
    setDescription('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Start a new room"
      description="Rooms you create here are part of the demo and only exist in this browser tab."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          onCreate({
            name: name.trim(),
            categoryId,
            description: description.trim() || 'A new room started by a member.',
          })
          close()
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Room name
          </label>
          <input
            id={`${id}-name`}
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Solo travel"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${id}-category`} className={labelClass}>
            Category
          </label>
          <select
            id={`${id}-category`}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value as CategoryId)}
            className={fieldClass}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-desc`} className={labelClass}>
            What is it for? <span className="normal-case tracking-normal text-plum/50">(optional)</span>
          </label>
          <textarea
            id={`${id}-desc`}
            rows={3}
            maxLength={140}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A sentence to help others know if this room is for them."
            className={`${fieldClass} resize-none`}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={close} className={cancelClass}>
            Cancel
          </button>
          <button type="submit" disabled={!name.trim()} className={submitClass}>
            Create room
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function ProfileDialog({
  open,
  onClose,
  profile,
  onSave,
}: {
  open: boolean
  onClose: () => void
  profile: Profile
  onSave: (profile: Profile) => void
}) {
  const id = useId()
  const [name, setName] = useState(profile.name)
  const [anonymous, setAnonymous] = useState(profile.anonymous)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your display profile"
      description="Accounts are coming soon. For now this name is used only in this demo and resets when you leave."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave({ name: name.trim() || 'Guest', anonymous })
          onClose()
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Display name
          </label>
          <input
            id={`${id}-name`}
            maxLength={24}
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
            className="mt-0.5 size-4 accent-[#43243a]"
          />
          <span className="text-sm leading-relaxed">
            <span className="font-medium">Post anonymously by default</span>
            <span className="block text-plum/65">Your messages will show as &ldquo;Anonymous&rdquo;.</span>
          </span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={cancelClass}>
            Cancel
          </button>
          <button type="submit" className={submitClass}>
            Save profile
          </button>
        </div>
      </form>
    </Modal>
  )
}
