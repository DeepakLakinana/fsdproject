'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ImagePlus, Link2, Trash2, VenetianMask } from 'lucide-react'
import { categories, type CategorySlug } from '@/lib/forum-data'
import { useForum } from './forum-store'
import { fieldClass, labelClass } from './modal'

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      if (!result) {
        reject(new Error('Empty file'))
        return
      }
      const img = new Image()
      img.onerror = () => resolve(result)
      img.onload = () => {
        const maxWidth = 1000
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(result)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = result
    }
    reader.readAsDataURL(file)
  })
}

export function CreatePostForm() {
  const router = useRouter()
  const { addPost, notify, profile, user, hydrated } = useForum()
  const id = useId()

  const [categorySlug, setCategorySlug] = useState<CategorySlug>('general')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [anonymous, setAnonymous] = useState(profile.anonymous)
  const [touchedAnon, setTouchedAnon] = useState(false)
  const [imageSrc, setImageSrc] = useState('')
  const [imageAlt, setImageAlt] = useState('')
  const [imageMode, setImageMode] = useState<'none' | 'upload' | 'url'>('none')
  const [imageError, setImageError] = useState<string | null>(null)

  useEffect(() => {
    if (!touchedAnon) setAnonymous(profile.anonymous)
  }, [profile.anonymous, touchedAnon])

  const selectedCategory = categories.find((c) => c.slug === categorySlug) ?? categories[0]
  const canPublish = title.trim().length > 0 && body.trim().length > 0

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageError(null)
    if (!file.type.startsWith('image/')) {
      setImageError('Please select an image file (PNG, JPG, WebP).')
      return
    }
    if (file.size > 6 * 1024 * 1024) {
      setImageError('Please choose an image smaller than 6 MB.')
      return
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      setImageSrc(dataUrl)
      if (!imageAlt.trim()) {
        setImageAlt(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
      }
    } catch {
      setImageError('Could not load that image. You can also paste an image URL.')
    }
  }

  function clearImage() {
    setImageSrc('')
    setImageAlt('')
    setImageError(null)
    setImageMode('none')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!canPublish || !user) return
    const cleanImage = imageSrc.trim()
      ? { src: imageSrc.trim(), alt: imageAlt.trim() || title.trim() }
      : undefined
    const newId = addPost({
      categorySlug,
      title: title.trim(),
      body: body.trim(),
      anonymous,
      image: cleanImage,
    })
    if (!newId) return
    notify('Discussion published')
    router.push(`/community/post/${newId}`)
  }

  if (hydrated && !user) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/community"
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-plum/75 transition-colors hover:bg-lavender hover:text-plum"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to discussions
          </Link>
        </div>
        <section className="rounded-3xl border border-plum/10 bg-white/80 p-8 text-center md:p-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-plum/55">Sign in required</p>
          <h2 className="mt-2 font-serif text-3xl text-plum md:text-4xl">Join ASTRAE to start a discussion</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-plum/70">
            Anyone can read community conversations, but you need to sign in before posting. You can still post
            anonymously once signed in.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-plum px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep"
          >
            Sign in to post
          </Link>
        </section>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/community"
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-plum/75 transition-colors hover:bg-lavender hover:text-plum"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to discussions
        </Link>
      </div>

      <section className="rounded-3xl border border-plum/10 bg-white/80 p-6 md:p-8">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-plum/55">New discussion</p>
        <h2 className="mt-1 font-serif text-3xl text-plum md:text-4xl">Start a conversation</h2>
        <p className="mt-2 text-sm leading-relaxed text-plum/70">
          Posts appear in the community feed and are saved securely. Please avoid sharing private addresses or
          identifying details.
        </p>

        <form onSubmit={submit} className="mt-7 space-y-6">
          <div>
            <label htmlFor={`${id}-category`} className={labelClass}>
              Category
            </label>
            <select
              id={`${id}-category`}
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
              className={fieldClass}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-plum/60">{selectedCategory.description}</p>
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <label htmlFor={`${id}-title`} className={labelClass + ' mb-0'}>
                Title
              </label>
              <span className="text-xs text-plum/50">{title.length}/160</span>
            </div>
            <input
              id={`${id}-title`}
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ask a question, share an experience, or start a reflection…"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor={`${id}-body`} className={labelClass}>
              Content
            </label>
            <textarea
              id={`${id}-body`}
              required
              rows={6}
              maxLength={8000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Take your time. Write as much or as little context as feels comfortable…"
              className={`${fieldClass} resize-y`}
            />
          </div>

          <div className="rounded-2xl border border-plum/15 bg-ivory/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-plum/70">
                  Optional image
                </p>
                <p className="mt-0.5 text-xs text-plum/55">Add a calming photo or visual if helpful.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-plum/20 bg-white px-3.5 text-xs font-medium text-plum hover:border-plum">
                  <ImagePlus aria-hidden="true" className="size-3.5" />
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setImageMode('upload')
                      void handleFileChange(e)
                    }}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setImageMode(imageMode === 'url' ? 'none' : 'url')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-plum/20 bg-white px-3.5 text-xs font-medium text-plum hover:border-plum"
                >
                  <Link2 aria-hidden="true" className="size-3.5" />
                  Image URL
                </button>
              </div>
            </div>

            {imageMode === 'url' && (
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor={`${id}-img-url`} className={labelClass}>
                    Image URL
                  </label>
                  <input
                    id={`${id}-img-url`}
                    type="url"
                    value={imageSrc.startsWith('data:') ? '' : imageSrc}
                    onChange={(e) => setImageSrc(e.target.value)}
                    placeholder="https://… or /images/evening.png"
                    className={fieldClass}
                  />
                </div>
              </div>
            )}

            {imageError && <p className="mt-3 text-xs text-destructive">{imageError}</p>}

            {imageSrc.trim() && (
              <div className="mt-4 space-y-3">
                <div className="relative overflow-hidden rounded-xl bg-lavender">
                  <img
                    src={imageSrc.trim()}
                    alt={imageAlt.trim() || 'Attached preview'}
                    className="max-h-64 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-plum/90 px-3 py-1.5 text-xs font-medium text-ivory hover:bg-plum-deep"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                    Remove
                  </button>
                </div>
                <div>
                  <label htmlFor={`${id}-img-alt`} className={labelClass}>
                    Image description <span className="normal-case tracking-normal text-plum/50">(optional)</span>
                  </label>
                  <input
                    id={`${id}-img-alt`}
                    maxLength={140}
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    placeholder="Briefly describe the image for screen readers"
                    className={fieldClass}
                  />
                </div>
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-lavender/65 p-4">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => {
                setTouchedAnon(true)
                setAnonymous(e.target.checked)
              }}
              className="mt-1 size-4 accent-plum"
            />
            <span className="text-sm leading-relaxed">
              <span className="inline-flex items-center gap-1.5 font-medium text-plum">
                <VenetianMask aria-hidden="true" className="size-4" />
                Post anonymously
              </span>
              <span className="block text-plum/70">
                {anonymous
                  ? 'This post will appear as “Anonymous” instead of your display name.'
                  : `This post will appear under your display name (“${profile.name}”).`}
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-plum/10 pt-5">
            <Link
              href="/community"
              className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium text-plum/75 hover:bg-lavender hover:text-plum"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canPublish}
              className="inline-flex h-11 items-center rounded-full bg-plum px-7 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep disabled:cursor-not-allowed disabled:bg-plum/30"
            >
              Publish post
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
