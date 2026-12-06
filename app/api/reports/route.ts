import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ReportModel } from '@/models/Interaction'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      targetKind?: 'post' | 'comment'
      targetId?: string
      reason?: string
    }

    if (!body.targetId || (body.targetKind !== 'post' && body.targetKind !== 'comment')) {
      return NextResponse.json({ error: 'Valid targetKind and targetId are required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, newVisitorId } = await getActorKey()

    await ReportModel.create({
      actorKey,
      targetKind: body.targetKind,
      targetId: body.targetId,
      reason: body.reason?.trim() || '',
      createdAt: Date.now(),
    })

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
