'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  CURRENT_USER_ID,
  DEFAULT_PROFILE,
  createSampleData,
  type CategorySlug,
  type Comment,
  type Post,
  type Profile,
} from '@/lib/forum-data'

export type Vote = -1 | 0 | 1
export type ReportTarget = { kind: 'post' | 'comment'; id: string } | null

type NewPost = {
  categorySlug: CategorySlug
  title: string
  body: string
  anonymous: boolean
  image?: { src: string; alt: string }
}

export type ForumUser = {
  id: string
  name: string
  email: string
  role: string
}

type ForumContextValue = {
  posts: Post[]
  comments: Comment[]
  votes: Record<string, Vote>
  saved: Record<string, true>
  reported: Record<string, true>
  profile: Profile
  user: ForumUser | null
  hydrated: boolean
  toast: string | null
  reportTarget: ReportTarget
  profileOpen: boolean
  vote: (id: string, direction: 1 | -1) => void
  scoreOf: (item: { id: string; baseScore: number }) => number
  toggleSave: (postId: string) => void
  commentCountOf: (postId: string) => number
  addPost: (input: NewPost) => string
  addComment: (input: { postId: string; parentCommentId: string | null; body: string; anonymous: boolean }) => string
  updateProfile: (profile: Profile) => void
  openProfile: () => void
  closeProfile: () => void
  openReport: (target: NonNullable<ReportTarget>) => void
  closeReport: () => void
  submitReport: (reason?: string) => void
  notify: (message: string) => void
}

const PROFILE_STORAGE_KEY = 'astrae.community.profile.v1'
const ForumContext = createContext<ForumContextValue | null>(null)

