import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { VoteModel } from '@/models/Interaction'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { targetId?: string; value?: -1 | 0 | 1 }
    const targetId = body.targetId?.trim() || ''
    const value = body.value

    if (!targetId || (value !== -1 && value !== 0 && value !== 1)) {
      return NextResponse.json({ error: 'Valid targetId and vote value are required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, newVisitorId } = await getActorKey()

    if (value === 0) {
      await VoteModel.deleteOne({ actorKey, targetId })
    } else {
      await VoteModel.findOneAndUpdate(
        { actorKey, targetId },
        { actorKey, targetId, value },
        { upsert: true, new: true },
      )
    }

    const response = NextResponse.json({ ok: true, targetId, value })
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
    const message = error instanceof Error ? error.message : 'Failed to save vote'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
