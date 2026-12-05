import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ForumFeed } from '@/components/community/forum-feed'

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Threaded discussions for women to talk about safety, mental wellness, careers, relationships and everyday life — with the option to post anonymously.',
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-plum/60">Loading discussions…</div>}>
      <ForumFeed />
    </Suspense>
  )
}
