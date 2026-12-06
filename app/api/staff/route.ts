import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ensureSeeded } from '@/lib/seed'
import { BookingModel, type BookingStatus, type SupportProviderType } from '@/models/Booking'
import { CommentModel } from '@/models/Comment'
import { ReportModel, SavedPostModel, VoteModel } from '@/models/Interaction'
import { PostModel } from '@/models/Post'

const STAFF_ROLES = ['therapist', 'support_member', 'moderator', 'admin']
const VALID_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user || !STAFF_ROLES.includes(user.role)) {
      return NextResponse.json({ error: 'Staff or therapist access required.' }, { status: 403 })
    }

    await connectDB()
    await ensureSeeded()

    const bookingFilter: { supportType?: SupportProviderType } =
      user.role === 'therapist'
        ? { supportType: 'therapist' }
        : user.role === 'support_member'
          ? { supportType: 'astrae_member' }
          : {}

    const canModerate = user.role === 'support_member' || user.role === 'moderator' || user.role === 'admin'

    const [bookingDocs, reportDocs] = await Promise.all([
      BookingModel.find(bookingFilter).sort({ createdAt: -1 }).lean(),
      canModerate ? ReportModel.find({}).sort({ createdAt: -1 }).lean() : [],
    ])

    const postIds = Array.from(
      new Set(reportDocs.filter((r) => r.targetKind === 'post').map((r) => r.targetId)),
    )
    const commentIds = Array.from(
      new Set(reportDocs.filter((r) => r.targetKind === 'comment').map((r) => r.targetId)),
    )

    const [posts, comments] = canModerate
      ? await Promise.all([
          postIds.length ? PostModel.find({ postId: { $in: postIds } }).lean() : [],
          commentIds.length ? CommentModel.find({ commentId: { $in: commentIds } }).lean() : [],
        ])
      : [[], []]

    const postMap = new Map(posts.map((p) => [p.postId, p]))
    const commentMap = new Map(comments.map((c) => [c.commentId, c]))

    const grouped = new Map<
      string,
      {
        targetKind: 'post' | 'comment'
        targetId: string
        reportCount: number
        reasons: string[]
        latestReportedAt: number
        authorName: string
        title?: string
        body: string
        postId?: string
        exists: boolean
      }
    >()

    for (const r of reportDocs) {
      const key = `${r.targetKind}:${r.targetId}`
      const existing = grouped.get(key)
      const reasonText = r.reason?.trim()
      if (existing) {
        existing.reportCount += 1
        if (reasonText && !existing.reasons.includes(reasonText)) existing.reasons.push(reasonText)
        if (r.createdAt > existing.latestReportedAt) existing.latestReportedAt = r.createdAt
        continue
      }
      if (r.targetKind === 'post') {
        const post = postMap.get(r.targetId)
        grouped.set(key, {
          targetKind: 'post',
          targetId: r.targetId,
          reportCount: 1,
          reasons: reasonText ? [reasonText] : [],
          latestReportedAt: r.createdAt,
          authorName: post ? (post.anonymous ? 'Anonymous' : post.authorName) : 'Removed',
          title: post?.title || 'Removed',
          body: post?.body || '',
          postId: post?.postId,
          exists: Boolean(post),
        })
      } else {
        const comment = commentMap.get(r.targetId)
        grouped.set(key, {
          targetKind: 'comment',
          targetId: r.targetId,
          reportCount: 1,
          reasons: reasonText ? [reasonText] : [],
          latestReportedAt: r.createdAt,
          authorName: comment ? (comment.anonymous ? 'Anonymous' : comment.authorName) : 'Removed',
          body: comment?.body || '',
          postId: comment?.postId,
          exists: Boolean(comment),
        })
      }
    }

    return NextResponse.json({
      user,
      canModerate,
      bookings: bookingDocs.map((b) => ({
        id: b.bookingId,
        supportType: b.supportType,
        specialistName: b.specialistName,
        format: b.format,
        date: b.date,
        timeSlot: b.timeSlot,
        clientName: b.clientName,
        contactEmail: b.contactEmail,
        note: b.note || '',
        status: b.status,
        createdAt: b.createdAt,
      })),
      reportedItems: Array.from(grouped.values()).filter((i) => i.exists),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load staff data'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !STAFF_ROLES.includes(user.role)) {
      return NextResponse.json({ error: 'Staff or therapist access required.' }, { status: 403 })
    }

    const body = (await request.json()) as {
      action?: 'update_booking' | 'dismiss_report'
      bookingId?: string
      status?: BookingStatus
      targetKind?: 'post' | 'comment'
      targetId?: string
    }

    await connectDB()

    if (body.action === 'dismiss_report' && body.targetId && body.targetKind) {
      if (user.role === 'therapist') {
        return NextResponse.json({ error: 'Permission denied.' }, { status: 403 })
      }
      await ReportModel.deleteMany({ targetKind: body.targetKind, targetId: body.targetId })
      return NextResponse.json({ ok: true })
    }

    if (
      body.action === 'update_booking' &&
      body.bookingId &&
      body.status &&
      VALID_STATUSES.includes(body.status)
    ) {
      const filter: { bookingId: string; supportType?: SupportProviderType } = { bookingId: body.bookingId }
      if (user.role === 'therapist') filter.supportType = 'therapist'
      if (user.role === 'support_member') filter.supportType = 'astrae_member'

      const updated = await BookingModel.findOneAndUpdate(
        filter,
        { status: body.status },
        { new: true },
      ).lean()

      if (!updated) {
        return NextResponse.json({ error: 'Appointment not found for your role.' }, { status: 404 })
      }
      return NextResponse.json({ ok: true, status: updated.status })
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['support_member', 'moderator', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Support member or admin access required.' }, { status: 403 })
    }

    const body = (await request.json()) as {
      targetKind?: 'post' | 'comment'
      targetId?: string
    }

    const targetId = body.targetId?.trim()
    if (!targetId || (body.targetKind !== 'post' && body.targetKind !== 'comment')) {
      return NextResponse.json({ error: 'Valid targetKind and targetId required.' }, { status: 400 })
    }

    await connectDB()

    if (body.targetKind === 'post') {
      const childComments = await CommentModel.find({ postId: targetId }).select('commentId').lean()
      const childIds = childComments.map((c) => c.commentId)

      await Promise.all([
        PostModel.deleteOne({ postId: targetId }),
        CommentModel.deleteMany({ postId: targetId }),
        SavedPostModel.deleteMany({ postId: targetId }),
        VoteModel.deleteMany({ targetId: { $in: [targetId, ...childIds] } }),
        ReportModel.deleteMany({ targetId: { $in: [targetId, ...childIds] } }),
      ])
    } else {
      const firstComment = await CommentModel.findOne({ commentId: targetId }).lean()
      const idsToDelete = new Set<string>([targetId])

      if (firstComment) {
        const postComments = await CommentModel.find({ postId: firstComment.postId })
          .select('commentId parentCommentId')
          .lean()
        let added = true
        while (added) {
          added = false
          for (const c of postComments) {
            if (c.parentCommentId && idsToDelete.has(c.parentCommentId) && !idsToDelete.has(c.commentId)) {
              idsToDelete.add(c.commentId)
              added = true
            }
          }
        }
      }

      const allIds = Array.from(idsToDelete)
      await Promise.all([
        CommentModel.deleteMany({ commentId: { $in: allIds } }),
        VoteModel.deleteMany({ targetId: { $in: allIds } }),
        ReportModel.deleteMany({ targetId: { $in: allIds } }),
      ])
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove content'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
