import type { Metadata } from 'next'
import { PostDetail } from '@/components/community/post-detail'

export const metadata: Metadata = {
  title: 'Discussion',
  description: 'Read the full ASTRAE community discussion and threaded replies.',
}

export default async function CommunityPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PostDetail postId={id} />
}
