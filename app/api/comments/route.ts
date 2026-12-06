import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { DEFAULT_PROFILE } from '@/lib/forum-data'
import { connectDB } from '@/lib/mongodb'
import { CommentModel } from '@/models/Comment'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string
      postId?: string
      parentCommentId?: string | null
      body?: string
      anonymous?: boolean
      authorName?: string
    }

    const postId = body.postId?.trim() || ''
    const content = body.body?.trim() || ''

    if (!postId || !content) {
      return NextResponse.json({ error: 'Post ID and comment body are required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, user, newVisitorId } = await getActorKey()
    const anonymous = Boolean(body.anonymous)
    const displayName = anonymous
      ? 'Anonymous'
      : user?.name || body.authorName?.trim() || DEFAULT_PROFILE.name

    const commentId = body.id?.trim() || `comment-${crypto.randomUUID()}`
    const createdAt = Date.now()

    await CommentModel.create({
      commentId,
      postId,
      parentCommentId: body.parentCommentId ?? null,
      authorName: displayName,
      anonymous,
      authorId: user ? user.id : actorKey,
      createdAt,
      body: content,
      baseScore: 1,
      isSample: false,
    })

    const response = NextResponse.json(
      {
        comment: {
          id: commentId,
          postId,
          parentCommentId: body.parentCommentId ?? null,
          author: { name: displayName, anonymous },
          authorId: user ? user.id : actorKey,
          createdAt,
          body: content,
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
    const message = error instanceof Error ? error.message : 'Failed to post comment'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
