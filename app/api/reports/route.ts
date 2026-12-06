import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { CommentModel } from '@/models/Comment'
import { ReportModel } from '@/models/Interaction'
import { PostModel } from '@/models/Post'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      targetKind?: 'post' | 'comment'
      targetId?: string
      reason?: string
    }

    const targetId = body.targetId?.trim() || ''
    const targetKind = body.targetKind

    if (!targetId || (targetKind !== 'post' && targetKind !== 'comment')) {
      return NextResponse.json({ error: 'Valid targetKind and targetId are required.' }, { status: 400 })
    }

    await connectDB()

    const targetExists =
      targetKind === 'post'
        ? await PostModel.exists({ postId: targetId })
        : await CommentModel.exists({ commentId: targetId })

    if (!targetExists) {
      return NextResponse.json({ error: 'Target post or reply not found.' }, { status: 404 })
    }

    const { actorKey, newVisitorId } = await getActorKey()

    await ReportModel.findOneAndUpdate(
      { actorKey, targetKind, targetId },
      {
        $set: {
          actorKey,
          targetKind,
          targetId,
          reason: body.reason?.trim() || '',
          createdAt: Date.now(),
        },
      },
      { upsert: true, new: true },
    )

    const response = NextResponse.json({ ok: true }, { status: 201 })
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
    const message = error instanceof Error ? error.message : 'Failed to submit report'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
