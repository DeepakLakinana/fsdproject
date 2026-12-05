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

type PersistedForumState = {
  userPosts: Post[]
  userComments: Comment[]
  votes: Record<string, Vote>
  saved: Record<string, true>
  reported: Record<string, true>
  profile: Profile
}

const STORAGE_KEY = 'sahara.community.forum.v1'

type ForumContextValue = {
  posts: Post[]
  comments: Comment[]
  votes: Record<string, Vote>
  saved: Record<string, true>
  reported: Record<string, true>
  profile: Profile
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
  submitReport: () => void
  notify: (message: string) => void
}

const ForumContext = createContext<ForumContextValue | null>(null)

let idCounter = 0
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter++).toString(36)}`

const SAMPLE_TIMESTAMP = new Date('2026-12-04T16:30:00Z').getTime()

function readPersistedState(): Partial<PersistedForumState> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedForumState>
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function ForumProvider({ children }: { children: React.ReactNode }) {
  const [sample] = useState(() => createSampleData(SAMPLE_TIMESTAMP))
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [userComments, setUserComments] = useState<Comment[]>([])
  const [votes, setVotes] = useState<Record<string, Vote>>({})
  const [saved, setSaved] = useState<Record<string, true>>({})
  const [reported, setReported] = useState<Record<string, true>>({})
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE)
  const [hydrated, setHydrated] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reportTarget, setReportTarget] = useState<ReportTarget>(null)
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    const persisted = readPersistedState()
    if (persisted) {
      if (Array.isArray(persisted.userPosts)) setUserPosts(persisted.userPosts)
      if (Array.isArray(persisted.userComments)) setUserComments(persisted.userComments)
      if (persisted.votes && typeof persisted.votes === 'object') setVotes(persisted.votes)
      if (persisted.saved && typeof persisted.saved === 'object') setSaved(persisted.saved)
      if (persisted.reported && typeof persisted.reported === 'object') setReported(persisted.reported)
      if (persisted.profile && typeof persisted.profile.name === 'string') {
        setProfile({
          name: persisted.profile.name.trim() || DEFAULT_PROFILE.name,
          anonymous: Boolean(persisted.profile.anonymous),
        })
      }
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    const payload: PersistedForumState = {
      userPosts,
      userComments,
      votes,
      saved,
      reported,
      profile,
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota errors cleanly in browser session
    }
  }, [hydrated, userPosts, userComments, votes, saved, reported, profile])

  const posts = useMemo(() => [...userPosts, ...sample.posts], [userPosts, sample.posts])
  const comments = useMemo(() => [...sample.comments, ...userComments], [sample.comments, userComments])

  const notify = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast((t) => (t === message ? null : t)), 3200)
  }, [])

  const vote = useCallback((id: string, direction: 1 | -1) => {
    setVotes((v) => ({ ...v, [id]: v[id] === direction ? 0 : direction }))
  }, [])

  const scoreOf = useCallback(
    (item: { id: string; baseScore: number }) => item.baseScore + (votes[item.id] ?? 0),
    [votes],
  )

  const toggleSave = useCallback(
    (postId: string) => {
      const wasSaved = Boolean(saved[postId])
      setSaved((s) => {
        const next = { ...s }
        if (next[postId]) delete next[postId]
        else next[postId] = true
        return next
      })
      notify(wasSaved ? 'Removed from saved posts' : 'Saved to your posts')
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
      const id = newId('post')
      const display = profile.name.trim() || DEFAULT_PROFILE.name
      setUserPosts((p) => [
        {
          id,
          categorySlug: input.categorySlug,
          author: { name: input.anonymous ? 'Anonymous' : display, anonymous: input.anonymous },
          authorId: CURRENT_USER_ID,
          createdAt: Date.now(),
          title: input.title,
          body: input.body,
          image: input.image,
          baseScore: 1,
          isSample: false,
        },
        ...p,
      ])
      return id
    },
    [profile.name],
  )

  const addComment = useCallback<ForumContextValue['addComment']>(
    (input) => {
      const id = newId('comment')
      const display = profile.name.trim() || DEFAULT_PROFILE.name
      setUserComments((c) => [
        ...c,
        {
          id,
          postId: input.postId,
          parentCommentId: input.parentCommentId,
          author: { name: input.anonymous ? 'Anonymous' : display, anonymous: input.anonymous },
          authorId: CURRENT_USER_ID,
          createdAt: Date.now(),
          body: input.body,
          baseScore: 1,
          isSample: false,
        },
      ])
      return id
    },
    [profile.name],
  )

  const updateProfile = useCallback(
    (next: Profile) => {
      const clean: Profile = {
        name: next.name.trim() || DEFAULT_PROFILE.name,
        anonymous: next.anonymous,
      }
      setProfile(clean)
      notify('Display profile updated')
    },
    [notify],
  )

  const submitReport = useCallback(() => {
    if (!reportTarget) return
    setReported((r) => ({ ...r, [reportTarget.id]: true }))
    setReportTarget(null)
    notify('Thank you. Your report has been recorded for review.')
  }, [notify, reportTarget])

  const value = useMemo<ForumContextValue>(
    () => ({
      posts,
      comments,
      votes,
      saved,
      reported,
      profile,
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