let idCounter = 0
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter++).toString(36)}`
const SAMPLE_TIMESTAMP = new Date('2026-12-04T16:30:00Z').getTime()

type ForumApiResponse = {
  posts: Post[]
  comments: Comment[]
  votes: Record<string, Vote>
  saved: Record<string, true>
  reported: Record<string, true>
  user: { id: string; name: string; email: string; role: string } | null
}

export function ForumProvider({ children }: { children: React.ReactNode }) {
  const [sample] = useState(() => createSampleData(SAMPLE_TIMESTAMP))
  const [posts, setPosts] = useState<Post[]>(sample.posts)
  const [comments, setComments] = useState<Comment[]>(sample.comments)
  const [votes, setVotes] = useState<Record<string, Vote>>({})
  const [saved, setSaved] = useState<Record<string, true>>({})
  const [reported, setReported] = useState<Record<string, true>>({})
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE)
  const [user, setUser] = useState<ForumUser | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reportTarget, setReportTarget] = useState<ReportTarget>(null)
  const [profileOpen, setProfileOpen] = useState(false)

  const notify = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast((t) => (t === message ? null : t)), 3200)
  }, [])

  useEffect(() => {
    let active = true

    try {
      const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY)
      if (rawProfile) {
        const parsed = JSON.parse(rawProfile) as Partial<Profile>
        if (parsed && typeof parsed.name === 'string') {
          setProfile({
            name: parsed.name.trim() || DEFAULT_PROFILE.name,
            anonymous: Boolean(parsed.anonymous),
          })
        }
      }
    } catch {
      // Ignore storage read errors
    }

    fetch('/api/forum', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<ForumApiResponse>) : Promise.reject(new Error('Load failed'))))
      .then((data) => {
        if (!active) return
        if (Array.isArray(data.posts)) setPosts(data.posts)
        if (Array.isArray(data.comments)) setComments(data.comments)
        if (data.votes) setVotes(data.votes)
        if (data.saved) setSaved(data.saved)
        if (data.reported) setReported(data.reported)
        setUser(data.user ?? null)
        if (data.user?.name) {
          setProfile((prev) =>
            prev.name === DEFAULT_PROFILE.name ? { ...prev, name: data.user!.name } : prev,
          )
        }
      })
      .catch(() => {
        // Keep fallback sample state if API is unreachable
      })
      .finally(() => {
        if (active) setHydrated(true)
      })

    return () => {
      active = false
    }
  }, [])

  const vote = useCallback(
    (id: string, direction: 1 | -1) => {
      const nextValue: Vote = votes[id] === direction ? 0 : direction
      setVotes((v) => ({ ...v, [id]: nextValue }))
      fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: id, value: nextValue }),
      }).catch(() => {
        notify('Could not save vote to server')
      })
    },
    [notify, votes],
  )

  const scoreOf = useCallback(
    (item: { id: string; baseScore: number }) => item.baseScore + (votes[item.id] ?? 0),
    [votes],
  )

  const toggleSave = useCallback(
    (postId: string) => {
      const wasSaved = Boolean(saved[postId])
      const nextSaved = !wasSaved
      setSaved((s) => {
        const next = { ...s }
        if (nextSaved) next[postId] = true
        else delete next[postId]
        return next
      })
      notify(wasSaved ? 'Removed from saved posts' : 'Saved to your posts')

      fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, saved: nextSaved }),
      }).catch(() => {
        notify('Could not update saved posts on server')
      })
    },
    [notify, saved],
  )

  const commentCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const c of comments) counts[c.postId] = (counts[c.postId] ?? 0) + 1
    return counts
  }, [comments])

  const commentCountOf = useCallback((postId: string) => commentCounts[postId] ?? 0, [commentCounts])

  const addPost = useCallback(
    (input: NewPost) => {
      if (!user) {
        notify('Please sign in to create a post.')
        return ''
      }
      const id = newId('post')
      const display = profile.name.trim() || user.name || DEFAULT_PROFILE.name
      const optimisticPost: Post = {
        id,
        categorySlug: input.categorySlug,
        author: { name: input.anonymous ? 'Anonymous' : display, anonymous: input.anonymous },
        authorId: user.id || CURRENT_USER_ID,
        createdAt: Date.now(),
        title: input.title,
        body: input.body,
        image: input.image,
        baseScore: 1,
        isSample: false,
      }

      setPosts((p) => [optimisticPost, ...p])

      fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          categorySlug: input.categorySlug,
          title: input.title,
          body: input.body,
          anonymous: input.anonymous,
          authorName: display,
          image: input.image,
        }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { error?: string }
            notify(err.error || 'Could not save post')
          }
        })
        .catch(() => {
          notify('Could not save post to MongoDB')
        })

      return id
    },
    [notify, profile.name, user],
  )

  const addComment = useCallback<ForumContextValue['addComment']>(
    (input) => {
      if (!user) {
        notify('Please sign in to post a reply.')
        return ''
      }
      const id = newId('comment')
      const display = profile.name.trim() || user.name || DEFAULT_PROFILE.name
      const optimisticComment: Comment = {
        id,
        postId: input.postId,
        parentCommentId: input.parentCommentId,
        author: { name: input.anonymous ? 'Anonymous' : display, anonymous: input.anonymous },
        authorId: user.id || CURRENT_USER_ID,
        createdAt: Date.now(),
        body: input.body,
        baseScore: 1,
        isSample: false,
      }

      setComments((c) => [...c, optimisticComment])

      fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          postId: input.postId,
          parentCommentId: input.parentCommentId,
          body: input.body,
          anonymous: input.anonymous,
          authorName: display,
        }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { error?: string }
            notify(err.error || 'Could not save reply')
          }
        })
        .catch(() => {
          notify('Could not save reply to MongoDB')
        })

      return id
    },
    [notify, profile.name, user],
  )

  const updateProfile = useCallback(
    (next: Profile) => {
      const clean: Profile = {
        name: next.name.trim() || DEFAULT_PROFILE.name,
        anonymous: next.anonymous,
      }
      setProfile(clean)
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(clean))
      } catch {
        // Ignore storage errors
      }
      notify('Display profile updated')
    },
    [notify],
  )

  const submitReport = useCallback(
    (reason?: string) => {
      if (!reportTarget) return
      const target = reportTarget
      setReported((r) => ({ ...r, [target.id]: true }))
      setReportTarget(null)
      notify('Thank you. Your report has been recorded for review.')

      fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetKind: target.kind, targetId: target.id, reason: reason || '' }),
      }).catch(() => {
        // Fail silently after optimistic feedback
      })
    },
    [notify, reportTarget],
  )

  const value = useMemo<ForumContextValue>(
    () => ({
      posts,
      comments,
      votes,
      saved,
      reported,
      profile,
      user,
      hydrated,
      toast,
      reportTarget,
      profileOpen,
      vote,
      scoreOf,
      toggleSave,
      commentCountOf,
      addPost,
      addComment,
      updateProfile,
      openProfile: () => setProfileOpen(true),
      closeProfile: () => setProfileOpen(false),
      openReport: setReportTarget,
      closeReport: () => setReportTarget(null),
      submitReport,
      notify,
    }),
    [
      posts,
      comments,
      votes,
      saved,
      reported,
      profile,
      user,
      hydrated,
      toast,
      reportTarget,
      profileOpen,
      vote,
      scoreOf,
      toggleSave,
      commentCountOf,
      addPost,
      addComment,
      updateProfile,
      submitReport,
      notify,
    ],
  )

  return <ForumContext.Provider value={value}>{children}</ForumContext.Provider>
}

export function useForum() {
  const ctx = useContext(ForumContext)
  if (!ctx) throw new Error('useForum must be used inside ForumProvider')
  return ctx
}
