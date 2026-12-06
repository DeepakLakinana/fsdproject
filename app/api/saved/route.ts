import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { SavedPostModel } from '@/models/Interaction'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { postId?: string; saved?: boolean }
    const postId = body.postId?.trim() || ''
    if (!postId) {
      return NextResponse.json({ error: 'postId is required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, newVisitorId } = await getActorKey()

    if (body.saved) {
      await SavedPostModel.findOneAndUpdate(
        { actorKey, postId },
        { actorKey, postId },
        { upsert: true },
      )
    } else {
      await SavedPostModel.deleteOne({ actorKey, postId })
    }

    const response = NextResponse.json({ ok: true, postId, saved: Boolean(body.saved) })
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
    const message = error instanceof Error ? error.message : 'Failed to update saved post'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
