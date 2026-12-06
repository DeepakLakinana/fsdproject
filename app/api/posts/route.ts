import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { type CategorySlug, DEFAULT_PROFILE } from '@/lib/forum-data'
import { connectDB } from '@/lib/mongodb'
import { PostModel } from '@/models/Post'

const ALLOWED_CATEGORIES: CategorySlug[] = [
  'safety',
  'wellness',
  'career',
  'relationships',
  'general',
]

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string
      categorySlug?: CategorySlug
      title?: string
      body?: string
      anonymous?: boolean
      authorName?: string
      image?: { src: string; alt: string }
    }

    const title = body.title?.trim() || ''
    const content = body.body?.trim() || ''
    const categorySlug = body.categorySlug

    if (!title || !content || !categorySlug || !ALLOWED_CATEGORIES.includes(categorySlug)) {
      return NextResponse.json({ error: 'Valid title, body, and category are required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, user, newVisitorId } = await getActorKey()
    const anonymous = Boolean(body.anonymous)
    const displayName = anonymous
      ? 'Anonymous'
      : user?.name || body.authorName?.trim() || DEFAULT_PROFILE.name

    const postId = body.id?.trim() || `post-${crypto.randomUUID()}`
    const createdAt = Date.now()

    await PostModel.create({
      postId,
      categorySlug,
      authorName: displayName,
      anonymous,
      authorId: user ? user.id : actorKey,
      createdAt,
      title,
      body: content,
      image: body.image?.src ? { src: body.image.src, alt: body.image.alt || title } : undefined,
      baseScore: 1,
      isSample: false,
    })

    const response = NextResponse.json(
      {
        post: {
          id: postId,
          categorySlug,
          author: { name: displayName, anonymous },
          authorId: user ? user.id : actorKey,
          createdAt,
          title,
          body: content,
          image: body.image?.src ? { src: body.image.src, alt: body.image.alt || title } : undefined,
          baseScore: 1,
          isSample: false,
        },
      },
      { status: 201 },
    )

    if (newVisitorId) {
      response.cookies.set(VISITOR_COOKIE, newVisitorId, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
      })
    }

    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create post'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
