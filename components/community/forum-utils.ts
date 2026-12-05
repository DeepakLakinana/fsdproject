import type { Comment } from '@/lib/forum-data'

export function timeAgo(timestamp: number, now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function buildChildrenMap(comments: Comment[]) {
  const map = new Map<string | null, Comment[]>()
  for (const comment of comments) {
    const key = comment.parentCommentId
    const list = map.get(key)
    if (list) list.push(comment)
    else map.set(key, [comment])
  }
  return map
}

export function initials(name: string) {
  const clean = name.replace(/^Sample · /, '')
  return clean.charAt(0).toUpperCase()
}

export function displayName(name: string) {
  return name.replace(/^Sample · /, '')
}
