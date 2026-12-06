import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ensureSeeded } from '@/lib/seed'
import { CommentModel } from '@/models/Comment'
import { ReportModel, SavedPostModel, VoteModel } from '@/models/Interaction'
import { PostModel } from '@/models/Post'

export async function GET() {
  try {
    await connectDB()
    await ensureSeeded()

    const { actorKey, user, newVisitorId } = await getActorKey()

    const [postDocs, commentDocs, voteDocs, savedDocs, reportDocs] = await Promise.all([
      PostModel.find({}).sort({ createdAt: -1 }).lean(),
      CommentModel.find({}).sort({ createdAt: 1 }).lean(),
      VoteModel.find({ actorKey }).lean(),
      SavedPostModel.find({ actorKey }).lean(),
      ReportModel.find({ actorKey }).lean(),
    ])

    const posts = postDocs.map((p) => ({
      id: p.postId,
      categorySlug: p.categorySlug,
      author: { name: p.authorName, anonymous: p.anonymous },
      authorId: p.authorId,
      createdAt: p.createdAt,
      title: p.title,
      body: p.body,
      image: p.image?.src ? { src: p.image.src, alt: p.image.alt || p.title } : undefined,
      baseScore: p.baseScore,
      isSample: p.isSample,
    }))

    const comments = commentDocs.map((c) => ({
      id: c.commentId,
      postId: c.postId,
      parentCommentId: c.parentCommentId,
      author: { name: c.authorName, anonymous: c.anonymous },
      authorId: c.authorId,
      createdAt: c.createdAt,
      body: c.body,
      baseScore: c.baseScore,
      isSample: c.isSample,
    }))

    const votes: Record<string, -1 | 0 | 1> = {}
    for (const v of voteDocs) {
      if (v.value !== 0) votes[v.targetId] = v.value
    }

    const saved: Record<string, true> = {}
    for (const s of savedDocs) {
      saved[s.postId] = true
    }

    const reported: Record<string, true> = {}
    for (const r of reportDocs) {
      reported[r.targetId] = true
    }

    const response = NextResponse.json({
      posts,
      comments,
      votes,
      saved,
      reported,
      user,
    })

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
    const message = error instanceof Error ? error.message : 'Failed to load forum'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
