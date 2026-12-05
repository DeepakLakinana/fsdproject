import type { Metadata } from 'next'
import { CreatePostForm } from '@/components/community/create-post-form'

export const metadata: Metadata = {
  title: 'Create Post',
  description: 'Start a new discussion in the SAHARA community forum.',
}

export default function CommunitySubmitPage() {
  return <CreatePostForm />
}
